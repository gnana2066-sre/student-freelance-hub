export type UserRole = 'student' | 'business' | 'admin';

export type ProjectCategory =
  | 'Web Development'
  | 'Graphic Design'
  | 'Content Writing'
  | 'Video Editing'
  | 'Data Entry'
  | 'Digital Marketing'
  | 'Social Media Management'
  | 'Other';

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Web Development',
  'Graphic Design',
  'Content Writing',
  'Video Editing',
  'Data Entry',
  'Digital Marketing',
  'Social Media Management',
  'Other',
];

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

export const QUALIFICATIONS = [
  '10th Pass',
  '12th Pass',
  'ITI',
  'Diploma',
  'B.Tech / B.E.',
  'B.Sc',
  'B.Com',
  'B.A.',
  'BCA',
  'BBA',
  'Graduate',
  'Postgraduate',
];

export const GOV_OPPORTUNITY_TYPES = [
  'Recruitment',
  'Apprenticeship',
  'Internship',
  'Skill Development',
  'Training',
  'Self-Employment',
  'Entrepreneurship',
] as const;

export interface SafeUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  username: string;
  avatarUrl?: string;
  isActive: boolean;
  isSample: boolean;
  createdAt: string;
}

export interface StudentProfile {
  userId: string;
  college: string;
  degree: string;
  branch: string;
  graduationYear: number | null;
  bio: string;
  skills: string[];
  interests: string[];
  age: number | null;
  state: string;
  district: string;
  qualification: string;
  employmentStatus: string;
  categoryTag: string;
  portfolioPublic: boolean;
  headline: string;
  githubUrl: string;
  linkedinUrl: string;
  updatedAt: string;
}

export interface BusinessProfile {
  userId: string;
  businessName: string;
  businessType: string;
  industry: string;
  description: string;
  city: string;
  state: string;
  website: string;
  contactEmail: string;
  verified: boolean;
  updatedAt: string;
}

export interface ProjectRecommendation {
  projectId: string;
  matchScore: number;
  matchLevel: 'Strong Match' | 'Good Match' | 'Potential Match' | 'Explore';
  matchedSkills: string[];
  missingSkills: string[];
  categoryAligned: boolean;
  reasons: string[];
  engine: 'rule-based' | 'ai-api';
  engineNote: string;
}

export interface Project {
  id: string;
  businessId: string;
  title: string;
  description: string;
  category: ProjectCategory;
  requiredSkills: string[];
  budgetMin: number;
  budgetMax: number;
  currency: string;
  deadline: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  projectType: 'marketplace' | 'local_business';
  status: 'open' | 'in_progress' | 'completed' | 'closed' | 'flagged';
  deliverables: string[];
  location: string;
  selectedStudentId: string | null;
  selectedStudentName?: string | null;
  progress: number;
  isSample: boolean;
  createdAt: string;
  updatedAt: string;
  clientName: string;
  clientType?: string;
  clientCity?: string;
  clientVerified?: boolean;
  applicationCount?: number;
  hasApplied?: boolean;
  myApplicationStatus?: ApplicationStatus | null;
  recommendation?: ProjectRecommendation | null;
}

export type ApplicationStatus = 'Pending' | 'Under Review' | 'Accepted' | 'Rejected' | 'Completed';

export interface ApplicationItem {
  id: string;
  projectId: string;
  studentId: string;
  proposal: string;
  proposedBudget: number | null;
  estimatedDays: number | null;
  portfolioLink: string;
  submissionUrl: string;
  submissionNotes: string;
  status: ApplicationStatus;
  isSample: boolean;
  createdAt: string;
  updatedAt: string;
  projectTitle?: string;
  projectCategory?: string;
  projectDeadline?: string;
  projectStatus?: string;
  projectProgress?: number;
  budgetMin?: number;
  budgetMax?: number;
  clientName?: string;
  studentName?: string;
  studentUsername?: string;
  studentCollege?: string;
  studentSkills?: string[];
  studentHeadline?: string;
  studentPortfolioCount?: number;
  feedback?: ProjectFeedback[];
}

export interface Milestone {
  id: string;
  projectId: string;
  title: string;
  dueDate: string;
  amountPlanned: number;
  status: 'planned' | 'in_progress' | 'submitted' | 'approved';
}

export interface ProjectFeedback {
  id: string;
  projectId: string;
  fromUserId: string;
  toUserId: string;
  fromName?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface PortfolioItem {
  id: string;
  studentId: string;
  title: string;
  description: string;
  skillsUsed: string[];
  imageUrl: string;
  projectUrl: string;
  completionDate: string;
  isSample: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EligibilityCheck {
  criterion: string;
  status: 'met' | 'missing' | 'not_met' | 'info';
  detail: string;
}

export interface EligibilityMatch {
  opportunityId: string;
  result: 'potentially_eligible' | 'more_info_required' | 'not_eligible';
  label: 'Potentially Eligible' | 'More Information Required' | 'Not Eligible';
  checks: EligibilityCheck[];
  missingFields: string[];
  disclaimer: string;
}

export interface GovOpportunity {
  id: string;
  title: string;
  organisation: string;
  portalSource: string;
  opportunityType: (typeof GOV_OPPORTUNITY_TYPES)[number];
  description: string;
  minAge: number | null;
  maxAge: number | null;
  eligibleStates: string[];
  eligibleQualifications: string[];
  eligibleEmploymentStatuses: string[];
  preferredSkills: string[];
  eligibilitySummary: string[];
  requiredDocuments: string[];
  benefits: string[];
  importantDates: string[];
  deadline: string | null;
  officialLink: string;
  lastUpdated: string;
  isActive: boolean;
  isSample: boolean;
  match?: EligibilityMatch;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'application' | 'project' | 'gov';
  link: string;
  isRead: boolean;
  createdAt: string;
}

export interface ReportItem {
  id: string;
  reporterId: string | null;
  reporterName?: string;
  targetType: string;
  targetId: string;
  targetLabel: string;
  reason: string;
  status: 'open' | 'reviewed' | 'resolved' | 'dismissed';
  resolutionNote: string;
  createdAt: string;
  updatedAt: string;
}
