import { Router } from 'express';
import { z } from 'zod';
import { genId, getState, persistState } from '../db/index.js';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

const portfolioSchema = z.object({
  title: z.string().trim().min(3, 'Title is required').max(180),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(1500),
  skillsUsed: z.array(z.string().trim().min(1)).min(1, 'Add at least one skill').max(12),
  imageUrl: z.string().trim().max(50000).optional().default(''),
  projectUrl: z.string().trim().max(500).optional().default(''),
  completionDate: z.string().trim().optional().default(''),
});

// Get current student's portfolio items
router.get('/mine', requireAuth, requireRole('student'), (req: AuthenticatedRequest, res) => {
  const state = getState();
  const items = state.portfolios
    .filter((item) => item.studentId === req.user!.id)
    .sort((a, b) => (b.completionDate || b.createdAt).localeCompare(a.completionDate || a.createdAt));
  const profile = state.studentProfiles.find((s) => s.userId === req.user!.id) || null;
  return res.json({
    username: req.user!.username,
    portfolioPublic: profile?.portfolioPublic ?? true,
    items,
  });
});

// Public shareable portfolio (strictly omits private fields like email, age, address)
router.get('/public/:username', (req, res) => {
  const state = getState();
  const user = state.users.find(
    (u) => u.username.toLowerCase() === req.params.username.toLowerCase() && u.role === 'student'
  );
  if (!user) {
    return res.status(404).json({ error: 'Public portfolio not found.' });
  }
  const profile = state.studentProfiles.find((s) => s.userId === user.id);
  if (profile && !profile.portfolioPublic) {
    return res.status(403).json({ error: 'This student has set their portfolio to private.' });
  }

  const items = state.portfolios
    .filter((item) => item.studentId === user.id)
    .sort((a, b) => (b.completionDate || b.createdAt).localeCompare(a.completionDate || a.createdAt));

  const feedback = state.feedback
    .filter((f) => f.toUserId === user.id)
    .map((f) => {
      const project = state.projects.find((p) => p.id === f.projectId);
      const fromUser = state.users.find((u) => u.id === f.fromUserId);
      const fromBiz = state.businessProfiles.find((b) => b.userId === f.fromUserId);
      return {
        id: f.id,
        projectTitle: project?.title || 'Project',
        fromName: fromBiz?.businessName || fromUser?.fullName || 'Client',
        rating: f.rating,
        comment: f.comment,
        createdAt: f.createdAt,
      };
    });

  return res.json({
    student: {
      fullName: user.fullName,
      username: user.username,
      college: profile?.college || '',
      degree: profile?.degree || '',
      branch: profile?.branch || '',
      graduationYear: profile?.graduationYear || null,
      headline: profile?.headline || '',
      bio: profile?.bio || '',
      skills: profile?.skills || [],
      githubUrl: profile?.githubUrl || '',
      linkedinUrl: profile?.linkedinUrl || '',
      isSample: user.isSample,
    },
    items,
    feedback,
  });
});

// Add portfolio item
router.post('/', requireAuth, requireRole('student'), (req: AuthenticatedRequest, res) => {
  const parsed = portfolioSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid portfolio item' });
  }
  const state = getState();
  const now = new Date().toISOString();
  const item = {
    id: genId(),
    studentId: req.user!.id,
    title: parsed.data.title,
    description: parsed.data.description,
    skillsUsed: parsed.data.skillsUsed,
    imageUrl: parsed.data.imageUrl || '',
    projectUrl: parsed.data.projectUrl || '',
    completionDate: parsed.data.completionDate || now.slice(0, 10),
    isSample: false,
    createdAt: now,
    updatedAt: now,
  };
  state.portfolios.unshift(item);
  persistState(state);
  return res.status(201).json({ item });
});

// Update portfolio item
router.patch('/:id', requireAuth, requireRole('student'), (req: AuthenticatedRequest, res) => {
  const state = getState();
  const item = state.portfolios.find((p) => p.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Portfolio item not found.' });
  if (item.studentId !== req.user!.id) return res.status(403).json({ error: 'Forbidden.' });

  const parsed = portfolioSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update' });
  }
  Object.assign(item, parsed.data, { updatedAt: new Date().toISOString() });
  persistState(state);
  return res.json({ item });
});

// Delete portfolio item
router.delete('/:id', requireAuth, requireRole('student'), (req: AuthenticatedRequest, res) => {
  const state = getState();
  const idx = state.portfolios.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Portfolio item not found.' });
  if (state.portfolios[idx].studentId !== req.user!.id) {
    return res.status(403).json({ error: 'Forbidden.' });
  }
  state.portfolios.splice(idx, 1);
  persistState(state);
  return res.json({ success: true });
});

export default router;
