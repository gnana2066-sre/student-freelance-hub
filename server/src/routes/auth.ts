import { Router } from 'express';
import { z } from 'zod';
import { genId, getState, persistState } from '../db/index.js';
import {
  hashPassword,
  signToken,
  slugifyUsername,
  toSafeUser,
  verifyPassword,
} from '../services/authService.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  role: z.enum(['student', 'business']),
  businessName: z.string().trim().max(160).optional(),
  businessType: z.string().trim().max(80).optional(),
  college: z.string().trim().max(160).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

router.post('/register', (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid registration data',
      details: parsed.error.issues,
    });
  }

  const { fullName, email, password, role, businessName, businessType, college } = parsed.data;
  const state = getState();

  if (state.users.some((u) => u.email.toLowerCase() === email)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const now = new Date().toISOString();
  const userId = genId();
  const username = slugifyUsername(role === 'business' && businessName ? businessName : fullName);

  const newUser = {
    id: userId,
    email,
    passwordHash: hashPassword(password),
    fullName,
    role,
    username,
    isActive: true,
    isSample: false,
    createdAt: now,
    updatedAt: now,
  };

  state.users.push(newUser);

  if (role === 'student') {
    state.studentProfiles.push({
      userId,
      college: college || '',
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
    });
  } else {
    state.businessProfiles.push({
      userId,
      businessName: businessName?.trim() || fullName,
      businessType: businessType || 'Startup',
      industry: '',
      description: '',
      city: '',
      state: '',
      website: '',
      contactEmail: email,
      verified: false,
      updatedAt: now,
    });
  }

  state.notifications.unshift({
    id: genId(),
    userId,
    title: 'Welcome to Student Freelance Hub',
    message:
      role === 'student'
        ? 'Complete your profile skills and education to unlock accurate rule-based project recommendations and GovConnect checks.'
        : 'Complete your business profile and post your first freelance project to connect with skilled students.',
    type: 'info',
    link: '/profile',
    isRead: false,
    createdAt: now,
  });

  persistState(state);

  const token = signToken(newUser);
  return res.status(201).json({
    token,
    user: toSafeUser(newUser),
  });
});

router.post('/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid login credentials' });
  }

  const { email, password } = parsed.data;
  const state = getState();
  const user = state.users.find((u) => u.email.toLowerCase() === email);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  if (!user.isActive) {
    return res.status(403).json({ error: 'Your account has been deactivated. Contact an administrator.' });
  }

  const token = signToken(user);
  return res.json({
    token,
    user: toSafeUser(user),
  });
});

router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  const state = getState();
  const user = state.users.find((u) => u.id === req.user!.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  const studentProfile =
    user.role === 'student'
      ? state.studentProfiles.find((p) => p.userId === user.id) || null
      : null;
  const businessProfile =
    user.role === 'business'
      ? state.businessProfiles.find((p) => p.userId === user.id) || null
      : null;

  return res.json({
    user: toSafeUser(user),
    studentProfile,
    businessProfile,
  });
});

// Expose non-sensitive demo account labels so judges/users can test roles immediately
router.get('/demo-accounts', (_req, res) => {
  return res.json({
    accounts: [
      {
        role: 'student',
        label: 'Student Demo',
        name: 'Aarav Kulkarni',
        email: 'aarav@student.demo',
        hint: 'Preloaded skills, applications, active projects & portfolio',
      },
      {
        role: 'business',
        label: 'Local Business Demo',
        name: 'Filter & Crumb Cafe',
        email: 'brew@business.demo',
        hint: 'Preloaded posted projects & student applications to review',
      },
      {
        role: 'admin',
        label: 'Administrator Demo',
        name: 'Priya Sharma (Admin)',
        email: 'admin@sfh.demo',
        hint: 'Manage users, projects, reports & GovConnect listings',
      },
    ],
    demoPasswordHint: 'Demo@1234',
  });
});

export default router;
