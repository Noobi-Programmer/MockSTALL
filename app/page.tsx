"use client";

import React from "react";
import { AppShell } from "../components/AppShell.js";
import { useAppStore } from "../stores/useAppStore.js";
import manifest from "../question-bank/tn/en/manifest.json" with { type: "json" };
import { 
  Play, 
  Clock, 
  Bookmark, 
  BookOpen, 
  HelpCircle, 
  Compass, 
  CheckCircle2, 
  FileText,
  BookmarkCheck
} from "lucide-react";

export default function Home() {
  const { activeTab, setActiveTab } = useAppStore();
  const [currentSignIndex, setCurrentSignIndex] = React.useState(0);
  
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

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSignIndex((prev) => (prev + 1) % localSvgSigns.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const currentSignUrl = localSvgSigns[currentSignIndex];

  return (
    <AppShell>
      {activeTab === "dashboard" && (
        <div className="space-y-8 animate-fade-in">
          {/* Hero Banner */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-800 to-teal-700 p-6 md:p-8 text-white shadow-lg shadow-emerald-950/20 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-600/20 rounded-full blur-3xl -mr-20 -mt-20"></div>
            <div className="relative z-10 max-w-xl space-y-4 flex-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/30 text-emerald-100 backdrop-blur-md">
                <Compass size={12} /> Active Jurisdiction: TN (Tamil Nadu)
              </span>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">
                Master Your Indian Learner License Exam
              </h1>
              <p className="text-emerald-100/90 text-sm">
                Practise coordinate-validated questions, inspect lossless traffic signs, and run timed mock exams. Straightforward, responsive, and completely offline-capable.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button 
                  onClick={() => setActiveTab("practice")}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white text-emerald-800 hover:bg-slate-100 rounded-xl font-semibold text-sm transition-all shadow-md shadow-emerald-950/10"
                >
                  <Play size={16} fill="currentColor" /> Start Practice
                </button>
                <button 
                  onClick={() => setActiveTab("exam")}
                  className="flex items-center gap-2 px-5 py-2.5 bg-emerald-700/50 hover:bg-emerald-700/80 border border-emerald-500/30 text-white rounded-xl font-semibold text-sm transition-all"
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

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[var(--color-dark-card)] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <FileText size={22} />
              </div>
              <div>
                <span className="text-xs text-slate-400 dark:text-slate-400 font-medium block">Total Questions</span>
                <span className="text-2xl font-bold">427</span>
              </div>
            </div>
            
            <div className="bg-white dark:bg-[var(--color-dark-card)] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <span className="text-xs text-slate-400 dark:text-slate-400 font-medium block">Completed</span>
                <span className="text-2xl font-bold">0</span>
              </div>
            </div>

            <div className="bg-white dark:bg-[var(--color-dark-card)] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <HelpCircle size={22} />
              </div>
              <div>
                <span className="text-xs text-slate-400 dark:text-slate-400 font-medium block">Traffic Signs</span>
                <span className="text-2xl font-bold">94</span>
              </div>
            </div>

            <div className="bg-white dark:bg-[var(--color-dark-card)] p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center">
                <BookmarkCheck size={22} />
              </div>
              <div>
                <span className="text-xs text-slate-400 dark:text-slate-400 font-medium block">Bookmarks</span>
                <span className="text-2xl font-bold">0</span>
              </div>
            </div>
          </div>

          {/* Section: Jump Back In */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold tracking-tight">Study Categories</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button 
                onClick={() => setActiveTab("practice")}
                className="bg-white dark:bg-[var(--color-dark-card)] hover:bg-slate-100 dark:hover:bg-slate-800/40 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 text-left transition-all group"
              >
                <h3 className="font-bold text-lg group-hover:text-emerald-500 transition-colors">Road Rules</h3>
                <p className="text-xs text-slate-400 dark:text-slate-400 mt-1">General rules of the road, overtaking, intersections, and vehicle speeds.</p>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">222 Questions</span>
                  <span className="text-xs text-slate-400 dark:text-slate-400">0% complete</span>
                </div>
              </button>

              <button 
                onClick={() => setActiveTab("practice")}
                className="bg-white dark:bg-[var(--color-dark-card)] hover:bg-slate-100 dark:hover:bg-slate-800/40 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 text-left transition-all group"
              >
                <h3 className="font-bold text-lg group-hover:text-emerald-500 transition-colors">Traffic Signs</h3>
                <p className="text-xs text-slate-400 dark:text-slate-400 mt-1">Mandatory, cautionary, and informatory road signs and markers.</p>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">185 Questions</span>
                  <span className="text-xs text-slate-400 dark:text-slate-400">0% complete</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "practice" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight">Practice Loop</h1>
            <button 
              onClick={() => setActiveTab("dashboard")}
              className="text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            >
              Back to Dashboard
            </button>
          </div>
          <div className="bg-white dark:bg-[var(--color-dark-card)] p-8 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-400">
              <BookOpen size={28} />
            </div>
            <h2 className="text-xl font-bold">Practice Loop Placeholder</h2>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">This interactive loop delivers active topic selector, explanation reveal, bookmarks, and mobile-friendly swipe practice in the next milestone.</p>
          </div>
        </div>
      )}

      {activeTab === "exam" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight">Mock Exam</h1>
            <button 
              onClick={() => setActiveTab("dashboard")}
              className="text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            >
              Back to Dashboard
            </button>
          </div>
          <div className="bg-white dark:bg-[var(--color-dark-card)] p-8 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-400">
              <Clock size={28} />
            </div>
            <h2 className="text-xl font-bold">Mock Exam Placeholder</h2>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">ThisTimed test mode will provide fixed-length exams, scoring counters, answer review summaries, and pass/fail thresholds in the next milestone.</p>
          </div>
        </div>
      )}

      {activeTab === "bookmarks" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight">Bookmarks</h1>
            <button 
              onClick={() => setActiveTab("dashboard")}
              className="text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            >
              Back to Dashboard
            </button>
          </div>
          <div className="bg-white dark:bg-[var(--color-dark-card)] p-8 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-400">
              <Bookmark size={28} />
            </div>
            <h2 className="text-xl font-bold">No Bookmarked Questions Yet</h2>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">Bookmarked questions will show up here, enabling offline-friendly review sessions and bookmark queue retries.</p>
          </div>
        </div>
      )}
    </AppShell>
  );
}
