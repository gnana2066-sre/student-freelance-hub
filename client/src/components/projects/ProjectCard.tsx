import { Link } from 'react-router-dom';
import { Calendar, Building2, Sparkles, ArrowRight, CheckCircle2, MapPin } from 'lucide-react';
import { Badge, difficultyVariant, statusBadgeVariant } from '../common/Badge';
import { daysUntil, formatBudgetRange, formatDate } from '../../lib/utils';
import type { Project } from '../../types';

export function ProjectCard({
  project,
  onApply,
  showRecommendation = true,
}: {
  project: Project;
  onApply?: (project: Project) => void;
  showRecommendation?: boolean;
}) {
  const rec = showRecommendation ? project.recommendation : null;

  return (
    <div className="surface-card-hover flex h-full flex-col p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="indigo">{project.category}</Badge>
          <Badge variant={difficultyVariant(project.difficulty)}>{project.difficulty}</Badge>
          {project.isSample && <Badge variant="slate">Sample</Badge>}
        </div>
        {rec && (
          <Badge
            variant={
              rec.matchScore >= 75 ? 'emerald' : rec.matchScore >= 55 ? 'indigo' : 'slate'
            }
          >
            <Sparkles className="h-3 w-3" />
            {rec.matchScore}% match
          </Badge>
        )}
      </div>

      <Link
        to={`/projects/${project.id}`}
        className="mt-3 font-display text-base font-bold leading-snug text-slate-900 transition hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
      >
        {project.title}
      </Link>

      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
          <Building2 className="h-3.5 w-3.5 text-slate-400" />
          {project.clientName}
          {project.clientVerified && (
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" aria-label="Verified" />
          )}
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3 w-3" />
          {project.location}
        </span>
      </div>

      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        {project.description}
      </p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.requiredSkills.slice(0, 4).map((skill) => {
          const isMatched = rec?.matchedSkills.includes(skill);
          return (
            <span
              key={skill}
              className={
                isMatched
                  ? 'rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }
            >
              {skill}
            </span>
          );
        })}
        {project.requiredSkills.length > 4 && (
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            +{project.requiredSkills.length - 4}
          </span>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
        <div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {formatBudgetRange(project.budgetMin, project.budgetMax, project.currency)}
          </p>
          <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
            <Calendar className="h-3 w-3" />
            {formatDate(project.deadline)}
            {daysUntil(project.deadline) && (
              <span className="text-indigo-600 dark:text-indigo-400">
                · {daysUntil(project.deadline)}
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {project.hasApplied && project.myApplicationStatus ? (
            <Badge variant={statusBadgeVariant(project.myApplicationStatus)}>
              {project.myApplicationStatus}
            </Badge>
          ) : onApply && project.status === 'open' ? (
            <button
              onClick={() => onApply(project)}
              className="btn-primary px-3.5 py-2 text-xs"
            >
              Apply
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <Link to={`/projects/${project.id}`} className="btn-secondary px-3 py-2 text-xs">
              View Details
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
