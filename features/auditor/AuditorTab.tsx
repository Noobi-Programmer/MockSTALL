import React, { useMemo } from "react";
import { 
  Check, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  RotateCcw, 
  Copy, 
  CheckCircle2, 
  AlertTriangle,
  Image as ImageIcon
} from "lucide-react";
import { useAuditorStore } from "../../stores/useAuditorStore.js";
import { useHasHydrated } from "../../stores/useHasHydrated.js";
import { getQuestionSignUrl } from "../../lib/overrideSign.js";
import questionsData from "../../question-bank/tn/en/questions.json" with { type: "json" };
import { Question } from "../../types/index.js";

const questions = questionsData as Question[];

interface UniqueSign {
  imagePath: string;
  overridePath: string;
  questions: Question[];
}

export default function AuditorTab() {
  const hasHydrated = useHasHydrated();
  const { auditStatus, currentIndex, setAuditStatus, setCurrentIndex, resetAudits } = useAuditorStore();

  // Extract unique sign objects
  const uniqueSigns = useMemo(() => {
    const map = new Map<string, Question[]>();
    questions.forEach((q) => {
      if (q.image) {
        const list = map.get(q.image) || [];
        list.push(q);
        map.set(q.image, list);
      }
    });

    return Array.from(map.entries()).map(([imagePath, list]) => {
      // Find override SVG path using our existing lib function
      const fakeQuestion = { ...list[0], image: imagePath };
      const overridePath = getQuestionSignUrl(fakeQuestion);
      return {
        imagePath,
        overridePath,
        questions: list,
      } as UniqueSign;
    });
  }, []);

  const totalSigns = uniqueSigns.length;
  const currentSign = uniqueSigns[currentIndex] || null;

  // Stats calculation
  const stats = useMemo(() => {
    if (!hasHydrated) return { audited: 0, passed: 0, failed: 0 };
    let audited = 0;
    let passed = 0;
    let failed = 0;
    uniqueSigns.forEach((s) => {
      const status = auditStatus[s.imagePath];
      if (status) {
        audited++;
        if (status === "pass") passed++;
        else failed++;
      }
    });
    return { audited, passed, failed };
  }, [auditStatus, uniqueSigns, hasHydrated]);

  const handleAudit = (status: "pass" | "fail") => {
    if (!currentSign) return;
    setAuditStatus(currentSign.imagePath, status);
    // Auto advance if not at the end
    if (currentIndex < totalSigns - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < totalSigns - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  // Copy failed list utility
  const copyFailedList = () => {
    const failedList = uniqueSigns
      .filter((s) => auditStatus[s.imagePath] === "fail")
      .map((s) => ({
        imagePath: s.imagePath,
        signName: s.imagePath.split("/").pop(),
        overridePath: s.overridePath,
        associatedQuestions: s.questions.map((q) => ({ id: q.id, question: q.question })),
      }));

    navigator.clipboard.writeText(JSON.stringify(failedList, null, 2))
      .then(() => alert("Copied failed signs list to clipboard! You can paste it directly to Antigravity."))
      .catch((err) => console.error("Failed to copy list:", err));
  };

  if (totalSigns === 0) {
    return (
      <div className="bg-white dark:bg-[var(--color-dark-card)] p-8 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
        <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-400">
          <ImageIcon size={28} />
        </div>
        <h2 className="text-xl font-bold">No Signs in Question Bank</h2>
        <p className="text-sm text-slate-400 max-w-sm mx-auto">There are no questions with image signs referenced in the loaded TN English question bank.</p>
      </div>
    );
  }

  const currentStatus = hasHydrated ? auditStatus[currentSign?.imagePath || ""] : null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header and Stats */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sign Quality Auditor</h1>
          <p className="text-xs text-slate-400 dark:text-slate-400 mt-1">Review the quality of PDF PNG extracts vs high-contrast SVG overrides.</p>
        </div>
        
        {/* Stats Row */}
        <div className="flex items-center gap-3 bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 p-3 rounded-2xl shadow-sm text-xs font-semibold">
          <span className="text-slate-400">Progress: {stats.audited}/{totalSigns}</span>
          <span className="w-px h-4 bg-slate-200 dark:bg-slate-800"></span>
          <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <Check size={12} /> {stats.passed} Pass
          </span>
          <span className="w-px h-4 bg-slate-200 dark:bg-slate-800"></span>
          <span className="text-red-500 flex items-center gap-1">
            <X size={12} /> {stats.failed} Fail
          </span>
          {stats.failed > 0 && (
            <>
              <span className="w-px h-4 bg-slate-200 dark:bg-slate-800"></span>
              <button 
                onClick={copyFailedList}
                className="flex items-center gap-1 text-slate-600 hover:text-emerald-500 dark:text-slate-300 dark:hover:text-emerald-400 cursor-pointer"
              >
                <Copy size={12} /> Export Failures
              </button>
            </>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
        <div 
          className="bg-emerald-600 h-full transition-all duration-300"
          style={{ width: `${(stats.audited / totalSigns) * 100}%` }}
        />
      </div>

      {/* Main Review Grid */}
      {currentSign && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Left Panel: Comparison Images */}
          <div className="bg-white dark:bg-[var(--color-dark-card)] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center space-y-6">
            <div className="w-full text-center">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest block">Sign Image Source Comparison</span>
            </div>
            
            <div className="grid grid-cols-2 gap-8 w-full max-w-sm">
              {/* Original PDF PNG */}
              <div className="flex flex-col items-center space-y-3">
                <span className="text-xs font-semibold text-slate-500">PDF Extract (PNG)</span>
                <div className="w-28 h-28 md:w-36 md:h-36 bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-center overflow-hidden p-3 shadow-inner">
                  <img 
                    src={currentSign.imagePath} 
                    alt="Original sign"
                    className="max-w-full max-h-full object-contain filter drop-shadow-sm select-none"
                  />
                </div>
                <span className="text-[9px] font-medium text-slate-400 dark:text-slate-500 truncate max-w-full block">
                  {currentSign.imagePath.split("/").pop()}
                </span>
              </div>

              {/* Vector SVG Override */}
              <div className="flex flex-col items-center space-y-3">
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Vector Override (SVG)</span>
                <div className="w-28 h-28 md:w-36 md:h-36 bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-center overflow-hidden p-3 shadow-inner">
                  {currentSign.overridePath.startsWith("/signs/") ? (
                    <img 
                      src={currentSign.overridePath} 
                      alt="Vector override sign"
                      className="max-w-full max-h-full object-contain filter drop-shadow-sm select-none"
                    />
                  ) : (
                    <div className="text-center p-2 text-[10px] text-slate-400 flex flex-col items-center justify-center h-full space-y-1">
                      <AlertTriangle size={16} className="text-amber-500" />
                      <span>No Vector SVG Override Yet</span>
                    </div>
                  )}
                </div>
                <span className="text-[9px] font-medium text-slate-400 dark:text-slate-500 truncate max-w-full block">
                  {currentSign.overridePath.startsWith("/signs/") ? currentSign.overridePath.split("/").pop() : "None"}
                </span>
              </div>
            </div>

            {/* Voting buttons */}
            <div className="flex gap-4 w-full pt-4">
              <button
                onClick={() => handleAudit("fail")}
                className={`flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm cursor-pointer transition-all border ${
                  currentStatus === "fail"
                    ? "bg-red-500/20 text-red-500 border-red-500"
                    : "bg-slate-50 dark:bg-slate-800/40 hover:bg-red-50 hover:text-red-500 border-slate-200 dark:border-slate-800"
                }`}
              >
                <X size={16} /> Fail (Needs Edit)
              </button>
              
              <button
                onClick={() => handleAudit("pass")}
                className={`flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm cursor-pointer transition-all border ${
                  currentStatus === "pass"
                    ? "bg-emerald-600/20 text-emerald-500 border-emerald-500"
                    : "bg-slate-50 dark:bg-slate-800/40 hover:bg-emerald-50 hover:text-emerald-600 border-slate-200 dark:border-slate-800"
                }`}
              >
                <Check size={16} /> Pass (Looks Good)
              </button>
            </div>
          </div>

          {/* Right Panel: Associated Questions */}
          <div className="bg-white dark:bg-[var(--color-dark-card)] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-[400px]">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest block mb-4">
              Associated Questions ({currentSign.questions.length})
            </span>
            
            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {currentSign.questions.map((q, idx) => (
                <div key={q.id} className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 space-y-3">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 font-semibold">
                    <span>Q. {idx + 1} of {currentSign.questions.length}</span>
                    <span>ID: {q.id}</span>
                  </div>
                  <h3 className="text-sm font-bold leading-relaxed">{q.question}</h3>
                  <div className="space-y-1.5 pt-1">
                    {q.options.map((opt, oIdx) => {
                      const isCorrect = (oIdx + 1) === Number(q.answer);
                      return (
                        <div 
                          key={oIdx} 
                          className={`flex items-start gap-2 p-2 rounded-xl text-xs ${
                            isCorrect 
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 font-medium" 
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          <span className="font-semibold">{oIdx + 1}.</span>
                          <span>{opt}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Slider & Navigation Panel */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-[var(--color-dark-card)] border border-slate-200 dark:border-slate-800 p-4 rounded-3xl shadow-sm">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="text-sm font-bold">Sign {currentIndex + 1} of {totalSigns}</span>
          <button
            onClick={handleNext}
            disabled={currentIndex === totalSigns - 1}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Index Jump Slider */}
        <div className="flex-1 max-w-md w-full px-4">
          <input 
            type="range" 
            min={0}
            max={totalSigns - 1}
            value={currentIndex}
            onChange={(e) => setCurrentIndex(Number(e.target.value))}
            className="w-full h-1 bg-slate-200 dark:bg-slate-850 rounded-lg appearance-none cursor-pointer accent-emerald-600"
          />
        </div>

        <button
          onClick={resetAudits}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-500 dark:hover:text-red-400 border border-slate-200 dark:border-slate-800 hover:border-red-500/30 px-3 py-2 rounded-xl cursor-pointer"
        >
          <RotateCcw size={12} /> Reset Audits
        </button>
      </div>

      {/* Failed Summary (if any) */}
      {stats.failed > 0 && (
        <div className="bg-red-500/5 dark:bg-red-950/10 border border-red-500/20 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
              <AlertTriangle size={16} /> Needs Better Vector SVGs ({stats.failed} signs)
            </h3>
            <button
              onClick={copyFailedList}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold cursor-pointer transition-all"
            >
              <Copy size={12} /> Copy JSON List
            </button>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
            {uniqueSigns.map((s, idx) => {
              if (auditStatus[s.imagePath] !== "fail") return null;
              return (
                <button
                  key={s.imagePath}
                  onClick={() => setCurrentIndex(idx)}
                  className="relative p-2 bg-white dark:bg-black/20 border border-red-500/30 rounded-xl hover:border-red-500 flex items-center justify-center h-16 w-full cursor-pointer overflow-hidden group"
                >
                  <img src={s.imagePath} className="max-h-full max-w-full object-contain filter drop-shadow-sm" />
                  <span className="absolute bottom-0 right-0 bg-red-500 text-white text-[8px] px-1 rounded-tl-md font-bold">Q.{idx+1}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
