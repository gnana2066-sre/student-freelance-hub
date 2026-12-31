import { Router } from 'express';
import { z } from 'zod';
import { getState, persistState } from '../db/index.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { toSafeUser } from '../services/authService.js';

const router = Router();

const studentUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  college: z.string().trim().max(200).optional(),
  degree: z.string().trim().max(120).optional(),
  branch: z.string().trim().max(120).optional(),
  graduationYear: z.coerce.number().int().min(1990).max(2040).nullable().optional(),
  bio: z.string().trim().max(1500).optional(),
  skills: z.array(z.string().trim().min(1)).max(30).optional(),
  interests: z.array(z.string().trim().min(1)).max(15).optional(),
  age: z.coerce.number().int().min(10).max(90).nullable().optional(),
  state: z.string().trim().max(100).optional(),
  district: z.string().trim().max(100).optional(),
  qualification: z.string().trim().max(100).optional(),
  employmentStatus: z.string().trim().max(60).optional(),
  categoryTag: z.string().trim().max(60).optional(),
  portfolioPublic: z.boolean().optional(),
  headline: z.string().trim().max(200).optional(),
  githubUrl: z.string().trim().max(300).optional(),
  linkedinUrl: z.string().trim().max(300).optional(),
});

const businessUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  businessName: z.string().trim().min(2).max(200).optional(),
  businessType: z.string().trim().max(80).optional(),
  industry: z.string().trim().max(120).optional(),
  description: z.string().trim().max(1500).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  website: z.string().trim().max(300).optional(),
  contactEmail: z.string().trim().email().optional().or(z.literal('')),
});

router.get('/', requireAuth, (req: AuthenticatedRequest, res) => {
  const state = getState();
  const user = state.users.find((u) => u.id === req.user!.id);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  return res.json({
    user: toSafeUser(user),
    studentProfile:
      user.role === 'student'
        ? state.studentProfiles.find((s) => s.userId === user.id) || null
        : null,
    businessProfile:
      user.role === 'business'
        ? state.businessProfiles.find((b) => b.userId === user.id) || null
        : null,
  });
});

router.put('/student', requireAuth, (req: AuthenticatedRequest, res) => {
  if (req.user!.role !== 'student') {
    return res.status(403).json({ error: 'Only students can update a student profile.' });
  }
  const parsed = studentUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile data.' });
  }
  const state = getState();
  const user = state.users.find((u) => u.id === req.user!.id)!;
  let profile = state.studentProfiles.find((s) => s.userId === req.user!.id);
  const now = new Date().toISOString();

  if (!profile) {
    profile = {
      userId: req.user!.id,
      college: '',
      degree: '',
      branch: '',
      graduationYear: null,
      bio: '',
      skills: [],
      interests: [],
      age: null,
      state: '',
      district: '',
      qualification: '',
      employmentStatus: 'student',
      categoryTag: '',
      portfolioPublic: true,
      headline: '',
      githubUrl: '',
      linkedinUrl: '',
      updatedAt: now,
    };
    state.studentProfiles.push(profile);
  }

  const { fullName, ...rest } = parsed.data;
  if (fullName) {
    user.fullName = fullName;
    user.updatedAt = now;
  }
  Object.assign(profile, rest, { updatedAt: now });
  persistState(state);

  return res.json({ user: toSafeUser(user), studentProfile: profile });
});

router.put('/business', requireAuth, (req: AuthenticatedRequest, res) => {
  if (req.user!.role !== 'business') {
    return res.status(403).json({ error: 'Only businesses can update a business profile.' });
  }
  const parsed = businessUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid business profile data.' });
  }
  const state = getState();
  const user = state.users.find((u) => u.id === req.user!.id)!;
  let profile = state.businessProfiles.find((b) => b.userId === req.user!.id);
  const now = new Date().toISOString();

  if (!profile) {
    profile = {
      userId: req.user!.id,
      businessName: user.fullName,
      businessType: 'Startup',
      industry: '',
      description: '',
      city: '',
      state: '',
      website: '',
      contactEmail: user.email,
      verified: false,
      updatedAt: now,
    };
    state.businessProfiles.push(profile);
  }

  const { fullName, ...rest } = parsed.data;
  if (fullName) {
    user.fullName = fullName;
    user.updatedAt = now;
  }
  Object.assign(profile, rest, { updatedAt: now });
  persistState(state);

  return res.json({ user: toSafeUser(user), businessProfile: profile });
});

export default router;
