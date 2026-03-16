import { useNavigate } from 'react-router-dom';
import { certifications } from '../../config/certifications';
import { useProgressStore } from '../../store/useProgressStore';
import questionsData from '../../data/md102/questions.json';
import type { Question } from '../../types';
import {
  BookOpen,
  ClipboardList,
  Flame,
  Target,
  CheckCircle2,
  Lock,
  ChevronRight,
  Zap,
} from 'lucide-react';

const questions = questionsData as Question[];

export default function HomePage() {
  const navigate = useNavigate();
  const { getTotalAnswered, getAccuracyRate, streak, getReadinessScore } = useProgressStore();

  const totalAnswered = getTotalAnswered();
  const accuracy = getAccuracyRate();
  const readiness = getReadinessScore(questions);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-bold text-white">Welcome back</h1>
        <p className="text-slate-400 mt-1">
          Ready to study? Pick up where you left off.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={<CheckCircle2 size={20} className="text-azure-400" />}
          label="Questions Answered"
          value={totalAnswered.toString()}
          sub={`of ${questions.length}`}
        />
        <StatCard
          icon={<Target size={20} className="text-green-400" />}
          label="Accuracy Rate"
          value={`${accuracy}%`}
          sub={totalAnswered > 0 ? 'overall' : 'no data yet'}
        />
        <StatCard
          icon={<Flame size={20} className="text-orange-400" />}
          label="Study Streak"
          value={`${streak}`}
          sub={streak === 1 ? 'day' : 'days'}
        />
        <StatCard
          icon={<Zap size={20} className="text-yellow-400" />}
          label="Exam Readiness"
          value={`${readiness}%`}
          sub="estimated"
        />
      </div>

      {/* Certifications */}
      <div>
        <h2 className="text-xl font-semibold text-white mb-4">Certifications</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {certifications.map((cert) => {
            const certQuestions = cert.id === 'md-102' ? questions : [];
            const answered = cert.available
              ? certQuestions.filter(
                  (q) => useProgressStore.getState().progress[q.id]?.timesAnswered > 0
                ).length
              : 0;
            const pct = certQuestions.length > 0 ? Math.round((answered / certQuestions.length) * 100) : 0;

            return (
              <CertCard
                key={cert.id}
                cert={cert}
                answered={answered}
                total={certQuestions.length}
                pct={pct}
                onStudy={() => navigate('/study')}
                onQuiz={() => navigate('/quiz')}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="bg-navy-800 border border-navy-700 rounded-2xl p-4 space-y-3">
      <div className="p-2 rounded-lg bg-navy-700 w-fit">{icon}</div>
      <div>
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-xs text-slate-600">{sub}</p>
      </div>
    </div>
  );
}

function CertCard({
  cert,
  answered,
  total,
  pct,
  onStudy,
  onQuiz,
}: {
  cert: (typeof certifications)[0];
  answered: number;
  total: number;
  pct: number;
  onStudy: () => void;
  onQuiz: () => void;
}) {
  if (!cert.available) {
    return (
      <div className="bg-navy-800/50 border border-navy-700/50 rounded-2xl p-5 opacity-60">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-md"
                style={{ background: cert.color + '30', color: cert.accentColor }}
              >
                {cert.code}
              </span>
              <span className="text-xs text-slate-600 flex items-center gap-1">
                <Lock size={10} /> Coming soon
              </span>
            </div>
            <h3 className="text-white font-semibold text-sm">{cert.name}</h3>
          </div>
        </div>
        <p className="text-xs text-slate-600">
          {cert.examDuration} min · {cert.questionCount} questions · Pass: {cert.passingScore}/1000
        </p>
      </div>
    );
  }

  return (
    <div className="bg-navy-800 border border-navy-700 rounded-2xl p-5 hover:border-azure-500/40 transition-all">
      <div className="flex items-start justify-between mb-4">
        <div>
          <span
            className="text-xs font-bold px-2 py-0.5 rounded-md mb-2 inline-block"
            style={{ background: cert.color + '30', color: cert.accentColor }}
          >
            {cert.code}
          </span>
          <h3 className="text-white font-semibold">{cert.name}</h3>
          <p className="text-xs text-slate-500 mt-1">
            {cert.examDuration} min · {cert.questionCount} questions · Pass: {cert.passingScore}
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-white">{pct}%</p>
          <p className="text-xs text-slate-500">completed</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>{answered} answered</span>
          <span>{total} total</span>
        </div>
        <div className="h-2 bg-navy-700 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${pct}%`,
              background: `linear-gradient(90deg, ${cert.color}, ${cert.accentColor})`,
            }}
          />
        </div>
      </div>

      {/* Domain pills */}
      <div className="flex flex-wrap gap-1 mb-4">
        {cert.domains.map((d) => (
          <span key={d} className="text-xs px-2 py-0.5 bg-navy-700 text-slate-500 rounded-full truncate max-w-[140px]">
            {d}
          </span>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={onStudy}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-navy-700 hover:bg-navy-600 text-slate-300 text-sm transition-all"
        >
          <BookOpen size={14} />
          Flashcards
        </button>
        <button
          onClick={onQuiz}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-azure-500/20 hover:bg-azure-500/30 border border-azure-500/30 text-azure-400 text-sm transition-all"
        >
          <ClipboardList size={14} />
          Quiz
          <ChevronRight size={12} />
        </button>
      </div>
    </div>
  );
}
