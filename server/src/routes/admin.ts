import { Router } from 'express';
import { z } from 'zod';
import { getState, persistState } from '../db/index.js';
import { resetDemoState } from '../db/demoStore.js';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../middleware/auth.js';
import { toSafeUser } from '../services/authService.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/users', (_req, res) => {
  const state = getState();
  const users = state.users.map((u) => ({
    ...toSafeUser(u),
    businessName:
      u.role === 'business'
        ? state.businessProfiles.find((b) => b.userId === u.id)?.businessName || ''
        : '',
    college:
      u.role === 'student'
        ? state.studentProfiles.find((s) => s.userId === u.id)?.college || ''
        : '',
  }));
  return res.json({ users });
});

router.patch('/users/:id/status', (req: AuthenticatedRequest, res) => {
  const state = getState();
  const user = state.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  if (user.id === req.user!.id) {
    return res.status(400).json({ error: 'You cannot deactivate your own administrator account.' });
  }
  const parsed = z.object({ isActive: z.boolean() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid isActive flag.' });
  user.isActive = parsed.data.isActive;
  user.updatedAt = new Date().toISOString();
  persistState(state);
  return res.json({ user: toSafeUser(user) });
});

router.get('/projects', (_req, res) => {
  const state = getState();
  const projects = state.projects.map((p) => {
    const biz = state.businessProfiles.find((b) => b.userId === p.businessId);
    return {
      ...p,
      clientName: biz?.businessName || 'Client',
      applicationCount: state.applications.filter((a) => a.projectId === p.id).length,
    };
  });
  return res.json({ projects });
});

router.patch('/projects/:id/status', (req, res) => {
  const state = getState();
  const project = state.projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  const parsed = z
    .object({ status: z.enum(['open', 'in_progress', 'completed', 'closed', 'flagged']) })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid status.' });
  project.status = parsed.data.status;
  project.updatedAt = new Date().toISOString();
  persistState(state);
  return res.json({ project });
});

router.get('/reports', (_req, res) => {
  const state = getState();
  const reports = state.reports.map((r) => ({
    ...r,
    reporterName: r.reporterId
      ? state.users.find((u) => u.id === r.reporterId)?.fullName || 'User'
      : 'Anonymous',
  }));
  return res.json({ reports });
});

router.patch('/reports/:id', (req, res) => {
  const state = getState();
  const report = state.reports.find((r) => r.id === req.params.id);
  if (!report) return res.status(404).json({ error: 'Report not found.' });
  const parsed = z
    .object({
      status: z.enum(['open', 'reviewed', 'resolved', 'dismissed']),
      resolutionNote: z.string().trim().max(500).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid report update.' });
  report.status = parsed.data.status;
  if (parsed.data.resolutionNote !== undefined) report.resolutionNote = parsed.data.resolutionNote;
  report.updatedAt = new Date().toISOString();
  persistState(state);
  return res.json({ report });
});

router.post('/reset-demo-data', (_req, res) => {
  resetDemoState();
  return res.json({ success: true, message: 'Sample demonstration data has been reset.' });
});

export default router;
