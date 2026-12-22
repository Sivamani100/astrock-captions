import { describe, expect, it } from "vitest";
import {
  findActiveCaption,
  findActiveWordIndex,
  groupWordsIntoCaptions,
} from "@/engine/groupCaptions";
import type { GroupingConfig, Word } from "@/types/caption";

const defaultConfig: GroupingConfig = {
  maxWords: 4,
  maxChars: 24,
  maxPauseSeconds: 0.5,
  maxDurationSeconds: 3,
};

function makeWords(
  items: Array<[string, number, number]>
): Word[] {
  return items.map(([text, start, end], i) => ({
    id: `w_${i}`,
    text,
    start,
    end,
  }));
}

describe("groupWordsIntoCaptions", () => {
  it("splits when maxWords (4) is reached", () => {
    const words = makeWords([
      ["one", 0.0, 0.2],
      ["two", 0.25, 0.45],
      ["three", 0.5, 0.7],
      ["four", 0.75, 0.95],
      ["five", 1.0, 1.2],
    ]);

    const caps = groupWordsIntoCaptions(words, defaultConfig);
    expect(caps).toHaveLength(2);
    expect(caps[0]!.words.map((w) => w.text)).toEqual([
      "one",
      "two",
      "three",
      "four",
    ]);
    expect(caps[1]!.words.map((w) => w.text)).toEqual(["five"]);
  });

  it("splits when adding a word exceeds maxChars (24) and gives a single long word its own caption", () => {
    const words = makeWords([
      ["short", 0.0, 0.3],
      ["supercalifragilisticexpialidocious", 0.35, 1.2],
      ["after", 1.25, 1.5],
    ]);

    const caps = groupWordsIntoCaptions(words, defaultConfig);
    expect(caps).toHaveLength(3);
    expect(caps[0]!.words.map((w) => w.text)).toEqual(["short"]);
    expect(caps[1]!.words.map((w) => w.text)).toEqual([
      "supercalifragilisticexpialidocious",
    ]);
    expect(caps[2]!.words.map((w) => w.text)).toEqual(["after"]);
  });

  it("splits when pause between words exceeds 0.5 s", () => {
    const words = makeWords([
      ["hello", 0.0, 0.4],
      ["there", 0.9, 1.2], // 0.5s exact -> stays together
      ["friend", 1.71, 2.0], // 0.51s > 0.5s -> splits
    ]);

    const caps = groupWordsIntoCaptions(words, defaultConfig);
    expect(caps).toHaveLength(2);
    expect(caps[0]!.words.map((w) => w.text)).toEqual(["hello", "there"]);
    expect(caps[1]!.words.map((w) => w.text)).toEqual(["friend"]);
  });

  it("splits after sentence-ending punctuation (. ? ! ।)", () => {
    const words = makeWords([
      ["Hi.", 0.0, 0.3],
      ["How?", 0.35, 0.6],
      ["Yes!", 0.65, 0.9],
      ["नमस्ते।", 0.95, 1.3],
      ["Next", 1.35, 1.6],
    ]);

    const caps = groupWordsIntoCaptions(words, defaultConfig);
    expect(caps).toHaveLength(5);
    expect(caps.map((c) => c.words[0]!.text)).toEqual([
      "Hi.",
      "How?",
      "Yes!",
      "नमस्ते।",
      "Next",
    ]);
  });

  it("splits when caption duration would exceed 3 s", () => {
    const words = makeWords([
      ["aa", 0.0, 1.2],
      ["bb", 1.3, 2.9],
      ["cc", 2.95, 3.05], // 3.05 - 0.0 > 3.0 -> splits
    ]);

    const caps = groupWordsIntoCaptions(words, defaultConfig);
    expect(caps).toHaveLength(2);
    expect(caps[0]!.words.map((w) => w.text)).toEqual(["aa", "bb"]);
    expect(caps[1]!.words.map((w) => w.text)).toEqual(["cc"]);
  });

  it("honors forcedSplits and forcedJoins overrides and never creates overlapping captions", () => {
    const words = makeWords([
      ["w0", 0.0, 0.4],
      ["w1", 0.45, 0.8],
      ["w2", 1.8, 2.2], // normally splits due to 1.0s pause
      ["w3", 2.25, 2.6],
    ]);

    const caps = groupWordsIntoCaptions(words, defaultConfig, {
      forcedSplits: new Set(["w_1"]),
      forcedJoins: new Set(["w_2"]),
    });

    expect(caps).toHaveLength(2);
    expect(caps[0]!.words.map((w) => w.text)).toEqual(["w0"]);
    expect(caps[1]!.words.map((w) => w.text)).toEqual(["w1", "w2", "w3"]);
    expect(caps[0]!.end).toBeLessThanOrEqual(caps[1]!.start);
  });
});

describe("binary search active caption and word lookup", () => {
  it("finds active caption and active word cleanly at exact boundaries and internal gaps", () => {
    const words = makeWords([
      ["first", 1.0, 1.5],
      ["second", 1.7, 2.2], // 0.2s internal gap in [1.5, 1.7)
      ["third", 3.0, 3.6], // new caption because pause 0.8s > 0.5s
    ]);
    const caps = groupWordsIntoCaptions(words, defaultConfig);

    expect(findActiveCaption(caps, 0.999)).toBeNull();
    expect(findActiveCaption(caps, 1.0)?.id).toBe(caps[0]!.id);
    expect(findActiveCaption(caps, 2.199)?.id).toBe(caps[0]!.id);
    expect(findActiveCaption(caps, 2.2)).toBeNull();
    expect(findActiveCaption(caps, 3.0)?.id).toBe(caps[1]!.id);
    expect(findActiveCaption(caps, 3.6)).toBeNull();

    const firstCapWords = caps[0]!.words;
    expect(findActiveWordIndex(firstCapWords, 0.999)).toBe(-1);
    expect(findActiveWordIndex(firstCapWords, 1.0)).toBe(0);
    expect(findActiveWordIndex(firstCapWords, 1.499)).toBe(0);
    // During internal gap [1.5, 1.7), keeps last spoken word (0) highlighted
    expect(findActiveWordIndex(firstCapWords, 1.5)).toBe(0);
    expect(findActiveWordIndex(firstCapWords, 1.65)).toBe(0);
    expect(findActiveWordIndex(firstCapWords, 1.7)).toBe(1);
    expect(findActiveWordIndex(firstCapWords, 2.2)).toBe(-1);
  });
});
