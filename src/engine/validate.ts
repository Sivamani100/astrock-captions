import {
  MAX_FILE_SIZE_BYTES,
  MAX_VIDEO_DURATION_SECONDS,
  SUPPORTED_VIDEO_EXTENSIONS,
  SUPPORTED_VIDEO_MIME_TYPES,
} from "@/config/limits";
import type {
  ValidationErrorCode,
  VideoMetadata,
  VideoOrientation,
} from "@/types/caption";

export class VideoValidationError extends Error {
  public readonly code: ValidationErrorCode;

  constructor(code: ValidationErrorCode, message: string) {
    super(message);
    this.name = "VideoValidationError";
    this.code = code;
  }
}

export type ContainerAudioResult = "has_audio" | "no_audio" | "unknown";

type ContainerKind = "isobmff" | "webm" | "unknown";

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function formatDuration(seconds: number): string {
  const rounded = Math.max(0, Math.round(seconds));
  const hrs = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function getVideoOrientation(width: number, height: number): VideoOrientation {
  if (width > height) return "landscape";
  if (height > width) return "portrait";
  return "square";
}

function getFileExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf(".");
  if (dotIndex < 0) return "";
  return fileName.slice(dotIndex).toLowerCase();
}

export function validateFileBasic(file: Pick<File, "name" | "type" | "size">): void {
  const ext = getFileExtension(file.name);
  const mime = file.type.toLowerCase().trim();

  const extSupported = (SUPPORTED_VIDEO_EXTENSIONS as readonly string[]).includes(ext);
  const mimeSupported = (SUPPORTED_VIDEO_MIME_TYPES as readonly string[]).includes(mime);

  // Reject if an explicit MIME is provided and is not one of MP4/MOV/WebM,
  // or if no MIME is provided and extension isn't MP4/MOV/WebM.
  if (mime && !mimeSupported) {
    throw new VideoValidationError(
      "unsupported_type",
      `Unsupported file type (${file.type}). Please upload an MP4, MOV, or WebM video.`
    );
  }
  if (!extSupported && !mimeSupported) {
    throw new VideoValidationError(
      "unsupported_type",
      `Unsupported file type${ext ? ` (${ext})` : ""}. Please upload an MP4, MOV, or WebM video.`
    );
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    throw new VideoValidationError(
      "unreadable_file",
      "This file is empty or unreadable."
    );
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new VideoValidationError(
      "too_large",
      `File is too large (${formatBytes(file.size)}). Maximum allowed size is ${formatBytes(MAX_FILE_SIZE_BYTES)}.`
    );
  }
}

async function readSlice(blob: Blob, start: number, end: number): Promise<Uint8Array> {
  const clampedStart = Math.max(0, start);
  const clampedEnd = Math.min(blob.size, end);
  if (clampedEnd <= clampedStart) return new Uint8Array(0);
  const buffer = await blob.slice(clampedStart, clampedEnd).arrayBuffer();
  return new Uint8Array(buffer);
}

function readAscii(bytes: Uint8Array, offset: number, length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += String.fromCharCode(bytes[offset + i] ?? 0);
  }
  return out;
}

function readUint32BE(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] ?? 0) * 0x1000000) +
    (((bytes[offset + 1] ?? 0) << 16) |
      ((bytes[offset + 2] ?? 0) << 8) |
      (bytes[offset + 3] ?? 0))
  );
}

function readUint64BE(bytes: Uint8Array, offset: number): number {
  const high = readUint32BE(bytes, offset);
  const low = readUint32BE(bytes, offset + 4);
  return high * 0x100000000 + low;
}

const ISOBMFF_TOP_LEVEL_TYPES = new Set([
  "ftyp",
  "moov",
  "mdat",
  "free",
  "skip",
  "wide",
  "pnot",
  "uuid",
  "moof",
  "styp",
  "meta",
]);

export function sniffContainerKind(header: Uint8Array): ContainerKind {
  if (header.length >= 4) {
    if (
      header[0] === 0x1a &&
      header[1] === 0x45 &&
      header[2] === 0xdf &&
      header[3] === 0xa3
    ) {
      return "webm";
    }
  }
  if (header.length >= 8) {
    const boxType = readAscii(header, 4, 4);
    if (ISOBMFF_TOP_LEVEL_TYPES.has(boxType)) {
      return "isobmff";
    }
  }
  return "unknown";
}

function scanIsoBmffMoov(
  moov: Uint8Array,
  start: number,
  end: number,
  state: { hasVideo: boolean; hasAudio: boolean }
): void {
  let offset = start;
  while (offset + 8 <= end) {
    const rawSize = readUint32BE(moov, offset);
    const type = readAscii(moov, offset + 4, 4);
    let headerSize = 8;
    let boxSize = rawSize;

    if (rawSize === 1) {
      if (offset + 16 > end) break;
      boxSize = readUint64BE(moov, offset + 8);
      headerSize = 16;
    } else if (rawSize === 0) {
      boxSize = end - offset;
    }

    if (boxSize < headerSize || offset + boxSize > end) break;

    const payloadStart = offset + headerSize;
    const payloadEnd = offset + boxSize;

    if (type === "trak" || type === "mdia") {
      scanIsoBmffMoov(moov, payloadStart, payloadEnd, state);
    } else if (type === "hdlr") {
      // FullBox: 4 bytes version/flags + 4 bytes pre_defined + 4 bytes handler_type
      if (payloadStart + 12 <= payloadEnd) {
        const handlerType = readAscii(moov, payloadStart + 8, 4);
        if (handlerType === "soun") state.hasAudio = true;
        if (handlerType === "vide") state.hasVideo = true;
      }
    }

    offset += boxSize;
  }
}

async function inspectIsoBmffAudio(blob: Blob): Promise<ContainerAudioResult> {
  const MAX_MOOV_BYTES = 32 * 1024 * 1024;
  const MAX_BOXES = 4096;

  let offset = 0;
  let boxes = 0;
  const state = { hasVideo: false, hasAudio: false };
  let sawMoov = false;

  while (offset + 8 <= blob.size && boxes < MAX_BOXES) {
    boxes += 1;
    const header = await readSlice(blob, offset, offset + 16);
    if (header.length < 8) break;

    const rawSize = readUint32BE(header, 0);
    const type = readAscii(header, 4, 4);
    let headerSize = 8;
    let boxSize = rawSize;

    if (rawSize === 1) {
      if (header.length < 16) break;
      boxSize = readUint64BE(header, 8);
      headerSize = 16;
    } else if (rawSize === 0) {
      boxSize = blob.size - offset;
    }

    if (boxSize < headerSize || offset + boxSize > blob.size) {
      return "unknown";
    }

    if (type === "moov") {
      if (boxSize > MAX_MOOV_BYTES) return "unknown";
      sawMoov = true;
      const moovBytes = await readSlice(blob, offset + headerSize, offset + boxSize);
      scanIsoBmffMoov(moovBytes, 0, moovBytes.length, state);
      if (state.hasAudio) return "has_audio";
      if (state.hasVideo) return "no_audio";
      return "unknown";
    }

    offset += boxSize;
  }

  return sawMoov && state.hasVideo ? "no_audio" : "unknown";
}

function readEbmlVintId(
  bytes: Uint8Array,
  offset: number
): { id: number; length: number } | null {
  if (offset >= bytes.length) return null;
  const first = bytes[offset] ?? 0;
  if (first === 0) return null;
  let mask = 0x80;
  let length = 1;
  while (length <= 4 && (first & mask) === 0) {
    mask >>= 1;
    length += 1;
  }
  if (length > 4 || offset + length > bytes.length) return null;
  let id = 0;
  for (let i = 0; i < length; i++) {
    id = id * 256 + (bytes[offset + i] ?? 0);
  }
  return { id, length };
}

function readEbmlVintSize(
  bytes: Uint8Array,
  offset: number
): { size: number; length: number; unknownSize: boolean } | null {
  if (offset >= bytes.length) return null;
  const first = bytes[offset] ?? 0;
  if (first === 0) return null;
  let mask = 0x80;
  let length = 1;
  while (length <= 8 && (first & mask) === 0) {
    mask >>= 1;
    length += 1;
  }
  if (length > 8 || offset + length > bytes.length) return null;

  const firstVal = first & ~mask;
  let size = firstVal;
  let allOnes = firstVal === (mask - 1);

  for (let i = 1; i < length; i++) {
    const b = bytes[offset + i] ?? 0;
    size = size * 256 + b;
    if (b !== 0xff) allOnes = false;
  }

  return { size, length, unknownSize: allOnes };
}

function scanEbmlTracks(
  tracksBytes: Uint8Array,
  state: { hasVideo: boolean; hasAudio: boolean }
): void {
  let offset = 0;
  while (offset < tracksBytes.length) {
    const idInfo = readEbmlVintId(tracksBytes, offset);
    if (!idInfo) break;
    const sizeInfo = readEbmlVintSize(tracksBytes, offset + idInfo.length);
    if (!sizeInfo || sizeInfo.unknownSize) break;
    const payloadStart = offset + idInfo.length + sizeInfo.length;
    const payloadEnd = Math.min(tracksBytes.length, payloadStart + sizeInfo.size);

    if (idInfo.id === 0xae) {
      // TrackEntry
      let inner = payloadStart;
      while (inner < payloadEnd) {
        const innerId = readEbmlVintId(tracksBytes, inner);
        if (!innerId) break;
        const innerSize = readEbmlVintSize(tracksBytes, inner + innerId.length);
        if (!innerSize || innerSize.unknownSize) break;
        const valStart = inner + innerId.length + innerSize.length;
        const valEnd = Math.min(payloadEnd, valStart + innerSize.size);
        if (innerId.id === 0x83 && valEnd > valStart) {
          // TrackType: 1 = video, 2 = audio
          const trackType = tracksBytes[valStart];
          if (trackType === 1) state.hasVideo = true;
          if (trackType === 2) state.hasAudio = true;
        }
        inner = valEnd;
      }
    }

    offset = payloadEnd;
  }
}

async function inspectWebmAudio(blob: Blob): Promise<ContainerAudioResult> {
  const MAX_ELEMENTS = 4096;
  const MAX_TRACKS_BYTES = 4 * 1024 * 1024;
  let offset = 0;
  let elements = 0;
  const state = { hasVideo: false, hasAudio: false };

  while (offset < blob.size && elements < MAX_ELEMENTS) {
    elements += 1;
    const head = await readSlice(blob, offset, offset + 16);
    const idInfo = readEbmlVintId(head, 0);
    if (!idInfo) break;
    const sizeInfo = readEbmlVintSize(head, idInfo.length);
    if (!sizeInfo) break;

    const payloadStart = offset + idInfo.length + sizeInfo.length;

    // Enter EBML Segment (0x18538067) to scan its children
    if (idInfo.id === 0x18538067) {
      offset = payloadStart;
      continue;
    }

    if (sizeInfo.unknownSize) break;

    if (idInfo.id === 0x1654ae6b) {
      // Tracks element
      if (sizeInfo.size > MAX_TRACKS_BYTES) return "unknown";
      const tracksBytes = await readSlice(blob, payloadStart, payloadStart + sizeInfo.size);
      scanEbmlTracks(tracksBytes, state);
      if (state.hasAudio) return "has_audio";
      if (state.hasVideo) return "no_audio";
      return "unknown";
    }

    offset = payloadStart + sizeInfo.size;
  }

  return "unknown";
}

export async function inspectContainerAudio(
  blob: Blob
): Promise<{ kind: ContainerKind; audio: ContainerAudioResult }> {
  const header = await readSlice(blob, 0, 32);
  const kind = sniffContainerKind(header);

  if (kind === "unknown") {
    return { kind, audio: "unknown" };
  }

  const audio =
    kind === "isobmff"
      ? await inspectIsoBmffAudio(blob)
      : await inspectWebmAudio(blob);

  return { kind, audio };
}

async function resolveInfiniteDuration(video: HTMLVideoElement): Promise<number> {
  if (Number.isFinite(video.duration) && video.duration > 0) {
    return video.duration;
  }

  return new Promise<number>((resolve) => {
    let settled = false;
    const finish = (dur: number) => {
      if (settled) return;
      settled = true;
      video.removeEventListener("durationchange", onUpdate);
      video.removeEventListener("timeupdate", onUpdate);
      video.currentTime = 0;
      resolve(dur);
    };

    const onUpdate = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        finish(video.duration);
      }
    };

    video.addEventListener("durationchange", onUpdate);
    video.addEventListener("timeupdate", onUpdate);
    video.currentTime = 1e101;
    setTimeout(() => finish(video.duration), 1500);
  });
}

type ExtendedHTMLVideoElement = HTMLVideoElement & {
  audioTracks?: { length: number };
  mozHasAudio?: boolean;
  webkitAudioDecodedByteCount?: number;
  captureStream?: () => MediaStream;
};

async function detectAudioViaVideoElement(
  video: ExtendedHTMLVideoElement
): Promise<boolean | null> {
  if (video.audioTracks !== undefined) {
    return video.audioTracks.length > 0;
  }
  if (typeof video.mozHasAudio === "boolean") {
    return video.mozHasAudio;
  }
  if (typeof video.captureStream === "function") {
    try {
      const stream = video.captureStream();
      const tracks = stream.getAudioTracks();
      if (tracks.length > 0) return true;
    } catch {
      // Fall through to decode probe
    }
  }
  if (typeof video.webkitAudioDecodedByteCount === "number") {
    try {
      video.muted = true;
      await video.play();
      await new Promise((r) => setTimeout(r, 250));
      video.pause();
      video.currentTime = 0;
      return video.webkitAudioDecodedByteCount > 0;
    } catch {
      video.pause();
      return null;
    }
  }
  return null;
}

async function probeVideoInBrowser(
  file: File,
  containerAudio: ContainerAudioResult
): Promise<VideoMetadata> {
  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement("video") as ExtendedHTMLVideoElement;
  video.preload = "metadata";
  video.muted = true;
  video.playsInline = true;

  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        cleanup();
        reject(
          new VideoValidationError(
            "unreadable_file",
            "Timed out while reading video metadata. The file may be corrupted."
          )
        );
      }, 15_000);

      const onLoadedMetadata = () => {
        cleanup();
        resolve();
      };

      const onError = () => {
        cleanup();
        reject(
          new VideoValidationError(
            "unreadable_file",
            "Could not read this video file. It may be corrupted or use an unsupported codec."
          )
        );
      };

      const cleanup = () => {
        clearTimeout(timeout);
        video.removeEventListener("loadedmetadata", onLoadedMetadata);
        video.removeEventListener("error", onError);
      };

      video.addEventListener("loadedmetadata", onLoadedMetadata);
      video.addEventListener("error", onError);
      video.src = objectUrl;
      video.load();
    });

    const duration = await resolveInfiniteDuration(video);
    if (!Number.isFinite(duration) || duration <= 0) {
      throw new VideoValidationError(
        "unreadable_file",
        "Could not determine a valid video duration from this file."
      );
    }

    if (duration > MAX_VIDEO_DURATION_SECONDS) {
      throw new VideoValidationError(
        "too_long",
        `Video is too long (${formatDuration(duration)}). Maximum duration is ${formatDuration(MAX_VIDEO_DURATION_SECONDS)}.`
      );
    }

    const width = video.videoWidth;
    const height = video.videoHeight;
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
      throw new VideoValidationError(
        "unreadable_file",
        "No readable video stream was found in this file."
      );
    }

    let hasAudio = containerAudio === "has_audio";
    if (containerAudio === "unknown") {
      const browserHasAudio = await detectAudioViaVideoElement(video);
      if (browserHasAudio === false) {
        throw new VideoValidationError(
          "no_audio",
          "This video has no audio track. Please upload a video with spoken audio."
        );
      }
      hasAudio = browserHasAudio ?? true;
    }

    return {
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type || "video/mp4",
      duration,
      width,
      height,
      aspectRatio: width / height,
      orientation: getVideoOrientation(width, height),
      hasAudio,
      objectUrl,
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  } finally {
    video.removeAttribute("src");
    video.load();
  }
}

export async function validateVideoFile(file: File): Promise<VideoMetadata> {
  validateFileBasic(file);

  const { kind, audio } = await inspectContainerAudio(file);
  if (kind === "unknown") {
    throw new VideoValidationError(
      "unreadable_file",
      "This file does not appear to be a valid MP4, MOV, or WebM video."
    );
  }

  if (audio === "no_audio") {
    throw new VideoValidationError(
      "no_audio",
      "This video has no audio track. Please upload a video with spoken audio."
    );
  }

  return probeVideoInBrowser(file, audio);
}
