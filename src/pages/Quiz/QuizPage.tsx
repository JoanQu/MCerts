import { useState, useMemo } from 'react';
import type { Question, Difficulty } from '../../types';
import questionsData from '../../data/md102/questions.json';
import domainsData from '../../data/md102/domains.json';
import QuizView from '../../components/Quiz/QuizView';
import QuizResults from '../../components/Quiz/QuizResults';
import { ClipboardList, Clock, Shuffle, Play } from 'lucide-react';

const allQuestions = questionsData as Question[];

type QuizState = 'setup' | 'running' | 'done';

export default function QuizPage() {
  const [state, setState] = useState<QuizState>('setup');
  const [score, setScore] = useState(0);

  // Setup options
  const [selectedDomain, setSelectedDomain] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | Difficulty>('all');
  const [questionCount, setQuestionCount] = useState(10);
  const [timed, setTimed] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);

  const filteredPool = useMemo(() => {
    let q = allQuestions;
    if (selectedDomain !== 'all') q = q.filter((x) => x.domain === selectedDomain);
    if (selectedDifficulty !== 'all') q = q.filter((x) => x.difficulty === selectedDifficulty);
    return q;
  }, [selectedDomain, selectedDifficulty]);

  const startQuiz = () => {
    const shuffled = [...filteredPool].sort(() => Math.random() - 0.5);
    setQuizQuestions(shuffled.slice(0, Math.min(questionCount, shuffled.length)));
    setState('running');
  };

  const handleComplete = (finalScore: number) => {
    setScore(finalScore);
    setState('done');
  };

  const handleRetry = () => {
    setState('setup');
    setScore(0);
  };

  if (state === 'running') {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <QuizView
          questions={quizQuestions}
          timed={timed}
          timeLimitSeconds={timerSeconds}
          onComplete={handleComplete}
        />
      </div>
    );
  }

  if (state === 'done') {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <QuizResults score={score} total={quizQuestions.length} onRetry={handleRetry} />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Quiz Mode</h1>
        <p className="text-slate-400 text-sm mt-0.5">Configure your practice session</p>
      </div>

      <div className="bg-navy-800 border border-navy-700 rounded-2xl p-6 space-y-5">
        {/* Domain */}
        <div>
          <label className="text-sm text-slate-300 font-medium mb-2 block">Domain</label>
          <select
            value={selectedDomain}
            onChange={(e) => setSelectedDomain(e.target.value)}
            className="w-full bg-navy-700 border border-navy-600 text-white text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-azure-500"
          >
            <option value="all">All Domains</option>
            {domainsData.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name} ({d.percentage})
              </option>
            ))}
          </select>
        </div>

        {/* Difficulty */}
        <div>
          <label className="text-sm text-slate-300 font-medium mb-2 block">Difficulty</label>
          <div className="flex gap-2">
            {(['all', 'easy', 'medium', 'hard'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setSelectedDifficulty(d)}
                className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all border ${
                  selectedDifficulty === d
                    ? d === 'all'
                      ? 'bg-azure-500/20 border-azure-500/40 text-azure-400'
                      : d === 'easy'
                      ? 'bg-green-500/20 border-green-500/40 text-green-400'
                      : d === 'medium'
                      ? 'bg-yellow-500/20 border-yellow-500/40 text-yellow-400'
                      : 'bg-red-500/20 border-red-500/40 text-red-400'
                    : 'bg-navy-700 border-navy-600 text-slate-400 hover:text-white'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Question Count */}
        <div>
          <label className="text-sm text-slate-300 font-medium mb-2 block">
            Number of Questions
            <span className="text-slate-500 ml-2 font-normal">
              ({filteredPool.length} available)
            </span>
          </label>
          <div className="flex gap-2">
            {[5, 10, 15, 20].map((n) => (
              <button
                key={n}
                onClick={() => setQuestionCount(n)}
                disabled={n > filteredPool.length}
                className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all border disabled:opacity-40 disabled:cursor-not-allowed ${
                  questionCount === n
                    ? 'bg-azure-500/20 border-azure-500/40 text-azure-400'
                    : 'bg-navy-700 border-navy-600 text-slate-400 hover:text-white'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Timer */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm text-slate-300 font-medium flex items-center gap-2">
              <Clock size={14} className="text-slate-500" />
              Timed Mode
            </label>
            <button
              onClick={() => setTimed((t) => !t)}
              className={`relative w-11 h-6 rounded-full transition-all ${
                timed ? 'bg-azure-500' : 'bg-navy-600'
              }`}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${
                  timed ? 'left-5.5 translate-x-0.5' : 'left-0.5'
                }`}
              />
            </button>
          </div>
          {timed && (
            <div className="flex gap-2">
              {[30, 45, 60, 90].map((s) => (
                <button
                  key={s}
                  onClick={() => setTimerSeconds(s)}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-medium transition-all border ${
                    timerSeconds === s
                      ? 'bg-azure-500/20 border-azure-500/40 text-azure-400'
                      : 'bg-navy-700 border-navy-600 text-slate-400 hover:text-white'
                  }`}
                >
                  {s}s
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="bg-navy-800/50 border border-navy-700/50 rounded-xl p-4 flex items-center gap-3">
        <ClipboardList size={20} className="text-azure-400 flex-shrink-0" />
        <div className="text-sm text-slate-400">
          <span className="text-white font-medium">
            {Math.min(questionCount, filteredPool.length)} questions
          </span>
          {' · '}
          {selectedDomain === 'all' ? 'All domains' : selectedDomain}
          {' · '}
          {selectedDifficulty === 'all' ? 'Mixed difficulty' : selectedDifficulty}
          {timed ? ` · ${timerSeconds}s per question` : ' · Untimed'}
        </div>
        <Shuffle size={14} className="ml-auto text-slate-600 flex-shrink-0" />
        <span className="text-xs text-slate-600">Randomized</span>
      </div>

      <button
        onClick={startQuiz}
        disabled={filteredPool.length === 0}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-azure-500 hover:bg-azure-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-base transition-all"
      >
        <Play size={18} />
        Start Quiz
      </button>
    </div>
  );
}
