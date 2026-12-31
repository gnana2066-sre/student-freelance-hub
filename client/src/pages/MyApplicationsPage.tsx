import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ExternalLink, ArrowRight } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge, statusBadgeVariant } from '../components/common/Badge';
import { LoadingState, EmptyState, ErrorState } from '../components/common/States';
import { formatDate, cn } from '../lib/utils';
import type { ApplicationItem, ApplicationStatus } from '../types';

const STATUS_TABS = ['All', 'Pending', 'Under Review', 'Accepted', 'Rejected', 'Completed'] as const;

export function MyApplicationsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const qs = statusFilter !== 'All' ? `?status=${encodeURIComponent(statusFilter)}` : '';
      const res = await apiRequest<{ applications: ApplicationItem[] }>(`/applications${qs}`);
      setApplications(res.applications);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [user, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (appId: string, nextStatus: ApplicationStatus) => {
    try {
      await apiRequest(`/applications/${appId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      showToast(`Application updated to ${nextStatus}.`, 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  if (!user) {
    return (
      <EmptyState
        icon={FileText}
        title="Sign in to track applications"
        description="View submitted proposals, review statuses, and manage client responses."
        action={
          <Link to="/auth" className="btn-primary">
            Sign In
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          {user.role === 'business' ? 'Received Applications' : 'My Applications'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {user.role === 'business'
            ? 'Review student proposals, check portfolios, and update application stages.'
            : 'Track every proposal you submitted across the marketplace and local businesses.'}
        </p>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            className={cn(
              'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
              statusFilter === tab
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#11192C] dark:text-slate-300'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState message="Loading applications..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No applications in this status"
          description={
            user.role === 'student'
              ? 'Explore open freelance projects and submit your first tailored proposal.'
              : 'Once students apply to your posted tasks, they will appear here.'
          }
          action={
            <Link
              to={user.role === 'student' ? '/marketplace' : '/business-connect'}
              className="btn-primary"
            >
              {user.role === 'student' ? 'Browse Projects' : 'Manage Listings'}
            </Link>
          }
        />
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-[#0D1526] dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Project Name</th>
                  <th className="px-5 py-3.5">
                    {user.role === 'business' ? 'Student' : 'Client'}
                  </th>
                  <th className="px-5 py-3.5">Application Date</th>
                  <th className="px-5 py-3.5">Current Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-4">
                      <Link
                        to={`/projects/${app.projectId}`}
                        className="font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                      >
                        {app.projectTitle}
                      </Link>
                      <p className="text-xs text-slate-500">{app.projectCategory}</p>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      {user.role === 'business' ? (
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">
                            {app.studentName}
                          </p>
                          {app.studentUsername && (
                            <Link
                              to={`/p/${app.studentUsername}`}
                              className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400"
                            >
                              Portfolio <ExternalLink className="h-3 w-3" />
                            </Link>
                          )}
                        </div>
                      ) : (
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {app.clientName}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">{formatDate(app.createdAt)}</td>
                    <td className="px-5 py-4">
                      {user.role === 'business' || user.role === 'admin' ? (
                        <select
                          value={app.status}
                          onChange={(e) =>
                            handleStatusChange(app.id, e.target.value as ApplicationStatus)
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium dark:border-slate-700 dark:bg-[#0D1526]"
                        >
                          {(['Pending', 'Under Review', 'Accepted', 'Rejected', 'Completed'] as ApplicationStatus[]).map(
                            (st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            )
                          )}
                        </select>
                      ) : (
                        <Badge variant={statusBadgeVariant(app.status)}>{app.status}</Badge>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/projects/${app.projectId}`}
                        className="btn-secondary px-3 py-1.5 text-xs"
                      >
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
