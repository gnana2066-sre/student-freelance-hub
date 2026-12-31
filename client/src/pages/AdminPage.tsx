import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  Briefcase,
  Flag,
  Landmark,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge, statusBadgeVariant } from '../components/common/Badge';
import { LoadingState, EmptyState } from '../components/common/States';
import { Modal } from '../components/common/Modal';
import { cn, formatDate, parseCsvTags } from '../lib/utils';
import { GOV_OPPORTUNITY_TYPES, type GovOpportunity, type Project, type ReportItem, type SafeUser } from '../types';

interface AdminUser extends SafeUser {
  businessName?: string;
  college?: string;
}

export function AdminPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'users' | 'projects' | 'reports' | 'gov'>('users');
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [govOpps, setGovOpps] = useState<GovOpportunity[]>([]);
  const [loading, setLoading] = useState(true);

  // Add GovConnect modal
  const [govModalOpen, setGovModalOpen] = useState(false);
  const [govTitle, setGovTitle] = useState('');
  const [govOrg, setGovOrg] = useState('');
  const [govSource, setGovSource] = useState('Skill India');
  const [govType, setGovType] = useState<(typeof GOV_OPPORTUNITY_TYPES)[number]>('Skill Development');
  const [govDesc, setGovDesc] = useState('');
  const [govLink, setGovLink] = useState('https://');
  const [govStates, setGovStates] = useState('');
  const [govQuals, setGovQuals] = useState('Graduate, B.Tech / B.E.');
  const [govMinAge, setGovMinAge] = useState('18');
  const [govMaxAge, setGovMaxAge] = useState('35');
  const [govSample, setGovSample] = useState(false);

  const loadAll = useCallback(async () => {
    if (!user || user.role !== 'admin') {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [uRes, pRes, rRes, gRes] = await Promise.all([
        apiRequest<{ users: AdminUser[] }>('/admin/users'),
        apiRequest<{ projects: Project[] }>('/admin/projects'),
        apiRequest<{ reports: ReportItem[] }>('/admin/reports'),
        apiRequest<{ opportunities: GovOpportunity[] }>('/gov-opportunities?all=true'),
      ]);
      setUsers(uRes.users);
      setProjects(pRes.projects);
      setReports(rRes.reports);
      setGovOpps(gRes.opportunities);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  if (!user || user.role !== 'admin') {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="Administrator Access Required"
        description="Sign in with an administrator account (e.g. admin@sfh.demo) to manage users, projects, reports, and GovConnect listings."
        action={
          <Link to="/auth" className="btn-primary">
            Sign In
          </Link>
        }
      />
    );
  }

  const toggleUserActive = async (target: AdminUser) => {
    try {
      await apiRequest(`/admin/users/${target.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !target.isActive }),
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === target.id ? { ...u, isActive: !u.isActive } : u))
      );
      showToast(`User ${!target.isActive ? 'activated' : 'deactivated'}.`, 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const updateProjectStatus = async (projectId: string, status: string) => {
    try {
      await apiRequest(`/admin/projects/${projectId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, status: status as Project['status'] } : p))
      );
      showToast('Project listing status updated.', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const updateReportStatus = async (reportId: string, status: ReportItem['status']) => {
    try {
      await apiRequest(`/admin/reports/${reportId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
      showToast(`Report marked as ${status}.`, 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleAddGovOpp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/gov-opportunities', {
        method: 'POST',
        body: JSON.stringify({
          title: govTitle.trim(),
          organisation: govOrg.trim(),
          portalSource: govSource,
          opportunityType: govType,
          description: govDesc.trim(),
          officialLink: govLink.trim(),
          eligibleStates: parseCsvTags(govStates),
          eligibleQualifications: parseCsvTags(govQuals),
          eligibleEmploymentStatuses: ['student', 'recent_graduate', 'unemployed'],
          minAge: govMinAge ? Number(govMinAge) : null,
          maxAge: govMaxAge ? Number(govMaxAge) : null,
          isSample: govSample,
          eligibilitySummary: ['Refer to official portal notification for final eligibility.'],
          requiredDocuments: ['Government-issued photo ID', 'Educational certificates'],
          benefits: ['See official notification details'],
          importantDates: ['Check official portal for current dates'],
        }),
      });
      showToast('GovConnect listing published!', 'success');
      setGovModalOpen(false);
      setGovTitle('');
      setGovOrg('');
      setGovDesc('');
      loadAll();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const deleteGovOpp = async (id: string) => {
    try {
      await apiRequest(`/gov-opportunities/${id}`, { method: 'DELETE' });
      setGovOpps((prev) => prev.filter((o) => o.id !== id));
      showToast('GovConnect listing deleted.', 'info');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const resetDemoData = async () => {
    try {
      await apiRequest('/admin/reset-demo-data', { method: 'POST' });
      showToast('Demonstration store reset to fresh seed data.', 'success');
      loadAll();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Administration
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Admin Console
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage platform users, moderate project listings, resolve reports, and curate GovConnect entries.
          </p>
        </div>

        <button onClick={resetDemoData} className="btn-secondary py-2 text-xs">
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Sample Data
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'users', label: `Users (${users.length})`, icon: Users },
          { id: 'projects', label: `Projects (${projects.length})`, icon: Briefcase },
          { id: 'reports', label: `Reports (${reports.filter((r) => r.status === 'open').length} open)`, icon: Flag },
          { id: 'gov', label: `GovConnect (${govOpps.length})`, icon: Landmark },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition',
                tab === t.id
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#11192C] dark:text-slate-300'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <LoadingState message="Loading admin data..." />
      ) : tab === 'users' ? (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-[#0D1526]">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Details</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900 dark:text-white">{u.fullName}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="indigo">{u.role}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {u.businessName || u.college || '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={u.isActive ? 'emerald' : 'rose'}>
                        {u.isActive ? 'Active' : 'Disabled'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {u.id !== user.id && (
                        <button
                          onClick={() => toggleUserActive(u)}
                          className="btn-secondary px-3 py-1 text-xs"
                        >
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === 'projects' ? (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-[#0D1526]">
                <tr>
                  <th className="px-5 py-3.5">Project</th>
                  <th className="px-5 py-3.5">Client</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {projects.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-3.5">
                      <Link
                        to={`/projects/${p.id}`}
                        className="font-semibold text-slate-900 hover:text-indigo-600 dark:text-white"
                      >
                        {p.title}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{p.clientName}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{p.category}</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={p.status}
                        onChange={(e) => updateProjectStatus(p.id, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-[#0D1526]"
                      >
                        <option value="open">open</option>
                        <option value="in_progress">in_progress</option>
                        <option value="completed">completed</option>
                        <option value="closed">closed</option>
                        <option value="flagged">flagged</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === 'reports' ? (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <EmptyState icon={Flag} title="No reports" description="Moderation queue is clear." />
          ) : (
            reports.map((r) => (
              <div key={r.id} className="surface-card flex flex-wrap items-start justify-between gap-4 p-5">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant={statusBadgeVariant(r.status)}>{r.status}</Badge>
                    <span className="text-xs text-slate-400">
                      {r.targetType} · Reported by {r.reporterName} · {formatDate(r.createdAt)}
                    </span>
                  </div>
                  <p className="mt-2 font-semibold text-slate-900 dark:text-white">{r.targetLabel}</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{r.reason}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(['reviewed', 'resolved', 'dismissed'] as ReportItem['status'][]).map((st) => (
                    <button
                      key={st}
                      disabled={r.status === st}
                      onClick={() => updateReportStatus(r.id, st)}
                      className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40"
                    >
                      Mark {st}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => setGovModalOpen(true)} className="btn-primary py-2 text-xs">
              <Plus className="h-4 w-4" />
              Add GovConnect Listing
            </button>
          </div>
          <div className="surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-[#0D1526]">
                  <tr>
                    <th className="px-5 py-3.5">Title</th>
                    <th className="px-5 py-3.5">Source</th>
                    <th className="px-5 py-3.5">Type</th>
                    <th className="px-5 py-3.5">Updated</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {govOpps.map((o) => (
                    <tr key={o.id}>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900 dark:text-white">{o.title}</p>
                        <p className="text-xs text-slate-500">{o.organisation}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        {o.portalSource}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant="indigo">{o.opportunityType}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">
                        {formatDate(o.lastUpdated)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => deleteGovOpp(o.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          aria-label="Delete listing"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <Modal
        open={govModalOpen}
        onClose={() => setGovModalOpen(false)}
        title="Add GovConnect Opportunity"
        subtitle="Always link to official government portals and mark sample entries honestly."
      >
        <form onSubmit={handleAddGovOpp} className="space-y-4">
          <div>
            <label className="label-text">Title *</label>
            <input required value={govTitle} onChange={(e) => setGovTitle(e.target.value)} className="input-field" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Organisation *</label>
              <input required value={govOrg} onChange={(e) => setGovOrg(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-text">Portal Source *</label>
              <select value={govSource} onChange={(e) => setGovSource(e.target.value)} className="input-field">
                <option>National Career Service</option>
                <option>Skill India</option>
                <option>Apprenticeship India</option>
                <option>NATS</option>
                <option>State Portal</option>
                <option>Startup India</option>
                <option>MSME / KVIC</option>
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text">Type *</label>
              <select value={govType} onChange={(e) => setGovType(e.target.value as (typeof GOV_OPPORTUNITY_TYPES)[number])} className="input-field">
                {GOV_OPPORTUNITY_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Min Age</label>
              <input type="number" value={govMinAge} onChange={(e) => setGovMinAge(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-text">Max Age</label>
              <input type="number" value={govMaxAge} onChange={(e) => setGovMaxAge(e.target.value)} className="input-field" />
            </div>
          </div>
          <div>
            <label className="label-text">Description *</label>
            <textarea rows={3} required value={govDesc} onChange={(e) => setGovDesc(e.target.value)} className="input-field resize-none" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Eligible States (blank = All India)</label>
              <input value={govStates} onChange={(e) => setGovStates(e.target.value)} placeholder="Karnataka, Tamil Nadu" className="input-field" />
            </div>
            <div>
              <label className="label-text">Qualifications (comma-separated)</label>
              <input value={govQuals} onChange={(e) => setGovQuals(e.target.value)} className="input-field" />
            </div>
          </div>
          <div>
            <label className="label-text">Official Portal Link *</label>
            <input type="url" required value={govLink} onChange={(e) => setGovLink(e.target.value)} className="input-field" />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <input type="checkbox" checked={govSample} onChange={(e) => setGovSample(e.target.checked)} />
            Label this listing as Sample / Demonstration Data
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setGovModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Publish Listing
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
