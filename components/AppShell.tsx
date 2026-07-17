"use client";

import React, { useEffect } from "react";
import { 
  LayoutDashboard, 
  BookOpen, 
  Clock, 
  Bookmark, 
  Menu, 
  Sun, 
  Moon, 
  ArrowLeftRight,
  LogIn,
  LogOut,
  User as UserIcon,
  Eye
} from "lucide-react";
import { useAppStore } from "../stores/useAppStore.js";
import { useAuthStore } from "../stores/useAuthStore.js";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { 
    sidebarOpen, 
    theme, 
    activeTab, 
    toggleSidebar, 
    toggleTheme, 
    setActiveTab,
    setTheme
  } = useAppStore();

  const { user, loading, signInWithGoogle, signOut, signInAnonymously } = useAuthStore();

  // Auto anonymous login if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      signInAnonymously().catch(console.error);
    }
  }, [user, loading, signInAnonymously]);

  // Sync theme class on mount
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "practice", label: "Practice Loop", icon: BookOpen },
    { id: "exam", label: "Mock Exam", icon: Clock },
    { id: "bookmarks", label: "Bookmarks", icon: Bookmark },
    { id: "auditor", label: "Sign Auditor", icon: Eye }
  ] as const;

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-[var(--color-dark-paper)] text-slate-900 dark:text-slate-100 font-sans">
      
      {/* Skip to Content Link (A11y) */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only absolute top-4 left-4 z-50 bg-emerald-600 text-white px-4 py-2 rounded-lg font-medium shadow-lg"
      >
        Skip to content
      </a>

      {/* DESKTOP SIDEBAR */}
      <aside 
        className={`hidden md:flex flex-col h-full bg-white dark:bg-[var(--color-dark-card)] border-r border-slate-200 dark:border-slate-800 transition-all duration-300 ${
          sidebarOpen ? "w-64" : "w-20"
        }`}
      >
        {/* Brand Header */}
        <div className={`flex items-center h-16 border-b border-slate-200 dark:border-slate-800 transition-all duration-300 ${
          sidebarOpen ? "px-4 justify-between" : "px-0 justify-center"
        }`}>
          {sidebarOpen ? (
            <>
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-md shadow-emerald-950/20">
                  M
                </div>
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
                  MockSTALL
                </span>
              </div>
              <button 
                onClick={toggleSidebar}
                aria-label="Collapse sidebar"
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <ArrowLeftRight size={18} />
              </button>
            </>
          ) : (
            <button 
              onClick={toggleSidebar}
              aria-label="Expand sidebar"
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <Menu size={20} />
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Main Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all ${
                  isActive 
                    ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 shadow-sm" 
                    : "hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-400"
                }`}
              >
                <Icon size={20} className={isActive ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"} />
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Footer controls */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
          {/* Auth Card */}
          {loading ? (
            <div className="flex items-center gap-3 px-3 py-2 text-xs text-slate-400 dark:text-slate-500 font-medium">
              <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
              <span>Connecting...</span>
            </div>
          ) : user ? (
            <div className="space-y-2">
              <div className={`flex items-center gap-3 ${sidebarOpen ? "px-1" : "justify-center"}`}>
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || "User"}
                    className="w-7 h-7 rounded-full border border-slate-200 dark:border-slate-700 shadow-sm shrink-0"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center border border-slate-200 dark:border-slate-700 shadow-sm shrink-0">
                    <UserIcon size={14} />
                  </div>
                )}
                {sidebarOpen && (
                  <div className="min-w-0 flex-1">
                    <span className="text-xs font-semibold block truncate">
                      {user.isAnonymous ? "Guest Learner" : user.displayName}
                    </span>
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 block truncate leading-none mt-0.5">
                      {user.isAnonymous ? "Offline Storage" : "Cloud Synced"}
                    </span>
                  </div>
                )}
              </div>

              {user.isAnonymous ? (
                <button
                  onClick={signInWithGoogle}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all shadow-md shadow-emerald-950/10 cursor-pointer"
                >
                  <LogIn size={13} />
                  {sidebarOpen && <span>Sync with Google</span>}
                </button>
              ) : (
                <button
                  onClick={signOut}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/20 dark:hover:text-red-400 text-slate-500 dark:text-slate-400 font-bold text-xs transition-all cursor-pointer"
                >
                  <LogOut size={13} />
                  {sidebarOpen && <span>Sign Out</span>}
                </button>
              )}
            </div>
          ) : null}

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-400 font-medium text-sm transition-all"
          >
            {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
            {sidebarOpen && <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>}
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE WRAPPER */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* MOBILE HEADER */}
        <header className="md:hidden flex items-center justify-between px-4 h-16 bg-white dark:bg-[var(--color-dark-card)] border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-lg">
              M
            </div>
            <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
              MockSTALL
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            {!loading && user && (
              user.isAnonymous ? (
                <button
                  onClick={signInWithGoogle}
                  aria-label="Sync with Google"
                  className="p-2 rounded-lg text-emerald-600 dark:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <LogIn size={20} />
                </button>
              ) : (
                <button
                  onClick={signOut}
                  aria-label="Sign out"
                  className="p-1 rounded-full border border-slate-200 dark:border-slate-700"
                >
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="User Avatar" className="w-6 h-6 rounded-full" />
                  ) : (
                    <UserIcon size={14} className="text-slate-500" />
                  )}
                </button>
              )
            )}

            <button
              onClick={toggleTheme}
              aria-label={`Toggle theme`}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400"
            >
              {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
            </button>
          </div>
        </header>

        {/* CENTRAL CONTENT PANEL */}
        <main 
          id="main-content" 
          className="flex-1 overflow-y-auto focus:outline-none p-4 md:p-8 pb-20 md:pb-8"
          tabIndex={-1}
        >
          <div className="max-w-5xl mx-auto w-full">
            {children}
          </div>
        </main>

        {/* MOBILE BOTTOM NAV */}
        <nav 
          className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-[var(--color-dark-card)]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-850 flex justify-around items-center px-2 z-40"
          aria-label="Mobile Navigation"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-1 py-1.5 px-3 rounded-lg transition-all ${
                  isActive 
                    ? "text-emerald-600 dark:text-emerald-400" 
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <Icon size={20} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

    </div>
  );
}
