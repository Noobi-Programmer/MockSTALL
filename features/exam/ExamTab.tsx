import React, { useState, useEffect } from "react";
import { 
  Check, 
  X, 
  Clock, 
  HelpCircle, 
  Flag, 
  Maximize2,
  AlertTriangle,
  Play,
  RotateCcw,
  ListFilter,
  CheckCircle2,
  XCircle
} from "lucide-react";
import { useExamStore } from "../../stores/useExamStore.js";
import { useAppStore } from "../../stores/useAppStore.js";
import { useHasHydrated } from "../../stores/useHasHydrated.js";
import { getQuestionSignUrl } from "../../lib/overrideSign.js";
import questionsData from "../../question-bank/tn/en/questions.json" with { type: "json" };
import { Question } from "../../types/index.js";

const questions = questionsData as Question[];

export default function ExamTab() {
  const hasHydrated = useHasHydrated();
  const { 
    session, 
    history,
    startExam, 
    selectAnswer, 
    toggleFlag, 
    setCurrentIndex, 
    decrementTimer, 
    finishExam, 
    resetExam 
  } = useExamStore();
  
  const { setActiveTab } = useAppStore();

  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [zoomOpen, setZoomOpen] = useState<boolean>(false);

  // Keyboard handler for ESC zoom
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Timer Tick hook
  useEffect(() => {
    if (session && session.isStarted && !session.isFinished) {
      if (session.timeRemaining > 0) {
        const interval = setInterval(() => {
          decrementTimer();
        }, 1000);
        return () => clearInterval(interval);
      } else {
        // Time ran out, auto submit
        handleSubmit();
      }
    }
  }, [session?.timeRemaining, session?.isStarted, session?.isFinished]);

  const handleBegin = () => {
    // Partition questions
    const rulesPool = questions.filter((q) => q.category === "road-rules");
    const signsPool = questions.filter((q) => q.category === "road-signs");

    // Shuffle both pool parts
    const shuffledRules = [...rulesPool].sort(() => Math.random() - 0.5);
    const shuffledSigns = [...signsPool].sort(() => Math.random() - 0.5);

    // Take 15 of each for a balanced 30 questions set
    const selectedQuestions = [
      ...shuffledRules.slice(0, 15),
      ...shuffledSigns.slice(0, 15)
    ].sort(() => Math.random() - 0.5); // final shuffle to interlace

    startExam(selectedQuestions);
    setConfirmOpen(false);
  };

  const handleSubmit = () => {
    if (!session) return;
    const timeSpent = 1200 - session.timeRemaining;
    finishExam(timeSpent);
    setConfirmOpen(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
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

  // --- STATE 1: EXAM INSTRUCTIONS ---
  if (session === null) {
    return (
      <div className="max-w-xl mx-auto bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-8 animate-fade-in">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-450 flex items-center justify-center mx-auto shadow-sm">
            <Clock size={32} />
          </div>
          <h2 className="text-xl font-extrabold tracking-tight">Tamil Nadu RTO Mock Exam</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Strict simulation of the official Learner License test guidelines.
          </p>
        </div>

        {/* Rules Summary */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-900/50 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Exam Specifications</h3>
          
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="p-3 bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-xl">
              <span className="text-2xl font-extrabold tracking-tight">30</span>
              <p className="text-[10px] text-slate-500 dark:text-slate-450 font-bold uppercase tracking-wider">Questions</p>
            </div>
            <div className="p-3 bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-xl">
              <span className="text-2xl font-extrabold tracking-tight">20m</span>
              <p className="text-[10px] text-slate-500 dark:text-slate-450 font-bold uppercase tracking-wider">Time Limit</p>
            </div>
          </div>

          <div className="space-y-3 pt-2 text-xs font-medium text-slate-650 dark:text-slate-350 leading-relaxed list-disc pl-2">
            <p className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0"></span>
              Requires at least <strong className="text-slate-850 dark:text-slate-100">24 / 30 correct answers</strong> (80%) to receive a passing score.
            </p>
            <p className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0"></span>
              Questions contain 15 road-rules and 15 road-signs questions.
            </p>
            <p className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0"></span>
              No instant correctness feedback is given. All rationale and answer keys are locked until final submission.
            </p>
          </div>
        </div>

        <button
          onClick={handleBegin}
          className="w-full flex items-center justify-center gap-2 py-3.5 bg-amber-600 hover:bg-amber-700 border-amber-700 text-white rounded-2xl font-bold text-sm transition-all shadow-md shadow-amber-950/10"
        >
          <Play size={16} fill="currentColor" /> Begin Timed Exam
        </button>
      </div>
    );
  }

  // --- STATE 2: ACTIVE EXAM ---
  if (!session.isFinished) {
    const q = session.questions[session.currentIndex];
    const signUrl = getQuestionSignUrl(q);
    const selectedAnswer = session.answers[q.id];
    const isFlagged = session.flagged.includes(q.id);

    const unansweredCount = session.questions.filter(
      (question) => session.answers[question.id] === undefined
    ).length;

    return (
      <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6 animate-fade-in relative items-start">
        
        {/* LEFT COLUMN: ACTIVE QUESTION CARD */}
        <div className="md:col-span-2 space-y-4">
          {/* Header & Timer bar */}
          <div className="flex items-center justify-between p-4 bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <span>Question {session.currentIndex + 1} of {session.questions.length}</span>
            </div>
            
            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-sm font-bold font-mono ${
              session.timeRemaining < 180
                ? "bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200/30"
                : "bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-450 border border-amber-200/30"
            }`}>
              <Clock size={16} /> {formatTime(session.timeRemaining)}
            </div>
          </div>

          {/* Core Question Card */}
          <div className="bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 capitalize">
                {q.category.replace("-", " ")}
              </span>

              <button
                onClick={() => toggleFlag(q.id)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold transition-all ${
                  isFlagged
                    ? "bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/30"
                    : "text-slate-400 hover:text-slate-500 hover:bg-slate-50 border-slate-200 dark:border-slate-800"
                }`}
                title="Flag for Review"
              >
                <Flag size={14} fill={isFlagged ? "currentColor" : "none"} /> Flag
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
                  >
                    <Maximize2 size={14} />
                  </button>
                </div>
              )}
            </div>

            {/* Answer Selector */}
            <div className="grid gap-3 pt-2">
              {q.options.map((option, idx) => {
                const optionNumber = idx + 1;
                const isSelected = selectedAnswer === optionNumber;

                return (
                  <button
                    key={idx}
                    onClick={() => selectAnswer(q.id, optionNumber)}
                    className={`w-full flex items-start gap-4 p-4 text-left border rounded-2xl transition-all font-semibold text-sm leading-snug ${
                      isSelected
                        ? "border-amber-500 bg-amber-500/5 text-amber-850 dark:text-amber-400 ring-2 ring-amber-500/20"
                        : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/30 dark:bg-slate-900/30"
                    }`}
                  >
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border text-[11px] font-bold ${
                      isSelected
                        ? "bg-amber-500 border-amber-500 text-white"
                        : "border-slate-300 dark:border-slate-700 text-slate-500"
                    }`}>
                      {optionNumber}
                    </span>
                    <span className="flex-1 pt-0.5">{option}</span>
                  </button>
                );
              })}
            </div>

            {/* Navigation Card Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setCurrentIndex(session.currentIndex - 1)}
                disabled={session.currentIndex === 0}
                className={`px-4 py-2 border rounded-xl font-bold text-xs transition-all ${
                  session.currentIndex === 0
                    ? "border-slate-100 dark:border-slate-850 text-slate-300 cursor-not-allowed"
                    : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-650 dark:text-slate-350"
                }`}
              >
                Previous
              </button>

              <button
                onClick={() => setCurrentIndex(session.currentIndex + 1)}
                disabled={session.currentIndex === session.questions.length - 1}
                className={`px-4 py-2 border rounded-xl font-bold text-xs transition-all ${
                  session.currentIndex === session.questions.length - 1
                    ? "border-slate-100 dark:border-slate-850 text-slate-300 cursor-not-allowed"
                    : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-650 dark:text-slate-350"
                }`}
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: NAVIGATION GRID PALETTE & SUBMIT */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-5">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Question Grid</h4>
            
            {/* Grid 1-30 */}
            <div className="grid grid-cols-5 gap-2">
              {session.questions.map((question, idx) => {
                const ans = session.answers[question.id];
                const flag = session.flagged.includes(question.id);
                const isCurrent = session.currentIndex === idx;
                
                let boxClass = "border-slate-200 dark:border-slate-800 text-slate-500 bg-slate-50/20 dark:bg-slate-900/10";
                
                if (flag) {
                  boxClass = "border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-400";
                } else if (ans !== undefined) {
                  boxClass = "border-emerald-600 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400";
                }

                if (isCurrent) {
                  boxClass += " ring-2 ring-emerald-500 ring-offset-2 dark:ring-offset-slate-950";
                }

                return (
                  <button
                    key={question.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-9 rounded-lg border font-bold text-xs flex items-center justify-center transition-all ${boxClass}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[10px] text-slate-450 dark:text-slate-400 font-semibold border-t border-slate-100 dark:border-slate-800 pt-3">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm border border-emerald-600 bg-emerald-600/15"></span> Answered
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm border border-amber-500 bg-amber-500/15"></span> Flagged
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm border border-slate-350 bg-slate-50/50"></span> Unanswered
              </span>
            </div>

            {/* Submit test CTA */}
            <button
              onClick={() => setConfirmOpen(true)}
              className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-2xl font-bold text-sm transition-all shadow-md shadow-amber-950/10"
            >
              Finish & Submit Exam
            </button>
          </div>
        </div>

        {/* Media Zoom Overlay */}
        {zoomOpen && signUrl && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-md animate-fade-in">
            <div
              className="relative max-w-lg w-full bg-white dark:bg-slate-950 p-6 rounded-3xl shadow-2xl flex flex-col items-center gap-6 border border-slate-200 dark:border-slate-850"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setZoomOpen(false)}
                className="absolute right-4 top-4 p-2 rounded-xl text-slate-400 hover:text-slate-500 dark:hover:text-slate-305 hover:bg-slate-100 dark:hover:bg-slate-850 transition-all focus:outline-none"
              >
                <X size={20} />
              </button>
              
              <h4 className="text-sm font-extrabold tracking-tight uppercase text-slate-450 w-full text-center">
                High-Contrast SVG Preview
              </h4>
              
              <div className="w-64 h-64 bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 flex items-center justify-center shadow-inner">
                <img
                  src={signUrl}
                  alt="Expanded sign view"
                  className="w-48 h-48 object-contain"
                />
              </div>
            </div>
          </div>
        )}

        {/* Submit Confirm Dialog */}
        {confirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-md animate-fade-in">
            <div className="max-w-md w-full bg-white dark:bg-[var(--color-dark-card)] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl space-y-6">
              <div className="flex items-center gap-3 text-amber-600 dark:text-amber-450">
                <AlertTriangle size={24} />
                <h3 className="text-base font-extrabold tracking-tight">Confirm Submission</h3>
              </div>

              <div className="space-y-2 text-xs font-semibold text-slate-650 dark:text-slate-350 leading-relaxed">
                <p>Are you sure you want to finish and submit your mock exam?</p>
                {unansweredCount > 0 && (
                  <p className="p-3 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 rounded-xl border border-red-200/30">
                    Warning: You have <strong>{unansweredCount} unanswered questions</strong>. Unanswered items receive zero points.
                  </p>
                )}
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setConfirmOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-650 dark:text-slate-350 rounded-xl font-bold text-xs transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs transition-all shadow-sm"
                >
                  Submit Exam
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    );
  }

  // --- STATE 3: EXAM COMPLETED SUMMARY/REVIEW ---
  const lastAttempt = history[0]; // the attempt we just completed
  if (!lastAttempt) return null;

  const scorePct = Math.round((lastAttempt.score / lastAttempt.total) * 100);

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fade-in pb-10">
      
      {/* Result Status Banner */}
      <div className={`p-6 border border-slate-200 dark:border-slate-800 rounded-3xl text-center space-y-4 shadow-sm ${
        lastAttempt.passed
          ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300/40"
          : "bg-red-50/50 dark:bg-red-950/20 border-red-300/40"
      }`}>
        <div className="space-y-1">
          <span className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
            lastAttempt.passed
              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : "bg-red-500/10 text-red-700 dark:text-red-400"
          }`}>
            Mock Exam Result
          </span>
          <h2 className={`text-3xl font-extrabold tracking-tight pt-2 ${
            lastAttempt.passed ? "text-emerald-600 dark:text-emerald-450" : "text-red-650 dark:text-red-450"
          }`}>
            {lastAttempt.passed ? "PASSED" : "FAILED"}
          </h2>
        </div>

        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 leading-snug max-w-sm mx-auto">
          {lastAttempt.passed 
            ? `Congratulations! You scored ${lastAttempt.score} / ${lastAttempt.total} (${scorePct}%) and passed the simulated Tamil Nadu RTO test.`
            : `You scored ${lastAttempt.score} / ${lastAttempt.total} (${scorePct}%), which is below the passing mark of 24 correct answers.`
          }
        </p>

        <div className="flex gap-4 items-center justify-center text-xs font-semibold text-slate-500">
          <span>Time: {formatTime(lastAttempt.timeSpent)}</span>
          <span>•</span>
          <span>Ruleset: TN v1.0</span>
        </div>
      </div>

      {/* Answer Key Review Details */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <ListFilter size={14} /> Step-by-Step Answer Review
        </h3>

        <div className="space-y-4">
          {lastAttempt.questions.map((question, idx) => {
            const userAnswer = lastAttempt.answers[question.id];
            const isCorrect = userAnswer === question.answer;
            const signUrl = getQuestionSignUrl(question);

            return (
              <div 
                key={question.id}
                className={`p-5 bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm space-y-4 ${
                  isCorrect 
                    ? "border-l-4 border-l-emerald-500" 
                    : "border-l-4 border-l-red-500"
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-bold text-slate-400">
                    Question {idx + 1} of {lastAttempt.total}
                  </span>
                  
                  <span className={`flex items-center gap-1 text-xs font-bold ${
                    isCorrect ? "text-emerald-600" : "text-red-500"
                  }`}>
                    {isCorrect ? <CheckCircle2 size={14} /> : <XCircle size={14} />} {isCorrect ? "Correct" : "Incorrect"}
                  </span>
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
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-snug">
                    {question.question}
                  </p>
                </div>

                {/* Selected vs Correct Option */}
                <div className="space-y-1.5 pt-2 border-t border-slate-50 dark:border-slate-800 text-xs font-semibold">
                  <div className="flex items-start gap-2">
                    <span className="text-slate-400 w-16 shrink-0">Selected:</span>
                    <span className={isCorrect ? "text-emerald-600" : "text-red-500"}>
                      "{question.options[userAnswer - 1] || "Unanswered"}"
                    </span>
                  </div>
                  {!isCorrect && (
                    <div className="flex items-start gap-2">
                      <span className="text-slate-400 w-16 shrink-0">Correct:</span>
                      <span className="text-emerald-600">
                        "{question.options[question.answer - 1]}"
                      </span>
                    </div>
                  )}
                </div>

                {/* Rationale explanation */}
                <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 leading-relaxed space-y-1">
                  <strong className="text-slate-400 font-bold block text-[10px] uppercase tracking-wider">Explanation</strong>
                  <p className="font-semibold text-slate-700 dark:text-slate-350">
                    {question.explanation || `Correct answer is option ${question.answer}: "${question.options[question.answer - 1]}".`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer controls */}
      <div className="grid gap-3 pt-4">
        <button
          onClick={handleBegin}
          className="w-full flex items-center justify-center gap-2 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-2xl font-extrabold text-sm transition-all shadow-md shadow-amber-950/10"
        >
          <RotateCcw size={16} /> Take Another Exam
        </button>
        
        <button
          onClick={() => {
            resetExam();
            setActiveTab("dashboard");
          }}
          className="w-full flex items-center justify-center gap-2 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-350 rounded-2xl font-bold text-sm transition-all"
        >
          Back to Dashboard
        </button>
      </div>

    </div>
  );
}
