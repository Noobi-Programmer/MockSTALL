import React, { useState } from "react";
import { Bookmark, Trash2, Play, BookOpen } from "lucide-react";
import { useBookmarkStore } from "../../stores/useBookmarkStore.js";
import { usePracticeStore } from "../../stores/usePracticeStore.js";
import { useAppStore } from "../../stores/useAppStore.js";
import { useHasHydrated } from "../../stores/useHasHydrated.js";
import { getQuestionSignUrl } from "../../lib/overrideSign.js";
import questionsData from "../../question-bank/tn/en/questions.json" with { type: "json" };
import { Question } from "../../types/index.js";

const questions = questionsData as Question[];

export default function BookmarksTab() {
  const hasHydrated = useHasHydrated();
  const { bookmarks, removeBookmark } = useBookmarkStore();
  const { startPractice } = usePracticeStore();
  const { setActiveTab } = useAppStore();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const bookmarkedQuestions = questions.filter((q) =>
    hasHydrated ? bookmarks.includes(q.id) : false
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (selectedIds.length === bookmarkedQuestions.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(bookmarkedQuestions.map((q) => q.id));
    }
  };

  const handleStartPractice = (pool: Question[]) => {
    if (pool.length === 0) return;
    startPractice(pool);
    setActiveTab("practice");
  };

  if (!hasHydrated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-400">
        <div className="animate-pulse flex space-y-4 flex-col items-center">
          <div className="rounded-full bg-slate-200 dark:bg-slate-800 h-12 w-12"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-28"></div>
        </div>
      </div>
    );
  }

  if (bookmarkedQuestions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-8 bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-3xl min-h-[400px] shadow-sm animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-6">
          <Bookmark size={32} />
        </div>
        <h2 className="text-xl font-extrabold tracking-tight mb-2">No Bookmarks Yet</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mb-6 leading-relaxed">
          Questions you bookmark during practice or test review will show up here.
        </p>
        <button
          onClick={() => setActiveTab("practice")}
          className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm transition-all shadow-md shadow-emerald-900/10"
        >
          <BookOpen size={16} /> Start Practising
        </button>
      </div>
    );
  }

  const selectedQuestions = bookmarkedQuestions.filter((q) =>
    selectedIds.includes(q.id)
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-[var(--color-dark-card)] p-4 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={selectAll}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline focus:outline-none"
          >
            {selectedIds.length === bookmarkedQuestions.length
              ? "Deselect All"
              : `Select All (${bookmarkedQuestions.length})`}
          </button>
          {selectedIds.length > 0 && (
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {selectedIds.length} selected
            </span>
          )}
        </div>
        
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleStartPractice(bookmarkedQuestions)}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 rounded-xl font-semibold text-xs transition-all border border-emerald-200/50 dark:border-emerald-800/30"
          >
            <Play size={14} fill="currentColor" /> Practice All ({bookmarkedQuestions.length})
          </button>
          
          <button
            onClick={() => handleStartPractice(selectedQuestions)}
            disabled={selectedIds.length === 0}
            className={`flex items-center justify-center gap-2 px-4 py-2 rounded-xl font-semibold text-xs transition-all border ${
              selectedIds.length > 0
                ? "bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700 shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed"
            }`}
          >
            <Play size={14} fill={selectedIds.length > 0 ? "currentColor" : "none"} /> Practice Selected ({selectedIds.length})
          </button>
        </div>
      </div>

      {/* Bookmarks List */}
      <div className="grid gap-4">
        {bookmarkedQuestions.map((q) => {
          const isSelected = selectedIds.includes(q.id);
          const signUrl = getQuestionSignUrl(q);
          
          return (
            <div
              key={q.id}
              onClick={() => toggleSelect(q.id)}
              className={`flex items-start gap-4 p-4 bg-white dark:bg-[var(--color-dark-card)] border rounded-2xl cursor-pointer select-none transition-all shadow-sm ${
                isSelected
                  ? "border-emerald-500 ring-2 ring-emerald-500/20"
                  : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
              }`}
            >
              <div className="flex items-center h-5 mt-0.5">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => {}} // handled by click on container
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 capitalize">
                    {q.category.replace("-", " ")}
                  </span>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeBookmark(q.id);
                    }}
                    className="p-1 rounded-lg text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                    title="Remove Bookmark"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="flex gap-4 items-start">
                  {signUrl && (
                    <div className="w-16 h-16 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-2 flex items-center justify-center shrink-0">
                      <img
                        src={signUrl}
                        alt="Traffic sign"
                        className="w-12 h-12 object-contain"
                      />
                    </div>
                  )}
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-snug">
                      {q.question}
                    </p>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <span>Source: {q.source}</span>
                      <span>•</span>
                      <span>Page {q.page}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
