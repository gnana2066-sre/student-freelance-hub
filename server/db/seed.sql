-- ==============================================================================
-- Student Freelance Hub – Sample Seed SQL for PostgreSQL
-- NOTE: All seeded records are clearly flagged with `is_sample = TRUE`.
-- Password hashes are created using Node crypto scrypt format in the Express
-- app (`demoStore.ts`). For production PostgreSQL, register accounts via the API
-- or run the backend seed script after connecting DATABASE_URL.
-- ==============================================================================

-- Example GovConnect placeholder reference (Administrator-managed sample records):
INSERT INTO government_opportunities (
  id, title, organisation, portal_source, opportunity_type, description,
  min_age, max_age, eligible_states, eligible_qualifications,
  eligible_employment_statuses, preferred_skills, eligibility_summary,
  required_documents, benefits, important_dates, deadline, official_link,
  last_updated, is_active, is_sample
) VALUES
(
  '00000000-0000-4000-8000-000000000101',
  '[SAMPLE] NATS Graduate & Diploma Apprenticeship Reference',
  'Board of Apprenticeship Training (NATS Portal)',
  'NATS',
  'Apprenticeship',
  'Sample demonstration listing representing graduate and diploma apprenticeship discovery via the official NATS portal. Always verify live cohorts, stipends, and dates directly on the official portal.',
  18, 28,
  ARRAY[]::TEXT[],
  ARRAY['B.Tech / B.E.', 'Diploma', 'B.Sc', 'Graduate'],
  ARRAY['student', 'unemployed', 'recent_graduate'],
  ARRAY['React', 'Python', 'Data Analysis', 'Web Development'],
  ARRAY['Indian citizen with recognised degree or diploma', 'Age typically within programme limits (check official notification)', 'Not previously enrolled under apprenticeship training'],
  ARRAY['Educational qualification certificates', 'Government-issued photo ID', 'Bank account details', 'Passport-size photograph'],
  ARRAY['Structured industry training', 'Monthly stipend as per official guidelines', 'Certificate of Proficiency upon completion'],
  ARRAY['Verify current intake schedule on official NATS portal'],
  NULL,
  'https://nats.education.gov.in/',
  CURRENT_DATE,
  TRUE,
  TRUE
),
(
  '00000000-0000-4000-8000-000000000102',
  '[SAMPLE] Skill India Digital Hub Training Programme',
  'Ministry of Skill Development & Entrepreneurship',
  'Skill India',
  'Skill Development',
  'Sample demonstration listing highlighting free and certified skill-development courses hosted on Skill India Digital Hub. Verify live course batches directly on the official portal.',
  15, 45,
  ARRAY[]::TEXT[],
  ARRAY['10th Pass', '12th Pass', 'Diploma', 'B.Tech / B.E.', 'B.Sc', 'B.Com', 'B.A.', 'Graduate', 'Postgraduate'],
  ARRAY['student', 'unemployed', 'self_employed', 'recent_graduate'],
  ARRAY['Digital Marketing', 'Graphic Design', 'Web Development', 'Data Entry', 'Content Writing'],
  ARRAY['Open to learners across India', 'Basic device/internet access for online modules'],
  ARRAY['Government-issued ID for certification', 'Active mobile number / email'],
  ARRAY['Industry-aligned curriculum', 'Verified digital certificates on completion', 'Self-paced and instructor-led tracks'],
  ARRAY['Rolling enrolment – verify specific cohort dates officially'],
  NULL,
  'https://www.skillindiadigital.gov.in/',
  CURRENT_DATE,
  TRUE,
  TRUE
)
ON CONFLICT (id) DO NOTHING;
