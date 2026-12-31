import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  FileText,
  FolderKanban,
  LayoutGrid,
  Landmark,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  Store,
  Users,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { LoadingState, ErrorState, StatCard } from '../components/common/States';
import { DemoBanner } from '../components/common/DemoBanner';
import { Badge, statusBadgeVariant } from '../components/common/Badge';
import { formatBudgetRange, formatDate } from '../lib/utils';
import type { GovOpportunity, EligibilityMatch, Project, ProjectRecommendation } from '../types';

interface StudentDashboardData {
  role: 'student';
  stats: {
    profileCompletion: number;
    availableOpportunities: number;
    totalApplications: number;
    activeProjects: number;
    completedProjects: number;
    portfolioCount: number;
    govEligibleCount: number;
    totalGovOpportunities: number;
  };
  recommendedProjects: (ProjectRecommendation & { project: Project })[];
  govHighlights: { opportunity: GovOpportunity; match: EligibilityMatch }[];
  statusBreakdown: { status: string; count: number }[];
  categoryDistribution: { category: string; count: number }[];
  recentActivity: { id: string; title: string; description: string; date: string; type: string }[];
}

interface BusinessDashboardData {
  role: 'business';
  stats: {
    totalProjects: number;
    openProjects: number;
    activeProjects: number;
    completedProjects: number;
    totalApplications: number;
    pendingReview: number;
  };
  statusBreakdown: { status: string; count: number }[];
  projectStats: { status: string; count: number }[];
  recentApplications: {
    id: string;
    projectId: string;
    projectTitle: string;
    studentName: string;
    studentUsername: string;
    status: string;
    createdAt: string;
  }[];
  myProjects: Project[];
}

interface AdminDashboardData {
  role: 'admin';
  stats: {
    totalUsers: number;
    students: number;
    businesses: number;
    totalProjects: number;
    openProjects: number;
    totalApplications: number;
    govOpportunities: number;
    openReports: number;
  };
  projectDistribution: { status: string; count: number }[];
}

type DashboardData = StudentDashboardData | BusinessDashboardData | AdminDashboardData;

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<DashboardData>('/dashboard');
      setData(res);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user]);

  if (!user) {
    return (
      <div className="space-y-6">
        <DemoBanner />
        <div className="surface-card p-8 text-center">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Welcome to Student Freelance Hub
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-400">
            Sign in or explore our preloaded Student, Local Business, and Administrator demo
            accounts to see live analytics, skill-matched projects, and GovConnect eligibility checks.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/auth" className="btn-primary">
              Sign In / Demo Accounts
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/marketplace" className="btn-secondary">
              Browse Marketplace
            </Link>
            <Link to="/govconnect" className="btn-secondary">
              Explore GovConnect
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) return <LoadingState message="Loading your dashboard..." />;
  if (error || !data) return <ErrorState message={error || 'Unable to load dashboard.'} onRetry={load} />;

  // STUDENT DASHBOARD
  if (data.role === 'student') {
    const { stats, recommendedProjects, govHighlights, statusBreakdown, categoryDistribution, recentActivity } =
      data;

    return (
      <div className="space-y-6">
        <DemoBanner />

        {/* Welcome Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Student Dashboard
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              Welcome back, {user.fullName.split(' ')[0]}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Here is a live summary of your projects, skill matches, portfolio, and GovConnect pathways.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/marketplace" className="btn-primary py-2 text-xs sm:text-sm">
              Find Projects
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/my-portfolio" className="btn-secondary py-2 text-xs sm:text-sm">
              Update Portfolio
            </Link>
          </div>
        </div>

        {/* Profile Completion Strip */}
        <div className="surface-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                Profile Completion
              </span>
              <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                {stats.profileCompletion}%
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-500 dark:bg-indigo-500"
                style={{ width: `${stats.profileCompletion}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Adding skills, interests, state, and qualification improves both project matching and
              GovConnect preliminary eligibility checks.
            </p>
          </div>
          <Link to="/profile" className="btn-secondary shrink-0 py-2 text-xs">
            Complete Profile
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Available Opportunities"
            value={stats.availableOpportunities}
            subtext="Open marketplace & local tasks"
            icon={Briefcase}
            accent="indigo"
          />
          <StatCard
            label="Total Applications"
            value={stats.totalApplications}
            subtext={`${stats.activeProjects} active project(s)`}
            icon={FileText}
            accent="purple"
          />
          <StatCard
            label="Completed & Portfolio"
            value={`${stats.completedProjects} / ${stats.portfolioCount}`}
            subtext="Completed gigs / portfolio items"
            icon={LayoutGrid}
            accent="emerald"
          />
          <StatCard
            label="GovConnect Matches"
            value={stats.govEligibleCount}
            subtext={`of ${stats.totalGovOpportunities} sample listings`}
            icon={Landmark}
            accent="sky"
          />
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="surface-card p-5">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Application Pipeline
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Live breakdown of your submitted proposals by status
            </p>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid rgba(148,163,184,0.25)',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="surface-card p-5">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Open Projects by Category
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Explore where local businesses and startups need help right now
            </p>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryDistribution} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="category" width={115} tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid rgba(148,163,184,0.25)',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" fill="#6366F1" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recommendations + Activity */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="surface-card p-5 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                  <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  Recommended Projects
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Rule-based skill & interest matching (AI API integration ready)
                </p>
              </div>
              <Link
                to="/marketplace"
                className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                View all
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {recommendedProjects.map((rec) => (
                <Link
                  key={rec.projectId}
                  to={`/projects/${rec.projectId}`}
                  className="block rounded-xl border border-slate-200/80 p-4 transition hover:border-indigo-300 hover:bg-indigo-50/30 dark:border-slate-800 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {rec.project.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {rec.project.clientName} · {formatBudgetRange(rec.project.budgetMin, rec.project.budgetMax)}
                      </p>
                    </div>
                    <Badge variant={rec.matchScore >= 75 ? 'emerald' : 'indigo'}>
                      {rec.matchScore}% match
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                    {rec.reasons[0]}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            {/* GovConnect Highlights */}
            <div className="surface-card p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                  <Landmark className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  GovConnect Highlights
                </h2>
                <Link
                  to="/govconnect"
                  className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Check all
                </Link>
              </div>
              <div className="mt-3 space-y-2.5">
                {govHighlights.map(({ opportunity, match }) => (
                  <Link
                    key={opportunity.id}
                    to={`/govconnect/${opportunity.id}`}
                    className="block rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-indigo-200 dark:border-slate-800 dark:bg-[#0D1526]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        {opportunity.title}
                      </p>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500">{opportunity.portalSource}</span>
                      <Badge variant={statusBadgeVariant(match.result)}>{match.label}</Badge>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="surface-card p-5">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Recent Activity
              </h2>
              <div className="mt-3 space-y-3">
                {recentActivity.length === 0 ? (
                  <p className="text-xs text-slate-500">No activity recorded yet.</p>
                ) : (
                  recentActivity.map((act) => (
                    <div key={act.id} className="flex items-start gap-2.5 text-xs">
                      <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                          {act.title}
                        </p>
                        <p className="truncate text-slate-500 dark:text-slate-400">
                          {act.description}
                        </p>
                      </div>
                      <span className="shrink-0 text-[10px] text-slate-400">
                        {formatDate(act.date)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // BUSINESS DASHBOARD
  if (data.role === 'business') {
    return (
      <div className="space-y-6">
        <DemoBanner />
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Business Dashboard
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              Welcome, {user.fullName}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Manage your posted projects, review student portfolios, and track deliverables.
            </p>
          </div>
          <Link to="/business-connect" className="btn-primary py-2 text-sm">
            <Store className="h-4 w-4" />
            Open Local Business Connect
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Posted Projects" value={data.stats.totalProjects} icon={Briefcase} accent="indigo" />
          <StatCard label="Open Listings" value={data.stats.openProjects} icon={TrendingUp} accent="sky" />
          <StatCard label="Active In Progress" value={data.stats.activeProjects} icon={FolderKanban} accent="amber" />
          <StatCard
            label="Applications to Review"
            value={data.stats.pendingReview}
            subtext={`${data.stats.totalApplications} total received`}
            icon={Users}
            accent="emerald"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="surface-card p-5">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Applications by Status
            </h2>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.statusBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="surface-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Recent Student Applications
              </h2>
              <Link to="/my-applications" className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                Manage all
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {data.recentApplications.length === 0 ? (
                <p className="text-sm text-slate-500">No applications yet.</p>
              ) : (
                data.recentApplications.map((a) => (
                  <Link
                    key={a.id}
                    to={`/projects/${a.projectId}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-indigo-200 dark:border-slate-800"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {a.studentName}
                      </p>
                      <p className="truncate text-xs text-slate-500">{a.projectTitle}</p>
                    </div>
                    <Badge variant={statusBadgeVariant(a.status)}>{a.status}</Badge>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ADMIN DASHBOARD
  return (
    <div className="space-y-6">
      <DemoBanner />
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Administrator Overview
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Platform Governance Dashboard
          </h1>
        </div>
        <Link to="/admin" className="btn-primary py-2 text-sm">
          Open Admin Console
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Registered Users"
          value={data.stats.totalUsers}
          subtext={`${data.stats.students} students · ${data.stats.businesses} businesses`}
          icon={Users}
          accent="indigo"
        />
        <StatCard
          label="Project Listings"
          value={data.stats.totalProjects}
          subtext={`${data.stats.openProjects} currently open`}
          icon={Briefcase}
          accent="sky"
        />
        <StatCard
          label="GovConnect Records"
          value={data.stats.govOpportunities}
          subtext="Admin-curated reference listings"
          icon={Landmark}
          accent="emerald"
        />
        <StatCard
          label="Open Reports"
          value={data.stats.openReports}
          subtext="Pending moderation review"
          icon={ShieldAlert}
          accent="amber"
        />
      </div>

      <div className="surface-card p-5">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Projects by Status
        </h2>
        <div className="mt-4 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.projectDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
              <XAxis dataKey="status" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#4F46E5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="surface-card flex items-center gap-3 p-5 text-sm text-slate-600 dark:text-slate-300">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
        <span>
          Use the <strong>Admin Console</strong> to activate/deactivate users, review flagged
          projects, resolve reported content, and publish verified GovConnect listings.
        </span>
      </div>
    </div>
  );
}
