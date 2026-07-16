import React, { useState, useEffect } from "react";
import { 
  Check, 
  X, 
  Bookmark, 
  ArrowRight, 
  BookOpen, 
  Play, 
  XCircle,
  HelpCircle,
  Maximize2,
  RotateCcw
} from "lucide-react";
import { usePracticeStore } from "../../stores/usePracticeStore.js";
import { useBookmarkStore } from "../../stores/useBookmarkStore.js";
import { useAppStore } from "../../stores/useAppStore.js";
import { useHasHydrated } from "../../stores/useHasHydrated.js";
import { getQuestionSignUrl } from "../../lib/overrideSign.js";
import questionsData from "../../question-bank/tn/en/questions.json" with { type: "json" };
import { Question } from "../../types/index.js";

const questions = questionsData as Question[];

export default function PracticeTab() {
  const hasHydrated = useHasHydrated();
  const { 
    session, 
    startPractice, 
    selectAnswer, 
    nextQuestion, 
    prevQuestion, 
    finishPractice, 
    resetPractice 
  } = usePracticeStore();

  const { bookmarks, toggleBookmark } = useBookmarkStore();
  const { setActiveTab } = useAppStore();

  // Setup screen states
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["road-signs", "road-rules"]);
  const [selectedLength, setSelectedLength] = useState<number>(10);
  const [customLengthInput, setCustomLengthInput] = useState<string>("15");
  const [useCustomLength, setUseCustomLength] = useState<boolean>(false);

  // Active session states
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const [zoomOpen, setZoomOpen] = useState<boolean>(false);

  // Sync submission state on index change
  useEffect(() => {
    if (session) {
      const q = session.questions[session.currentIndex];
      const answered = session.answers[q.id] !== undefined;
      setHasSubmitted(answered);
    }
  }, [session?.currentIndex]);

  // Handle keyboard ESC to close zoom
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleStart = () => {
    if (selectedCategories.length === 0) return;
    
    // Filter questions
    let pool = questions.filter((q) => selectedCategories.includes(q.category));
    
    // Shuffle pool
    pool = [...pool].sort(() => Math.random() - 0.5);
    
    // Limit length
    const limit = useCustomLength ? parseInt(customLengthInput) || 10 : selectedLength;
    pool = pool.slice(0, Math.max(1, limit));

    startPractice(pool);
  };

  const handleCategoryToggle = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleRetryMistakes = () => {
    if (!session) return;
    const mistakes = session.questions.filter((q) => {
      const answer = session.answers[q.id];
      return answer !== q.answer;
    });
    if (mistakes.length === 0) return;
    startPractice(mistakes);
  };

  if (!hasHydrated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[450px] text-slate-400">
        <div className="animate-pulse flex space-y-4 flex-col items-center">
          <div className="rounded-full bg-slate-200 dark:bg-slate-800 h-12 w-12"></div>
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-28"></div>
        </div>
      </div>
    );
  }

  // --- STATE 1: PRACTICE SETUP ---
  if (session === null) {
    return (
      <div className="max-w-xl mx-auto bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-8 animate-fade-in">
        <div className="space-y-2 text-center sm:text-left">
          <h2 className="text-xl font-extrabold tracking-tight">Configure Practice Session</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Customize topic filters and session length. All guest history is saved on-device.
          </p>
        </div>

        {/* Topics / Categories */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Select Topics</label>
          <div className="grid gap-3">
            {[
              { id: "road-signs", label: "Road Signs", desc: "Mandatory, cautionary, and informational vector graphics." },
              { id: "road-rules", label: "Road Rules", desc: "Right of way, speed regulations, and general driver rules." }
            ].map((cat) => {
              const checked = selectedCategories.includes(cat.id);
              return (
                <div
                  key={cat.id}
                  onClick={() => handleCategoryToggle(cat.id)}
                  className={`flex items-start gap-4 p-4 border rounded-2xl cursor-pointer select-none transition-all ${
                    checked
                      ? "border-emerald-500 bg-emerald-50/10 dark:bg-emerald-950/5"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {}} // click handler on div
                    className="mt-1 rounded border-slate-350 text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                  />
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{cat.label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-450 leading-relaxed">{cat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Length Selection */}
        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Session Length</label>
          
          <div className="grid grid-cols-4 gap-2">
            {[5, 10, 20].map((len) => (
              <button
                key={len}
                onClick={() => {
                  setSelectedLength(len);
                  setUseCustomLength(false);
                }}
                className={`py-2 px-3 text-sm font-semibold border rounded-xl transition-all ${
                  selectedLength === len && !useCustomLength
                    ? "bg-emerald-600 hover:bg-emerald-700 border-emerald-700 text-white shadow-sm shadow-emerald-950/10"
                    : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                {len}
              </button>
            ))}
            
            <button
              onClick={() => setUseCustomLength(true)}
              className={`py-2 px-3 text-sm font-semibold border rounded-xl transition-all ${
                useCustomLength
                  ? "bg-emerald-600 hover:bg-emerald-700 border-emerald-700 text-white shadow-sm shadow-emerald-950/10"
                  : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
              }`}
            >
              Custom
            </button>
          </div>

          {useCustomLength && (
            <div className="flex items-center gap-3 pt-1.5 animate-fade-in">
              <input
                type="number"
                min="1"
                max="100"
                value={customLengthInput}
                onChange={(e) => setCustomLengthInput(e.target.value)}
                className="w-20 px-3 py-2 border border-slate-300 dark:border-slate-750 bg-slate-50 dark:bg-slate-900 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <span className="text-xs text-slate-500 dark:text-slate-450 font-medium">questions</span>
            </div>
          )}
        </div>

        {/* Start button */}
        <button
          onClick={handleStart}
          disabled={selectedCategories.length === 0}
          className={`w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-sm transition-all border ${
            selectedCategories.length > 0
              ? "bg-emerald-600 hover:bg-emerald-700 border-emerald-700 text-white shadow-md shadow-emerald-950/10"
              : "bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-750 cursor-not-allowed"
          }`}
        >
          <Play size={16} fill={selectedCategories.length > 0 ? "currentColor" : "none"} /> Begin Practice Set
        </button>
      </div>
    );
  }

  // --- STATE 2: ACTIVE SESSION ---
  if (!session.isFinished) {
    const q = session.questions[session.currentIndex];
    const isFirst = session.currentIndex === 0;
    const isLast = session.currentIndex === session.questions.length - 1;
    const signUrl = getQuestionSignUrl(q);
    const selectedAnswer = session.answers[q.id];
    const isBookmarked = bookmarks.includes(q.id);

    const handleSubmit = () => {
      if (selectedAnswer === undefined) return;
      setHasSubmitted(true);
    };

    const handleNext = () => {
      if (isLast) {
        finishPractice();
      } else {
        nextQuestion();
      }
    };

    return (
      <div className="max-w-xl mx-auto space-y-6 animate-fade-in relative">
        {/* Active Session Header / Progress bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <span>Practice Session</span>
            <span>
              Question {session.currentIndex + 1} of {session.questions.length}
            </span>
          </div>
          
          <div className="w-full bg-slate-250 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div
              style={{
                width: `${((session.currentIndex + 1) / session.questions.length) * 100}%`
              }}
              className="bg-emerald-600 dark:bg-emerald-500 h-full rounded-full transition-all duration-300"
            ></div>
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex items-start justify-between gap-4">
            <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 capitalize">
              {q.category.replace("-", " ")}
            </span>
            
            <button
              onClick={() => toggleBookmark(q.id)}
              className={`p-1.5 rounded-lg border transition-all ${
                isBookmarked
                  ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/30"
                  : "text-slate-400 hover:text-slate-500 hover:bg-slate-50 border-slate-200 dark:border-slate-800"
              }`}
              title={isBookmarked ? "Remove Bookmark" : "Bookmark Question"}
            >
              <Bookmark size={16} fill={isBookmarked ? "currentColor" : "none"} />
            </button>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-extrabold text-slate-850 dark:text-slate-100 leading-snug">
              {q.question}
            </h3>

            {signUrl && (
              <div className="flex justify-center p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40 rounded-2xl relative group">
                <img
                  src={signUrl}
                  alt="Traffic Sign"
                  className="w-32 h-32 object-contain"
                />
                <button
                  onClick={() => setZoomOpen(true)}
                  className="absolute right-3 bottom-3 p-2 rounded-lg bg-white/70 dark:bg-black/40 backdrop-blur-md border border-white/40 dark:border-white/10 text-slate-600 dark:text-slate-350 opacity-0 group-hover:opacity-100 transition-all hover:bg-white dark:hover:bg-black/60 focus:opacity-100"
                  title="Zoom Image"
                >
                  <Maximize2 size={14} />
                </button>
              </div>
            )}
          </div>

          {/* Option Options Picker */}
          <div className="grid gap-3 pt-2">
            {q.options.map((option, idx) => {
              const optionNumber = idx + 1;
              const isSelected = selectedAnswer === optionNumber;
              const isCorrect = q.answer === optionNumber;
              
              let styleClass = "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/30 dark:bg-slate-900/30";
              
              if (hasSubmitted) {
                if (isCorrect) {
                  styleClass = "border-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/5 text-emerald-700 dark:text-emerald-450 ring-2 ring-emerald-500/25";
                } else if (isSelected) {
                  styleClass = "border-red-500 bg-red-500/10 dark:bg-red-500/5 text-red-700 dark:text-red-450 ring-2 ring-red-500/25";
                } else {
                  styleClass = "border-slate-200 dark:border-slate-800 opacity-60";
                }
              } else if (isSelected) {
                styleClass = "border-emerald-600 bg-emerald-600/5 text-emerald-800 dark:text-emerald-400 ring-2 ring-emerald-600/20";
              }

              return (
                <button
                  key={idx}
                  disabled={hasSubmitted}
                  onClick={() => selectAnswer(q.id, optionNumber)}
                  className={`w-full flex items-start gap-4 p-4 text-left border rounded-2xl transition-all font-semibold text-sm leading-snug ${styleClass}`}
                >
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border text-[11px] font-bold ${
                    isSelected 
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : "border-slate-300 dark:border-slate-700 text-slate-500"
                  }`}>
                    {optionNumber}
                  </span>
                  <span className="flex-1 pt-0.5">{option}</span>
                  {hasSubmitted && isCorrect && <Check size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0 self-center" />}
                  {hasSubmitted && isSelected && !isCorrect && <X size={18} className="text-red-600 dark:text-red-400 shrink-0 self-center" />}
                </button>
              );
            })}
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={prevQuestion}
              disabled={isFirst}
              className={`px-4 py-2 border rounded-xl font-bold text-xs transition-all ${
                isFirst
                  ? "border-slate-100 dark:border-slate-850 text-slate-300 cursor-not-allowed"
                  : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-350"
              }`}
            >
              Previous
            </button>

            {!hasSubmitted ? (
              <button
                onClick={handleSubmit}
                disabled={selectedAnswer === undefined}
                className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all border ${
                  selectedAnswer !== undefined
                    ? "bg-emerald-600 hover:bg-emerald-700 border-emerald-700 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-750 text-slate-450 cursor-not-allowed"
                }`}
              >
                Submit Answer
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 border-emerald-700 text-white rounded-xl font-bold text-xs transition-all shadow-sm shadow-emerald-950/10"
              >
                {isLast ? "View Summary" : "Next Question"} <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Explanation Panel */}
        {hasSubmitted && (
          <div className="bg-emerald-50/40 dark:bg-emerald-950/5 border border-emerald-200/50 dark:border-emerald-800/20 rounded-3xl p-5 shadow-inner space-y-3 animate-fade-in">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider">
              <HelpCircle size={14} /> Explanation & Context
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-350 leading-relaxed font-semibold">
              {q.explanation || `Correct answer is Option ${q.answer}: "${q.options[q.answer - 1]}".`}
            </p>
            <div className="text-[11px] text-slate-500 dark:text-slate-450 flex flex-wrap gap-x-4 gap-y-1 pt-1.5 font-medium border-t border-slate-200/40 dark:border-slate-800/20">
              <span>Source: {q.source}</span>
              <span>•</span>
              <span>Page {q.page}</span>
            </div>
          </div>
        )}

        {/* Media Zoom Dialog */}
        {zoomOpen && signUrl && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-md animate-fade-in">
            <div
              className="relative max-w-lg w-full bg-white dark:bg-slate-950 p-6 rounded-3xl shadow-2xl flex flex-col items-center gap-6 border border-slate-200 dark:border-slate-850"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setZoomOpen(false)}
                className="absolute right-4 top-4 p-2 rounded-xl text-slate-400 hover:text-slate-500 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-850 transition-all focus:outline-none"
                title="Close Zoom"
              >
                <X size={20} />
              </button>
              
              <h4 className="text-sm font-extrabold tracking-tight uppercase text-slate-400 w-full text-center">
                High-Contrast SVG Preview
              </h4>
              
              <div className="w-64 h-64 bg-slate-50 dark:bg-slate-900 border border-slate-200/65 dark:border-slate-800 rounded-2xl p-6 flex items-center justify-center shadow-inner">
                <img
                  src={signUrl}
                  alt="Expanded sign view"
                  className="w-48 h-48 object-contain"
                />
              </div>

              <div className="text-center space-y-1 w-full max-w-sm">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
                  Referenced correct answer:
                </p>
                <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-450 leading-snug">
                  "{q.options[q.answer - 1]}"
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- STATE 3: PRACTICE SUMMARY ---
  const correctCount = session.questions.filter(
    (q) => session.answers[q.id] === q.answer
  ).length;
  const incorrectCount = session.questions.length - correctCount;
  const accuracy = Math.round((correctCount / session.questions.length) * 100);

  return (
    <div className="max-w-xl mx-auto bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-8 animate-fade-in">
      <div className="text-center space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-250/30">
          Practice Complete
        </span>
        <h2 className="text-2xl font-extrabold tracking-tight leading-tight">Performance Summary</h2>
      </div>

      {/* Accuracy Gauge & Stats breakdown */}
      <div className="grid grid-cols-3 gap-4 text-center">
        <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-250/50 dark:border-slate-850 rounded-2xl shadow-inner">
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-450 tracking-tight">{accuracy}%</p>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Accuracy</p>
        </div>
        <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-250/50 dark:border-slate-850 rounded-2xl shadow-inner">
          <p className="text-2xl font-extrabold text-slate-800 dark:text-slate-250 tracking-tight">{correctCount}</p>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Correct</p>
        </div>
        <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-250/50 dark:border-slate-850 rounded-2xl shadow-inner">
          <p className="text-2xl font-extrabold text-red-500 dark:text-red-450 tracking-tight">{incorrectCount}</p>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Mistakes</p>
        </div>
      </div>

      {/* List of mistakes */}
      {incorrectCount > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <XCircle size={14} className="text-red-500" /> Review Incorrect Answers
          </h4>
          
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto pr-2 border border-slate-250/45 dark:border-slate-850 rounded-2xl p-4 bg-slate-50/20">
            {session.questions.filter((q) => session.answers[q.id] !== q.answer).map((q, idx) => {
              const selectedAnswer = session.answers[q.id];
              return (
                <div key={q.id} className={`py-3 ${idx === 0 ? "pt-0" : ""}`}>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 leading-snug">
                    {q.question}
                  </p>
                  <p className="text-[11px] text-red-500 dark:text-red-400 font-medium mt-1">
                    Your answer: "{q.options[selectedAnswer - 1] || "Unanswered"}"
                  </p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-450 font-semibold">
                    Correct: "{q.options[q.answer - 1]}"
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Action CTA Stack */}
      <div className="grid gap-3 pt-2">
        {incorrectCount > 0 && (
          <button
            onClick={handleRetryMistakes}
            className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 border-emerald-700 text-white rounded-2xl font-extrabold text-sm transition-all shadow-md shadow-emerald-950/10"
          >
            <RotateCcw size={16} /> Retry Mistakes ({incorrectCount})
          </button>
        )}
        
        <button
          onClick={resetPractice}
          className="w-full flex items-center justify-center gap-2 py-3 bg-slate-100 hover:bg-slate-250 dark:bg-slate-900 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-350 rounded-2xl font-bold text-sm transition-all"
        >
          <BookOpen size={16} /> Setup New Practice Set
        </button>

        <button
          onClick={() => {
            resetPractice();
            setActiveTab("dashboard");
          }}
          className="w-full flex items-center justify-center gap-2 py-3 border border-slate-100 hover:bg-slate-50 dark:border-slate-850 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 rounded-2xl font-medium text-xs transition-all"
        >
          Return to Dashboard
        </button>
      </div>
    </div>
  );
}
