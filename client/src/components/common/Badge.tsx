import { cn } from '../../lib/utils';

type BadgeVariant =
  | 'default'
  | 'indigo'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'slate'
  | 'sky'
  | 'purple';

const styles: Record<BadgeVariant, string> = {
  default: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  indigo: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/15 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-400/20',
  emerald: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/15 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/20',
  amber: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/15 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/20',
  rose: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/15 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/20',
  slate: 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/10 dark:bg-slate-800 dark:text-slate-300',
  sky: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/15 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-400/20',
  purple: 'bg-purple-50 text-purple-700 ring-1 ring-inset ring-purple-600/15 dark:bg-purple-500/15 dark:text-purple-300 dark:ring-purple-400/20',
};

export function Badge({
  children,
  variant = 'default',
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium',
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function statusBadgeVariant(status: string): BadgeVariant {
  switch (status) {
    case 'Accepted':
    case 'Completed':
    case 'completed':
    case 'approved':
    case 'potentially_eligible':
    case 'resolved':
      return 'emerald';
    case 'Under Review':
    case 'in_progress':
    case 'submitted':
    case 'more_info_required':
    case 'reviewed':
      return 'amber';
    case 'Pending':
    case 'open':
    case 'planned':
      return 'indigo';
    case 'Rejected':
    case 'not_eligible':
    case 'flagged':
    case 'closed':
    case 'dismissed':
      return 'rose';
    default:
      return 'slate';
  }
}

export function difficultyVariant(diff: string): BadgeVariant {
  if (diff === 'Beginner') return 'emerald';
  if (diff === 'Intermediate') return 'amber';
  if (diff === 'Advanced') return 'purple';
  return 'slate';
}
