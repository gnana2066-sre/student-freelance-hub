import { Router } from 'express';
import { z } from 'zod';
import { genId, getState, persistState } from '../db/index.js';
import {
  optionalAuth,
  requireAuth,
  requireRole,
  type AuthenticatedRequest,
} from '../middleware/auth.js';
import {
  ELIGIBILITY_DISCLAIMER,
  evaluateEligibility,
} from '../services/eligibilityService.js';

const router = Router();

const govTypes = [
  'Recruitment',
  'Apprenticeship',
  'Internship',
  'Skill Development',
  'Training',
  'Self-Employment',
  'Entrepreneurship',
] as const;

const createGovSchema = z.object({
  title: z.string().trim().min(5).max(250),
  organisation: z.string().trim().min(3).max(200),
  portalSource: z.string().trim().min(2).max(100),
  opportunityType: z.enum(govTypes),
  description: z.string().trim().min(20).max(2500),
  minAge: z.coerce.number().int().min(10).max(80).nullable().optional(),
  maxAge: z.coerce.number().int().min(10).max(90).nullable().optional(),
  eligibleStates: z.array(z.string().trim().min(1)).optional().default([]),
  eligibleQualifications: z.array(z.string().trim().min(1)).optional().default([]),
  eligibleEmploymentStatuses: z.array(z.string().trim().min(1)).optional().default([]),
  preferredSkills: z.array(z.string().trim().min(1)).optional().default([]),
  eligibilitySummary: z.array(z.string().trim().min(1)).optional().default([]),
  requiredDocuments: z.array(z.string().trim().min(1)).optional().default([]),
  benefits: z.array(z.string().trim().min(1)).optional().default([]),
  importantDates: z.array(z.string().trim().min(1)).optional().default([]),
  deadline: z.string().trim().nullable().optional(),
  officialLink: z.string().trim().url('Provide a valid official URL'),
  isSample: z.boolean().optional().default(false),
});

// List opportunities with preliminary eligibility match
router.get('/', optionalAuth, (req: AuthenticatedRequest, res) => {
  const state = getState();
  const type = String(req.query.type || '').trim();
  const source = String(req.query.source || '').trim();
  const search = String(req.query.search || '').trim().toLowerCase();
  const eligibilityFilter = String(req.query.eligibility || '').trim();
  const includeInactive = req.user?.role === 'admin' && req.query.all === 'true';

  const studentProfile =
    req.user?.role === 'student'
      ? state.studentProfiles.find((s) => s.userId === req.user!.id) || null
      : null;

  let opps = state.govOpportunities
    .filter((o) => includeInactive || o.isActive)
    .filter((o) => {
      if (type && type !== 'All' && o.opportunityType !== type) return false;
      if (source && source !== 'All' && o.portalSource !== source) return false;
      if (search) {
        const hay = [
          o.title,
          o.organisation,
          o.portalSource,
          o.description,
          o.opportunityType,
          ...o.preferredSkills,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    })
    .map((opp) => ({
      ...opp,
      match: evaluateEligibility(studentProfile, opp),
    }));

  if (eligibilityFilter && eligibilityFilter !== 'All') {
    opps = opps.filter((o) => o.match.result === eligibilityFilter);
  }

  return res.json({
    opportunities: opps,
    disclaimer: ELIGIBILITY_DISCLAIMER,
    sources: [
      'National Career Service',
      'Skill India',
      'Apprenticeship India',
      'NATS',
      'State Portal',
      'Startup India',
      'MSME / KVIC',
    ],
  });
});

// Check eligibility with ad-hoc or saved student info
router.post('/check-eligibility', optionalAuth, (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    age: z.coerce.number().int().min(10).max(90).nullable().optional(),
    state: z.string().trim().optional().default(''),
    district: z.string().trim().optional().default(''),
    qualification: z.string().trim().optional().default(''),
    employmentStatus: z.string().trim().optional().default(''),
    skills: z.array(z.string().trim()).optional().default([]),
    saveToProfile: z.boolean().optional().default(false),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid criteria input.' });
  }

  const state = getState();
  const data = parsed.data;
  const virtualProfile = {
    userId: req.user?.id || 'guest',
    college: '',
    degree: '',
    branch: '',
    graduationYear: null,
    bio: '',
    skills: data.skills,
    interests: [],
    age: data.age ?? null,
    state: data.state,
    district: data.district,
    qualification: data.qualification,
    employmentStatus: data.employmentStatus,
    categoryTag: '',
    portfolioPublic: true,
    headline: '',
    githubUrl: '',
    linkedinUrl: '',
    updatedAt: new Date().toISOString(),
  };

  if (data.saveToProfile && req.user?.role === 'student') {
    const existing = state.studentProfiles.find((s) => s.userId === req.user!.id);
    if (existing) {
      existing.age = data.age ?? existing.age;
      existing.state = data.state;
      existing.district = data.district;
      existing.qualification = data.qualification;
      existing.employmentStatus = data.employmentStatus || existing.employmentStatus;
      if (data.skills.length > 0) existing.skills = data.skills;
      existing.updatedAt = new Date().toISOString();
      persistState(state);
    }
  }

  const opportunities = state.govOpportunities
    .filter((o) => o.isActive)
    .map((o) => ({
      ...o,
      match: evaluateEligibility(virtualProfile, o),
    }));

  return res.json({
    opportunities,
    disclaimer: ELIGIBILITY_DISCLAIMER,
  });
});

// Single opportunity details
router.get('/:id', optionalAuth, (req: AuthenticatedRequest, res) => {
  const state = getState();
  const opp = state.govOpportunities.find((o) => o.id === req.params.id);
  if (!opp) return res.status(404).json({ error: 'Government opportunity not found.' });

  const studentProfile =
    req.user?.role === 'student'
      ? state.studentProfiles.find((s) => s.userId === req.user!.id) || null
      : null;

  return res.json({
    opportunity: opp,
    match: evaluateEligibility(studentProfile, opp),
    disclaimer: ELIGIBILITY_DISCLAIMER,
  });
});

// Admin create
router.post('/', requireAuth, requireRole('admin'), (req: AuthenticatedRequest, res) => {
  const parsed = createGovSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid opportunity data' });
  }
  const state = getState();
  const now = new Date().toISOString();
  const opp = {
    id: genId(),
    title: parsed.data.title,
    organisation: parsed.data.organisation,
    portalSource: parsed.data.portalSource,
    opportunityType: parsed.data.opportunityType,
    description: parsed.data.description,
    minAge: parsed.data.minAge ?? null,
    maxAge: parsed.data.maxAge ?? null,
    eligibleStates: parsed.data.eligibleStates,
    eligibleQualifications: parsed.data.eligibleQualifications,
    eligibleEmploymentStatuses: parsed.data.eligibleEmploymentStatuses,
    preferredSkills: parsed.data.preferredSkills,
    eligibilitySummary: parsed.data.eligibilitySummary,
    requiredDocuments: parsed.data.requiredDocuments,
    benefits: parsed.data.benefits,
    importantDates: parsed.data.importantDates,
    deadline: parsed.data.deadline || null,
    officialLink: parsed.data.officialLink,
    lastUpdated: now.slice(0, 10),
    isActive: true,
    isSample: parsed.data.isSample ?? false,
    createdBy: req.user!.id,
    createdAt: now,
    updatedAt: now,
  };
  state.govOpportunities.unshift(opp);
  persistState(state);
  return res.status(201).json({ opportunity: opp });
});

// Admin update
router.patch('/:id', requireAuth, requireRole('admin'), (req: AuthenticatedRequest, res) => {
  const state = getState();
  const opp = state.govOpportunities.find((o) => o.id === req.params.id);
  if (!opp) return res.status(404).json({ error: 'Opportunity not found.' });

  const parsed = createGovSchema.partial().extend({ isActive: z.boolean().optional() }).safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update' });
  }
  const now = new Date().toISOString();
  Object.assign(opp, parsed.data, { lastUpdated: now.slice(0, 10), updatedAt: now });
  persistState(state);
  return res.json({ opportunity: opp });
});

// Admin delete
router.delete('/:id', requireAuth, requireRole('admin'), (req: AuthenticatedRequest, res) => {
  const state = getState();
  const idx = state.govOpportunities.findIndex((o) => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Opportunity not found.' });
  state.govOpportunities.splice(idx, 1);
  persistState(state);
  return res.json({ success: true });
});

export default router;
