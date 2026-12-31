import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, Calendar, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Badge, statusBadgeVariant } from '../components/common/Badge';
import { LoadingState, EmptyState, ErrorState } from '../components/common/States';
import { formatBudgetRange, formatDate, cn } from '../lib/utils';
import type { Project } from '../types';

export function MyProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [tab, setTab] = useState<'active' | 'pending' | 'completed'>('active');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    apiRequest<{ projects: Project[] }>('/projects?mine=true')
      .then((res) => setProjects(res.projects))
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <EmptyState
        icon={FolderKanban}
        title="Sign in to track your projects"
        description="Monitor active tasks, upcoming deadlines, and completed work progress."
        action={
          <Link to="/auth" className="btn-primary">
            Sign In
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />
    );
  }

  const activeList = projects.filter((p) => p.status === 'in_progress');
  const pendingList = projects.filter((p) => p.status === 'open');
  const completedList = projects.filter((p) => p.status === 'completed');

  const currentList =
    tab === 'active' ? activeList : tab === 'pending' ? pendingList : completedList;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            My Projects
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track active deliverables, pending proposals, deadlines, and completed milestones.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-[#11192C]">
          {[
            { id: 'active', label: `Active (${activeList.length})` },
            { id: 'pending', label: `Pending (${pendingList.length})` },
            { id: 'completed', label: `Completed (${completedList.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as 'active' | 'pending' | 'completed')}
              className={cn(
                'rounded-lg px-3.5 py-2 text-xs font-semibold transition',
                tab === t.id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading your projects..." />
      ) : error ? (
        <ErrorState message={error} />
      ) : currentList.length === 0 ? (
        <EmptyState
          icon={tab === 'completed' ? CheckCircle2 : Clock}
          title={`No ${tab} projects`}
          description={
            tab === 'active'
              ? 'Once a proposal is accepted, your active project will appear here with progress indicators.'
              : tab === 'pending'
                ? 'Projects you have applied to or opened for applications show up here.'
                : 'Completed projects and client reviews will appear here.'
          }
          action={
            <Link
              to={user.role === 'business' ? '/business-connect' : '/marketplace'}
              className="btn-secondary"
            >
              {user.role === 'business' ? 'Go to Business Connect' : 'Explore Marketplace'}
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {currentList.map((p) => (
            <div key={p.id} className="surface-card flex flex-col p-6">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="indigo">{p.category}</Badge>
                  <Badge variant={statusBadgeVariant(p.status)}>
                    {p.status.replace('_', ' ')}
                  </Badge>
                </div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {formatBudgetRange(p.budgetMin, p.budgetMax)}
                </span>
              </div>

              <h2 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                {p.title}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {user.role === 'business'
                  ? p.selectedStudentName
                    ? `Assigned to ${p.selectedStudentName}`
                    : `${p.applicationCount || 0} applicant(s)`
                  : `Client: ${p.clientName}`}
              </p>

              <div className="mt-5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-500 dark:text-slate-400">Progress</span>
                  <span className="text-slate-900 dark:text-white">{p.progress}%</span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all dark:bg-indigo-500"
                    style={{ width: `${p.progress}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
                <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <Calendar className="h-3.5 w-3.5" />
                  Deadline: {formatDate(p.deadline)}
                </span>
                <Link to={`/projects/${p.id}`} className="btn-secondary px-3 py-1.5 text-xs">
                  Open Workspace
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
