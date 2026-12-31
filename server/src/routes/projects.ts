import { Router } from 'express';
import { z } from 'zod';
import { genId, getState, persistState } from '../db/index.js';
import {
  optionalAuth,
  requireAuth,
  requireRole,
  type AuthenticatedRequest,
} from '../middleware/auth.js';
import { getRecommendationProvider } from '../services/recommendationService.js';
import type { ProjectRecord } from '../types.js';

const router = Router();

const categories = [
  'Web Development',
  'Graphic Design',
  'Content Writing',
  'Video Editing',
  'Data Entry',
  'Digital Marketing',
  'Social Media Management',
  'Other',
] as const;

const createProjectSchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(200),
  description: z.string().trim().min(20, 'Description must be at least 20 characters').max(3000),
  category: z.enum(categories),
  requiredSkills: z.array(z.string().trim().min(1)).min(1, 'Add at least one required skill').max(15),
  budgetMin: z.coerce.number().int().min(0, 'Budget must be non-negative').max(1000000),
  budgetMax: z.coerce.number().int().min(0, 'Budget must be non-negative').max(1000000),
  deadline: z.string().trim().min(8, 'Deadline is required'),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  projectType: z.enum(['marketplace', 'local_business']).default('local_business'),
  deliverables: z.array(z.string().trim().min(1)).max(12).optional().default([]),
  location: z.string().trim().max(120).optional().default('Remote'),
});

const updateProjectSchema = z.object({
  title: z.string().trim().min(5).max(200).optional(),
  description: z.string().trim().min(20).max(3000).optional(),
  status: z.enum(['open', 'in_progress', 'completed', 'closed']).optional(),
  progress: z.coerce.number().int().min(0).max(100).optional(),
  deadline: z.string().trim().optional(),
  budgetMin: z.coerce.number().int().min(0).optional(),
  budgetMax: z.coerce.number().int().min(0).optional(),
});

const milestoneSchema = z.object({
  title: z.string().trim().min(3).max(180),
  dueDate: z.string().trim().optional().default(''),
  amountPlanned: z.coerce.number().int().min(0).optional().default(0),
});

const feedbackSchema = z.object({
  toUserId: z.string().trim().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(5).max(1000),
});

const reportSchema = z.object({
  reason: z.string().trim().min(10, 'Please explain why you are reporting this listing').max(800),
});

function enrichProject(project: ProjectRecord, currentUserId?: string) {
  const state = getState();
  const bizUser = state.users.find((u) => u.id === project.businessId);
  const bizProfile = state.businessProfiles.find((b) => b.userId === project.businessId);
  const apps = state.applications.filter((a) => a.projectId === project.id);
  const myApp = currentUserId ? apps.find((a) => a.studentId === currentUserId) || null : null;
  const selectedStudent = project.selectedStudentId
    ? state.users.find((u) => u.id === project.selectedStudentId)
    : null;

  return {
    ...project,
    clientName: bizProfile?.businessName || bizUser?.fullName || 'Local Client',
    clientType: bizProfile?.businessType || 'Business',
    clientCity: bizProfile?.city || project.location,
    clientVerified: bizProfile?.verified ?? false,
    applicationCount: apps.length,
    hasApplied: Boolean(myApp),
    myApplicationStatus: myApp?.status || null,
    selectedStudentName: selectedStudent?.fullName || null,
  };
}

// List projects with search, category, difficulty, status, and type filters
router.get('/', optionalAuth, async (req: AuthenticatedRequest, res) => {
  const state = getState();
  const search = String(req.query.search || '').trim().toLowerCase();
  const category = String(req.query.category || '').trim();
  const difficulty = String(req.query.difficulty || '').trim();
  const status = String(req.query.status || '').trim();
  const projectType = String(req.query.type || '').trim();
  const mineOnly = req.query.mine === 'true';

  let list = state.projects.filter((p) => {
    if (p.status === 'flagged' && req.user?.role !== 'admin' && p.businessId !== req.user?.id) {
      return false;
    }
    if (mineOnly && req.user) {
      if (req.user.role === 'business' && p.businessId !== req.user.id) return false;
      if (req.user.role === 'student') {
        const applied = state.applications.some(
          (a) => a.projectId === p.id && a.studentId === req.user!.id
        );
        if (p.selectedStudentId !== req.user.id && !applied) return false;
      }
    }
    if (category && category !== 'All' && p.category !== category) return false;
    if (difficulty && difficulty !== 'All' && p.difficulty !== difficulty) return false;
    if (status && status !== 'All' && p.status !== status) return false;
    if (projectType && projectType !== 'All' && p.projectType !== projectType) return false;
    if (search) {
      const bizProfile = state.businessProfiles.find((b) => b.userId === p.businessId);
      const haystack = [
        p.title,
        p.description,
        p.category,
        ...p.requiredSkills,
        bizProfile?.businessName || '',
        p.location,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });

  // Sort newest first
  list = list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  // Optional match scores if signed in as student
  let matchMap = new Map<string, Awaited<ReturnType<ReturnType<typeof getRecommendationProvider>['scoreProjects']>>[number]>();
  if (req.user?.role === 'student') {
    const profile = state.studentProfiles.find((s) => s.userId === req.user!.id) || null;
    const completedCount = state.applications.filter(
      (a) => a.studentId === req.user!.id && a.status === 'Completed'
    ).length;
    const recs = await getRecommendationProvider().scoreProjects(profile, list, completedCount);
    matchMap = new Map(recs.map((r) => [r.projectId, r]));
  }

  return res.json({
    projects: list.map((p) => ({
      ...enrichProject(p, req.user?.id),
      recommendation: matchMap.get(p.id) || null,
    })),
  });
});

// Rule-based AI-ready recommendations for authenticated student
router.get('/recommendations', requireAuth, requireRole('student'), async (req: AuthenticatedRequest, res) => {
  const state = getState();
  const profile = state.studentProfiles.find((s) => s.userId === req.user!.id) || null;
  const openProjects = state.projects.filter((p) => p.status === 'open');
  const completedCount = state.applications.filter(
    (a) => a.studentId === req.user!.id && a.status === 'Completed'
  ).length;

  const provider = getRecommendationProvider();
  const scored = await provider.scoreProjects(profile, openProjects, completedCount);

  const items = scored.map((rec) => {
    const project = openProjects.find((p) => p.id === rec.projectId)!;
    return {
      project: enrichProject(project, req.user!.id),
      ...rec,
    };
  });

  return res.json({
    engine: provider.name,
    engineLabel: 'Rule-Based Skill & Interest Matcher (AI-Ready Architecture)',
    note: 'Matches are computed transparently from your profile skills, interests, and project difficulty. An external AI recommendation API can be connected via RECOMMENDATION_PROVIDER in the backend.',
    recommendations: items,
  });
});

// Single project details
router.get('/:id', optionalAuth, async (req: AuthenticatedRequest, res) => {
  const state = getState();
  const project = state.projects.find((p) => p.id === req.params.id);
  if (!project) {
    return res.status(404).json({ error: 'Project not found.' });
  }

  const bizProfile = state.businessProfiles.find((b) => b.userId === project.businessId) || null;
  const milestones = state.milestones.filter((m) => m.projectId === project.id);
  const feedback = state.feedback
    .filter((f) => f.projectId === project.id)
    .map((f) => ({
      ...f,
      fromName: state.users.find((u) => u.id === f.fromUserId)?.fullName || 'User',
    }));

  const isOwner = req.user?.id === project.businessId;
  const isAdmin = req.user?.role === 'admin';
  const myApplication = req.user
    ? state.applications.find(
        (a) => a.projectId === project.id && a.studentId === req.user!.id
      ) || null
    : null;

  let recommendation = null;
  if (req.user?.role === 'student') {
    const profile = state.studentProfiles.find((s) => s.userId === req.user!.id) || null;
    const completedCount = state.applications.filter(
      (a) => a.studentId === req.user!.id && a.status === 'Completed'
    ).length;
    const scored = await getRecommendationProvider().scoreProjects(
      profile,
      [project],
      completedCount
    );
    recommendation = scored[0] || null;
  }

  const applications =
    isOwner || isAdmin
      ? state.applications
          .filter((a) => a.projectId === project.id)
          .map((a) => {
            const stu = state.users.find((u) => u.id === a.studentId);
            const prof = state.studentProfiles.find((s) => s.userId === a.studentId);
            const portCount = state.portfolios.filter((pt) => pt.studentId === a.studentId).length;
            return {
              ...a,
              studentName: stu?.fullName || 'Student',
              studentUsername: stu?.username || '',
              studentCollege: prof?.college || '',
              studentSkills: prof?.skills || [],
              studentHeadline: prof?.headline || '',
              studentPortfolioCount: portCount,
            };
          })
      : [];

  return res.json({
    project: enrichProject(project, req.user?.id),
    business: bizProfile
      ? {
          businessName: bizProfile.businessName,
          businessType: bizProfile.businessType,
          industry: bizProfile.industry,
          description: bizProfile.description,
          city: bizProfile.city,
          state: bizProfile.state,
          website: bizProfile.website,
          verified: bizProfile.verified,
        }
      : null,
    milestones,
    feedback,
    myApplication,
    applications,
    recommendation,
  });
});

// Create a new project (business or admin)
router.post('/', requireAuth, requireRole('business', 'admin'), (req: AuthenticatedRequest, res) => {
  const parsed = createProjectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project data' });
  }
  const data = parsed.data;
  if (data.budgetMax < data.budgetMin) {
    return res.status(400).json({ error: 'Maximum budget must be greater than or equal to minimum budget.' });
  }

  const state = getState();
  const now = new Date().toISOString();
  const project: ProjectRecord = {
    id: genId(),
    businessId: req.user!.id,
    title: data.title,
    description: data.description,
    category: data.category,
    requiredSkills: data.requiredSkills,
    budgetMin: data.budgetMin,
    budgetMax: data.budgetMax,
    currency: 'INR',
    deadline: data.deadline,
    difficulty: data.difficulty,
    projectType: data.projectType,
    status: 'open',
    deliverables: data.deliverables,
    location: data.location || 'Remote',
    selectedStudentId: null,
    progress: 0,
    isSample: false,
    createdAt: now,
    updatedAt: now,
  };

  state.projects.unshift(project);
  persistState(state);

  return res.status(201).json({ project: enrichProject(project, req.user!.id) });
});

// Update project (owner business or admin)
router.patch('/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const state = getState();
  const project = state.projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });

  if (project.businessId !== req.user!.id && req.user!.role !== 'admin') {
    return res.status(403).json({ error: 'Only the project owner or an admin can update this project.' });
  }

  const parsed = updateProjectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update data' });
  }

  Object.assign(project, parsed.data, { updatedAt: new Date().toISOString() });
  if (parsed.data.status === 'completed') {
    project.progress = 100;
  }
  persistState(state);

  return res.json({ project: enrichProject(project, req.user!.id) });
});

// Delete project (owner or admin)
router.delete('/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const state = getState();
  const idx = state.projects.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Project not found.' });

  const project = state.projects[idx];
  if (project.businessId !== req.user!.id && req.user!.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden.' });
  }

  state.projects.splice(idx, 1);
  state.applications = state.applications.filter((a) => a.projectId !== project.id);
  state.milestones = state.milestones.filter((m) => m.projectId !== project.id);
  persistState(state);

  return res.json({ success: true });
});

// Add planned milestone (tracking only — no payment processing)
router.post('/:id/milestones', requireAuth, (req: AuthenticatedRequest, res) => {
  const state = getState();
  const project = state.projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  if (project.businessId !== req.user!.id && req.user!.role !== 'admin') {
    return res.status(403).json({ error: 'Only the project owner can add milestones.' });
  }
  const parsed = milestoneSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid milestone data' });
  }
  const milestone = {
    id: genId(),
    projectId: project.id,
    title: parsed.data.title,
    dueDate: parsed.data.dueDate || project.deadline,
    amountPlanned: parsed.data.amountPlanned,
    status: 'planned' as const,
  };
  state.milestones.push(milestone);
  persistState(state);
  return res.status(201).json({ milestone });
});

// Update milestone status
router.patch('/:id/milestones/:milestoneId', requireAuth, (req: AuthenticatedRequest, res) => {
  const state = getState();
  const project = state.projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  const isOwner = project.businessId === req.user!.id;
  const isAssignedStudent = project.selectedStudentId === req.user!.id;
  if (!isOwner && !isAssignedStudent && req.user!.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized to update milestones.' });
  }
  const ms = state.milestones.find(
    (m) => m.id === req.params.milestoneId && m.projectId === project.id
  );
  if (!ms) return res.status(404).json({ error: 'Milestone not found.' });

  const statusParsed = z.enum(['planned', 'in_progress', 'submitted', 'approved']).safeParse(req.body.status);
  if (!statusParsed.success) {
    return res.status(400).json({ error: 'Invalid milestone status.' });
  }
  ms.status = statusParsed.data;
  persistState(state);
  return res.json({ milestone: ms });
});

// Leave project feedback
router.post('/:id/feedback', requireAuth, (req: AuthenticatedRequest, res) => {
  const state = getState();
  const project = state.projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });

  const parsed = feedbackSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid feedback' });
  }

  const fb = {
    id: genId(),
    projectId: project.id,
    fromUserId: req.user!.id,
    toUserId: parsed.data.toUserId,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
    createdAt: new Date().toISOString(),
  };

  state.feedback.unshift(fb);
  state.notifications.unshift({
    id: genId(),
    userId: parsed.data.toUserId,
    title: 'New Project Feedback',
    message: `${req.user!.fullName} left a ${fb.rating}-star review on "${project.title}".`,
    type: 'success',
    link: `/projects/${project.id}`,
    isRead: false,
    createdAt: fb.createdAt,
  });

  persistState(state);
  return res.status(201).json({
    feedback: { ...fb, fromName: req.user!.fullName },
  });
});

// Report a project listing for admin review
router.post('/:id/report', requireAuth, (req: AuthenticatedRequest, res) => {
  const state = getState();
  const project = state.projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  const parsed = reportSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid report' });
  }
  const now = new Date().toISOString();
  const report = {
    id: genId(),
    reporterId: req.user!.id,
    targetType: 'project' as const,
    targetId: project.id,
    targetLabel: project.title,
    reason: parsed.data.reason,
    status: 'open' as const,
    resolutionNote: '',
    createdAt: now,
    updatedAt: now,
  };
  state.reports.unshift(report);
  persistState(state);
  return res.status(201).json({ report, message: 'Report submitted for administrator review.' });
});

export default router;
