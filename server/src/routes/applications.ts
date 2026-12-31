import { Router } from 'express';
import { z } from 'zod';
import { genId, getState, persistState } from '../db/index.js';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

const applySchema = z.object({
  projectId: z.string().trim().min(1, 'Project ID is required'),
  proposal: z.string().trim().min(20, 'Proposal must be at least 20 characters').max(2000),
  proposedBudget: z.coerce.number().int().min(0).optional().nullable(),
  estimatedDays: z.coerce.number().int().min(1).max(365).optional().nullable(),
  portfolioLink: z.string().trim().max(500).optional().default(''),
});

const statusUpdateSchema = z.object({
  status: z.enum(['Pending', 'Under Review', 'Accepted', 'Rejected', 'Completed']),
});

const submitWorkSchema = z.object({
  submissionUrl: z.string().trim().min(5, 'Please provide a valid work or repository link').max(500),
  submissionNotes: z.string().trim().max(1200).optional().default(''),
});

// Get applications for current user (student: own apps; business: apps on owned projects; admin: all)
router.get('/', requireAuth, (req: AuthenticatedRequest, res) => {
  const state = getState();
  const statusFilter = String(req.query.status || '').trim();

  let apps = state.applications;
  if (req.user!.role === 'student') {
    apps = apps.filter((a) => a.studentId === req.user!.id);
  } else if (req.user!.role === 'business') {
    const myProjectIds = new Set(
      state.projects.filter((p) => p.businessId === req.user!.id).map((p) => p.id)
    );
    apps = apps.filter((a) => myProjectIds.has(a.projectId));
  }

  if (statusFilter && statusFilter !== 'All') {
    apps = apps.filter((a) => a.status === statusFilter);
  }

  const enriched = apps
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((app) => {
      const project = state.projects.find((p) => p.id === app.projectId);
      const bizProfile = project
        ? state.businessProfiles.find((b) => b.userId === project.businessId)
        : null;
      const student = state.users.find((u) => u.id === app.studentId);
      const studentProfile = state.studentProfiles.find((s) => s.userId === app.studentId);
      const portfolioItems = state.portfolios.filter((pt) => pt.studentId === app.studentId);

      return {
        ...app,
        projectTitle: project?.title || 'Project',
        projectCategory: project?.category || 'Other',
        projectDeadline: project?.deadline || '',
        projectStatus: project?.status || 'open',
        projectProgress: project?.progress ?? 0,
        budgetMin: project?.budgetMin ?? 0,
        budgetMax: project?.budgetMax ?? 0,
        clientName: bizProfile?.businessName || 'Local Client',
        studentName: student?.fullName || 'Student',
        studentUsername: student?.username || '',
        studentCollege: studentProfile?.college || '',
        studentSkills: studentProfile?.skills || [],
        studentHeadline: studentProfile?.headline || '',
        studentPortfolioCount: portfolioItems.length,
        feedback: state.feedback.filter(
          (f) => f.projectId === app.projectId && f.toUserId === app.studentId
        ),
      };
    });

  return res.json({ applications: enriched });
});

// Submit a new application (student only)
router.post('/', requireAuth, requireRole('student'), (req: AuthenticatedRequest, res) => {
  const parsed = applySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid application data' });
  }
  const { projectId, proposal, proposedBudget, estimatedDays, portfolioLink } = parsed.data;
  const state = getState();
  const project = state.projects.find((p) => p.id === projectId);

  if (!project) {
    return res.status(404).json({ error: 'Project not found.' });
  }
  if (project.status !== 'open') {
    return res.status(400).json({ error: 'This project is no longer accepting new applications.' });
  }
  if (
    state.applications.some(
      (a) => a.projectId === projectId && a.studentId === req.user!.id
    )
  ) {
    return res.status(409).json({ error: 'You have already applied to this project.' });
  }

  const now = new Date().toISOString();
  const app = {
    id: genId(),
    projectId,
    studentId: req.user!.id,
    proposal,
    proposedBudget: proposedBudget ?? project.budgetMin,
    estimatedDays: estimatedDays ?? 7,
    portfolioLink: portfolioLink || '',
    submissionUrl: '',
    submissionNotes: '',
    status: 'Pending' as const,
    isSample: false,
    createdAt: now,
    updatedAt: now,
  };

  state.applications.unshift(app);
  state.notifications.unshift({
    id: genId(),
    userId: project.businessId,
    title: 'New Application Received',
    message: `${req.user!.fullName} submitted a proposal for "${project.title}".`,
    type: 'application',
    link: `/projects/${project.id}`,
    isRead: false,
    createdAt: now,
  });

  persistState(state);
  return res.status(201).json({ application: app });
});

// Update application status (business owner or admin)
router.patch('/:id/status', requireAuth, requireRole('business', 'admin'), (req: AuthenticatedRequest, res) => {
  const state = getState();
  const app = state.applications.find((a) => a.id === req.params.id);
  if (!app) return res.status(404).json({ error: 'Application not found.' });

  const project = state.projects.find((p) => p.id === app.projectId);
  if (!project) return res.status(404).json({ error: 'Associated project not found.' });

  if (project.businessId !== req.user!.id && req.user!.role !== 'admin') {
    return res.status(403).json({ error: 'Only the project owner can update application status.' });
  }

  const parsed = statusUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  const now = new Date().toISOString();
  app.status = parsed.data.status;
  app.updatedAt = now;

  if (parsed.data.status === 'Accepted') {
    project.selectedStudentId = app.studentId;
    project.status = 'in_progress';
    project.progress = Math.max(project.progress, 15);
    project.updatedAt = now;
  } else if (parsed.data.status === 'Completed') {
    project.status = 'completed';
    project.progress = 100;
    project.updatedAt = now;
  }

  state.notifications.unshift({
    id: genId(),
    userId: app.studentId,
    title: `Application ${app.status}`,
    message: `Your application for "${project.title}" is now marked as ${app.status}.`,
    type: app.status === 'Accepted' || app.status === 'Completed' ? 'success' : 'application',
    link: app.status === 'Accepted' || app.status === 'Completed' ? '/my-projects' : '/my-applications',
    isRead: false,
    createdAt: now,
  });

  persistState(state);
  return res.json({ application: app, project });
});

// Upload completed work link / submission notes (assigned student)
router.patch('/:id/submission', requireAuth, requireRole('student'), (req: AuthenticatedRequest, res) => {
  const state = getState();
  const app = state.applications.find((a) => a.id === req.params.id);
  if (!app) return res.status(404).json({ error: 'Application not found.' });
  if (app.studentId !== req.user!.id) {
    return res.status(403).json({ error: 'Forbidden.' });
  }

  const parsed = submitWorkSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid submission link.' });
  }

  const now = new Date().toISOString();
  app.submissionUrl = parsed.data.submissionUrl;
  app.submissionNotes = parsed.data.submissionNotes;
  app.updatedAt = now;

  const project = state.projects.find((p) => p.id === app.projectId);
  if (project) {
    project.progress = Math.max(project.progress, 80);
    project.updatedAt = now;
    state.notifications.unshift({
      id: genId(),
      userId: project.businessId,
      title: 'Work Submitted for Review',
      message: `${req.user!.fullName} uploaded deliverables for "${project.title}".`,
      type: 'project',
      link: `/projects/${project.id}`,
      isRead: false,
      createdAt: now,
    });
  }

  persistState(state);
  return res.json({ application: app });
});

export default router;
