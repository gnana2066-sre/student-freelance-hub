import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  ExternalLink,
  Trash2,
  Share2,
  LayoutGrid,
  Check,
  Calendar,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/common/Modal';
import { Badge } from '../components/common/Badge';
import { LoadingState, EmptyState, ErrorState } from '../components/common/States';
import { formatDate, parseCsvTags } from '../lib/utils';
import type { PortfolioItem } from '../types';

export function MyPortfolioPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [username, setUsername] = useState('');
  const [portfolioPublic, setPortfolioPublic] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Add form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsRaw, setSkillsRaw] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [projectUrl, setProjectUrl] = useState('');
  const [completionDate, setCompletionDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!user || user.role !== 'student') {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{
        username: string;
        portfolioPublic: boolean;
        items: PortfolioItem[];
      }>('/portfolio/mine');
      setItems(res.items);
      setUsername(res.username);
      setPortfolioPublic(res.portfolioPublic);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCopyLink = () => {
    const url = `${window.location.origin}/p/${username}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopied(true);
      showToast('Shareable portfolio link copied!', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const skillsUsed = parseCsvTags(skillsRaw);
    if (skillsUsed.length === 0) {
      showToast('Add at least one skill used.', 'error');
      return;
    }
    setSaving(true);
    try {
      await apiRequest('/portfolio', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          skillsUsed,
          imageUrl: imageUrl.trim(),
          projectUrl: projectUrl.trim(),
          completionDate,
        }),
      });
      showToast('Portfolio project added!', 'success');
      setTitle('');
      setDescription('');
      setSkillsRaw('');
      setImageUrl('');
      setProjectUrl('');
      setAddOpen(false);
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiRequest(`/portfolio/${id}`, { method: 'DELETE' });
      showToast('Portfolio item removed.', 'info');
      setItems((prev) => prev.filter((x) => x.id !== id));
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  if (!user || user.role !== 'student') {
    return (
      <EmptyState
        icon={LayoutGrid}
        title="Student Portfolio Workspace"
        description="Sign in with a student account to curate verified projects and generate a shareable public portfolio link."
        action={
          <Link to="/auth" className="btn-primary">
            Sign In as Student
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            My Portfolio
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Showcase completed client work, academic builds, and verified proof of skills.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {username && (
            <>
              <button onClick={handleCopyLink} className="btn-secondary py-2 text-xs sm:text-sm">
                {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Share2 className="h-4 w-4" />}
                {copied ? 'Copied!' : 'Copy Share Link'}
              </button>
              <Link to={`/p/${username}`} className="btn-secondary py-2 text-xs sm:text-sm">
                <ExternalLink className="h-4 w-4" />
                Public View
              </Link>
            </>
          )}
          <button onClick={() => setAddOpen(true)} className="btn-primary py-2 text-xs sm:text-sm">
            <Plus className="h-4 w-4" />
            Add Project
          </button>
        </div>
      </div>

      {!portfolioPublic && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
          Your public portfolio link is currently set to private. Enable sharing in{' '}
          <Link to="/settings" className="font-semibold underline">
            Settings
          </Link>
          .
        </div>
      )}

      {loading ? (
        <LoadingState message="Loading portfolio..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="Your portfolio is empty"
          description="Add your first completed freelance task, hackathon build, or academic project to stand out to local businesses."
          action={
            <button onClick={() => setAddOpen(true)} className="btn-primary">
              <Plus className="h-4 w-4" />
              Add Portfolio Project
            </button>
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.id} className="surface-card-hover flex flex-col overflow-hidden">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-44 w-full object-cover"
                />
              ) : (
                <div className="flex h-44 w-full items-center justify-center bg-gradient-to-br from-indigo-600 to-purple-700 p-4 text-center text-white">
                  <span className="font-display text-lg font-bold">{item.title}</span>
                </div>
              )}

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h2>
                  {item.isSample && <Badge variant="slate">Sample</Badge>}
                </div>

                <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {item.skillsUsed.map((sk) => (
                    <Badge key={sk} variant="indigo">
                      {sk}
                    </Badge>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800">
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(item.completionDate)}
                  </span>
                  <div className="flex items-center gap-2">
                    {item.projectUrl && (
                      <a
                        href={item.projectUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        View
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                      aria-label="Delete item"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Portfolio Project"
        subtitle="Only share public links you are comfortable displaying on your portfolio."
        size="md"
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="label-text">Project Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Local Cafe Ordering UI"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Description *</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What problem did you solve and what was your contribution?"
              className="input-field resize-none"
            />
          </div>
          <div>
            <label className="label-text">Skills Used (comma-separated) *</label>
            <input
              required
              value={skillsRaw}
              onChange={(e) => setSkillsRaw(e.target.value)}
              placeholder="React, Figma, Tailwind CSS"
              className="input-field"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">GitHub / Live Project URL</label>
              <input
                type="url"
                value={projectUrl}
                onChange={(e) => setProjectUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Completion Date</label>
              <input
                type="date"
                value={completionDate}
                onChange={(e) => setCompletionDate(e.target.value)}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="label-text">Cover Image URL (optional)</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAddOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Adding...' : 'Add to Portfolio'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
