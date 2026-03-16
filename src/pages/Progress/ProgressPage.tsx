import { useProgressStore } from '../../store/useProgressStore';
import type { Question } from '../../types';
import questionsData from '../../data/md102/questions.json';
import domainsData from '../../data/md102/domains.json';
import DomainBarChart from '../../components/ProgressChart/DomainBarChart';
import ActivityLineChart from '../../components/ProgressChart/ActivityLineChart';
import { TrendingDown, AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';

const questions = questionsData as Question[];

export default function ProgressPage() {
  const {
    getTotalAnswered,
    getTotalCorrect,
    getAccuracyRate,
    getDomainStats,
    getReadinessScore,
    activity,
    streak,
    resetProgress,
  } = useProgressStore();

  const totalAnswered = getTotalAnswered();
  const totalCorrect = getTotalCorrect();
  const accuracy = getAccuracyRate();
  const readiness = getReadinessScore(questions);
  const domainStats = getDomainStats(questions);

  const domainColors: Record<string, string> = {
    'Deploy and maintain Windows client': '#0078D4',
    'Manage identity and compliance': '#7FBA00',
    'Manage, maintain, and protect devices': '#FFB900',
    'Manage applications': '#F25022',
  };

  const chartData = domainsData.map((d) => {
    const stat = domainStats[d.name] ?? { total: 0, correct: 0, answered: 0 };
    return {
      domain: d.name,
      accuracy: stat.answered > 0 ? Math.round((stat.correct / stat.answered) * 100) : 0,
      answered: stat.answered,
      total: stat.total,
      color: domainColors[d.name] ?? d.color,
    };
  });

  const weakestDomains = [...chartData]
    .filter((d) => d.answered > 0)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 2);

  const readinessColor =
    readiness >= 70 ? 'text-green-400' : readiness >= 40 ? 'text-yellow-400' : 'text-red-400';
  const readinessRingColor =
    readiness >= 70 ? '#22c55e' : readiness >= 40 ? '#eab308' : '#ef4444';

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Progress & Stats</h1>
          <p className="text-slate-400 text-sm mt-0.5">MD-102 study performance overview</p>
        </div>
        <button
          onClick={() => {
            if (confirm('Reset all progress? This cannot be undone.')) resetProgress();
          }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/20"
        >
          <RotateCcw size={14} />
          Reset
        </button>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatTile label="Questions Answered" value={totalAnswered} sub={`/ ${questions.length}`} />
        <StatTile label="Correct Answers" value={totalCorrect} sub="" color="text-green-400" />
        <StatTile label="Accuracy" value={`${accuracy}%`} sub="" color={accuracy >= 70 ? 'text-green-400' : 'text-yellow-400'} />
        <StatTile label="Study Streak" value={`${streak}d`} sub="" color="text-orange-400" />
      </div>

      {/* Readiness + charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Readiness */}
        <div className="bg-navy-800 border border-navy-700 rounded-2xl p-5 flex flex-col items-center justify-center gap-4">
          <p className="text-sm text-slate-400 font-medium">Exam Readiness</p>
          <div className="relative w-32 h-32">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#1e2a3a" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="15.9155"
                fill="none"
                stroke={readinessRingColor}
                strokeWidth="3"
                strokeDasharray={`${readiness} ${100 - readiness}`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-3xl font-bold ${readinessColor}`}>{readiness}%</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 text-center">
            Based on coverage and accuracy across all domains
          </p>
        </div>

        {/* Domain bar chart */}
        <div className="lg:col-span-2 bg-navy-800 border border-navy-700 rounded-2xl p-5">
          <p className="text-sm font-semibold text-white mb-4">Domain Accuracy</p>
          <DomainBarChart data={chartData} />
        </div>
      </div>

      {/* Activity chart */}
      <div className="bg-navy-800 border border-navy-700 rounded-2xl p-5">
        <p className="text-sm font-semibold text-white mb-4">Activity (Last 14 Days)</p>
        <ActivityLineChart data={activity} />
      </div>

      {/* Weakest domains */}
      {weakestDomains.length > 0 && (
        <div className="bg-navy-800 border border-amber-500/20 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={16} className="text-amber-400" />
            <p className="text-sm font-semibold text-amber-400">Focus Areas</p>
          </div>
          <div className="space-y-3">
            {weakestDomains.map((d) => (
              <div key={d.domain} className="flex items-center gap-3">
                <TrendingDown size={14} className="text-red-400 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{d.domain}</p>
                  <p className="text-xs text-slate-500">
                    {d.answered}/{d.total} answered · {d.accuracy}% accuracy
                  </p>
                </div>
                <span className="text-sm font-bold text-red-400">{d.accuracy}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Domain breakdown table */}
      <div className="bg-navy-800 border border-navy-700 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-navy-700">
          <p className="text-sm font-semibold text-white">Domain Breakdown</p>
        </div>
        <div className="divide-y divide-navy-700">
          {domainsData.map((d) => {
            const stat = domainStats[d.name] ?? { total: 0, correct: 0, answered: 0 };
            const acc = stat.answered > 0 ? Math.round((stat.correct / stat.answered) * 100) : 0;
            const accColor = acc >= 70 ? 'text-green-400' : acc >= 40 ? 'text-yellow-400' : 'text-red-400';
            return (
              <div key={d.id} className="px-5 py-3.5 flex items-center gap-4">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ background: domainColors[d.name] ?? d.color }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{d.name}</p>
                  <p className="text-xs text-slate-500">{d.percentage} of exam</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-bold ${stat.answered > 0 ? accColor : 'text-slate-600'}`}>
                    {stat.answered > 0 ? `${acc}%` : '—'}
                  </p>
                  <p className="text-xs text-slate-600">
                    {stat.answered}/{stat.total}
                  </p>
                </div>
                {stat.answered > 0 && acc >= 70 && (
                  <CheckCircle2 size={14} className="text-green-400 flex-shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatTile({
  label,
  value,
  sub,
  color = 'text-white',
}: {
  label: string;
  value: string | number;
  sub: string;
  color?: string;
}) {
  return (
    <div className="bg-navy-800 border border-navy-700 rounded-2xl p-4">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      {sub && <p className="text-xs text-slate-600">{sub}</p>}
    </div>
  );
}
