"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDownToLine,
  Check,
  Pencil,
  Plus,
  Scissors,
  Trash2,
} from "lucide-react";
import { findActiveCaption, findActiveWordIndex } from "@/engine/groupCaptions";
import { useCaptionStore } from "@/store/captionStore";

function formatShortClock(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = (safe % 60).toFixed(2).padStart(5, "0");
  return `${mins}:${secs}`;
}

type CaptionEditorProps = {
  currentTime: number;
  isDark?: boolean;
};

export function CaptionEditor({ currentTime, isDark = false }: CaptionEditorProps) {
  const captions = useCaptionStore((s) => s.captions);
  const stage = useCaptionStore((s) => s.stage);
  const requestSeek = useCaptionStore((s) => s.requestSeek);
  const editWordText = useCaptionStore((s) => s.editWordText);
  const updateCaptionSentence = useCaptionStore((s) => s.updateCaptionSentence);
  const deleteWord = useCaptionStore((s) => s.deleteWord);
  const addWordAfter = useCaptionStore((s) => s.addWordAfter);
  const splitCaptionAtWord = useCaptionStore((s) => s.splitCaptionAtWord);
  const mergeCaptionWithNext = useCaptionStore((s) => s.mergeCaptionWithNext);

  const [editingCaptionId, setEditingCaptionId] = useState<string | null>(null);
  const [sentenceDraft, setSentenceDraft] = useState("");
  const [expandedSplitId, setExpandedSplitId] = useState<string | null>(null);
  const [editingWordId, setEditingWordId] = useState<string | null>(null);
  const [editingWordVal, setEditingWordVal] = useState("");
  const [addingAfterWordId, setAddingAfterWordId] = useState<string | null>(null);
  const [newWordText, setNewWordText] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  const rowRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const prevActiveIdRef = useRef<string | null>(null);

  const activeCaption = findActiveCaption(captions, currentTime);
  const activeWordIdx = activeCaption
    ? findActiveWordIndex(activeCaption.words, currentTime)
    : -1;
  const activeWord =
    activeCaption && activeWordIdx >= 0
      ? activeCaption.words[activeWordIdx] ?? null
      : null;

  // Gently follow active playing caption without fighting edits
  useEffect(() => {
    const activeId = activeCaption?.id ?? null;
    if (!activeId || editingCaptionId || activeId === prevActiveIdRef.current) {
      prevActiveIdRef.current = activeId;
      return;
    }
    prevActiveIdRef.current = activeId;
    const el = rowRefs.current.get(activeId);
    if (el) {
      el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [activeCaption?.id, editingCaptionId]);

  const startSentenceEdit = (captionId: string, fullText: string) => {
    setEditingCaptionId(captionId);
    setSentenceDraft(fullText);
  };

  const commitSentenceEdit = (capIdx: number) => {
    if (sentenceDraft.trim()) {
      updateCaptionSentence(capIdx, sentenceDraft);
    }
    setEditingCaptionId(null);
  };

  const submitAddWord = (afterWordId: string) => {
    const res = addWordAfter(afterWordId, newWordText);
    if (!res.ok) {
      setAddError(res.reason ?? "Could not insert word here.");
      return;
    }
    setAddError(null);
    setAddingAfterWordId(null);
    setNewWordText("");
  };

  return (
    <div
      data-testid="caption-editor"
      className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border ${
        isDark
          ? "border-white/10 bg-[#0d0f12]"
          : "border-black/10 bg-white"
      }`}
    >
      {addError && (
        <div className="mx-2.5 mt-2 shrink-0 rounded-lg border border-amber-500/40 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-900">
          {addError}
        </div>
      )}

      {captions.length === 0 ? (
        <div
          className={`flex flex-1 items-center justify-center p-6 text-center text-xs ${
            isDark ? "text-zinc-500" : "text-black/55"
          }`}
        >
          {stage === "ready"
            ? "No speech words were detected in this video."
            : "Captions will appear here once transcription completes."}
        </div>
      ) : (
        <div
          data-testid="caption-list-scroll"
          className={`studio-scroll max-h-[420px] min-h-0 flex-1 divide-y overflow-y-auto overflow-x-hidden overscroll-contain lg:max-h-none ${
            isDark
              ? "studio-scroll-dark divide-white/[0.07]"
              : "divide-black/[0.06]"
          }`}
        >
          {captions.map((caption, capIdx) => {
            const isActive = activeCaption?.id === caption.id;
            const isEditingSentence = editingCaptionId === caption.id;
            const showWordTools = expandedSplitId === caption.id;
            const sentenceText = caption.words.map((w) => w.text).join(" ");
            const lastWord = caption.words[caption.words.length - 1];

            return (
              <div
                key={caption.id}
                ref={(node) => {
                  if (node) rowRefs.current.set(caption.id, node);
                  else rowRefs.current.delete(caption.id);
                }}
                data-testid={`caption-row-${capIdx}`}
                className={`group flex flex-col gap-1 border-l-[3px] px-3 py-2 transition-colors ${
                  isActive
                    ? isDark
                      ? "border-l-[#0568fd] bg-[#0568fd]/14"
                      : "border-l-[#0568fd] bg-[#dfeaff]/65"
                    : "border-l-transparent hover:bg-black/[0.02] dark:hover:bg-white/[0.02]"
                }`}
              >
                {/* Row 1: Subtle Timestamp Pill + Minimal Action Icons */}
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      requestSeek(
                        Math.min(
                          caption.start + 0.005,
                          (caption.start + caption.end) / 2
                        )
                      )
                    }
                    data-testid={`seek-caption-${capIdx}`}
                    className={`shrink-0 whitespace-nowrap font-mono text-[10.5px] font-medium transition-colors ${
                      isActive
                        ? "text-[#0568fd]"
                        : isDark
                          ? "text-zinc-400 hover:text-sky-300"
                          : "text-black/45 hover:text-[#0568fd]"
                    }`}
                    title="Click to jump video to this caption"
                  >
                    {formatShortClock(caption.start)} – {formatShortClock(caption.end)}
                  </button>

                  <div className="flex shrink-0 items-center gap-0.5 opacity-60 transition-opacity group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() =>
                        isEditingSentence
                          ? commitSentenceEdit(capIdx)
                          : startSentenceEdit(caption.id, sentenceText)
                      }
                      title={isEditingSentence ? "Save line" : "Edit line"}
                      aria-label={isEditingSentence ? "Save line" : "Edit line"}
                      className={`rounded p-1 transition-colors ${
                        isEditingSentence
                          ? "bg-[#0568fd] text-white opacity-100"
                          : isDark
                            ? "hover:bg-white/10 hover:text-white"
                            : "hover:bg-black/5 hover:text-[#0568fd]"
                      }`}
                    >
                      {isEditingSentence ? (
                        <Check className="h-3 w-3" strokeWidth={2} />
                      ) : (
                        <Pencil className="h-3 w-3" strokeWidth={1.75} />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedSplitId(showWordTools ? null : caption.id)
                      }
                      title="Split or delete individual words"
                      aria-label="Split or delete individual words"
                      className={`rounded p-1 transition-colors ${
                        showWordTools
                          ? "bg-[#dfeaff] text-[#0568fd] opacity-100"
                          : isDark
                            ? "hover:bg-white/10 hover:text-white"
                            : "hover:bg-black/5 hover:text-[#0568fd]"
                      }`}
                    >
                      <Scissors className="h-3 w-3" strokeWidth={1.75} />
                    </button>

                    {capIdx < captions.length - 1 && (
                      <button
                        type="button"
                        onClick={() => mergeCaptionWithNext(capIdx)}
                        data-testid={`merge-caption-${capIdx}`}
                        title="Merge with next line"
                        aria-label="Merge with next line"
                        className={`rounded p-1 transition-colors ${
                          isDark
                            ? "hover:bg-white/10 hover:text-white"
                            : "hover:bg-black/5 hover:text-[#0568fd]"
                        }`}
                      >
                        <ArrowDownToLine className="h-3 w-3" strokeWidth={1.75} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Row 2: Direct Sentence Display / Inline Textarea */}
                {isEditingSentence ? (
                  <textarea
                    rows={2}
                    autoFocus
                    value={sentenceDraft}
                    data-testid={`sentence-input-${capIdx}`}
                    onChange={(e) => setSentenceDraft(e.target.value)}
                    onBlur={() => commitSentenceEdit(capIdx)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        commitSentenceEdit(capIdx);
                      } else if (e.key === "Escape") {
                        setEditingCaptionId(null);
                      }
                    }}
                    className={`w-full resize-none rounded-lg border px-2 py-1 text-[13px] leading-snug outline-none ring-1 ring-[#0568fd] ${
                      isDark
                        ? "border-zinc-700 bg-zinc-950 text-white"
                        : "border-black/15 bg-[#f3f2ed] text-[#0b0b0b]"
                    }`}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => startSentenceEdit(caption.id, sentenceText)}
                    data-testid={`sentence-text-${capIdx}`}
                    title="Click to edit sentence"
                    className={`w-full text-left text-[13px] leading-snug transition-colors ${
                      isDark ? "text-zinc-100" : "text-[#0b0b0b]"
                    }`}
                  >
                    {caption.words.map((w, wi) => {
                      const isWordActive = activeWord?.id === w.id;
                      return (
                        <React.Fragment key={w.id}>
                          {wi > 0 ? " " : ""}
                          <span
                            className={
                              isWordActive
                                ? isDark
                                  ? "font-semibold text-sky-300 underline decoration-sky-400/50 underline-offset-2"
                                  : "font-semibold text-[#0568fd]"
                                : ""
                            }
                          >
                            {w.text}
                          </span>
                        </React.Fragment>
                      );
                    })}
                  </button>
                )}

                {/* Optional Per-Word Split/Delete Drawer */}
                {showWordTools && (
                  <div
                    className={`mt-1 flex flex-wrap items-center gap-1 border-t pt-1.5 ${
                      isDark ? "border-white/10" : "border-black/8"
                    }`}
                  >
                    {caption.words.map((word, wordIdx) => (
                      <div
                        key={word.id}
                        className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] ${
                          isDark
                            ? "border-zinc-800 bg-zinc-900"
                            : "border-black/10 bg-[#f3f2ed]"
                        }`}
                      >
                        {editingWordId === word.id ? (
                          <input
                            type="text"
                            autoFocus
                            value={editingWordVal}
                            data-testid={`word-input-${word.id}`}
                            onChange={(e) => setEditingWordVal(e.target.value)}
                            onBlur={() => {
                              if (editingWordVal.trim()) {
                                editWordText(word.id, editingWordVal);
                              }
                              setEditingWordId(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                if (editingWordVal.trim()) {
                                  editWordText(word.id, editingWordVal);
                                }
                                setEditingWordId(null);
                              } else if (e.key === "Escape") {
                                setEditingWordId(null);
                              }
                            }}
                            className={`w-16 rounded px-1 text-[11px] outline-none ring-1 ring-[#0568fd] ${
                              isDark ? "bg-zinc-950 text-white" : "bg-white text-black"
                            }`}
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingWordId(word.id);
                              setEditingWordVal(word.text);
                            }}
                            data-testid={`word-chip-${word.id}`}
                          >
                            {word.text}
                          </button>
                        )}
                        {wordIdx > 0 && (
                          <button
                            type="button"
                            onClick={() => splitCaptionAtWord(word.id)}
                            data-testid={`split-word-${word.id}`}
                            title="Split caption here"
                            className="opacity-60 hover:text-[#0568fd] hover:opacity-100"
                          >
                            <Scissors className="h-2.5 w-2.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteWord(word.id)}
                          data-testid={`delete-word-${word.id}`}
                          title="Delete word"
                          className="opacity-60 hover:text-red-500 hover:opacity-100"
                        >
                          <Trash2 className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    ))}
                    {lastWord && (
                      <button
                        type="button"
                        onClick={() => {
                          setAddingAfterWordId(lastWord.id);
                          setNewWordText("");
                          setAddError(null);
                        }}
                        data-testid={`add-word-btn-${capIdx}`}
                        className="inline-flex items-center gap-0.5 rounded-md border border-dashed border-[#0568fd]/50 px-1.5 py-0.5 text-[10.5px] font-medium text-[#0568fd]"
                      >
                        <Plus className="h-2.5 w-2.5" />
                        Word
                      </button>
                    )}

                    {lastWord && addingAfterWordId === lastWord.id && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          submitAddWord(lastWord.id);
                        }}
                        className="mt-1 flex w-full items-center gap-1.5"
                      >
                        <input
                          type="text"
                          autoFocus
                          value={newWordText}
                          onChange={(e) => setNewWordText(e.target.value)}
                          placeholder="Add word..."
                          data-testid={`add-word-input-${capIdx}`}
                          className={`min-w-0 flex-1 rounded-md border px-2 py-1 text-[11px] outline-none focus:border-[#0568fd] ${
                            isDark
                              ? "border-zinc-700 bg-zinc-950 text-white"
                              : "border-black/15 bg-white text-[#0b0b0b]"
                          }`}
                        />
                        <button
                          type="submit"
                          data-testid={`add-word-submit-${capIdx}`}
                          className="rounded-md bg-[#0568fd] px-2 py-1 text-[11px] font-semibold text-white"
                        >
                          Add
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
