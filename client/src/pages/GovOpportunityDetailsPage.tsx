import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  XCircle,
  Info,
  FileText,
  Award,
  Calendar,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Badge, statusBadgeVariant } from '../components/common/Badge';
import { LoadingState, ErrorState } from '../components/common/States';
import { formatDate } from '../lib/utils';
import type { EligibilityMatch, GovOpportunity } from '../types';

export function GovOpportunityDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [opp, setOpp] = useState<GovOpportunity | null>(null);
  const [match, setMatch] = useState<EligibilityMatch | null>(null);
  const [disclaimer, setDisclaimer] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    apiRequest<{ opportunity: GovOpportunity; match: EligibilityMatch; disclaimer: string }>(
      `/gov-opportunities/${id}`
    )
      .then((res) => {
        setOpp(res.opportunity);
        setMatch(res.match);
        setDisclaimer(res.disclaimer);
      })
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState message="Loading opportunity details..." />;
  if (error || !opp) return <ErrorState message={error || 'Opportunity not found.'} />;

  return (
    <div className="space-y-6">
      <Link to="/govconnect" className="btn-ghost -ml-2 text-xs sm:text-sm">
        <ArrowLeft className="h-4 w-4" />
        Back to GovConnect
      </Link>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="surface-card p-6">
            <div className="flex flex-wrap gap-2">
              <Badge variant="indigo">{opp.opportunityType}</Badge>
              <Badge variant="slate">{opp.portalSource}</Badge>
              {opp.isSample && <Badge variant="amber">Sample Reference Listing</Badge>}
            </div>

            <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              {opp.title}
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
              {opp.organisation}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {opp.description}
            </p>

            <div className="mt-6 grid gap-6 border-t border-slate-100 pt-5 sm:grid-cols-2 dark:border-slate-800">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <FileText className="h-4 w-4 text-indigo-500" />
                  Required Documents
                </h2>
                <ul className="mt-2.5 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  {opp.requiredDocuments.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <Award className="h-4 w-4 text-indigo-500" />
                  Key Benefits
                </h2>
                <ul className="mt-2.5 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  {opp.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {opp.eligibilitySummary.length > 0 && (
              <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  General Eligibility Conditions (Reference)
                </h2>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  {opp.eligibilitySummary.map((e) => (
                    <li key={e} className="flex items-start gap-2">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{e}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {opp.importantDates.length > 0 && (
              <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
                <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <Calendar className="h-4 w-4 text-indigo-500" />
                  Important Dates
                </h2>
                <ul className="mt-2 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                  {opp.importantDates.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/70 p-4 text-xs text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>{disclaimer}</span>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5 lg:col-span-4">
          <div className="surface-card p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Source & Verification
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
              {opp.portalSource}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Last updated: {formatDate(opp.lastUpdated)}
            </p>
            <p className="text-xs text-slate-500">Deadline: {formatDate(opp.deadline)}</p>

            <a
              href={opp.officialLink}
              target="_blank"
              rel="noreferrer"
              className="btn-primary mt-5 w-full py-3"
            >
              Visit Official Portal
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>

          {match && (
            <div className="surface-card p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Preliminary Check
                </h2>
                <Badge variant={statusBadgeVariant(match.result)}>{match.label}</Badge>
              </div>
              <div className="mt-4 space-y-2.5">
                {match.checks.map((c) => (
                  <div
                    key={c.criterion}
                    className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-[#0D1526]"
                  >
                    <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                      {c.status === 'met' && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                      {c.status === 'missing' && <HelpCircle className="h-3.5 w-3.5 text-amber-500" />}
                      {c.status === 'not_met' && <XCircle className="h-3.5 w-3.5 text-rose-500" />}
                      {c.status === 'info' && <Info className="h-3.5 w-3.5 text-indigo-500" />}
                      {c.criterion}
                    </div>
                    <p className="mt-1 text-slate-500 dark:text-slate-400">{c.detail}</p>
                  </div>
                ))}
              </div>
              <Link to="/profile" className="btn-secondary mt-4 w-full py-2 text-xs">
                Update Student Profile
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
