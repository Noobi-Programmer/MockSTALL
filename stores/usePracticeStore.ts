import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Question, PracticeSession } from "../types/index.js";

interface PracticeState {
  session: PracticeSession | null;
  startPractice: (questions: Question[]) => void;
  selectAnswer: (questionId: string, optionIndex: number) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  finishPractice: () => void;
  resetPractice: () => void;
}

export const usePracticeStore = create<PracticeState>()(
  persist(
    (set) => ({
      session: null,
      
      startPractice: (questions) =>
        set({
          session: {
            questions,
            currentIndex: 0,
            answers: {},
            isFinished: false,
          },
        }),
        
      selectAnswer: (questionId, optionIndex) =>
        set((state) => {
          if (!state.session) return state;
          return {
            session: {
              ...state.session,
              answers: {
                ...state.session.answers,
                [questionId]: optionIndex,
              },
            },
          };
        }),
        
      nextQuestion: () =>
        set((state) => {
          if (!state.session) return state;
          const nextIndex = Math.min(
            state.session.currentIndex + 1,
            state.session.questions.length - 1
          );
          return {
            session: {
              ...state.session,
              currentIndex: nextIndex,
            },
          };
        }),
        
      prevQuestion: () =>
        set((state) => {
          if (!state.session) return state;
          const prevIndex = Math.max(state.session.currentIndex - 1, 0);
          return {
            session: {
              ...state.session,
              currentIndex: prevIndex,
            },
          };
        }),
        
      finishPractice: () =>
        set((state) => {
          if (!state.session) return state;
          return {
            session: {
              ...state.session,
              isFinished: true,
            },
          };
        }),
        
      resetPractice: () => set({ session: null }),
    }),
    {
      name: "mockstall-practice",
    }
  )
);
