import { create } from "zustand";
import { DEFAULT_GROUPING_CONFIG, DEFAULT_STYLE_CONFIG } from "@/config/limits";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Json } from "@/lib/supabase/database.types";
import type { Caption, LanguageCode, TranscriptionMode, Word } from "@/types/caption";

export const PROJECTS_STORAGE_KEY = "captio_projects_v1";

export type SavedProjectDraft = {
  id: string;
  name: string;
  duration: number;
  languageCode: LanguageCode;
  mode: TranscriptionMode;
  words: Word[];
  captions: Caption[];
  updatedAt: string;
  source?: "local" | "cloud";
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

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
    // Ignore storage quota errors gracefully
  }
}

async function persistDraftToSupabase(draft: SavedProjectDraft): Promise<string | null> {
  if (typeof window === "undefined" || !isSupabaseConfigured()) return null;
  try {
    const supabase = createClient();
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) return null;

    const payload = {
      user_id: userId,
      title: draft.name.replace(/\.[^.]+$/, ""),
      source_filename: draft.name,
      duration_seconds: Number(draft.duration.toFixed(3)),
      aspect_ratio: draft.aspectLabel ?? null,
      language_code: draft.languageCode,
      mode: draft.mode,
      style_config: DEFAULT_STYLE_CONFIG as unknown as NonNullable<Json>,
      grouping_config: DEFAULT_GROUPING_CONFIG as unknown as NonNullable<Json>,
      words: draft.words as unknown as NonNullable<Json>,
      captions: draft.captions as unknown as NonNullable<Json>,
      word_count: draft.words.length,
      caption_count: draft.captions.length,
    };

    if (UUID_REGEX.test(draft.id)) {
      const { error } = await supabase
        .from("projects")
        .update(payload)
        .eq("id", draft.id)
        .eq("user_id", userId);
      if (!error) return draft.id;
    }

    const { data, error } = await supabase
      .from("projects")
      .insert(payload)
      .select("id")
      .single();
    if (!error && data?.id) {
      return data.id;
    }
    return null;
  } catch {
    return null;
  }
}

type ProjectsState = {
  drafts: SavedProjectDraft[];
  hydrated: boolean;
  syncingCloud: boolean;
  cloudSynced: boolean;
  hydrate: () => void;
  syncFromSupabase: () => Promise<void>;
  saveDraft: (input: SaveDraftInput) => SavedProjectDraft;
  deleteDraft: (id: string) => void;
  clearAll: () => void;
  getDraftById: (id: string) => SavedProjectDraft | undefined;
};

export const useProjectsStore = create<ProjectsState>((set, get) => ({
  drafts: [],
  hydrated: false,
  syncingCloud: false,
  cloudSynced: false,

  hydrate: () => {
    const drafts = readProjectsFromStorage();
    set({ drafts, hydrated: true });
  },

  syncFromSupabase: async () => {
    if (typeof window === "undefined" || !isSupabaseConfigured()) return;
    set({ syncingCloud: true });
    try {
      const supabase = createClient();
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) {
        set({ syncingCloud: false, cloudSynced: false });
        return;
      }

      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("user_id", userId)
        .is("deleted_at", null)
        .order("updated_at", { ascending: false })
        .limit(30);

      if (error || !data) {
        set({ syncingCloud: false });
        return;
      }

      const cloudDrafts: SavedProjectDraft[] = data.map((row) => ({
        id: row.id,
        name: row.source_filename,
        duration: Number(row.duration_seconds) || 0,
        languageCode: row.language_code as LanguageCode,
        mode: row.mode as TranscriptionMode,
        words: Array.isArray(row.words) ? (row.words as unknown as Word[]) : [],
        captions: Array.isArray(row.captions)
          ? (row.captions as unknown as Caption[])
          : [],
        updatedAt: row.updated_at,
        source: "cloud",
        aspectLabel: row.aspect_ratio ?? undefined,
      }));

      const localOnly = readProjectsFromStorage().filter(
        (d) => !UUID_REGEX.test(d.id) && !cloudDrafts.some((c) => c.name === d.name && c.captions.length === d.captions.length)
      );

      const merged = [...cloudDrafts, ...localOnly].slice(0, 30);
      writeProjectsToStorage(merged);
      set({
        drafts: merged,
        hydrated: true,
        syncingCloud: false,
        cloudSynced: true,
      });
    } catch {
      set({ syncingCloud: false });
    }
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
      source: UUID_REGEX.test(id) ? "cloud" : "local",
      aspectLabel: input.aspectLabel,
      thumbnailDataUrl: input.thumbnailDataUrl,
    };
    const next = [draft, ...existing.filter((d) => d.id !== id)].slice(0, 30);
    writeProjectsToStorage(next);
    set({ drafts: next, hydrated: true });

    // Background cloud persistence when authenticated
    void persistDraftToSupabase(draft).then((cloudId) => {
      if (cloudId && cloudId !== draft.id) {
        const current = get().drafts;
        const upgraded = current.map((d) =>
          d.id === draft.id ? { ...d, id: cloudId, source: "cloud" as const } : d
        );
        writeProjectsToStorage(upgraded);
        set({ drafts: upgraded });
      }
    });

    return draft;
  },

  deleteDraft: (id) => {
    const existing = get().hydrated ? get().drafts : readProjectsFromStorage();
    const next = existing.filter((d) => d.id !== id);
    writeProjectsToStorage(next);
    set({ drafts: next, hydrated: true });

    if (typeof window !== "undefined" && UUID_REGEX.test(id) && isSupabaseConfigured()) {
      const supabase = createClient();
      void supabase.from("projects").delete().eq("id", id);
    }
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
