import { doc, getDoc, setDoc, collection, getDocs, writeBatch } from "firebase/firestore";
import { db } from "./firebase.js";
import { useBookmarkStore } from "../stores/useBookmarkStore.js";
import { useExamStore } from "../stores/useExamStore.js";
import { ExamAttempt } from "../types/index.js";

export async function mergeAndSyncUserData(uid: string) {
  try {
    // 1. Sync Bookmarks
    const userDocRef = doc(db, "users", uid);
    const userDocSnap = await getDoc(userDocRef);
    
    const localBookmarks = useBookmarkStore.getState().bookmarks;
    let cloudBookmarks: string[] = [];
    
    if (userDocSnap.exists()) {
      cloudBookmarks = userDocSnap.data().bookmarks || [];
    }
    
    // Union of local and cloud bookmarks
    const mergedBookmarks = Array.from(new Set([...localBookmarks, ...cloudBookmarks]));
    
    // Save to Firestore
    await setDoc(userDocRef, { bookmarks: mergedBookmarks }, { merge: true });
    
    // Update local store
    useBookmarkStore.setState({ bookmarks: mergedBookmarks });
    
    // 2. Sync Exam History
    const attemptsColRef = collection(db, "users", uid, "attempts");
    const cloudAttemptsSnap = await getDocs(attemptsColRef);
    
    const cloudAttemptIds = new Set<string>();
    const cloudAttempts: ExamAttempt[] = [];
    
    cloudAttemptsSnap.forEach((docSnap) => {
      const attempt = docSnap.data() as ExamAttempt;
      cloudAttemptIds.add(attempt.id);
      cloudAttempts.push(attempt);
    });
    
    const localAttempts = useExamStore.getState().history;
    const missingAttempts = localAttempts.filter((a) => !cloudAttemptIds.has(a.id));
    
    // Upload missing attempts to Firestore
    if (missingAttempts.length > 0) {
      const batch = writeBatch(db);
      missingAttempts.forEach((attempt) => {
        const docRef = doc(db, "users", uid, "attempts", attempt.id);
        batch.set(docRef, attempt);
      });
      await batch.commit();
    }
    
    // Merge both list and remove duplicates
    const allAttemptsMap = new Map<string, ExamAttempt>();
    cloudAttempts.forEach((a) => allAttemptsMap.set(a.id, a));
    localAttempts.forEach((a) => allAttemptsMap.set(a.id, a));
    
    const mergedAttempts = Array.from(allAttemptsMap.values())
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    // Update local store
    useExamStore.setState({ history: mergedAttempts });
    
    console.log("Sync complete! Merged bookmarks & exam attempts successfully.");
  } catch (error) {
    console.error("Error syncing user data to cloud:", error);
  }
}
