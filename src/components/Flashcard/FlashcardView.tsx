import { useState } from 'react';
import type { Question } from '../../types';
import { useProgressStore } from '../../store/useProgressStore';
import {
  CheckCircle2,
  XCircle,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface FlashcardViewProps {
  questions: Question[];
  currentIndex: number;
  onNext: () => void;
  onPrev: () => void;
}

export default function FlashcardView({
  questions,
  currentIndex,
  onNext,
  onPrev,
}: FlashcardViewProps) {
  const [flipped, setFlipped] = useState(false);
  const { answerQuestion, setStatus, getQuestionProgress } = useProgressStore();

  const q = questions[currentIndex];
  const progress = q ? getQuestionProgress(q.id) : undefined;

  const handleFlip = () => setFlipped((f) => !f);

  const handleAnswer = (correct: boolean) => {
    if (!q) return;
    answerQuestion(q.id, correct);
    setFlipped(true);
  };

  const handleBookmark = () => {
    if (!q) return;
    const current = progress?.status;
    setStatus(q.id, current === 'review' ? 'unseen' : 'review');
  };

  const handleNext = () => {
    setFlipped(false);
    onNext();
  };

  const handlePrev = () => {
    setFlipped(false);
    onPrev();
  };

  if (!q) return null;

  const isBookmarked = progress?.status === 'review';
  const difficultyColor = {
    easy: 'text-green-400 bg-green-400/10 border-green-400/30',
    medium: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    hard: 'text-red-400 bg-red-400/10 border-red-400/30',
  }[q.difficulty];

  const domainColors: Record<string, string> = {
    'Deploy and maintain Windows client': 'text-azure-400 bg-azure-400/10 border-azure-400/30',
    'Manage identity and compliance': 'text-green-400 bg-green-400/10 border-green-400/30',
    'Manage, maintain, and protect devices': 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30',
    'Manage applications': 'text-orange-400 bg-orange-400/10 border-orange-400/30',
  };
  const domainColor = domainColors[q.domain] ?? 'text-slate-400 bg-slate-400/10 border-slate-400/30';

  return (
    <div className="flex flex-col gap-6">
      {/* Progress & meta */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-xs px-2 py-0.5 rounded-full border ${domainColor}`}>
            {q.domain}
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${difficultyColor}`}>
            {q.difficulty}
          </span>
          <span className="text-xs text-slate-500">{q.topic}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-400">
            {currentIndex + 1} / {questions.length}
          </span>
          <button
            onClick={handleBookmark}
            className={`p-1.5 rounded-lg transition-colors ${
              isBookmarked
                ? 'text-azure-400 bg-azure-400/10'
                : 'text-slate-500 hover:text-azure-400 hover:bg-azure-400/10'
            }`}
            title={isBookmarked ? 'Remove bookmark' : 'Bookmark for review'}
          >
            {isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
          </button>
        </div>
      </div>

      {/* Card */}
      <div
        className="relative cursor-pointer select-none"
        onClick={handleFlip}
        style={{ perspective: '1200px' }}
      >
        <div
          className="relative w-full transition-transform duration-500"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            minHeight: '280px',
          }}
        >
          {/* Front */}
          <div
            className="absolute inset-0 rounded-2xl bg-navy-800 border border-navy-600 p-8 flex flex-col justify-between"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <div>
              <p className="text-xs text-slate-500 mb-3 uppercase tracking-wider">Question</p>
              <p className="text-white text-lg leading-relaxed">{q.question}</p>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <RotateCcw size={14} className="text-slate-600" />
              <span className="text-xs text-slate-600">Click card to flip</span>
            </div>
          </div>

          {/* Back */}
          <div
            className="absolute inset-0 rounded-2xl bg-navy-800 border border-azure-500/40 p-8 flex flex-col gap-4"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <div>
              <p className="text-xs text-azure-400 mb-2 uppercase tracking-wider font-semibold">
                Correct Answer
              </p>
              <p className="text-white font-semibold text-lg">
                {q.options.find((o) => o.startsWith(q.correctAnswer + '.'))}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400 mb-1 uppercase tracking-wider">Explanation</p>
              <p className="text-slate-300 text-sm leading-relaxed">{q.explanation}</p>
            </div>
            <a
              href={q.microsoftLearnUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-azure-400 hover:text-azure-300 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink size={12} />
              Microsoft Learn Reference
            </a>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      {!flipped ? (
        <div className="flex items-center gap-3 justify-center">
          <button
            onClick={(e) => { e.stopPropagation(); handleAnswer(false); }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-all text-sm font-medium"
          >
            <XCircle size={16} />
            Didn't know it
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); handleAnswer(true); }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20 transition-all text-sm font-medium"
          >
            <CheckCircle2 size={16} />
            Got it right
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-700 border border-navy-600 text-slate-300 hover:bg-navy-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-sm"
          >
            <ChevronLeft size={16} />
            Previous
          </button>
          <button
            onClick={handleNext}
            disabled={currentIndex === questions.length - 1}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-azure-500/20 border border-azure-500/40 text-azure-400 hover:bg-azure-500/30 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-sm font-medium"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Options preview (always visible) */}
      <div className="grid grid-cols-1 gap-2">
        {q.options.map((option) => {
          const letter = option[0];
          const isCorrect = letter === q.correctAnswer;
          return (
            <div
              key={option}
              className={`px-4 py-3 rounded-xl text-sm border transition-all ${
                flipped && isCorrect
                  ? 'bg-green-500/10 border-green-500/40 text-green-300'
                  : 'bg-navy-800/50 border-navy-700 text-slate-400'
              }`}
            >
              {option}
            </div>
          );
        })}
      </div>
    </div>
  );
}
