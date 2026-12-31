import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ExternalLink, Star, GraduationCap, ArrowLeft } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { Logo } from '../components/common/Logo';
import { Badge } from '../components/common/Badge';
import { LoadingState, ErrorState } from '../components/common/States';
import { formatDate, getInitials } from '../lib/utils';
import type { PortfolioItem } from '../types';

interface PublicPortfolioData {
  student: {
    fullName: string;
    username: string;
    college: string;
    degree: string;
    branch: string;
    graduationYear: number | null;
    headline: string;
    bio: string;
    skills: string[];
    githubUrl: string;
    linkedinUrl: string;
    isSample: boolean;
  };
  items: PortfolioItem[];
  feedback: {
    id: string;
    projectTitle: string;
    fromName: string;
    rating: number;
    comment: string;
    createdAt: string;
  }[];
}

export function PublicPortfolioPage() {
  const { username } = useParams<{ username: string }>();
  const [data, setData] = useState<PublicPortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!username) return;
    apiRequest<PublicPortfolioData>(`/portfolio/public/${username}`)
      .then(setData)
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [username]);

  return (
    <div className="min-h-screen bg-[#F6F7FB] dark:bg-[#0B1120]">
      <header className="border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#0E1627]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <Link to="/marketplace" className="btn-secondary py-2 text-xs">
            <ArrowLeft className="h-3.5 w-3.5" />
            Explore Hub
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {loading ? (
          <LoadingState message="Loading public portfolio..." />
        ) : error || !data ? (
          <ErrorState message={error || 'Portfolio not found.'} />
        ) : (
          <div className="space-y-8">
            <div className="surface-card p-7">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 font-display text-xl font-bold text-white">
                  {getInitials(data.student.fullName)}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                      {data.student.fullName}
                    </h1>
                    {data.student.isSample && <Badge variant="slate">Sample Profile</Badge>}
                  </div>
                  <p className="mt-1 text-sm font-medium text-indigo-600 dark:text-indigo-400">
                    {data.student.headline || 'Student Freelancer'}
                  </p>
                  {data.student.college && (
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <GraduationCap className="h-4 w-4" />
                      {data.student.college}
                      {data.student.degree ? ` · ${data.student.degree}` : ''}
                      {data.student.graduationYear ? ` (${data.student.graduationYear})` : ''}
                    </p>
                  )}
                  <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {data.student.bio}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {data.student.skills.map((sk) => (
                      <Badge key={sk} variant="indigo">
                        {sk}
                      </Badge>
                    ))}
                  </div>
                  {(data.student.githubUrl || data.student.linkedinUrl) && (
                    <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold">
                      {data.student.githubUrl && (
                        <a
                          href={data.student.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          GitHub <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      {data.student.linkedinUrl && (
                        <a
                          href={data.student.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          LinkedIn <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <section>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Showcase Projects ({data.items.length})
              </h2>
              <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {data.items.map((item) => (
                  <div key={item.id} className="surface-card overflow-hidden">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.title} className="h-44 w-full object-cover" />
                    ) : (
                      <div className="flex h-44 items-center justify-center bg-gradient-to-br from-indigo-600 to-purple-700 p-4 text-white">
                        <span className="font-display text-lg font-bold">{item.title}</span>
                      </div>
                    )}
                    <div className="p-5">
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                        {item.description}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.skillsUsed.map((sk) => (
                          <Badge key={sk} variant="slate">
                            {sk}
                          </Badge>
                        ))}
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                        <span className="text-slate-500">{formatDate(item.completionDate)}</span>
                        {item.projectUrl && (
                          <a
                            href={item.projectUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                          >
                            Project Link <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {data.feedback.length > 0 && (
              <section>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Client Reviews
                </h2>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {data.feedback.map((f) => (
                    <div key={f.id} className="surface-card p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {f.fromName}
                          </p>
                          <p className="text-xs text-slate-500">{f.projectTitle}</p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
                          <Star className="h-3.5 w-3.5 fill-amber-400" />
                          {f.rating}/5
                        </span>
                      </div>
                      <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300">
                        {f.comment}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
