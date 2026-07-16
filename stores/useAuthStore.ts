import { create } from "zustand";
import { 
  User, 
  signInAnonymously as fbSignInAnonymously, 
  signInWithPopup, 
  signOut as fbSignOut, 
  onAuthStateChanged 
} from "firebase/auth";
import { auth, googleProvider } from "../lib/firebase.js";

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  signInAnonymously: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => {
  // Bind Firebase auth state listener on client side
  if (typeof window !== "undefined") {
    onAuthStateChanged(auth, (user) => {
      set({ user, loading: false });
      if (user) {
        import("../lib/sync.js")
          .then(({ mergeAndSyncUserData }) => {
            mergeAndSyncUserData(user.uid);
          })
          .catch((err) => console.error("Failed to load sync module:", err));
      }
    });
  }

  return {
    user: null,
    loading: typeof window !== "undefined",
    error: null,

    setUser: (user) => set({ user }),
    setLoading: (loading) => set({ loading }),

    signInAnonymously: async () => {
      set({ loading: true, error: null });
      try {
        await fbSignInAnonymously(auth);
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    signInWithGoogle: async () => {
      set({ loading: true, error: null });
      try {
        await signInWithPopup(auth, googleProvider);
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    signOut: async () => {
      set({ loading: true, error: null });
      try {
        await fbSignOut(auth);
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },
  };
});
