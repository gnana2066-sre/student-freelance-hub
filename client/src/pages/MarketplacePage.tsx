import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, Sparkles, SlidersHorizontal, Briefcase, Info } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ProjectCard } from '../components/projects/ProjectCard';
import { ApplyModal } from '../components/projects/ApplyModal';
import { LoadingState, EmptyState, ErrorState } from '../components/common/States';
import { DemoBanner } from '../components/common/DemoBanner';
import { PROJECT_CATEGORIES, type Project } from '../types';
import { cn } from '../lib/utils';

export function MarketplacePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState<'all' | 'recommended'>('all');
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applyTarget, setApplyTarget] = useState<Project | null>(null);
  const [engineNote, setEngineNote] = useState('');

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (tab === 'recommended' && user?.role === 'student') {
        const res = await apiRequest<{
          note: string;
          recommendations: { project: Project; matchScore: number; matchLevel: string; matchedSkills: string[]; missingSkills: string[]; categoryAligned: boolean; reasons: string[]; engine: 'rule-based' | 'ai-api'; engineNote: string }[];
        }>('/projects/recommendations');
        setEngineNote(res.note);
        setProjects(
          res.recommendations.map((r) => ({
            ...r.project,
            recommendation: {
              projectId: r.project.id,
              matchScore: r.matchScore,
              matchLevel: r.matchLevel as 'Strong Match' | 'Good Match' | 'Potential Match' | 'Explore',
              matchedSkills: r.matchedSkills,
              missingSkills: r.missingSkills,
              categoryAligned: r.categoryAligned,
              reasons: r.reasons,
              engine: r.engine,
              engineNote: r.engineNote,
            },
          }))
        );
      } else {
        const qs = new URLSearchParams();
        qs.set('status', 'open');
        if (search.trim()) qs.set('search', search.trim());
        if (category !== 'All') qs.set('category', category);
        if (difficulty !== 'All') qs.set('difficulty', difficulty);
        const res = await apiRequest<{ projects: Project[] }>(`/projects?${qs.toString()}`);
        setProjects(res.projects);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [tab, search, category, difficulty, user]);

  useEffect(() => {
    const timer = window.setTimeout(loadProjects, 150);
    return () => window.clearTimeout(timer);
  }, [loadProjects]);

  const handleApplyClick = (project: Project) => {
    if (!user) {
      showToast('Please sign in as a student to apply for projects.', 'info');
      navigate('/auth');
      return;
    }
    if (user.role !== 'student') {
      showToast('Only student accounts can submit project applications.', 'info');
      return;
    }
    setApplyTarget(project);
  };

  return (
    <div className="space-y-6">
      <DemoBanner />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Module One
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Student Freelance Marketplace
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Browse verified freelance projects tailored for college learners, submit proposals, and
            grow your portfolio.
          </p>
        </div>

        {user?.role === 'student' && (
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-[#11192C]">
            <button
              onClick={() => setTab('all')}
              className={cn(
                'rounded-lg px-3.5 py-2 text-xs font-semibold transition',
                tab === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              )}
            >
              All Projects
            </button>
            <button
              onClick={() => setTab('recommended')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition',
                tab === 'recommended'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              )}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Recommended
            </button>
          </div>
        )}
      </div>

      {tab === 'recommended' && user?.role === 'student' && (
        <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-900 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
          <div>
            <span className="font-semibold">Rule-Based Skill Matcher (AI-Ready): </span>
            {engineNote ||
              'Matches are calculated transparently from your profile skills, interests, and project difficulty—no fabricated AI predictions.'}
          </div>
        </div>
      )}

      {/* Search & Filters */}
      {tab === 'all' && (
        <div className="surface-card space-y-4 p-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, skill (e.g. React, Figma, SEO), or client..."
                className="input-field pl-10"
              />
            </div>
            <div className="md:col-span-3">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input-field"
                aria-label="Filter by category"
              >
                <option value="All">All Categories</option>
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2 md:col-span-3">
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="input-field"
                aria-label="Filter by difficulty"
              >
                <option value="All">All Difficulty Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              {(search || category !== 'All' || difficulty !== 'All') && (
                <button
                  onClick={() => {
                    setSearch('');
                    setCategory('All');
                    setDifficulty('All');
                  }}
                  className="btn-ghost shrink-0 px-2.5 text-xs"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            {['All', ...PROJECT_CATEGORIES].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={cn(
                  'shrink-0 rounded-full px-3 py-1 text-xs font-medium transition',
                  category === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <LoadingState message="Loading marketplace projects..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadProjects} />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No matching projects found"
          description="Try broadening your search keywords or switching category/difficulty filters."
          action={
            <button
              onClick={() => {
                setSearch('');
                setCategory('All');
                setDifficulty('All');
              }}
              className="btn-secondary"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Showing {projects.length} project{projects.length === 1 ? '' : 's'}
          </p>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((p) => (
              <ProjectCard
                key={p.id}
                project={p}
                onApply={handleApplyClick}
                showRecommendation={user?.role === 'student'}
              />
            ))}
          </div>
        </>
      )}

      <ApplyModal
        project={applyTarget}
        open={Boolean(applyTarget)}
        onClose={() => setApplyTarget(null)}
        onSuccess={loadProjects}
      />
    </div>
  );
}
