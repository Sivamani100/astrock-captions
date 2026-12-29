import { create } from "zustand";
import type { Caption, LanguageCode, TranscriptionMode, Word } from "@/types/caption";

export const PROJECTS_STORAGE_KEY = "kaptions_projects_v1";

export type SavedProjectDraft = {
  id: string;
  name: string;
  duration: number;
  languageCode: LanguageCode;
  mode: TranscriptionMode;
  words: Word[];
  captions: Caption[];
  updatedAt: string;
  aspectLabel?: string;
  thumbnailDataUrl?: string;
};

type SaveDraftInput = {
  id?: string;
  name: string;
  duration: number;
  languageCode: LanguageCode;
  mode: TranscriptionMode;
  words: Word[];
  captions: Caption[];
  aspectLabel?: string;
  thumbnailDataUrl?: string;
};

function readProjectsFromStorage(): SavedProjectDraft[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedProjectDraft =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as SavedProjectDraft).id === "string" &&
        typeof (item as SavedProjectDraft).name === "string" &&
        Array.isArray((item as SavedProjectDraft).captions)
    );
  } catch {
    return [];
  }
}

function writeProjectsToStorage(drafts: SavedProjectDraft[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(drafts));
  } catch {
    // Strip older thumbnail data URLs first so captions & words never fail to persist on quota limits
    try {
      const prunedThumbs = drafts.map((d, idx) =>
        idx < 5 ? d : { ...d, thumbnailDataUrl: undefined }
      );
      window.localStorage.setItem(
        PROJECTS_STORAGE_KEY,
        JSON.stringify(prunedThumbs)
      );
    } catch {
      try {
        const textOnly = drafts.map((d) => ({
          ...d,
          thumbnailDataUrl: undefined,
        }));
        window.localStorage.setItem(
          PROJECTS_STORAGE_KEY,
          JSON.stringify(textOnly)
        );
      } catch {
        // Ignore storage quota errors gracefully
      }
    }
  }
}

type ProjectsState = {
  drafts: SavedProjectDraft[];
  hydrated: boolean;
  hydrate: () => void;
  saveDraft: (input: SaveDraftInput) => SavedProjectDraft;
  deleteDraft: (id: string) => void;
  clearAll: () => void;
  getDraftById: (id: string) => SavedProjectDraft | undefined;
};

export const useProjectsStore = create<ProjectsState>((set, get) => ({
  drafts: [],
  hydrated: false,

  hydrate: () => {
    const drafts = readProjectsFromStorage();
    set({ drafts, hydrated: true });
  },

  saveDraft: (input) => {
    const existing = get().hydrated ? get().drafts : readProjectsFromStorage();
    const id =
      input.id ??
      `draft_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const draft: SavedProjectDraft = {
      id,
      name: input.name,
      duration: input.duration,
      languageCode: input.languageCode,
      mode: input.mode,
      words: input.words,
      captions: input.captions,
      updatedAt: new Date().toISOString(),
      aspectLabel: input.aspectLabel,
      thumbnailDataUrl: input.thumbnailDataUrl,
    };
    const next = [draft, ...existing.filter((d) => d.id !== id)];
    writeProjectsToStorage(next);
    set({ drafts: next, hydrated: true });
    return draft;
  },

  deleteDraft: (id) => {
    const existing = get().hydrated ? get().drafts : readProjectsFromStorage();
    const next = existing.filter((d) => d.id !== id);
    writeProjectsToStorage(next);
    set({ drafts: next, hydrated: true });
  },

  clearAll: () => {
    writeProjectsToStorage([]);
    set({ drafts: [], hydrated: true });
  },

  getDraftById: (id) => {
    const list = get().hydrated ? get().drafts : readProjectsFromStorage();
    return list.find((d) => d.id === id);
  },
}));
