import { useState, useEffect } from 'react';
import { Send } from 'lucide-react';
import { Modal } from '../common/Modal';
import { apiRequest } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { formatBudgetRange } from '../../lib/utils';
import type { Project } from '../../types';

export function ApplyModal({
  project,
  open,
  onClose,
  onSuccess,
}: {
  project: Project | null;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { showToast } = useToast();
  const [proposal, setProposal] = useState('');
  const [proposedBudget, setProposedBudget] = useState('');
  const [estimatedDays, setEstimatedDays] = useState('7');
  const [portfolioLink, setPortfolioLink] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (project && open) {
      setProposedBudget(String(project.budgetMin || ''));
      setProposal('');
      setEstimatedDays('7');
      setPortfolioLink('');
      setError('');
    }
  }, [project, open]);

  if (!project) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (proposal.trim().length < 20) {
      setError('Please write a proposal of at least 20 characters explaining your approach.');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/applications', {
        method: 'POST',
        body: JSON.stringify({
          projectId: project.id,
          proposal: proposal.trim(),
          proposedBudget: proposedBudget ? Number(proposedBudget) : null,
          estimatedDays: estimatedDays ? Number(estimatedDays) : null,
          portfolioLink: portfolioLink.trim(),
        }),
      });
      showToast('Application submitted successfully!', 'success');
      onSuccess();
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Submit Proposal"
      subtitle={`${project.title} · ${project.clientName} (${formatBudgetRange(project.budgetMin, project.budgetMax)})`}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
            {error}
          </div>
        )}

        <div>
          <label className="label-text">Your Proposal & Approach *</label>
          <textarea
            rows={5}
            required
            value={proposal}
            onChange={(e) => setProposal(e.target.value)}
            placeholder="Describe relevant coursework/projects, how you'll deliver this task, and why you're a strong fit..."
            className="input-field resize-none"
          />
          <p className="mt-1 text-xs text-slate-400">{proposal.trim().length} / 2000 characters</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Proposed Budget (INR)</label>
            <input
              type="number"
              min={0}
              value={proposedBudget}
              onChange={(e) => setProposedBudget(e.target.value)}
              className="input-field"
              placeholder={String(project.budgetMin)}
            />
          </div>
          <div>
            <label className="label-text">Estimated Days</label>
            <input
              type="number"
              min={1}
              max={180}
              value={estimatedDays}
              onChange={(e) => setEstimatedDays(e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="label-text">Relevant Portfolio / GitHub Link (optional)</label>
          <input
            type="url"
            value={portfolioLink}
            onChange={(e) => setPortfolioLink(e.target.value)}
            placeholder="https://github.com/yourusername/project"
            className="input-field"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:border-slate-700/80 dark:bg-slate-800/50 dark:text-slate-300">
          Note: Payments and escrow are planned roadmap features. Agree on final scope and terms
          transparently before starting work.
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit Application'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
