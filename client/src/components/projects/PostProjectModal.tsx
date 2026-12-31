import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { Modal } from '../common/Modal';
import { apiRequest } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { parseCsvTags } from '../../lib/utils';
import { PROJECT_CATEGORIES } from '../../types';

const defaultDeadline = () => {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return d.toISOString().slice(0, 10);
};

export function PostProjectModal({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(PROJECT_CATEGORIES[0]);
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [projectType, setProjectType] = useState<'local_business' | 'marketplace'>('local_business');
  const [description, setDescription] = useState('');
  const [skillsRaw, setSkillsRaw] = useState('');
  const [deliverablesRaw, setDeliverablesRaw] = useState('');
  const [budgetMin, setBudgetMin] = useState('3000');
  const [budgetMax, setBudgetMax] = useState('6000');
  const [deadline, setDeadline] = useState(defaultDeadline);
  const [location, setLocation] = useState('Remote');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const requiredSkills = parseCsvTags(skillsRaw);
    if (requiredSkills.length === 0) {
      setError('Add at least one required skill (comma-separated).');
      return;
    }
    if (Number(budgetMax) < Number(budgetMin)) {
      setError('Maximum budget must be at least the minimum budget.');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/projects', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          category,
          difficulty,
          projectType,
          description: description.trim(),
          requiredSkills,
          deliverables: parseCsvTags(deliverablesRaw),
          budgetMin: Number(budgetMin),
          budgetMax: Number(budgetMax),
          deadline,
          location: location.trim() || 'Remote',
        }),
      });
      showToast('Project published to Student Marketplace & Business Connect!', 'success');
      setTitle('');
      setDescription('');
      setSkillsRaw('');
      setDeliverablesRaw('');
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
      title="Post a Freelance Project"
      subtitle="Reach verified college students with matching skills and portfolios."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
            {error}
          </div>
        )}

        <div>
          <label className="label-text">Project Title *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Digital Menu Design & Promotional Flyers for Local Bakery"
            className="input-field"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label-text">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-field"
            >
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Difficulty *</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')}
              className="input-field"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label className="label-text">Listing Channel</label>
            <select
              value={projectType}
              onChange={(e) => setProjectType(e.target.value as 'local_business' | 'marketplace')}
              className="input-field"
            >
              <option value="local_business">Local Business Connect</option>
              <option value="marketplace">General Marketplace</option>
            </select>
          </div>
        </div>

        <div>
          <label className="label-text">Project Description *</label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain the goal, target audience, style expectations, and what materials you will share..."
            className="input-field resize-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Required Skills (comma-separated) *</label>
            <input
              type="text"
              required
              value={skillsRaw}
              onChange={(e) => setSkillsRaw(e.target.value)}
              placeholder="Figma, Canva, Graphic Design"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Expected Deliverables (comma-separated)</label>
            <input
              type="text"
              value={deliverablesRaw}
              onChange={(e) => setDeliverablesRaw(e.target.value)}
              placeholder="Print PDF, Mobile PNG, Source file"
              className="input-field"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className="label-text">Min Budget (INR) *</label>
            <input
              type="number"
              required
              min={0}
              value={budgetMin}
              onChange={(e) => setBudgetMin(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Max Budget (INR) *</label>
            <input
              type="number"
              required
              min={0}
              value={budgetMax}
              onChange={(e) => setBudgetMax(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Deadline *</label>
            <input
              type="date"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Remote / City"
              className="input-field"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            <PlusCircle className="h-4 w-4" />
            {submitting ? 'Publishing...' : 'Publish Project'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
