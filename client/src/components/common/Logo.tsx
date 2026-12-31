import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 focus:outline-none">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm dark:bg-indigo-500">
        <GraduationCap className="h-5 w-5" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <span className="block font-display text-sm font-bold tracking-tight text-slate-900 dark:text-white">
            Student Freelance Hub
          </span>
          <span className="block text-[10px] font-medium uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Learn. Prove. Work. Grow.
          </span>
        </div>
      )}
    </Link>
  );
}
