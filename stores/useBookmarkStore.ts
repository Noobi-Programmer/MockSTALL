import { create } from "zustand";
import { persist } from "zustand/middleware";
import { auth, db } from "../lib/firebase.js";
import { doc, setDoc } from "firebase/firestore";

interface BookmarkState {
  bookmarks: string[]; // List of question IDs
  addBookmark: (id: string) => void;
  removeBookmark: (id: string) => void;
  toggleBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
}

export const useBookmarkStore = create<BookmarkState>()(
  persist(
    (set, get) => ({
      bookmarks: [],
      addBookmark: (id) =>
        set((state) => {
          if (state.bookmarks.includes(id)) return state;
          const nextBookmarks = [...state.bookmarks, id];
          const currentUser = auth.currentUser;
          if (currentUser) {
            setDoc(doc(db, "users", currentUser.uid), { bookmarks: nextBookmarks }, { merge: true }).catch(console.error);
          }
          return { bookmarks: nextBookmarks };
        }),
      removeBookmark: (id) =>
        set((state) => {
          const nextBookmarks = state.bookmarks.filter((bId) => bId !== id);
          const currentUser = auth.currentUser;
          if (currentUser) {
            setDoc(doc(db, "users", currentUser.uid), { bookmarks: nextBookmarks }, { merge: true }).catch(console.error);
          }
          return { bookmarks: nextBookmarks };
        }),
      toggleBookmark: (id) =>
        set((state) => {
          const exists = state.bookmarks.includes(id);
          const nextBookmarks = exists
            ? state.bookmarks.filter((bId) => bId !== id)
            : [...state.bookmarks, id];
          const currentUser = auth.currentUser;
          if (currentUser) {
            setDoc(doc(db, "users", currentUser.uid), { bookmarks: nextBookmarks }, { merge: true }).catch(console.error);
          }
          return { bookmarks: nextBookmarks };
        }),
      isBookmarked: (id) => get().bookmarks.includes(id),
    }),
    {
      name: "mockstall-bookmarks", // key in localStorage
    }
  )
);
