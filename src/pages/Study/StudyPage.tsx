import { useState, useMemo } from 'react';
import type { Question, Difficulty, QuestionStatus } from '../../types';
import questionsData from '../../data/md102/questions.json';
import domainsData from '../../data/md102/domains.json';
import FlashcardView from '../../components/Flashcard/FlashcardView';
import { useProgressStore } from '../../store/useProgressStore';
import { SlidersHorizontal, Shuffle } from 'lucide-react';

const allQuestions = questionsData as Question[];

type FilterDomain = 'all' | string;
type FilterDifficulty = 'all' | Difficulty;
type FilterStatus = 'all' | QuestionStatus;

export default function StudyPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [filterDomain, setFilterDomain] = useState<FilterDomain>('all');
  const [filterDifficulty, setFilterDifficulty] = useState<FilterDifficulty>('all');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [shuffled, setShuffled] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const { progress } = useProgressStore();

  const filtered = useMemo(() => {
    let q = allQuestions;
    if (filterDomain !== 'all') q = q.filter((x) => x.domain === filterDomain);
    if (filterDifficulty !== 'all') q = q.filter((x) => x.difficulty === filterDifficulty);
    if (filterStatus !== 'all') {
      q = q.filter((x) => {
        const p = progress[x.id];
        if (filterStatus === 'unseen') return !p || p.timesAnswered === 0;
        return p?.status === filterStatus;
      });
    }
    if (shuffled) {
      q = [...q].sort(() => Math.random() - 0.5);
    }
    return q;
  }, [filterDomain, filterDifficulty, filterStatus, shuffled, progress]);

  const safeIndex = Math.min(currentIndex, Math.max(0, filtered.length - 1));

  const handleShuffle = () => {
    setShuffled((s) => !s);
    setCurrentIndex(0);
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Flashcards</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            {filtered.length} question{filtered.length !== 1 ? 's' : ''} in current filter
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleShuffle}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-all ${
              shuffled
                ? 'bg-azure-500/20 border border-azure-500/30 text-azure-400'
                : 'bg-navy-700 border border-navy-600 text-slate-400 hover:text-white'
            }`}
          >
            <Shuffle size={14} />
            Shuffle
          </button>
          <button
            onClick={() => setShowFilters((f) => !f)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-all ${
              showFilters
                ? 'bg-azure-500/20 border border-azure-500/30 text-azure-400'
                : 'bg-navy-700 border border-navy-600 text-slate-400 hover:text-white'
            }`}
          >
            <SlidersHorizontal size={14} />
            Filters
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-navy-800 border border-navy-700 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Domain */}
          <div>
            <label className="text-xs text-slate-500 mb-1.5 block">Domain</label>
            <select
              value={filterDomain}
              onChange={(e) => { setFilterDomain(e.target.value); setCurrentIndex(0); }}
              className="w-full bg-navy-700 border border-navy-600 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-azure-500"
            >
              <option value="all">All Domains</option>
              {domainsData.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty */}
          <div>
            <label className="text-xs text-slate-500 mb-1.5 block">Difficulty</label>
            <select
              value={filterDifficulty}
              onChange={(e) => { setFilterDifficulty(e.target.value as FilterDifficulty); setCurrentIndex(0); }}
              className="w-full bg-navy-700 border border-navy-600 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-azure-500"
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="text-xs text-slate-500 mb-1.5 block">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => { setFilterStatus(e.target.value as FilterStatus); setCurrentIndex(0); }}
              className="w-full bg-navy-700 border border-navy-600 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-azure-500"
            >
              <option value="all">All Status</option>
              <option value="unseen">Unseen</option>
              <option value="correct">Correct</option>
              <option value="wrong">Wrong</option>
              <option value="review">Saved for Review</option>
            </select>
          </div>
        </div>
      )}

      {/* Flashcard */}
      {filtered.length > 0 ? (
        <FlashcardView
          questions={filtered}
          currentIndex={safeIndex}
          onNext={() => setCurrentIndex((i) => Math.min(i + 1, filtered.length - 1))}
          onPrev={() => setCurrentIndex((i) => Math.max(i - 1, 0))}
        />
      ) : (
        <div className="text-center py-16 text-slate-500">
          <p className="text-lg">No questions match the current filters.</p>
          <button
            onClick={() => {
              setFilterDomain('all');
              setFilterDifficulty('all');
              setFilterStatus('all');
              setCurrentIndex(0);
            }}
            className="mt-4 text-sm text-azure-400 hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
