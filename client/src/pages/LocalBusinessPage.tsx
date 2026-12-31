import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Store, Info, ArrowRight, FolderKanban } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { ProjectCard } from '../components/projects/ProjectCard';
import { PostProjectModal } from '../components/projects/PostProjectModal';
import { LoadingState, EmptyState, ErrorState, StatCard } from '../components/common/States';
import { DemoBanner } from '../components/common/DemoBanner';
import { Badge, statusBadgeVariant } from '../components/common/Badge';
import { formatBudgetRange, formatDate } from '../lib/utils';
import type { Project } from '../types';

export function LocalBusinessPage() {
  const { user, businessProfile } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [postOpen, setPostOpen] = useState(false);

  const isBusiness = user?.role === 'business';

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = isBusiness ? '?mine=true' : '?type=local_business';
      const res = await apiRequest<{ projects: Project[] }>(`/projects${qs}`);
      setProjects(res.projects);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [isBusiness]);

  useEffect(() => {
    load();
  }, [load]);

  const sampleCategories = [
    'Website Creation',
    'Digital Menu Design',
    'Promotional Poster Design',
    'Social Media Management',
    'Video Editing',
    'Content Creation',
  ];

  return (
    <div className="space-y-6">
      <DemoBanner />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Module Two
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Local Business Connect
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isBusiness
              ? `Managing tasks for ${businessProfile?.businessName || user?.fullName}. Post projects and review student portfolios.`
              : 'Real digital projects posted by neighbourhood shops, startups, and NGOs looking for student talent.'}
          </p>
        </div>

        {isBusiness || user?.role === 'admin' ? (
          <button onClick={() => setPostOpen(true)} className="btn-primary py-2.5 text-sm">
            <PlusCircle className="h-4 w-4" />
            Post Freelance Task
          </button>
        ) : !user ? (
          <Link to="/auth?mode=register" className="btn-primary py-2.5 text-sm">
            Register Business Account
          </Link>
        ) : null}
      </div>

      {/* Category strip */}
      <div className="flex flex-wrap gap-2">
        {sampleCategories.map((c) => (
          <span
            key={c}
            className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-[#11192C] dark:text-slate-300"
          >
            {c}
          </span>
        ))}
      </div>

      {/* Business Stats */}
      {isBusiness && (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="My Posted Tasks" value={projects.length} icon={Store} accent="indigo" />
          <StatCard
            label="Active In Progress"
            value={projects.filter((p) => p.status === 'in_progress').length}
            icon={FolderKanban}
            accent="amber"
          />
          <StatCard
            label="Total Applications"
            value={projects.reduce((acc, p) => acc + (p.applicationCount || 0), 0)}
            icon={ArrowRight}
            accent="emerald"
          />
        </div>
      )}

      {/* Payment disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#11192C] dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
        <span>
          <strong>Planned Feature Notice:</strong> Milestone scheduling and planned budget tracking
          are available inside each project workspace. Real payment processing and escrow are not
          active until a production payment gateway is configured.
        </span>
      </div>

      {loading ? (
        <LoadingState message="Loading local business projects..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={Store}
          title={isBusiness ? 'You have not posted any projects yet' : 'No local business projects found'}
          description={
            isBusiness
              ? 'Post your first website, menu design, poster, or social media task to start receiving student proposals.'
              : 'Check back soon or browse all categories in the Student Marketplace.'
          }
          action={
            isBusiness ? (
              <button onClick={() => setPostOpen(true)} className="btn-primary">
                <PlusCircle className="h-4 w-4" />
                Post Your First Task
              </button>
            ) : (
              <Link to="/marketplace" className="btn-secondary">
                Go to Marketplace
              </Link>
            )
          }
        />
      ) : isBusiness ? (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-[#0D1526] dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Project</th>
                  <th className="px-5 py-3.5">Budget</th>
                  <th className="px-5 py-3.5">Deadline</th>
                  <th className="px-5 py-3.5">Applications</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {projects.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900 dark:text-white">{p.title}</p>
                      <p className="text-xs text-slate-500">{p.category} · {p.difficulty}</p>
                    </td>
                    <td className="px-5 py-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {formatBudgetRange(p.budgetMin, p.budgetMax)}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">{formatDate(p.deadline)}</td>
                    <td className="px-5 py-4">
                      <Badge variant="indigo">{p.applicationCount || 0} applicants</Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={statusBadgeVariant(p.status)}>{p.status.replace('_', ' ')}</Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link to={`/projects/${p.id}`} className="btn-secondary px-3 py-1.5 text-xs">
                        Review & Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      )}

      <PostProjectModal open={postOpen} onClose={() => setPostOpen(false)} onSuccess={load} />
    </div>
  );
}
