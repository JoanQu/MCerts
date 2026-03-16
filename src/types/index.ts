export type Difficulty = 'easy' | 'medium' | 'hard';
export type QuestionStatus = 'unseen' | 'correct' | 'wrong' | 'review';

export interface Question {
  id: string;
  domain: string;
  topic: string;
  difficulty: Difficulty;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  microsoftLearnUrl: string;
}

export interface Domain {
  id: string;
  name: string;
  percentage: string;
  color: string;
}

export interface Certification {
  id: string;
  name: string;
  code: string;
  color: string;
  accentColor: string;
  domains: string[];
  examDuration: number;
  passingScore: number;
  questionCount: number;
  available: boolean;
}

export interface QuestionProgress {
  questionId: string;
  status: QuestionStatus;
  timesAnswered: number;
  timesCorrect: number;
  lastAnswered: string | null;
  note: string;
}

export interface DailyActivity {
  date: string;
  questionsAnswered: number;
}

export interface StudySession {
  certId: string;
  startedAt: string;
  questionsAnswered: number;
  correct: number;
}
