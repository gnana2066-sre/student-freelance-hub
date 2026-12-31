import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  MapPin,
  CheckCircle2,
  Sparkles,
  Flag,
  ExternalLink,
  Star,
  Upload,
  Plus,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge, difficultyVariant, statusBadgeVariant } from '../components/common/Badge';
import { LoadingState, ErrorState } from '../components/common/States';
import { Modal } from '../components/common/Modal';
import { ApplyModal } from '../components/projects/ApplyModal';
import { formatBudgetRange, formatCurrency, formatDate } from '../lib/utils';
import type {
  ApplicationItem,
  ApplicationStatus,
  Milestone,
  Project,
  ProjectFeedback,
  ProjectRecommendation,
} from '../types';

interface ProjectDetailResponse {
  project: Project;
  business: {
    businessName: string;
    businessType: string;
    industry: string;
    description: string;
    city: string;
    state: string;
    website: string;
    verified: boolean;
  } | null;
  milestones: Milestone[];
  feedback: ProjectFeedback[];
  myApplication: ApplicationItem | null;
  applications: ApplicationItem[];
  recommendation: ProjectRecommendation | null;
}

export function ProjectDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [data, setData] = useState<ProjectDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applyOpen, setApplyOpen] = useState(false);

  // Submission modal
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [submissionNotes, setSubmissionNotes] = useState('');
  const [submittingWork, setSubmittingWork] = useState(false);

  // Feedback form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  // Report modal
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');

  // Milestone form
  const [msTitle, setMsTitle] = useState('');
  const [msAmount, setMsAmount] = useState('');

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<ProjectDetailResponse>(`/projects/${id}`);
      setData(res);
      if (res.myApplication) {
        setSubmissionUrl(res.myApplication.submissionUrl || '');
        setSubmissionNotes(res.myApplication.submissionNotes || '');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const updateAppStatus = async (appId: string, status: ApplicationStatus) => {
    try {
      await apiRequest(`/applications/${appId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast(`Application marked as ${status}.`, 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleSubmitWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data?.myApplication) return;
    setSubmittingWork(true);
    try {
      await apiRequest(`/applications/${data.myApplication.id}/submission`, {
        method: 'PATCH',
        body: JSON.stringify({ submissionUrl: submissionUrl.trim(), submissionNotes: submissionNotes.trim() }),
      });
      showToast('Deliverable link uploaded for client review!', 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmittingWork(false);
    }
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !msTitle.trim()) return;
    try {
      await apiRequest(`/projects/${id}/milestones`, {
        method: 'POST',
        body: JSON.stringify({ title: msTitle.trim(), amountPlanned: Number(msAmount) || 0 }),
      });
      setMsTitle('');
      setMsAmount('');
      showToast('Planned milestone added.', 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleMilestoneStatus = async (msId: string, status: Milestone['status']) => {
    if (!id) return;
    try {
      await apiRequest(`/projects/${id}/milestones/${msId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      showToast('Milestone status updated.', 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data || !id) return;
    const toUserId =
      user?.id === data.project.businessId
        ? data.project.selectedStudentId
        : data.project.businessId;
    if (!toUserId) return;
    try {
      await apiRequest(`/projects/${id}/feedback`, {
        method: 'POST',
        body: JSON.stringify({ toUserId, rating, comment: comment.trim() }),
      });
      setComment('');
      showToast('Feedback posted!', 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      await apiRequest(`/projects/${id}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason: reportReason.trim() }),
      });
      setReportOpen(false);
      setReportReason('');
      showToast('Listing reported for administrator review.', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  if (loading) return <LoadingState message="Loading project details..." />;
  if (error || !data) return <ErrorState message={error || 'Project not found.'} onRetry={load} />;

  const { project, business, milestones, feedback, myApplication, applications, recommendation } = data;
  const isOwner = user?.id === project.businessId || user?.role === 'admin';
  const isAssignedStudent = user?.id === project.selectedStudentId;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button onClick={() => navigate(-1)} className="btn-ghost -ml-2 text-xs sm:text-sm">
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        {user && !isOwner && (
          <button
            onClick={() => setReportOpen(true)}
            className="btn-ghost text-xs text-slate-500 hover:text-rose-600"
          >
            <Flag className="h-3.5 w-3.5" />
            Report listing
          </button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Column */}
        <div className="space-y-6 lg:col-span-8">
          <div className="surface-card p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="indigo">{project.category}</Badge>
              <Badge variant={difficultyVariant(project.difficulty)}>{project.difficulty}</Badge>
              <Badge variant={statusBadgeVariant(project.status)}>
                {project.status.replace('_', ' ')}
              </Badge>
              {project.isSample && <Badge variant="slate">Sample Data</Badge>}
            </div>

            <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              {project.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                <Building2 className="h-4 w-4 text-slate-400" />
                {project.clientName}
                {project.clientVerified && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {project.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Deadline: {formatDate(project.deadline)}
              </span>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Project Overview</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {project.description}
              </p>
            </div>

            <div className="mt-6">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Required Skills</h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {project.requiredSkills.map((sk) => (
                  <Badge
                    key={sk}
                    variant={recommendation?.matchedSkills.includes(sk) ? 'emerald' : 'slate'}
                  >
                    {sk}
                  </Badge>
                ))}
              </div>
            </div>

            {project.deliverables.length > 0 && (
              <div className="mt-6">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Expected Deliverables</h2>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  {project.deliverables.map((d) => (
                    <li key={d} className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Student Deliverable Upload (when Accepted) */}
          {myApplication && (myApplication.status === 'Accepted' || myApplication.status === 'Completed') && (
            <div className="surface-card p-6">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                <Upload className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                Submit Completed Work
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Share a GitHub repo, Figma file, Google Drive folder, or portfolio URL with the client.
              </p>
              <form onSubmit={handleSubmitWork} className="mt-4 space-y-3">
                <div>
                  <label className="label-text">Deliverable / Portfolio Link *</label>
                  <input
                    type="url"
                    required
                    value={submissionUrl}
                    onChange={(e) => setSubmissionUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Submission Notes</label>
                  <textarea
                    rows={3}
                    value={submissionNotes}
                    onChange={(e) => setSubmissionNotes(e.target.value)}
                    placeholder="Summarize what's included and any instructions..."
                    className="input-field resize-none"
                  />
                </div>
                <button type="submit" disabled={submittingWork} className="btn-primary py-2 text-xs">
                  {submittingWork ? 'Saving...' : 'Upload Submission'}
                </button>
              </form>
            </div>
          )}

          {/* Milestones (Planned Feature — Tracking Only) */}
          <div className="surface-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Project Milestones
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Planned feature for progress tracking only — no real payment or escrow processing occurs.
                </p>
              </div>
              <Badge variant="amber">Tracking Only</Badge>
            </div>

            {milestones.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500">No milestones added yet.</p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {milestones.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 dark:border-slate-800 dark:bg-[#0D1526]"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{m.title}</p>
                      <p className="text-xs text-slate-500">
                        Due {formatDate(m.dueDate)}
                        {m.amountPlanned > 0 ? ` · Planned: ${formatCurrency(m.amountPlanned)}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={statusBadgeVariant(m.status)}>{m.status.replace('_', ' ')}</Badge>
                      {(isOwner || isAssignedStudent) && (
                        <select
                          value={m.status}
                          onChange={(e) => handleMilestoneStatus(m.id, e.target.value as Milestone['status'])}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-[#11192C]"
                        >
                          <option value="planned">planned</option>
                          <option value="in_progress">in_progress</option>
                          <option value="submitted">submitted</option>
                          {isOwner && <option value="approved">approved</option>}
                        </select>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {isOwner && (
              <form onSubmit={handleAddMilestone} className="mt-4 grid gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  value={msTitle}
                  onChange={(e) => setMsTitle(e.target.value)}
                  placeholder="Add milestone title..."
                  className="input-field py-2 text-xs sm:col-span-6"
                />
                <input
                  type="number"
                  min={0}
                  value={msAmount}
                  onChange={(e) => setMsAmount(e.target.value)}
                  placeholder="Planned INR"
                  className="input-field py-2 text-xs sm:col-span-3"
                />
                <button type="submit" className="btn-secondary py-2 text-xs sm:col-span-3">
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </form>
            )}
          </div>

          {/* Business Owner: Manage Applications */}
          {isOwner && (
            <div className="surface-card p-6">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Student Applications ({applications.length})
              </h2>
              {applications.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">No students have applied yet.</p>
              ) : (
                <div className="mt-4 space-y-4">
                  {applications.map((app) => (
                    <div
                      key={app.id}
                      className="rounded-xl border border-slate-200/80 p-4 dark:border-slate-800"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              {app.studentName}
                            </p>
                            {app.studentUsername && (
                              <Link
                                to={`/p/${app.studentUsername}`}
                                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                              >
                                Portfolio ({app.studentPortfolioCount || 0})
                                <ExternalLink className="h-3 w-3" />
                              </Link>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">
                            {app.studentCollege || 'College Student'} · Proposed:{' '}
                            {app.proposedBudget ? formatCurrency(app.proposedBudget) : '—'} ·{' '}
                            {app.estimatedDays || '—'} days
                          </p>
                        </div>
                        <Badge variant={statusBadgeVariant(app.status)}>{app.status}</Badge>
                      </div>

                      <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{app.proposal}</p>

                      {app.studentSkills && app.studentSkills.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {app.studentSkills.slice(0, 6).map((sk) => (
                            <span
                              key={sk}
                              className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>
                      )}

                      {app.submissionUrl && (
                        <div className="mt-3 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
                          <span className="font-semibold">Submitted Deliverable: </span>
                          <a
                            href={app.submissionUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="underline"
                          >
                            {app.submissionUrl}
                          </a>
                          {app.submissionNotes && <p className="mt-1">{app.submissionNotes}</p>}
                        </div>
                      )}

                      <div className="mt-4 flex flex-wrap gap-2">
                        {(['Under Review', 'Accepted', 'Rejected', 'Completed'] as ApplicationStatus[]).map(
                          (st) => (
                            <button
                              key={st}
                              onClick={() => updateAppStatus(app.id, st)}
                              disabled={app.status === st}
                              className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40"
                            >
                              Mark {st}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Feedback Section */}
          <div className="surface-card p-6">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Project Feedback
            </h2>
            {feedback.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">No feedback posted yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {feedback.map((f) => (
                  <div key={f.id} className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {f.fromName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500">
                        <Star className="h-3.5 w-3.5 fill-amber-400" />
                        {f.rating}/5
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{f.comment}</p>
                  </div>
                ))}
              </div>
            )}

            {(isOwner && project.selectedStudentId) && (
              <form onSubmit={handleFeedback} className="mt-4 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Leave Feedback for Selected Student
                </p>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => setRating(n)}
                      className={n <= rating ? 'text-amber-400' : 'text-slate-300'}
                    >
                      <Star className="h-5 w-5 fill-current" />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share constructive feedback on quality and timeliness..."
                  className="input-field resize-none"
                />
                <button type="submit" className="btn-primary py-2 text-xs">
                  Post Review
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-5 lg:col-span-4">
          <div className="surface-card p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Budget Range
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
              {formatBudgetRange(project.budgetMin, project.budgetMax, project.currency)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {project.applicationCount || 0} proposal(s) submitted · Progress {project.progress}%
            </p>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500"
                style={{ width: `${project.progress}%` }}
              />
            </div>

            <div className="mt-5">
              {myApplication ? (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 text-center dark:border-indigo-500/30 dark:bg-indigo-500/10">
                  <p className="text-xs text-indigo-700 dark:text-indigo-300">
                    Your application status
                  </p>
                  <div className="mt-1.5">
                    <Badge variant={statusBadgeVariant(myApplication.status)}>
                      {myApplication.status}
                    </Badge>
                  </div>
                </div>
              ) : user?.role === 'student' && project.status === 'open' ? (
                <button onClick={() => setApplyOpen(true)} className="btn-primary w-full py-3">
                  Apply for This Project
                </button>
              ) : !user && project.status === 'open' ? (
                <Link to="/auth" className="btn-primary w-full py-3">
                  Sign In to Apply
                </Link>
              ) : null}
            </div>
          </div>

          {recommendation && (
            <div className="surface-card p-5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  Skill Match
                </span>
                <Badge variant={recommendation.matchScore >= 75 ? 'emerald' : 'indigo'}>
                  {recommendation.matchScore}% · {recommendation.matchLevel}
                </Badge>
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {recommendation.reasons.map((r) => (
                  <li key={r} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 dark:border-slate-800">
                {recommendation.engineNote}
              </p>
            </div>
          )}

          {business && (
            <div className="surface-card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                About the Client
              </p>
              <h3 className="mt-1.5 flex items-center gap-1.5 font-display text-base font-bold text-slate-900 dark:text-white">
                {business.businessName}
                {business.verified && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
              </h3>
              <p className="text-xs text-slate-500">
                {business.businessType} · {business.industry || 'Local Partner'}
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {business.description}
              </p>
              {(business.city || business.state) && (
                <p className="mt-2 text-xs text-slate-500">
                  {[business.city, business.state].filter(Boolean).join(', ')}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <ApplyModal
        project={project}
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        onSuccess={load}
      />

      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report Project Listing"
        subtitle="Reports are reviewed by Student Freelance Hub administrators."
        size="md"
      >
        <form onSubmit={handleReport} className="space-y-4">
          <textarea
            rows={4}
            required
            minLength={10}
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Describe the issue (unclear scope, suspicious contact request, etc.)..."
            className="input-field resize-none"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReportOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-danger">
              Submit Report
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
