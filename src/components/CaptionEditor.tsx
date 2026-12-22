"use client";

import React, { useState } from "react";
import { ArrowDownToLine, Plus, Scissors, Trash2 } from "lucide-react";
import { findActiveCaption } from "@/engine/groupCaptions";
import { useCaptionStore } from "@/store/captionStore";

function formatCaptionClock(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = (safe % 60).toFixed(2).padStart(5, "0");
  return `${mins}:${secs}`;
}

type CaptionEditorProps = {
  currentTime: number;
};

export function CaptionEditor({ currentTime }: CaptionEditorProps) {
  const captions = useCaptionStore((s) => s.captions);
  const stage = useCaptionStore((s) => s.stage);
  const requestSeek = useCaptionStore((s) => s.requestSeek);
  const editWordText = useCaptionStore((s) => s.editWordText);
  const deleteWord = useCaptionStore((s) => s.deleteWord);
  const addWordAfter = useCaptionStore((s) => s.addWordAfter);
  const splitCaptionAtWord = useCaptionStore((s) => s.splitCaptionAtWord);
  const mergeCaptionWithNext = useCaptionStore((s) => s.mergeCaptionWithNext);

  const [editingWordId, setEditingWordId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");
  const [addingAfterWordId, setAddingAfterWordId] = useState<string | null>(
    null
  );
  const [newWordText, setNewWordText] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  const activeCaption = findActiveCaption(captions, currentTime);

  const startEdit = (wordId: string, currentText: string) => {
    setEditingWordId(wordId);
    setEditingValue(currentText);
  };

  const commitEdit = (wordId: string) => {
    if (editingValue.trim()) {
      editWordText(wordId, editingValue);
    }
    setEditingWordId(null);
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
      className="flex flex-1 flex-col rounded-2xl border border-zinc-800 bg-zinc-900/70"
    >
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <h2 className="text-sm font-semibold text-zinc-100">
          Captions ({captions.length})
        </h2>
        <span className="text-[11px] text-zinc-400">
          Click timestamp to seek · Click word to edit
        </span>
      </div>

      {addError && (
        <div className="mx-3 mt-2 rounded-lg border border-amber-500/40 bg-amber-950/40 px-3 py-2 text-xs text-amber-200">
          {addError}
        </div>
      )}

      {captions.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-8 text-center text-xs text-zinc-500">
          {stage === "ready"
            ? "No speech words were detected in this video."
            : "Captions will appear here once transcription completes."}
        </div>
      ) : (
        <div className="flex max-h-[52vh] flex-col gap-2 overflow-y-auto p-3">
          {captions.map((caption, capIdx) => {
            const isActive = activeCaption?.id === caption.id;
            const lastWord = caption.words[caption.words.length - 1];

            return (
              <div
                key={caption.id}
                data-testid={`caption-row-${capIdx}`}
                className={`flex flex-col gap-2 rounded-xl border p-3 transition-colors ${
                  isActive
                    ? "border-amber-400/70 bg-amber-400/10"
                    : "border-zinc-800 bg-zinc-950/70 hover:border-zinc-700"
                }`}
              >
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
                    className="rounded bg-zinc-900 px-2 py-0.5 font-mono text-[11px] text-amber-300 hover:bg-zinc-800"
                    title="Jump video to this caption"
                  >
                    {formatCaptionClock(caption.start)} –{" "}
                    {formatCaptionClock(caption.end)}
                  </button>

                  <div className="flex items-center gap-1.5">
                    {lastWord && (
                      <button
                        type="button"
                        onClick={() => {
                          setAddingAfterWordId(lastWord.id);
                          setNewWordText("");
                          setAddError(null);
                        }}
                        data-testid={`add-word-btn-${capIdx}`}
                        className="inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[11px] text-zinc-300 hover:bg-zinc-800"
                        title="Add word after caption"
                      >
                        <Plus className="h-3 w-3" />
                        Word
                      </button>
                    )}

                    {capIdx < captions.length - 1 && (
                      <button
                        type="button"
                        onClick={() => mergeCaptionWithNext(capIdx)}
                        data-testid={`merge-caption-${capIdx}`}
                        className="inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[11px] text-zinc-300 hover:bg-zinc-800"
                        title="Merge with next caption"
                      >
                        <ArrowDownToLine className="h-3 w-3" />
                        Merge
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {caption.words.map((word, wordIdx) => {
                    const isEditing = editingWordId === word.id;
                    return (
                      <div
                        key={word.id}
                        className="group inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900/90 px-2 py-1 text-xs"
                      >
                        {isEditing ? (
                          <input
                            type="text"
                            autoFocus
                            id={`edit-${word.id}`}
                            name={`edit-${word.id}`}
                            value={editingValue}
                            data-testid={`word-input-${word.id}`}
                            onChange={(e) => setEditingValue(e.target.value)}
                            onBlur={() => commitEdit(word.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                commitEdit(word.id);
                              } else if (e.key === "Escape") {
                                setEditingWordId(null);
                              }
                            }}
                            className="w-24 rounded bg-zinc-950 px-1.5 py-0.5 text-xs text-zinc-100 outline-none ring-1 ring-amber-400"
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEdit(word.id, word.text)}
                            data-testid={`word-chip-${word.id}`}
                            className="text-left text-zinc-100 hover:text-amber-300"
                            title={`${word.start.toFixed(2)}s – ${word.end.toFixed(
                              2
                            )}s (click to edit)`}
                          >
                            {word.text}
                          </button>
                        )}

                        {wordIdx > 0 && (
                          <button
                            type="button"
                            onClick={() => splitCaptionAtWord(word.id)}
                            data-testid={`split-word-${word.id}`}
                            title="Split caption starting at this word"
                            className="rounded p-0.5 text-zinc-500 hover:bg-zinc-800 hover:text-amber-300"
                          >
                            <Scissors className="h-3 w-3" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => deleteWord(word.id)}
                          data-testid={`delete-word-${word.id}`}
                          title="Delete word"
                          className="rounded p-0.5 text-zinc-500 hover:bg-zinc-800 hover:text-red-400"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {lastWord && addingAfterWordId === lastWord.id && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      submitAddWord(lastWord.id);
                    }}
                    className="flex items-center gap-2 pt-1"
                  >
                    <input
                      type="text"
                      autoFocus
                      id={`add-after-${lastWord.id}`}
                      name="newWord"
                      value={newWordText}
                      onChange={(e) => setNewWordText(e.target.value)}
                      placeholder="New word text…"
                      data-testid={`add-word-input-${capIdx}`}
                      className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-100 focus:border-amber-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      data-testid={`add-word-submit-${capIdx}`}
                      className="rounded-lg bg-amber-400 px-2.5 py-1 text-xs font-semibold text-zinc-950 hover:bg-amber-300"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddingAfterWordId(null)}
                      className="rounded-lg border border-zinc-700 px-2 py-1 text-xs text-zinc-300 hover:bg-zinc-800"
                    >
                      Cancel
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
