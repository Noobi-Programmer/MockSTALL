import React, { useState, useEffect } from "react";
import { 
  Play, 
  Clock, 
  BookOpen, 
  Bookmark, 
  CheckCircle2, 
  AlertTriangle,
  RotateCcw,
  Compass
} from "lucide-react";
import { useExamStore } from "../../stores/useExamStore.js";
import { useBookmarkStore } from "../../stores/useBookmarkStore.js";
import { usePracticeStore } from "../../stores/usePracticeStore.js";
import { useAppStore } from "../../stores/useAppStore.js";
import { useHasHydrated } from "../../stores/useHasHydrated.js";

const localSvgSigns = [
  "/signs/stop.svg",
  "/signs/no_entry.svg",
  "/signs/give_way.svg",
  "/signs/speed_limit_50.svg",
  "/signs/one_way.svg",
  "/signs/left_turn_prohibited.svg",
  "/signs/right_turn_prohibited.svg",
  "/signs/horn_prohibited.svg"
];

export default function DashboardTab() {
  const hasHydrated = useHasHydrated();
  const { history, session: examSession, clearHistory } = useExamStore();
  const { bookmarks } = useBookmarkStore();
  const { session: practiceSession } = usePracticeStore();
  const { setActiveTab } = useAppStore();

  const [currentSignIndex, setCurrentSignIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSignIndex((prev) => (prev + 1) % localSvgSigns.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const currentSignUrl = localSvgSigns[currentSignIndex];

  const totalExams = hasHydrated ? history.length : 0;
  const passedExams = hasHydrated ? history.filter((h) => h.passed).length : 0;
  const passRate = totalExams > 0 ? Math.round((passedExams / totalExams) * 100) : 0;
  
  // Calculate average accuracy
  let avgAccuracy = 0;
  if (totalExams > 0) {
    const totalCorrect = history.reduce((sum, h) => sum + h.score, 0);
    const totalQuestions = history.reduce((sum, h) => sum + h.total, 0);
    avgAccuracy = Math.round((totalCorrect / totalQuestions) * 100);
  }

  // Calculate topic breakdown from exam history
  const topicStats: Record<string, { total: number; correct: number }> = {
    "road-signs": { total: 0, correct: 0 },
    "road-rules": { total: 0, correct: 0 },
  };

  if (hasHydrated && history.length > 0) {
    history.forEach((attempt) => {
      attempt.questions.forEach((q) => {
        const userAnswer = attempt.answers[q.id];
        const isCorrect = userAnswer === q.answer;
        const cat = q.category === "road-signs" ? "road-signs" : "road-rules";
        
        if (userAnswer !== undefined) {
          topicStats[cat].total += 1;
          if (isCorrect) {
            topicStats[cat].correct += 1;
          }
        }
      });
    });
  }

  // Format time utility
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const hasActivePractice = hasHydrated && practiceSession && !practiceSession.isFinished;
  const hasActiveExam = hasHydrated && examSession && !examSession.isFinished;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-800 to-teal-700 p-6 md:p-8 text-white shadow-lg shadow-emerald-950/20 flex flex-col md:flex-row items-center justify-between gap-8 animate-fade-in">
        <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-600/20 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="relative z-10 max-w-xl space-y-4 flex-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/30 text-emerald-100 backdrop-blur-md">
            <Compass size={12} /> Active Jurisdiction: TN (Tamil Nadu)
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">
            Master Your Indian Learner License Exam
          </h1>
          <p className="text-emerald-100/90 text-sm leading-relaxed">
            Practise coordinate-validated questions, inspect lossless traffic signs, and run timed mock exams. Straightforward, responsive, and completely offline-capable.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button 
              onClick={() => setActiveTab("practice")}
              className="flex items-center gap-2 px-5 py-2.5 bg-white text-emerald-800 hover:bg-slate-100 rounded-xl font-bold text-sm transition-all shadow-md shadow-emerald-950/10 cursor-pointer"
            >
              <Play size={16} fill="currentColor" /> Start Practice
            </button>
            <button 
              onClick={() => setActiveTab("exam")}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-700/50 hover:bg-emerald-700/80 border border-emerald-500/30 text-white rounded-xl font-bold text-sm transition-all cursor-pointer"
            >
              <Clock size={16} /> Take Mock Exam
            </button>
          </div>
        </div>

        {/* SVG Signs Slideshow */}
        <div className="relative z-10 w-28 h-28 md:w-36 md:h-36 flex items-center justify-center bg-white/10 dark:bg-black/20 rounded-2xl border border-white/10 backdrop-blur-md shadow-inner overflow-hidden shrink-0">
          <img
            key={currentSignIndex}
            src={currentSignUrl}
            alt="Traffic sign preview"
            className="w-16 h-16 md:w-20 md:h-20 object-contain animate-fade-in-out select-none pointer-events-none filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.15)]"
          />
        </div>
      </div>

      {/* Resume Cards Section */}
      {(hasActivePractice || hasActiveExam) && (
        <div className="grid md:grid-cols-2 gap-4">
          {hasActivePractice && (
            <div className="flex items-center justify-between p-5 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-800/30 rounded-2xl shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Practice Session In Progress</span>
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Question {practiceSession.currentIndex + 1} of {practiceSession.questions.length}
                </h3>
              </div>
              <button
                onClick={() => setActiveTab("practice")}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-xs transition-all shadow-md shadow-emerald-900/10"
              >
                Resume
              </button>
            </div>
          )}

          {hasActiveExam && (
            <div className="flex items-center justify-between p-5 bg-amber-50 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-800/30 rounded-2xl shadow-sm">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Mock Exam In Progress</span>
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {formatTime(examSession.timeRemaining)} remaining
                </h3>
              </div>
              <button
                onClick={() => setActiveTab("exam")}
                className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-semibold text-xs transition-all shadow-md shadow-amber-900/10"
              >
                Resume
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Bookmarks Count */}
        <div className="p-5 bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Bookmark size={18} />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Bookmarks</p>
          <p className="text-2xl font-extrabold tracking-tight">
            {hasHydrated ? bookmarks.length : 0}
          </p>
        </div>

        {/* Exams Taken */}
        <div className="p-5 bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Clock size={18} />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Exams Taken</p>
          <p className="text-2xl font-extrabold tracking-tight">{totalExams}</p>
        </div>

        {/* Average Score */}
        <div className="p-5 bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <CheckCircle2 size={18} />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Avg Accuracy</p>
          <p className="text-2xl font-extrabold tracking-tight">
            {totalExams > 0 ? `${avgAccuracy}%` : "—"}
          </p>
        </div>

        {/* Passing Rate */}
        <div className="p-5 bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-2">
          <div className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Play size={18} fill="currentColor" />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Exam Pass Rate</p>
          <p className="text-2xl font-extrabold tracking-tight">
            {totalExams > 0 ? `${passRate}%` : "—"}
          </p>
        </div>
      </div>

      {/* Topic breakdown */}
      <div className="bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
        <h2 className="text-lg font-extrabold tracking-tight">Topic Performance Insights</h2>
        
        <div className="grid md:grid-cols-2 gap-6">
          {Object.entries(topicStats).map(([key, stats]) => {
            const label = key === "road-signs" ? "Road Signs" : "Road Rules";
            const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
            const hasData = stats.total >= 5;

            return (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span className="text-slate-700 dark:text-slate-350">{label}</span>
                  <span className={hasData ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400 font-medium text-xs"}>
                    {hasData ? `${accuracy}% Accuracy` : "Not enough answers yet"}
                  </span>
                </div>
                
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div
                    style={{ width: hasData ? `${accuracy}%` : "0%" }}
                    className="bg-emerald-600 dark:bg-emerald-500 h-full rounded-full transition-all duration-500"
                  ></div>
                </div>
                
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  {stats.total} total responses recorded. {hasData ? `Practised extensively.` : `Complete more mock exams to reveal metrics.`}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Attempts History */}
      <div className="bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold tracking-tight">Recent Exam Attempts</h2>
          {totalExams > 0 && (
            <button
              onClick={clearHistory}
              className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-red-500 dark:text-red-400 rounded-xl transition-all"
            >
              <RotateCcw size={12} /> Clear History
            </button>
          )}
        </div>

        {totalExams === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <p className="text-sm font-medium">No test attempts recorded yet.</p>
            <p className="text-xs text-slate-500 mt-1">Take a timed mock exam to test your readiness.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {history.slice(0, 5).map((attempt) => (
              <div key={attempt.id} className="py-4 flex items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      attempt.passed
                        ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-450 border border-emerald-200/30"
                        : "bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-450 border border-red-200/30"
                    }`}>
                      {attempt.passed ? "Passed" : "Failed"}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-450 font-semibold">
                      {new Date(attempt.date).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-400">
                    Accuracy: {attempt.score} / {attempt.total} questions correct
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    {Math.round((attempt.score / attempt.total) * 100)}%
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-450 font-medium">
                    Time: {formatTime(attempt.timeSpent)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
