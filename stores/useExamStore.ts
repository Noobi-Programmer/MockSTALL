import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Question, ExamSession, ExamAttempt } from "../types/index.js";
import { auth, db } from "../lib/firebase.js";
import { doc, setDoc, deleteDoc, collection, getDocs, writeBatch } from "firebase/firestore";

interface ExamState {
  session: ExamSession | null;
  history: ExamAttempt[];
  startExam: (questions: Question[]) => void;
  selectAnswer: (questionId: string, optionIndex: number) => void;
  toggleFlag: (questionId: string) => void;
  setCurrentIndex: (index: number) => void;
  decrementTimer: () => void;
  finishExam: (timeSpentSeconds: number) => void;
  resetExam: () => void;
  clearHistory: () => void;
}

export const useExamStore = create<ExamState>()(
  persist(
    (set, get) => ({
      session: null,
      history: [],
      
      startExam: (questions) =>
        set({
          session: {
            questions,
            currentIndex: 0,
            answers: {},
            flagged: [],
            timeRemaining: 1200, // 20 minutes in seconds
            isStarted: true,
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
        
      toggleFlag: (questionId) =>
        set((state) => {
          if (!state.session) return state;
          const flagged = state.session.flagged.includes(questionId)
            ? state.session.flagged.filter((id) => id !== questionId)
            : [...state.session.flagged, questionId];
          return {
            session: {
              ...state.session,
              flagged,
            },
          };
        }),
        
      setCurrentIndex: (index) =>
        set((state) => {
          if (!state.session) return state;
          return {
            session: {
              ...state.session,
              currentIndex: Math.max(0, Math.min(index, state.session.questions.length - 1)),
            },
          };
        }),
        
      decrementTimer: () =>
        set((state) => {
          if (!state.session) return state;
          const timeRemaining = Math.max(0, state.session.timeRemaining - 1);
          return {
            session: {
              ...state.session,
              timeRemaining,
            },
          };
        }),
        
      finishExam: (timeSpentSeconds) =>
        set((state) => {
          if (!state.session) return state;
          
          // Calculate score
          let score = 0;
          state.session.questions.forEach((q) => {
            const userAnswer = state.session!.answers[q.id];
            if (userAnswer === q.answer) {
              score++;
            }
          });
          
          const total = state.session.questions.length;
          const passed = score >= 24; // Pass threshold 24 out of 30
          
          const attempt: ExamAttempt = {
            id: `attempt-${Date.now()}`,
            date: new Date().toISOString(),
            score,
            total,
            passed,
            timeSpent: timeSpentSeconds,
            answers: state.session.answers,
            questions: state.session.questions,
          };
          
          const currentUser = auth.currentUser;
          if (currentUser) {
            setDoc(doc(db, "users", currentUser.uid, "attempts", attempt.id), attempt).catch(console.error);
          }
          
          return {
            session: {
              ...state.session,
              isFinished: true,
            },
            history: [attempt, ...state.history],
          };
        }),
        
      resetExam: () => set({ session: null }),
      
      clearHistory: () => {
        const currentUser = auth.currentUser;
        if (currentUser) {
          const attemptsCol = collection(db, "users", currentUser.uid, "attempts");
          getDocs(attemptsCol).then((snap) => {
            const batch = writeBatch(db);
            snap.forEach((docSnap) => {
              batch.delete(docSnap.ref);
            });
            return batch.commit();
          }).catch(console.error);
        }
        set({ history: [] });
      },
    }),
    {
      name: "mockstall-exams",
    }
  )
);
