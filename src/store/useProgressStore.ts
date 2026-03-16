import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { QuestionProgress, DailyActivity, QuestionStatus } from '../types';

interface ProgressStore {
  // Per-question progress map: questionId -> QuestionProgress
  progress: Record<string, QuestionProgress>;
  // Daily activity log
  activity: DailyActivity[];
  // Streak
  streak: number;
  lastStudiedDate: string | null;

  // Actions
  answerQuestion: (questionId: string, isCorrect: boolean) => void;
  setStatus: (questionId: string, status: QuestionStatus) => void;
  setNote: (questionId: string, note: string) => void;
  getQuestionProgress: (questionId: string) => QuestionProgress | undefined;
  resetProgress: (certId?: string) => void;

  // Computed helpers (called from components)
  getTotalAnswered: () => number;
  getTotalCorrect: () => number;
  getAccuracyRate: () => number;
  getDomainStats: (questions: { id: string; domain: string }[]) => Record<string, { total: number; correct: number; answered: number }>;
  getBookmarked: () => QuestionProgress[];
  getReadinessScore: (questions: { id: string; domain: string }[]) => number;
}

const today = () => new Date().toISOString().split('T')[0];

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      progress: {},
      activity: [],
      streak: 0,
      lastStudiedDate: null,

      answerQuestion: (questionId, isCorrect) => {
        set((state) => {
          const existing = state.progress[questionId] ?? {
            questionId,
            status: 'unseen' as QuestionStatus,
            timesAnswered: 0,
            timesCorrect: 0,
            lastAnswered: null,
            note: '',
          };

          const updated: QuestionProgress = {
            ...existing,
            status: isCorrect ? 'correct' : 'wrong',
            timesAnswered: existing.timesAnswered + 1,
            timesCorrect: existing.timesCorrect + (isCorrect ? 1 : 0),
            lastAnswered: new Date().toISOString(),
          };

          // Update daily activity
          const todayStr = today();
          const activityList = [...state.activity];
          const todayIdx = activityList.findIndex((a) => a.date === todayStr);
          if (todayIdx >= 0) {
            activityList[todayIdx] = {
              ...activityList[todayIdx],
              questionsAnswered: activityList[todayIdx].questionsAnswered + 1,
            };
          } else {
            activityList.push({ date: todayStr, questionsAnswered: 1 });
          }

          // Streak logic
          const lastDate = state.lastStudiedDate;
          let newStreak = state.streak;
          if (lastDate !== todayStr) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];
            if (lastDate === yesterdayStr) {
              newStreak = state.streak + 1;
            } else if (lastDate !== todayStr) {
              newStreak = 1;
            }
          }

          return {
            progress: { ...state.progress, [questionId]: updated },
            activity: activityList,
            streak: newStreak,
            lastStudiedDate: todayStr,
          };
        });
      },

      setStatus: (questionId, status) => {
        set((state) => {
          const existing = state.progress[questionId] ?? {
            questionId,
            status: 'unseen' as QuestionStatus,
            timesAnswered: 0,
            timesCorrect: 0,
            lastAnswered: null,
            note: '',
          };
          return {
            progress: {
              ...state.progress,
              [questionId]: { ...existing, status },
            },
          };
        });
      },

      setNote: (questionId, note) => {
        set((state) => {
          const existing = state.progress[questionId] ?? {
            questionId,
            status: 'unseen' as QuestionStatus,
            timesAnswered: 0,
            timesCorrect: 0,
            lastAnswered: null,
            note: '',
          };
          return {
            progress: {
              ...state.progress,
              [questionId]: { ...existing, note },
            },
          };
        });
      },

      getQuestionProgress: (questionId) => get().progress[questionId],

      resetProgress: () => {
        set({ progress: {}, activity: [], streak: 0, lastStudiedDate: null });
      },

      getTotalAnswered: () => {
        return Object.values(get().progress).filter((p) => p.timesAnswered > 0).length;
      },

      getTotalCorrect: () => {
        return Object.values(get().progress).filter((p) => p.status === 'correct').length;
      },

      getAccuracyRate: () => {
        const all = Object.values(get().progress).filter((p) => p.timesAnswered > 0);
        if (all.length === 0) return 0;
        const correct = all.reduce((sum, p) => sum + p.timesCorrect, 0);
        const total = all.reduce((sum, p) => sum + p.timesAnswered, 0);
        return Math.round((correct / total) * 100);
      },

      getDomainStats: (questions) => {
        const stats: Record<string, { total: number; correct: number; answered: number }> = {};
        for (const q of questions) {
          if (!stats[q.domain]) stats[q.domain] = { total: 0, correct: 0, answered: 0 };
          stats[q.domain].total += 1;
          const p = get().progress[q.id];
          if (p && p.timesAnswered > 0) {
            stats[q.domain].answered += 1;
            if (p.status === 'correct') stats[q.domain].correct += 1;
          }
        }
        return stats;
      },

      getBookmarked: () => {
        return Object.values(get().progress).filter((p) => p.status === 'review');
      },

      getReadinessScore: (questions) => {
        if (questions.length === 0) return 0;
        const total = questions.length;
        const answered = Object.values(get().progress).filter((p) => p.timesAnswered > 0).length;
        const correct = Object.values(get().progress).filter((p) => p.status === 'correct').length;
        const coverageScore = (answered / total) * 50;
        const accuracyScore = answered > 0 ? (correct / answered) * 50 : 0;
        return Math.round(coverageScore + accuracyScore);
      },
    }),
    {
      name: 'mcerts-progress',
    }
  )
);
