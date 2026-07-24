"use client";

import { type FormEvent, useState } from "react";
import { ChevronDown, Plus, ShieldCheck, X } from "lucide-react";

interface BlockedWordsPanelProps {
  words: string[];
  open: boolean;
  onToggle: () => void;
  onAdd: (word: string) => void;
  onRemove: (word: string) => void;
}

export function BlockedWordsPanel({
  words,
  open,
  onToggle,
  onAdd,
  onRemove,
}: BlockedWordsPanelProps) {
  const [word, setWord] = useState("");
  let arrowClass = "size-4 text-slate-400 transition";

  if (open) {
    arrowClass += " rotate-180";
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedWord = word.trim().toLowerCase();

    if (!normalizedWord) {
      return;
    }

    onAdd(normalizedWord);
    setWord("");
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <button
        className="flex w-full items-center gap-3 px-4 py-4 text-left"
        onClick={onToggle}
        type="button"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
          <ShieldCheck className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-extrabold text-slate-800">
            Safety words
          </span>
          <span className="block truncate text-xs text-slate-400">
            {words.length} words filtered
          </span>
        </span>
        <ChevronDown className={arrowClass} />
      </button>

      {open && (
        <div className="border-t border-slate-100 px-4 pb-4 pt-3">
          <div className="mb-3 flex flex-wrap gap-2">
            {words.map((blockedWord) => (
              <span
                className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-600"
                key={blockedWord}
              >
                {blockedWord}
                <button
                  aria-label={"Remove " + blockedWord}
                  className="rounded-full p-0.5 transition hover:bg-rose-100"
                  onClick={() => onRemove(blockedWord)}
                  type="button"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>

          <form className="flex gap-2" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="blocked-word">
              Add a blocked word
            </label>
            <input
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-indigo-400"
              id="blocked-word"
              onChange={(event) => setWord(event.target.value)}
              placeholder="Add word"
              value={word}
            />
            <button
              aria-label="Add blocked word"
              className="grid size-10 place-items-center rounded-xl bg-slate-900 text-white hover:bg-indigo-600 disabled:opacity-40"
              disabled={!word.trim()}
              type="submit"
            >
              <Plus className="size-4" />
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
