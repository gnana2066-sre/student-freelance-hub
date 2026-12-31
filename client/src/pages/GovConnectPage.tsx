import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Landmark,
  Search,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  XCircle,
  SlidersHorizontal,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge, statusBadgeVariant } from '../components/common/Badge';
import { LoadingState, EmptyState, ErrorState } from '../components/common/States';
import { DemoBanner } from '../components/common/DemoBanner';
import {
  GOV_OPPORTUNITY_TYPES,
  INDIAN_STATES,
  QUALIFICATIONS,
  type GovOpportunity,
} from '../types';
import { formatDate, parseCsvTags } from '../lib/utils';

export function GovConnectPage() {
  const { user, studentProfile, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [opportunities, setOpportunities] = useState<GovOpportunity[]>([]);
  const [disclaimer, setDisclaimer] = useState('');
  const [sources, setSources] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [eligibilityFilter, setEligibilityFilter] = useState('All');

  // Student info matcher form
  const [showForm, setShowForm] = useState(false);
  const [age, setAge] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [district, setDistrict] = useState('');
  const [qualification, setQualification] = useState('');
  const [employmentStatus, setEmploymentStatus] = useState('student');
  const [skillsRaw, setSkillsRaw] = useState('');
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (studentProfile) {
      setAge(studentProfile.age ? String(studentProfile.age) : '');
      setStateVal(studentProfile.state || '');
      setDistrict(studentProfile.district || '');
      setQualification(studentProfile.qualification || '');
      setEmploymentStatus(studentProfile.employmentStatus || 'student');
      setSkillsRaw((studentProfile.skills || []).join(', '));
    }
  }, [studentProfile]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (typeFilter !== 'All') qs.set('type', typeFilter);
      if (sourceFilter !== 'All') qs.set('source', sourceFilter);
      if (eligibilityFilter !== 'All') qs.set('eligibility', eligibilityFilter);
      const res = await apiRequest<{
        opportunities: GovOpportunity[];
        disclaimer: string;
        sources: string[];
      }>(`/gov-opportunities?${qs.toString()}`);
      setOpportunities(res.opportunities);
      setDisclaimer(res.disclaimer);
      setSources(res.sources);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, sourceFilter, eligibilityFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCheckEligibility = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    try {
      const res = await apiRequest<{ opportunities: GovOpportunity[]; disclaimer: string }>(
        '/gov-opportunities/check-eligibility',
        {
          method: 'POST',
          body: JSON.stringify({
            age: age ? Number(age) : null,
            state: stateVal,
            district,
            qualification,
            employmentStatus,
            skills: parseCsvTags(skillsRaw),
            saveToProfile: user?.role === 'student',
          }),
        }
      );
      setOpportunities(res.opportunities);
      setDisclaimer(res.disclaimer);
      if (user?.role === 'student') await refreshUser();
      showToast('Preliminary eligibility checks updated!', 'success');
      setShowForm(false);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-6">
      <DemoBanner />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Module Three
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            GovConnect Opportunity Hub
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Discover government apprenticeships, internships, skill programmes, recruitment
            references, and entrepreneurship portals with preliminary eligibility checks.
          </p>
        </div>

        <button onClick={() => setShowForm((s) => !s)} className="btn-primary py-2.5 text-sm">
          <SlidersHorizontal className="h-4 w-4" />
          {showForm ? 'Hide Eligibility Form' : 'Check My Eligibility'}
        </button>
      </div>

      {/* Mandatory Disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-xs text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <div>
          <span className="font-semibold">Preliminary Eligibility Disclaimer: </span>
          {disclaimer ||
            'Eligibility matching is preliminary and based on administrator-managed reference criteria. Final decisions, dates, and official notifications are published solely by the respective government authorities.'}
        </div>
      </div>

      {/* Student Info Form for Eligibility Matching */}
      {showForm && (
        <form onSubmit={handleCheckEligibility} className="surface-card space-y-4 p-6">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Student Information for Preliminary Matching
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {user?.role === 'student'
                ? 'Running this check will also save these criteria to your student profile.'
                : 'Enter details below to run a preliminary match across sample GovConnect listings.'}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="label-text">Age</label>
              <input
                type="number"
                min={14}
                max={80}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 21"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">State / UT</label>
              <select
                value={stateVal}
                onChange={(e) => setStateVal(e.target.value)}
                className="input-field"
              >
                <option value="">Select state...</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">District</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="e.g. Bengaluru Urban"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Educational Qualification</label>
              <select
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                className="input-field"
              >
                <option value="">Select qualification...</option>
                {QUALIFICATIONS.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Employment Status</label>
              <select
                value={employmentStatus}
                onChange={(e) => setEmploymentStatus(e.target.value)}
                className="input-field"
              >
                <option value="student">Current Student</option>
                <option value="recent_graduate">Recent Graduate</option>
                <option value="unemployed">Seeking Employment</option>
                <option value="self_employed">Self-Employed / Freelancer</option>
                <option value="employed">Employed</option>
              </select>
            </div>
            <div>
              <label className="label-text">Skills (comma-separated)</label>
              <input
                type="text"
                value={skillsRaw}
                onChange={(e) => setSkillsRaw(e.target.value)}
                placeholder="React, Python, Data Entry"
                className="input-field"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={checking} className="btn-primary">
              {checking ? 'Checking...' : 'Run Eligibility Check'}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="surface-card grid gap-3 p-4 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search schemes, portals, skills..."
            className="input-field pl-9"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="input-field md:col-span-3"
        >
          <option value="All">All Opportunity Types</option>
          {GOV_OPPORTUNITY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="input-field md:col-span-3"
        >
          <option value="All">All Official Sources</option>
          {sources.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={eligibilityFilter}
          onChange={(e) => setEligibilityFilter(e.target.value)}
          className="input-field md:col-span-2"
        >
          <option value="All">All Matches</option>
          <option value="potentially_eligible">Potentially Eligible</option>
          <option value="more_info_required">More Info Required</option>
          <option value="not_eligible">Not Eligible</option>
        </select>
      </div>

      {/* Listings */}
      {loading ? (
        <LoadingState message="Checking GovConnect listings..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : opportunities.length === 0 ? (
        <EmptyState
          icon={Landmark}
          title="No opportunities match your filters"
          description="Try clearing search keywords or switching the eligibility filter."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {opportunities.map((opp) => (
            <div key={opp.id} className="surface-card-hover flex h-full flex-col p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="indigo">{opp.opportunityType}</Badge>
                  <Badge variant="slate">{opp.portalSource}</Badge>
                  {opp.isSample && <Badge variant="amber">Sample Reference</Badge>}
                </div>
                {opp.match && (
                  <Badge variant={statusBadgeVariant(opp.match.result)}>
                    {opp.match.result === 'potentially_eligible' && <CheckCircle2 className="h-3 w-3" />}
                    {opp.match.result === 'more_info_required' && <HelpCircle className="h-3 w-3" />}
                    {opp.match.result === 'not_eligible' && <XCircle className="h-3 w-3" />}
                    {opp.match.label}
                  </Badge>
                )}
              </div>

              <Link
                to={`/govconnect/${opp.id}`}
                className="mt-3 font-display text-lg font-bold leading-snug text-slate-900 transition hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
              >
                {opp.title}
              </Link>
              <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                {opp.organisation}
              </p>

              <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {opp.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
                <div className="text-slate-500 dark:text-slate-400">
                  <p>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Updated:</span>{' '}
                    {formatDate(opp.lastUpdated)}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Deadline:</span>{' '}
                    {formatDate(opp.deadline)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={opp.officialLink}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Official Portal
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <Link to={`/govconnect/${opp.id}`} className="btn-primary px-3 py-1.5 text-xs">
                    Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
