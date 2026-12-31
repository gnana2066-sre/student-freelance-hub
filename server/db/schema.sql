-- ==============================================================================
-- Student Freelance Hub – PostgreSQL Database Schema
-- Tagline: Learn. Prove. Work. Grow.
-- Run with: psql "$DATABASE_URL" -f server/db/schema.sql
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Drop existing tables (comment out in production)
-- DROP TABLE IF EXISTS reports, milestones, project_feedback, notifications,
--   government_opportunities, portfolios, applications, projects,
--   business_profiles, student_profiles, users CASCADE;

-- 1. Users (Authentication & RBAC)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'business', 'admin')),
  username VARCHAR(80) UNIQUE,
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Student Profiles
CREATE TABLE IF NOT EXISTS student_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  college VARCHAR(200) DEFAULT '',
  degree VARCHAR(120) DEFAULT '',
  branch VARCHAR(120) DEFAULT '',
  graduation_year INTEGER,
  bio TEXT DEFAULT '',
  skills TEXT[] DEFAULT '{}',
  interests TEXT[] DEFAULT '{}',
  age INTEGER,
  state VARCHAR(100) DEFAULT '',
  district VARCHAR(100) DEFAULT '',
  qualification VARCHAR(100) DEFAULT '',
  employment_status VARCHAR(60) DEFAULT 'student',
  category_tag VARCHAR(60) DEFAULT '',
  portfolio_public BOOLEAN NOT NULL DEFAULT TRUE,
  headline VARCHAR(200) DEFAULT '',
  github_url TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Business Profiles
CREATE TABLE IF NOT EXISTS business_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  business_name VARCHAR(200) NOT NULL,
  business_type VARCHAR(80) DEFAULT 'Startup',
  industry VARCHAR(120) DEFAULT '',
  description TEXT DEFAULT '',
  city VARCHAR(100) DEFAULT '',
  state VARCHAR(100) DEFAULT '',
  website TEXT DEFAULT '',
  contact_email VARCHAR(255) DEFAULT '',
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Projects (Marketplace & Local Business Connect)
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(80) NOT NULL CHECK (category IN (
    'Web Development', 'Graphic Design', 'Content Writing', 'Video Editing',
    'Data Entry', 'Digital Marketing', 'Social Media Management', 'Other'
  )),
  required_skills TEXT[] NOT NULL DEFAULT '{}',
  budget_min INTEGER NOT NULL DEFAULT 0,
  budget_max INTEGER NOT NULL DEFAULT 0,
  currency VARCHAR(10) NOT NULL DEFAULT 'INR',
  deadline DATE NOT NULL,
  difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  project_type VARCHAR(30) NOT NULL DEFAULT 'local_business' CHECK (project_type IN ('marketplace', 'local_business')),
  status VARCHAR(25) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'completed', 'closed', 'flagged')),
  deliverables TEXT[] DEFAULT '{}',
  location VARCHAR(120) DEFAULT 'Remote',
  selected_student_id UUID REFERENCES users(id) ON DELETE SET NULL,
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Milestones (Planned Feature – Tracking Only, No Real Payment Processing)
CREATE TABLE IF NOT EXISTS milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  due_date DATE,
  amount_planned INTEGER DEFAULT 0,
  status VARCHAR(25) NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'in_progress', 'submitted', 'approved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Applications
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  proposal TEXT NOT NULL,
  proposed_budget INTEGER,
  estimated_days INTEGER,
  portfolio_link TEXT DEFAULT '',
  submission_url TEXT DEFAULT '',
  submission_notes TEXT DEFAULT '',
  status VARCHAR(25) NOT NULL DEFAULT 'Pending' CHECK (status IN (
    'Pending', 'Under Review', 'Accepted', 'Rejected', 'Completed'
  )),
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (project_id, student_id)
);

-- 7. Project Feedback
CREATE TABLE IF NOT EXISTS project_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  from_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  to_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Portfolios
CREATE TABLE IF NOT EXISTS portfolios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  skills_used TEXT[] NOT NULL DEFAULT '{}',
  image_url TEXT DEFAULT '',
  project_url TEXT DEFAULT '',
  completion_date DATE,
  is_sample BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Government Opportunities (GovConnect)
CREATE TABLE IF NOT EXISTS government_opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(250) NOT NULL,
  organisation VARCHAR(200) NOT NULL,
  portal_source VARCHAR(100) NOT NULL,
  opportunity_type VARCHAR(60) NOT NULL CHECK (opportunity_type IN (
    'Recruitment', 'Apprenticeship', 'Internship', 'Skill Development',
    'Training', 'Self-Employment', 'Entrepreneurship'
  )),
  description TEXT NOT NULL,
  min_age INTEGER,
  max_age INTEGER,
  eligible_states TEXT[] DEFAULT '{}',       -- empty means All India / unspecified
  eligible_qualifications TEXT[] DEFAULT '{}',
  eligible_employment_statuses TEXT[] DEFAULT '{}',
  preferred_skills TEXT[] DEFAULT '{}',
  eligibility_summary TEXT[] DEFAULT '{}',
  required_documents TEXT[] DEFAULT '{}',
  benefits TEXT[] DEFAULT '{}',
  important_dates TEXT[] DEFAULT '{}',
  deadline DATE,
  official_link TEXT NOT NULL,
  last_updated DATE NOT NULL DEFAULT CURRENT_DATE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_sample BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(30) NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'application', 'project', 'gov')),
  link TEXT DEFAULT '',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Reports (Admin Moderation)
CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID REFERENCES users(id) ON DELETE SET NULL,
  target_type VARCHAR(30) NOT NULL CHECK (target_type IN ('project', 'user', 'portfolio', 'gov_opportunity')),
  target_id UUID NOT NULL,
  target_label VARCHAR(200) NOT NULL,
  reason TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'resolved', 'dismissed')),
  resolution_note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_projects_category ON projects(category);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_business_id ON projects(business_id);
CREATE INDEX IF NOT EXISTS idx_applications_student_id ON applications(student_id);
CREATE INDEX IF NOT EXISTS idx_applications_project_id ON applications(project_id);
CREATE INDEX IF NOT EXISTS idx_portfolios_student_id ON portfolios(student_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_gov_opps_type ON government_opportunities(opportunity_type);
