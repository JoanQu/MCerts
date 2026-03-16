import { useState, useEffect, useCallback } from 'react';
import type { Question } from '../../types';
import { useProgressStore } from '../../store/useProgressStore';
import {
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  ChevronRight,
  Flag,
  Bookmark,
  BookmarkCheck,
} from 'lucide-react';

interface QuizViewProps {
  questions: Question[];
  timed?: boolean;
  timeLimitSeconds?: number;
  onComplete: (score: number, total: number) => void;
}

type AnswerState = 'unanswered' | 'correct' | 'wrong';

export default function QuizView({
  questions,
  timed = false,
  timeLimitSeconds = 60,
  onComplete,
}: QuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answerState, setAnswerState] = useState<AnswerState>('unanswered');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(timeLimitSeconds);
  const [showExplanation, setShowExplanation] = useState(false);
  const { answerQuestion, setStatus, getQuestionProgress } = useProgressStore();

  const q = questions[currentIndex];
  const progress = q ? getQuestionProgress(q.id) : undefined;
  const isBookmarked = progress?.status === 'review';

  const goNext = useCallback(() => {
    if (currentIndex >= questions.length - 1) {
      onComplete(score + (answerState === 'correct' ? 0 : 0), questions.length);
    } else {
      setCurrentIndex((i) => i + 1);
      setSelected(null);
      setAnswerState('unanswered');
      setShowExplanation(false);
      setTimeLeft(timeLimitSeconds);
    }
  }, [currentIndex, questions.length, score, answerState, onComplete, timeLimitSeconds]);

  // Timer
  useEffect(() => {
    if (!timed || answerState !== 'unanswered') return;
    if (timeLeft <= 0) {
      // Auto-submit as wrong
      handleSelect(null);
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timed, timeLeft, answerState]);

  const handleSelect = (optionLetter: string | null) => {
    if (answerState !== 'unanswered' || !q) return;
    setSelected(optionLetter);
    const correct = optionLetter === q.correctAnswer;
    setAnswerState(correct ? 'correct' : 'wrong');
    if (correct) setScore((s) => s + 1);
    answerQuestion(q.id, correct);
    setShowExplanation(true);
  };

  const handleBookmark = () => {
    if (!q) return;
    setStatus(q.id, isBookmarked ? 'unseen' : 'review');
  };

  if (!q) return null;

  const timerPercent = (timeLeft / timeLimitSeconds) * 100;
  const timerColor =
    timerPercent > 50 ? 'bg-green-500' : timerPercent > 25 ? 'bg-yellow-500' : 'bg-red-500';

  const difficultyColor = {
    easy: 'text-green-400 bg-green-400/10 border-green-400/30',
    medium: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    hard: 'text-red-400 bg-red-400/10 border-red-400/30',
  }[q.difficulty];

  return (
    <div className="flex flex-col gap-6">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${difficultyColor}`}>
            {q.difficulty}
          </span>
          <span className="text-xs text-slate-500">{q.topic}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-sm text-slate-400">
            <Flag size={14} className="text-azure-400" />
            <span className="text-azure-400 font-semibold">{score}</span>
            <span>/ {currentIndex + (answerState !== 'unanswered' ? 1 : 0)} correct</span>
          </div>
          <span className="text-sm text-slate-500">
            {currentIndex + 1}/{questions.length}
          </span>
          <button
            onClick={handleBookmark}
            className={`p-1.5 rounded-lg transition-colors ${
              isBookmarked
                ? 'text-azure-400 bg-azure-400/10'
                : 'text-slate-500 hover:text-azure-400 hover:bg-azure-400/10'
            }`}
          >
            {isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
          </button>
        </div>
      </div>

      {/* Timer bar */}
      {timed && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-1">
              <Clock size={12} />
              <span>{timeLeft}s remaining</span>
            </div>
          </div>
          <div className="w-full h-1.5 bg-navy-700 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${timerColor}`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Question */}
      <div className="bg-navy-800 border border-navy-600 rounded-2xl p-6">
        <p className="text-xs text-slate-500 mb-3 uppercase tracking-wider">{q.domain}</p>
        <p className="text-white text-lg leading-relaxed">{q.question}</p>
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 gap-3">
        {q.options.map((option) => {
          const letter = option[0];
          const isSelected = selected === letter;
          const isCorrectAnswer = letter === q.correctAnswer;

          let optionClass = 'bg-navy-800/50 border-navy-600 text-slate-300 hover:bg-navy-700 hover:border-navy-500 cursor-pointer';
          if (answerState !== 'unanswered') {
            if (isCorrectAnswer) {
              optionClass = 'bg-green-500/15 border-green-500/50 text-green-300 cursor-default';
            } else if (isSelected && !isCorrectAnswer) {
              optionClass = 'bg-red-500/15 border-red-500/50 text-red-300 cursor-default';
            } else {
              optionClass = 'bg-navy-800/30 border-navy-700 text-slate-500 cursor-default';
            }
          }

          return (
            <button
              key={option}
              onClick={() => handleSelect(letter)}
              disabled={answerState !== 'unanswered'}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border text-sm text-left transition-all ${optionClass}`}
            >
              <span
                className={`flex-shrink-0 w-6 h-6 rounded-full border text-xs font-bold flex items-center justify-center transition-colors ${
                  answerState !== 'unanswered' && isCorrectAnswer
                    ? 'bg-green-500 border-green-400 text-white'
                    : answerState !== 'unanswered' && isSelected
                    ? 'bg-red-500 border-red-400 text-white'
                    : 'border-slate-600 text-slate-500'
                }`}
              >
                {letter}
              </span>
              <span>{option.substring(3)}</span>
              {answerState !== 'unanswered' && isCorrectAnswer && (
                <CheckCircle2 size={16} className="ml-auto text-green-400 flex-shrink-0" />
              )}
              {answerState !== 'unanswered' && isSelected && !isCorrectAnswer && (
                <XCircle size={16} className="ml-auto text-red-400 flex-shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation */}
      {showExplanation && (
        <div
          className={`rounded-xl border p-5 space-y-3 ${
            answerState === 'correct'
              ? 'bg-green-500/10 border-green-500/30'
              : 'bg-red-500/10 border-red-500/30'
          }`}
        >
          <div className="flex items-center gap-2">
            {answerState === 'correct' ? (
              <CheckCircle2 size={18} className="text-green-400" />
            ) : (
              <XCircle size={18} className="text-red-400" />
            )}
            <span
              className={`font-semibold text-sm ${
                answerState === 'correct' ? 'text-green-400' : 'text-red-400'
              }`}
            >
              {answerState === 'correct' ? 'Correct!' : 'Incorrect'}
            </span>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed">{q.explanation}</p>
          <a
            href={q.microsoftLearnUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-azure-400 hover:text-azure-300 transition-colors"
          >
            <ExternalLink size={12} />
            Microsoft Learn Reference
          </a>
        </div>
      )}

      {/* Next button */}
      {answerState !== 'unanswered' && (
        <div className="flex justify-end">
          <button
            onClick={goNext}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-azure-500 hover:bg-azure-400 text-white font-medium text-sm transition-all"
          >
            {currentIndex >= questions.length - 1 ? 'See Results' : 'Next Question'}
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
