import { create } from "zustand";
import { persist } from "zustand/middleware";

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
          return { bookmarks: [...state.bookmarks, id] };
        }),
      removeBookmark: (id) =>
        set((state) => ({
          bookmarks: state.bookmarks.filter((bId) => bId !== id),
        })),
      toggleBookmark: (id) =>
        set((state) => {
          const exists = state.bookmarks.includes(id);
          return {
            bookmarks: exists
              ? state.bookmarks.filter((bId) => bId !== id)
              : [...state.bookmarks, id],
          };
        }),
      isBookmarked: (id) => get().bookmarks.includes(id),
    }),
    {
      name: "mockstall-bookmarks", // key in localStorage
    }
  )
);
