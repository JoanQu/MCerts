import { Trophy, RotateCcw, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface QuizResultsProps {
  score: number;
  total: number;
  onRetry: () => void;
}

export default function QuizResults({ score, total, onRetry }: QuizResultsProps) {
  const navigate = useNavigate();
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;

  const getMessage = () => {
    if (percent >= 80) return { text: 'Excellent work!', color: 'text-green-400' };
    if (percent >= 60) return { text: 'Good effort!', color: 'text-yellow-400' };
    return { text: 'Keep practicing!', color: 'text-red-400' };
  };

  const { text, color } = getMessage();

  return (
    <div className="flex flex-col items-center justify-center py-12 gap-8">
      <div className="relative">
        <div className="w-32 h-32 rounded-full bg-navy-800 border-4 border-azure-500/30 flex items-center justify-center">
          <Trophy size={40} className="text-azure-400" />
        </div>
      </div>

      <div className="text-center space-y-2">
        <h2 className={`text-3xl font-bold ${color}`}>{text}</h2>
        <p className="text-slate-400 text-lg">
          You scored{' '}
          <span className="text-white font-bold">
            {score}/{total}
          </span>{' '}
          ({percent}%)
        </p>
      </div>

      {/* Score ring */}
      <div className="relative w-40 h-40">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
          <circle
            cx="18"
            cy="18"
            r="15.9155"
            fill="none"
            stroke="#1e2a3a"
            strokeWidth="2.5"
          />
          <circle
            cx="18"
            cy="18"
            r="15.9155"
            fill="none"
            stroke={percent >= 80 ? '#22c55e' : percent >= 60 ? '#eab308' : '#ef4444'}
            strokeWidth="2.5"
            strokeDasharray={`${percent} ${100 - percent}`}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-white">{percent}%</span>
          <span className="text-xs text-slate-500">accuracy</span>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-700 border border-navy-600 text-slate-300 hover:bg-navy-600 transition-all text-sm"
        >
          <Home size={16} />
          Dashboard
        </button>
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-azure-500 hover:bg-azure-400 text-white font-medium text-sm transition-all"
        >
          <RotateCcw size={16} />
          Try Again
        </button>
      </div>
    </div>
  );
}
