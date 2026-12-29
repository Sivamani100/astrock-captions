import { beforeEach, describe, expect, it } from "vitest";
import { HERO_SECONDS_SEQUENCE, LANGUAGE_GUIDES } from "@/content/languages";
import { PROJECTS_STORAGE_KEY, useProjectsStore } from "@/store/projectsStore";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key) {
      return store.get(key) ?? null;
    },
    key(index) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key) {
      store.delete(key);
    },
    setItem(key, value) {
      store.set(key, value);
    },
  };
}

describe("useProjectsStore", () => {
  beforeEach(() => {
    const mockStorage = createMemoryStorage();
    Object.defineProperty(globalThis, "window", {
      value: { localStorage: mockStorage },
      configurable: true,
    });
    useProjectsStore.setState({ drafts: [], hydrated: false });
  });

  it("saves, reads, deletes, and clears local caption drafts", () => {
    const saved = useProjectsStore.getState().saveDraft({
      name: "demo.mp4",
      duration: 12.5,
      languageCode: "te-IN",
      mode: "translit",
      words: [{ id: "w1", text: "Hello", start: 0.2, end: 0.6 }],
      captions: [
        {
          id: "c1",
          start: 0.2,
          end: 0.6,
          words: [{ id: "w1", text: "Hello", start: 0.2, end: 0.6 }],
        },
      ],
    });

    expect(saved.name).toBe("demo.mp4");
    expect(useProjectsStore.getState().drafts).toHaveLength(1);
    expect(
      globalThis.window.localStorage.getItem(PROJECTS_STORAGE_KEY)
    ).toContain("demo.mp4");

    useProjectsStore.getState().deleteDraft(saved.id);
    expect(useProjectsStore.getState().drafts).toHaveLength(0);

    useProjectsStore.getState().saveDraft({
      name: "second.mp4",
      duration: 4,
      languageCode: "en-IN",
      mode: "transcribe",
      words: [],
      captions: [],
    });
    useProjectsStore.getState().clearAll();
    expect(useProjectsStore.getState().drafts).toHaveLength(0);
  });

  it("updates existing auto-saved project drafts in place without duplicates and validates 23 languages", () => {
    const first = useProjectsStore.getState().saveDraft({
      name: "clip.mp4",
      duration: 18,
      languageCode: "hi-IN",
      mode: "translit",
      words: [],
      captions: [],
    });

    const updated = useProjectsStore.getState().saveDraft({
      id: first.id,
      name: "clip.mp4",
      duration: 18,
      languageCode: "hi-IN",
      mode: "translit",
      words: [{ id: "w1", text: "Namaste", start: 0.1, end: 0.5 }],
      captions: [
        {
          id: "c1",
          start: 0.1,
          end: 0.5,
          words: [{ id: "w1", text: "Namaste", start: 0.1, end: 0.5 }],
        },
      ],
    });

    expect(updated.id).toBe(first.id);
    expect(useProjectsStore.getState().drafts).toHaveLength(1);
    expect(useProjectsStore.getState().drafts[0]?.captions).toHaveLength(1);

    expect(LANGUAGE_GUIDES).toHaveLength(23);
    expect(HERO_SECONDS_SEQUENCE[0]?.slug).toBe("english");
    expect(HERO_SECONDS_SEQUENCE[1]?.slug).toBe("telugu");
    expect(HERO_SECONDS_SEQUENCE[2]?.slug).toBe("english");
    expect(HERO_SECONDS_SEQUENCE[3]?.slug).toBe("hindi");
  });
});
