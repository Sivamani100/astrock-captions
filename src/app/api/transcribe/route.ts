import { NextResponse } from "next/server";
import { z } from "zod";
import {
  CHUNK_HARD_LIMIT_SECONDS,
  MAX_CHUNK_UPLOAD_BYTES,
  MAX_KEYTERM_LENGTH,
  MAX_KEYTERMS,
} from "@/config/limits";
import {
  checkRateLimit,
  getClientIp,
  isValidRiffWave,
} from "@/lib/security";
import type { LanguageCode, TranscriptionMode } from "@/types/caption";

export const runtime = "nodejs";

const SARVAM_STT_URL = "https://api.sarvam.ai/speech-to-text";

const ModeSchema = z.enum(["translit", "codemix", "transcribe"]);
const LanguageSchema = z.enum([
  "unknown",
  "te-IN",
  "hi-IN",
  "ta-IN",
  "en-IN",
  "kn-IN",
  "ml-IN",
  "mr-IN",
  "bn-IN",
  "gu-IN",
  "pa-IN",
  "od-IN",
  "as-IN",
  "ur-IN",
  "ne-IN",
  "kok-IN",
  "ks-IN",
  "sd-IN",
  "sa-IN",
  "sat-IN",
  "mni-IN",
  "brx-IN",
  "mai-IN",
  "doi-IN",
]);
const KeytermsArraySchema = z
  .array(
    z
      .string()
      .trim()
      .min(1, "Keyterms cannot be empty.")
      .max(
        MAX_KEYTERM_LENGTH,
        `Each keyterm must be at most ${MAX_KEYTERM_LENGTH} characters.`
      )
  )
  .max(MAX_KEYTERMS, `At most ${MAX_KEYTERMS} keyterms are allowed.`);

const SarvamWordSchema = z.object({
  text: z.string(),
  start: z.number().finite().nullable(),
  end: z.number().finite().nullable(),
});

const SarvamSuccessSchema = z.object({
  request_id: z.string().nullable().optional(),
  transcript: z.string(),
  language_code: z.string().nullable().optional(),
  language_probability: z.number().nullable().optional(),
  words: z.array(SarvamWordSchema).optional(),
});

const SarvamErrorSchema = z.object({
  error: z
    .object({
      message: z.string().optional(),
      code: z.string().optional(),
      request_id: z.string().nullable().optional(),
    })
    .optional(),
  detail: z.string().optional(),
});

function readWavDurationSeconds(bytes: Uint8Array): number | null {
  if (bytes.byteLength < 44) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = (offset: number) =>
    String.fromCharCode(
      bytes[offset] ?? 0,
      bytes[offset + 1] ?? 0,
      bytes[offset + 2] ?? 0,
      bytes[offset + 3] ?? 0
    );
  if (tag(0) !== "RIFF" || tag(8) !== "WAVE") return null;

  let byteRate = 0;
  let dataSize = 0;
  let offset = 12;

  while (offset + 8 <= bytes.byteLength) {
    const id = tag(offset);
    const size = view.getUint32(offset + 4, true);
    const payload = offset + 8;
    if (id === "fmt " && payload + 12 <= bytes.byteLength) {
      byteRate = view.getUint32(payload + 8, true);
    } else if (id === "data") {
      dataSize = Math.min(size, bytes.byteLength - payload);
      break;
    }
    offset = payload + size + (size % 2);
  }

  if (byteRate <= 0 || dataSize <= 0) return null;
  return dataSize / byteRate;
}

const MOCK_SENTENCES: Record<
  TranscriptionMode,
  Partial<Record<LanguageCode, string[][]>>
> = {
  translit: {
    unknown: [
      ["Ee", "video", "lo", "manam", "telugu", "mariyu", "English", "caption", "sync", "chuddam."],
      ["Word", "timing", "correct", "ga", "undali", "mariyu", "canvas", "lo", "smooth", "ga", "kanipinchali."],
    ],
    "te-IN": [
      ["Namaskaram,", "ee", "video", "lo", "telugu", "captions", "ela", "work", "avutayo", "chuddam."],
      ["Prati", "padam", "time", "ki", "sarigga", "highlight", "avuthundi", "ippudu."],
    ],
    "hi-IN": [
      ["Namaste,", "aaj", "hum", "video", "captions", "ka", "timing", "check", "kar", "rahe", "hain."],
      ["Har", "ek", "shabd", "bilkul", "sahi", "samay", "par", "highlight", "hoga."],
    ],
    "ta-IN": [
      ["Vanakkam,", "indha", "video", "la", "Tamil", "captions", "eppadi", "sync", "aagudhu", "paarkalam."],
      ["Ovvoru", "vaarthaiyum", "correct", "time", "la", "highlight", "aagum."],
    ],
    "en-IN": [
      ["Welcome", "to", "the", "video", "caption", "engine", "demo", "in", "Indian", "English."],
      ["Every", "word", "appears", "in", "sync", "with", "the", "spoken", "audio", "track."],
    ],
    "kn-IN": [
      ["Namaskara,", "ee", "video", "dalli", "Kannada", "captions", "sync", "naavu", "nodona."],
      ["Prati", "pada", "correct", "samayakke", "highlight", "aaguttade."],
    ],
    "ml-IN": [
      ["Namaskaram,", "ee", "videoyil", "Malayalam", "captions", "sync", "nokkam."],
      ["Ella", "vakkukalum", "krithya", "samayathu", "highlight", "aakum."],
    ],
    "mr-IN": [
      ["Namaskar,", "ya", "video", "madhe", "Marathi", "captions", "sync", "kase", "kaam", "kartaat", "pahuya."],
      ["Pratyek", "shabd", "barobar", "velavar", "highlight", "hoto."],
    ],
    "bn-IN": [
      ["Nomoshkar,", "ei", "video", "te", "Bangla", "captions", "kivabe", "sync", "hoy", "dekhun."],
      ["Protiti", "shobdo", "ekdom", "sothik", "somoye", "highlight", "hobe."],
    ],
    "gu-IN": [
      ["Namaste,", "aa", "video", "ma", "Gujarati", "captions", "kevi", "rite", "sync", "thay", "che", "joiye."],
      ["Darek", "shabd", "ekdam", "sacha", "samaye", "highlight", "thashe."],
    ],
    "pa-IN": [
      ["Sat", "Sri", "Akal,", "es", "video", "vich", "Punjabi", "captions", "sync", "dekho."],
      ["Har", "lafz", "bilkul", "sahi", "samay", "te", "highlight", "hovega."],
    ],
    "od-IN": [
      ["Namaskar,", "ei", "video", "re", "Odia", "captions", "sync", "dekhiba."],
      ["Prati", "shabda", "sathik", "samayare", "highlight", "haba."],
    ],
    "as-IN": [
      ["Nomoskar,", "ei", "video", "tut", "Axomiya", "captions", "sync", "saok."],
      ["Proti", "xobdo", "thik", "xomoyot", "highlight", "hobo."],
    ],
    "ur-IN": [
      ["Assalamu", "Alaikum,", "is", "video", "mein", "Urdu", "captions", "sync", "dekhein."],
      ["Har", "lafz", "bilkul", "durust", "waqt", "par", "highlight", "hoga."],
    ],
    "ne-IN": [
      ["Namaste,", "yo", "video", "ma", "Nepali", "captions", "sync", "herau."],
      ["Pratyek", "shabd", "thik", "samayama", "highlight", "hunchha."],
    ],
  },
  codemix: {
    unknown: [
      ["ఈ", "video", "లో", "మనం", "Telugu", "and", "English", "captions", "check", "చేద్దాం."],
      ["ప్రతి", "word", "timing", "correct", "గా", "canvas", "మీద", "highlight", "అవుతుంది."],
    ],
    "te-IN": [
      ["ఈ", "video", "లో", "మనం", "Telugu", "and", "English", "captions", "check", "చేద్దాం."],
      ["ప్రతి", "word", "timing", "correct", "గా", "highlight", "అవుతుంది."],
    ],
    "hi-IN": [
      ["इस", "video", "में", "हम", "Hindi", "और", "English", "captions", "check", "करेंगे।"],
      ["हर", "word", "का", "timing", "बिल्कुल", "perfect", "होगा।"],
    ],
    "ta-IN": [
      ["இந்த", "video", "வில்", "நாம்", "Tamil", "மற்றும்", "English", "captions", "பார்க்கலாம்."],
      ["ஒவ்வொரு", "word", "timing", "சரியாக", "sync", "ஆகும்."],
    ],
    "en-IN": [
      ["Welcome", "to", "the", "video", "caption", "engine", "demo", "in", "Indian", "English."],
      ["Every", "word", "appears", "in", "sync", "with", "the", "spoken", "audio", "track."],
    ],
    "kn-IN": [
      ["ಈ", "video", "ದಲ್ಲಿ", "Kannada", "ಮತ್ತು", "English", "captions", "perfect", "sync", "ನೋಡೋಣ."],
      ["ಪ್ರತಿ", "word", "ಸರಿಯಾದ", "time", "ನಲ್ಲಿ", "highlight", "ಆಗುತ್ತದೆ."],
    ],
    "ml-IN": [
      ["ഈ", "video", "യിൽ", "Malayalam", "ആൻഡ്", "English", "captions", "clean", "sync", "കാണാം."],
      ["എല്ലാ", "word", "ഉം", "exact", "timing", "ൽ", "വരും."],
    ],
    "mr-IN": [
      ["या", "video", "मध्ये", "Marathi", "आणि", "English", "captions", "perfect", "sync", "बघूया."],
      ["प्रत्येक", "word", "अचूक", "time", "वर", "highlight", "होतो."],
    ],
    "bn-IN": [
      ["এই", "video", "তে", "Bangla", "এবং", "English", "captions", "perfect", "sync", "হবে।"],
      ["প্রতিটি", "word", "সঠিক", "time", "এ", "highlight", "হবে।"],
    ],
    "gu-IN": [
      ["આ", "video", "માં", "Gujarati", "અને", "English", "captions", "perfect", "sync", "જુઓ."],
      ["દરેક", "word", "સાચા", "time", "પર", "highlight", "થશે."],
    ],
    "pa-IN": [
      ["ਇਸ", "video", "ਵਿੱਚ", "Punjabi", "ਅਤੇ", "English", "captions", "sync", "ਵੇਖੋ।"],
      ["ਹਰ", "word", "ਸਹੀ", "time", "ਤੇ", "highlight", "ਹੋਵੇਗਾ।"],
    ],
    "od-IN": [
      ["ଏହି", "video", "ରେ", "Odia", "ଏବଂ", "English", "captions", "clean", "sync", "ଦେଖନ୍ତୁ।"],
      ["ପ୍ରତି", "word", "ସଠିକ୍", "time", "ରେ", "ଆସିବ।"],
    ],
    "as-IN": [
      ["এই", "video", "টোত", "Assamese", "আৰু", "English", "captions", "clean", "sync", "চাওক।"],
      ["প্ৰতিটো", "word", "সঠিক", "time", "ত", "আহিব।"],
    ],
    "ur-IN": [
      ["اس", "video", "میں", "Urdu", "اور", "English", "captions", "perfect", "sync", "دیکھیں۔"],
      ["ہر", "word", "صحیح", "time", "پر", "highlight", "ہوگا۔"],
    ],
  },
  transcribe: {
    unknown: [
      ["ఈ", "వీడియోలో", "మనం", "తెలుగు", "మరియు", "ఇంగ్లీష్", "క్యాప్షన్స్", "చూద్దాం."],
      ["ప్రతి", "పదం", "సరైన", "సమయంలో", "హైలైట్", "అవుతుంది."],
    ],
    "te-IN": [
      ["నమస్కారం,", "ఈ", "వీడియోలో", "తెలుగు", "క్యాప్షన్స్", "ఎలా", "పని", "చేస్తాయో", "చూద్దాం."],
      ["ప్రతి", "పదం", "సరైన", "సమయంలో", "స్క్రీన్", "మీద", "కనిపిస్తుంది."],
    ],
    "hi-IN": [
      ["नमस्ते,", "आज", "हम", "वीडियो", "कैप्शन", "का", "समय", "जांच", "रहे", "हैं।"],
      ["हर", "एक", "शब्द", "सही", "समय", "पर", "दिखाई", "देगा।"],
    ],
    "ta-IN": [
      ["வணக்கம்,", "இந்த", "வீடியோவில்", "தமிழ்", "வசனங்கள்", "எப்படி", "இயங்குகின்றன", "என்று", "பார்ப்போம்."],
      ["ஒவ்வொரு", "வார்த்தையும்", "சரியான", "நேரத்தில்", "தோன்றும்."],
    ],
    "en-IN": [
      ["Welcome", "to", "the", "video", "caption", "engine", "demo", "in", "Indian", "English."],
      ["Every", "word", "appears", "in", "sync", "with", "the", "spoken", "audio", "track."],
    ],
    "kn-IN": [
      ["ನಮಸ್ಕಾರ,", "ಈ", "ವೀಡಿಯೊದಲ್ಲಿ", "ಕನ್ನಡ", "ಶೀರ್ಷಿಕೆಗಳು", "ಹೇಗೆ", "ಕೆಲಸ", "ಮಾಡುತ್ತವೆ", "ನೋಡೋಣ."],
      ["ಪ್ರತಿ", "ಪದವು", "ಸರಿಯಾದ", "ಸಮಯಕ್ಕೆ", "ಹೈಲೈಟ್", "ಆಗುತ್ತದೆ."],
    ],
    "ml-IN": [
      ["നമസ്കാരം,", "ഈ", "വീഡിയോയിൽ", "മലയാളം", "അടിക്കുറിപ്പുകൾ", "കൃത്യമായി", "കാണാം."],
      ["ഓരോ", "വാക്കും", "കൃത്യസമയത്ത്", "സ്ക്രീനിൽ", "തെളിയും."],
    ],
    "mr-IN": [
      ["नमस्कार,", "या", "व्हिडिओमध्ये", "मराठी", "कॅप्शन", "कसे", "दिसतात", "ते", "पाहूया."],
      ["प्रत्येक", "शब्द", "अचूक", "वेळेवर", "दिसतो."],
    ],
    "bn-IN": [
      ["নমস্কার,", "এই", "ভিডিওতে", "বাংলা", "ক্যাপশন", "কীভাবে", "কাজ", "করে", "দেখুন।"],
      ["প্রতিটি", "শব্দ", "সঠিক", "সময়ে", "হাইলাইট", "হবে।"],
    ],
    "gu-IN": [
      ["નમસ્તે,", "આ", "વીડિયોમાં", "ગુજરાતી", "કૅપ્શન", "કેવી", "રીતે", "ચાલે", "છે", "તે", "જુઓ."],
      ["દરેક", "શબ્દ", "સાચા", "સમયે", "દેખાશે."],
    ],
    "pa-IN": [
      ["ਸਤ", "ਸ੍ਰੀ", "ਅਕਾਲ,", "ਇਸ", "ਵੀਡੀਓ", "ਵਿੱਚ", "ਪੰਜਾਬੀ", "ਕੈਪਸ਼ਨ", "ਵੇਖੋ।"],
      ["ਹਰ", "ਸ਼ਬਦ", "ਸਹੀ", "ਸਮੇਂ", "ਤੇ", "ਦਿਖਾਈ", "ਦੇਵੇਗਾ।"],
    ],
    "od-IN": [
      ["ନମସ୍କାର,", "ଏହି", "ଭିଡିଓରେ", "ଓଡ଼ିଆ", "କ୍ୟାପସନ୍", "କିପରି", "କାମ", "କରେ", "ଦେଖନ୍ତୁ।"],
      ["ପ୍ରତିଟି", "ଶବ୍ଦ", "ସଠିକ୍", "ସମୟରେ", "ଦେଖାଯିବ।"],
    ],
    "as-IN": [
      ["নমস্কাৰ,", "এই", "ভিডিঅ’টোত", "অসমীয়া", "কেপচন", "কেনেকৈ", "কাম", "কৰে", "চাওক।"],
      ["প্ৰতিটো", "শব্দ", "সঠিক", "সময়ত", "দেখা", "যাব।"],
    ],
    "ur-IN": [
      ["السلام", "علیکم،", "اس", "ویڈیو", "میں", "اردو", "کیپشنز", "ملاحظہ", "کریں۔"],
      ["ہر", "لفظ", "بالکل", "صحیح", "وقت", "پر", "نمایاں", "ہوگا۔"],
    ],
  },
};

function buildMockTranscription(options: {
  chunkIndex: number;
  durationSeconds: number;
  mode: TranscriptionMode;
  languageCode: LanguageCode;
  keyterms: string[];
}) {
  const { chunkIndex, durationSeconds, mode, languageCode, keyterms } = options;
  const modeBanks = MOCK_SENTENCES[mode];
  const banks = modeBanks[languageCode] ?? modeBanks.unknown ?? [["Caption", "sync", "test."]];
  const baseWords = [...(banks[chunkIndex % banks.length] ?? banks[0] ?? [])];
  if (keyterms.length > 0 && chunkIndex === 0) {
    const firstTerm = keyterms[0];
    if (firstTerm) {
      baseWords.splice(Math.min(2, baseWords.length), 0, firstTerm);
    }
  }

  const safeDur = Math.max(0.5, Math.min(CHUNK_HARD_LIMIT_SECONDS, durationSeconds));
  const lead = Math.min(0.25, safeDur * 0.08);
  const trail = Math.min(0.25, safeDur * 0.08);
  const usable = Math.max(0.3, safeDur - lead - trail);

  // Distribute words across [lead, safeDur - trail] leaving a realistic mid-chunk pause
  const wordsCount = Math.max(1, baseWords.length);
  const midIdx = Math.floor(wordsCount / 2);
  const pauseBudget = wordsCount > 4 && usable > 2.0 ? 0.65 : 0;
  const wordSpan = (usable - pauseBudget) / wordsCount;

  const words: Array<{ text: string; start: number; end: number }> = [];
  let cursor = lead;

  for (let i = 0; i < wordsCount; i++) {
    if (i === midIdx && pauseBudget > 0) {
      cursor += pauseBudget;
    }
    const start = Number(cursor.toFixed(3));
    const talkPortion = Math.max(0.08, wordSpan * 0.85);
    const end = Number(Math.min(safeDur - 0.02, start + talkPortion).toFixed(3));
    if (end > start) {
      words.push({
        text: baseWords[i] ?? "word",
        start,
        end,
      });
    }
    cursor += wordSpan;
  }

  const resolvedLanguage = languageCode === "unknown" ? "te-IN" : languageCode;

  return {
    mock: true,
    request_id: `mock_chunk_${chunkIndex}_${Date.now()}`,
    transcript: words.map((w) => w.text).join(" "),
    language_code: resolvedLanguage,
    words,
  };
}

function isRetryableStatus(status: number, code?: string): boolean {
  if (code === "seat_budget_exhausted_error") return false;
  return status === 429 || status === 500 || status === 502 || status === 503;
}

function formatFriendlyUpstreamError(
  status: number,
  message: string,
  code?: string
): string {
  if (status === 403 || code === "invalid_api_key_error") {
    return "Sarvam API authentication failed (403). Check SARVAM_API_KEY in .env.local.";
  }
  if (status === 402 || code === "insufficient_quota_error") {
    return "Sarvam account credits are exhausted (402). Add credits in Sarvam Billing to continue.";
  }
  if (code === "seat_budget_exhausted_error") {
    return "Sarvam seat spend budget exhausted (429). Top up or raise the seat budget.";
  }
  if (status === 429) {
    return `Sarvam rate limit reached (429): ${message}`;
  }
  return message || `Sarvam API error (HTTP ${status}).`;
}

export async function GET() {
  const mockMode = process.env.MOCK_STT === "true";
  const apiKeyConfigured = Boolean(process.env.SARVAM_API_KEY?.trim());
  return NextResponse.json({
    mockMode,
    apiKeyConfigured,
  });
}

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "invalid_request_error",
          message: "Expected multipart/form-data request body.",
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  const fileEntry = formData.get("file");
  if (!(fileEntry instanceof Blob)) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_request_error",
          message: "Audio file field 'file' is required.",
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  if (fileEntry.size <= 0) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_request_error",
          message: "Audio chunk file is empty.",
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  if (fileEntry.size > MAX_CHUNK_UPLOAD_BYTES) {
    return NextResponse.json(
      {
        error: {
          code: "payload_too_large",
          message: `Audio chunk exceeds maximum upload size of ${Math.round(
            MAX_CHUNK_UPLOAD_BYTES / (1024 * 1024)
          )} MB.`,
          retryable: false,
        },
      },
      { status: 413 }
    );
  }

  const modeRaw = formData.get("mode");
  const modeResult = ModeSchema.safeParse(
    typeof modeRaw === "string" && modeRaw.length > 0 ? modeRaw : "translit"
  );
  if (!modeResult.success) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_request_error",
          message: "Invalid mode. Allowed values: translit, codemix, transcribe.",
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  const langRaw = formData.get("language_code");
  const langResult = LanguageSchema.safeParse(
    typeof langRaw === "string" && langRaw.length > 0 ? langRaw : "unknown"
  );
  if (!langResult.success) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_request_error",
          message:
            "Unsupported language_code. Please pick Auto or one of the 23 supported Sarvam languages.",
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  let parsedKeyterms: string[] = [];
  const keytermsRaw = formData.get("keyterms");
  if (typeof keytermsRaw === "string" && keytermsRaw.trim().length > 0) {
    let decoded: unknown;
    try {
      decoded = JSON.parse(keytermsRaw);
    } catch {
      return NextResponse.json(
        {
          error: {
            code: "invalid_request_error",
            message: "Field 'keyterms' must be a valid JSON array of strings.",
            retryable: false,
          },
        },
        { status: 400 }
      );
    }
    const keytermsResult = KeytermsArraySchema.safeParse(decoded);
    if (!keytermsResult.success) {
      return NextResponse.json(
        {
          error: {
            code: "invalid_request_error",
            message:
              keytermsResult.error.issues[0]?.message ?? "Invalid keyterms.",
            retryable: false,
          },
        },
        { status: 400 }
      );
    }
    parsedKeyterms = keytermsResult.data;
  }

  const audioArrayBuffer = await fileEntry.arrayBuffer();
  const audioBytes = new Uint8Array(audioArrayBuffer);
  if (!isValidRiffWave(audioBytes)) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_audio_header",
          message:
            "Uploaded file does not have a valid RIFF/WAVE PCM header.",
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  const wavDuration = readWavDurationSeconds(audioBytes);
  if (wavDuration === null || wavDuration <= 0) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_audio_header",
          message:
            "Audio chunk WAV header is malformed or has zero playable audio bytes.",
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  if (wavDuration >= CHUNK_HARD_LIMIT_SECONDS) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_request_error",
          message: `Audio chunk duration (${wavDuration.toFixed(
            2
          )}s) must be under ${CHUNK_HARD_LIMIT_SECONDS}s for Sarvam REST API.`,
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  const chunkIndexRaw = formData.get("chunk_index");
  const chunkIndex =
    typeof chunkIndexRaw === "string" && /^\d+$/.test(chunkIndexRaw)
      ? Number.parseInt(chunkIndexRaw, 10)
      : 0;

  const rateCheck = checkRateLimit({
    key: `stt:ip:${getClientIp(request)}`,
    maxRequests: 300,
    windowMs: 60_000,
  });
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: {
          code: "rate_limited",
          message: "Too many transcription requests at once. Please wait a moment and retry.",
          retryable: true,
        },
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateCheck.retryAfterSeconds) },
      }
    );
  }

  if (process.env.MOCK_STT === "true") {
    const durationHintRaw = formData.get("chunk_duration");
    const parsedHint =
      typeof durationHintRaw === "string" ? Number.parseFloat(durationHintRaw) : NaN;
    const durationSeconds =
      wavDuration ?? (Number.isFinite(parsedHint) && parsedHint > 0 ? parsedHint : 6);

    return NextResponse.json(
      buildMockTranscription({
        chunkIndex,
        durationSeconds,
        mode: modeResult.data,
        languageCode: langResult.data,
        keyterms: parsedKeyterms,
      })
    );
  }

  const apiKey = process.env.SARVAM_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error: {
          code: "missing_api_key",
          message:
            "SARVAM_API_KEY is not set in .env.local (or enable MOCK_STT=true for local mock testing).",
          retryable: false,
        },
      },
      { status: 500 }
    );
  }

  const outboundForm = new FormData();
  outboundForm.append(
    "file",
    new Blob([audioArrayBuffer], { type: "audio/wav" }),
    "chunk.wav"
  );
  outboundForm.append("model", "saaras:v4");
  outboundForm.append("mode", modeResult.data);
  outboundForm.append("language_code", langResult.data);
  outboundForm.append("timestamp_granularity", "word");
  if (parsedKeyterms.length > 0) {
    outboundForm.append("keyterms", JSON.stringify(parsedKeyterms));
  }

  let upstreamRes: Response;
  try {
    upstreamRes = await fetch(SARVAM_STT_URL, {
      method: "POST",
      headers: {
        "api-subscription-key": apiKey,
      },
      body: outboundForm,
      signal: request.signal,
    });
  } catch (err) {
    if (request.signal.aborted) {
      return NextResponse.json(
        {
          error: {
            code: "aborted",
            message: "Transcription request aborted.",
            retryable: false,
          },
        },
        { status: 499 }
      );
    }
    return NextResponse.json(
      {
        error: {
          code: "upstream_network_error",
          message:
            err instanceof Error
              ? `Network error contacting Sarvam API: ${err.message}`
              : "Network error contacting Sarvam API.",
          retryable: true,
        },
      },
      { status: 502 }
    );
  }

  let rawJson: unknown;
  try {
    rawJson = await upstreamRes.json();
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "invalid_upstream_response",
          message: `Sarvam API returned non-JSON response (HTTP ${upstreamRes.status}).`,
          retryable: upstreamRes.status >= 500,
        },
      },
      { status: upstreamRes.status >= 500 ? upstreamRes.status : 502 }
    );
  }

  if (!upstreamRes.ok) {
    const parsedErr = SarvamErrorSchema.safeParse(rawJson);
    const code = parsedErr.success ? parsedErr.data.error?.code : undefined;
    const rawMsg = parsedErr.success
      ? parsedErr.data.error?.message ?? parsedErr.data.detail ?? ""
      : "";
    const requestId = parsedErr.success
      ? parsedErr.data.error?.request_id ?? null
      : null;

    const retryAfter = upstreamRes.headers.get("retry-after");
    const headers = new Headers();
    if (retryAfter) {
      headers.set("Retry-After", retryAfter);
    }

    return NextResponse.json(
      {
        error: {
          code: code ?? `http_${upstreamRes.status}`,
          message: formatFriendlyUpstreamError(upstreamRes.status, rawMsg, code),
          requestId,
          retryable: isRetryableStatus(upstreamRes.status, code),
        },
      },
      { status: upstreamRes.status, headers }
    );
  }

  const parsedSuccess = SarvamSuccessSchema.safeParse(rawJson);
  if (!parsedSuccess.success) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_upstream_schema",
          message: "Sarvam API response did not match the expected schema.",
          retryable: false,
        },
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    mock: false,
    request_id: parsedSuccess.data.request_id ?? null,
    transcript: parsedSuccess.data.transcript,
    language_code: parsedSuccess.data.language_code ?? null,
    words: parsedSuccess.data.words ?? [],
  });
}
