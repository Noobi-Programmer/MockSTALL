"use client";

import React from "react";
import { AppShell } from "../components/AppShell.js";
import { useAppStore } from "../stores/useAppStore.js";
import DashboardTab from "../features/dashboard/DashboardTab.js";
import PracticeTab from "../features/practice/PracticeTab.js";
import ExamTab from "../features/exam/ExamTab.js";
import BookmarksTab from "../features/bookmarks/BookmarksTab.js";
import AuditorTab from "../features/auditor/AuditorTab.js";

export default function Home() {
  const { activeTab } = useAppStore();

  return (
    <AppShell>
      {activeTab === "dashboard" && <DashboardTab />}
      {activeTab === "practice" && <PracticeTab />}
      {activeTab === "exam" && <ExamTab />}
      {activeTab === "bookmarks" && <BookmarksTab />}
      {activeTab === "auditor" && <AuditorTab />}
    </AppShell>
  );
}
