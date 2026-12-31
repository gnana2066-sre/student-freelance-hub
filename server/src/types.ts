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

export type ProjectDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type ProjectStatus = 'open' | 'in_progress' | 'completed' | 'closed' | 'flagged';
export type ApplicationStatus = 'Pending' | 'Under Review' | 'Accepted' | 'Rejected' | 'Completed';
export type GovOpportunityType =
  | 'Recruitment'
  | 'Apprenticeship'
  | 'Internship'
  | 'Skill Development'
  | 'Training'
  | 'Self-Employment'
  | 'Entrepreneurship';

export type EligibilityResult = 'potentially_eligible' | 'more_info_required' | 'not_eligible';

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: UserRole;
  username: string;
  avatarUrl?: string;
  isActive: boolean;
  isSample: boolean;
  createdAt: string;
  updatedAt: string;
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

export interface Milestone {
  id: string;
  projectId: string;
  title: string;
  dueDate: string;
  amountPlanned: number;
  status: 'planned' | 'in_progress' | 'submitted' | 'approved';
}

export interface ProjectRecord {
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
  difficulty: ProjectDifficulty;
  projectType: 'marketplace' | 'local_business';
  status: ProjectStatus;
  deliverables: string[];
  location: string;
  selectedStudentId: string | null;
  progress: number;
  isSample: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationRecord {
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
}

export interface ProjectFeedback {
  id: string;
  projectId: string;
  fromUserId: string;
  toUserId: string;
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

export interface GovOpportunity {
  id: string;
  title: string;
  organisation: string;
  portalSource: string;
  opportunityType: GovOpportunityType;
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
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'application' | 'project' | 'gov';
  link: string;
  isRead: boolean;
  createdAt: string;
}

export interface ReportRecord {
  id: string;
  reporterId: string | null;
  targetType: 'project' | 'user' | 'portfolio' | 'gov_opportunity';
  targetId: string;
  targetLabel: string;
  reason: string;
  status: 'open' | 'reviewed' | 'resolved' | 'dismissed';
  resolutionNote: string;
  createdAt: string;
  updatedAt: string;
}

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

export interface DatabaseState {
  users: UserRecord[];
  studentProfiles: StudentProfile[];
  businessProfiles: BusinessProfile[];
  projects: ProjectRecord[];
  milestones: Milestone[];
  applications: ApplicationRecord[];
  feedback: ProjectFeedback[];
  portfolios: PortfolioItem[];
  govOpportunities: GovOpportunity[];
  notifications: NotificationRecord[];
  reports: ReportRecord[];
}
