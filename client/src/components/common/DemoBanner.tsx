import { Database, FlaskConical } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function DemoBanner() {
  const { dataMode } = useAuth();
  if (dataMode === 'postgres') return null;

  return (
    <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
      <FlaskConical className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
      <span className="font-semibold">Demonstration Mode:</span>
      <span>
        {dataMode === 'demo'
          ? 'Running with persisted local JSON storage and clearly labelled sample data. Configure DATABASE_URL in .env to connect PostgreSQL for production.'
          : 'Sample data shown for exploration. Ensure backend server is running for live persistence.'}
      </span>
      <span className="ml-auto hidden items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800 sm:inline-flex dark:bg-amber-500/20 dark:text-amber-200">
        <Database className="h-3 w-3" />
        Schema ready
      </span>
    </div>
  );
}
