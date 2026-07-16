export interface Question {
  id: string;
  question: string;
  options: string[];
  answer: number; // 1-based index
  category: string;
  subcategory: string;
  difficulty: string;
  image?: string;
  page?: number;
  source?: string;
  tags?: string[];
  explanation?: string;
}

export interface PracticeSession {
  questions: Question[];
  currentIndex: number;
  answers: Record<string, number>; // questionId -> optionIndex (1-based)
  isFinished: boolean;
}

export interface ExamSession {
  questions: Question[];
  currentIndex: number;
  answers: Record<string, number>; // questionId -> optionIndex (1-based)
  flagged: string[]; // array of question IDs flagged for review
  timeRemaining: number; // seconds
  isStarted: boolean;
  isFinished: boolean;
}

export interface ExamAttempt {
  id: string;
  date: string; // ISO string
  score: number;
  total: number;
  passed: boolean;
  timeSpent: number; // in seconds
  answers: Record<string, number>;
  questions: Question[];
}
