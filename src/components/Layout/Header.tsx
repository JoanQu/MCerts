import type { Certification } from '../../types';
import { Clock, Target, FileText } from 'lucide-react';

interface HeaderProps {
  cert?: Certification;
}

export default function Header({ cert }: HeaderProps) {
  if (!cert) return null;

  return (
    <div className="bg-gradient-to-r from-navy-800 to-navy-900 border-b border-navy-700 px-6 py-3">
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <span className="font-bold text-azure-400 text-base">Exam {cert.code}</span>
        <div className="flex items-center gap-1.5 text-slate-400">
          <FileText size={14} />
          <span>~{cert.questionCount} questions</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-400">
          <Clock size={14} />
          <span>{cert.examDuration} min</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-400">
          <Target size={14} />
          <span>Passing score: {cert.passingScore}/1000</span>
        </div>
        <span className="ml-auto text-xs text-slate-500 hidden md:block">
          {cert.name}
        </span>
      </div>
    </div>
  );
}
