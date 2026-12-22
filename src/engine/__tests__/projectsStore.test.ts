import { beforeEach, describe, expect, it } from "vitest";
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
});
