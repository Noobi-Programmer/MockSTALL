import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuditorState {
  auditStatus: Record<string, "pass" | "fail">;
  currentIndex: number;
  setAuditStatus: (imagePath: string, status: "pass" | "fail") => void;
  setCurrentIndex: (index: number) => void;
  resetAudits: () => void;
}

export const useAuditorStore = create<AuditorState>()(
  persist(
    (set) => ({
      auditStatus: {},
      currentIndex: 0,
      setAuditStatus: (imagePath, status) =>
        set((state) => ({
          auditStatus: { ...state.auditStatus, [imagePath]: status },
        })),
      setCurrentIndex: (currentIndex) => set({ currentIndex }),
      resetAudits: () => set({ auditStatus: {}, currentIndex: 0 }),
    }),
    {
      name: "mockstall-auditor",
    }
  )
);
