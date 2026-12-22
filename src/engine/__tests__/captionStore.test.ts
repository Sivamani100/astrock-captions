import { beforeEach, describe, expect, it } from "vitest";
import { groupWordsIntoCaptions } from "@/engine/groupCaptions";
import { useCaptionStore } from "@/store/captionStore";
import type { Word } from "@/types/caption";

function seedWords(words: Word[]) {
  const store = useCaptionStore.getState();
  const captions = groupWordsIntoCaptions(words, store.grouping);
  useCaptionStore.setState({
    words,
    captions,
    forcedSplits: new Set(),
    forcedJoins: new Set(),
    stage: "ready",
  });
}

describe("captionStore editing invariants", () => {
  beforeEach(() => {
    useCaptionStore.getState().resetAll();
  });

  it("preserves timings on word text edits, additions, and deletions", () => {
    seedWords([
      { id: "w_0", text: "hello", start: 0.2, end: 0.6 },
      { id: "w_1", text: "world", start: 0.8, end: 1.2 },
      { id: "w_2", text: "friend", start: 2.2, end: 2.7 },
    ]);

    useCaptionStore.getState().editWordText("w_1", "Telugu");
    expect(useCaptionStore.getState().words[1]).toEqual({
      id: "w_1",
      text: "Telugu",
      start: 0.8,
      end: 1.2,
    });

    const addRes = useCaptionStore.getState().addWordAfter("w_1", "bro");
    expect(addRes.ok).toBe(true);
    const wordsAfterAdd = useCaptionStore.getState().words;
    expect(wordsAfterAdd.map((w) => w.text)).toEqual([
      "hello",
      "Telugu",
      "bro",
      "friend",
    ]);
    // Original timings remain completely unchanged
    expect(wordsAfterAdd[0]).toMatchObject({ start: 0.2, end: 0.6 });
    expect(wordsAfterAdd[1]).toMatchObject({ start: 0.8, end: 1.2 });
    expect(wordsAfterAdd[3]).toMatchObject({ start: 2.2, end: 2.7 });
    expect(wordsAfterAdd[2]!.start).toBe(1.2);
    expect(wordsAfterAdd[2]!.end).toBeLessThanOrEqual(2.2);

    useCaptionStore.getState().deleteWord("w_0");
    const wordsAfterDelete = useCaptionStore.getState().words;
    expect(wordsAfterDelete.find((w) => w.id === "w_1")).toMatchObject({
      start: 0.8,
      end: 1.2,
    });
  });

  it("keeps manual splits/merges across style changes and warns before grouping reset", () => {
    seedWords([
      { id: "w_0", text: "one", start: 0.0, end: 0.3 },
      { id: "w_1", text: "two", start: 0.35, end: 0.6 },
      { id: "w_2", text: "three", start: 1.8, end: 2.1 },
    ]);

    // Initially 2 captions due to 1.2s pause
    expect(useCaptionStore.getState().captions).toHaveLength(2);

    // Split caption 0 at w_1 -> 3 captions
    useCaptionStore.getState().splitCaptionAtWord("w_1");
    expect(useCaptionStore.getState().captions).toHaveLength(3);

    // Merge caption 1 & 2 -> 2 captions
    useCaptionStore.getState().mergeCaptionWithNext(1);
    expect(useCaptionStore.getState().captions).toHaveLength(2);
    expect(
      useCaptionStore.getState().captions[1]!.words.map((w) => w.text)
    ).toEqual(["two", "three"]);

    // Style changes preserve manual splits & merges
    useCaptionStore.getState().setStyle({ preset: "pop", fontSizePercent: 8 });
    expect(useCaptionStore.getState().captions).toHaveLength(2);
    expect(
      useCaptionStore.getState().captions[1]!.words.map((w) => w.text)
    ).toEqual(["two", "three"]);

    // Updating grouping returns false until confirmReset=true
    expect(
      useCaptionStore.getState().updateGroupingConfig({ maxWords: 2 }, false)
    ).toBe(false);
    expect(useCaptionStore.getState().hasManualGroupingEdits()).toBe(true);

    expect(
      useCaptionStore.getState().updateGroupingConfig({ maxWords: 2 }, true)
    ).toBe(true);
    expect(useCaptionStore.getState().hasManualGroupingEdits()).toBe(false);
  });
});
