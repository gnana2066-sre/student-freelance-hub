import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Store,
  Landmark,
  Sun,
  Moon,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Award,
  Users,
  Rocket,
  FileCheck2,
  TrendingUp,
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { Footer } from '../components/layout/Footer';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
      {/* Sticky top nav */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-[#0E1627]/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex dark:text-slate-300">
            <a href="#modules" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
              Modules
            </a>
            <a href="#how-it-works" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
              How It Works
            </a>
            <a href="#benefits" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
              Benefits
            </a>
            <Link to="/info" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
              About & Help
            </Link>
          </nav>
          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#141E33] dark:text-slate-300"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {user ? (
              <Link to="/dashboard" className="btn-primary py-2 text-xs sm:text-sm">
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/auth" className="btn-ghost hidden sm:inline-flex">
                  Sign In
                </Link>
                <Link to="/auth?mode=register" className="btn-primary py-2 text-xs sm:text-sm">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#0D1526]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                An AI-Supported Student Opportunity Ecosystem
              </div>

              <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
                Turn Your Skills Into Real Opportunities.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                <strong>Student Freelance Hub</strong> helps college students gain real-world
                experience, collaborate with local businesses and NGOs, build verified portfolios,
                and discover government-supported apprenticeships, internships, and skill schemes —
                all in one structured platform.
              </p>

              <p className="mt-3 text-sm font-semibold tracking-wide text-indigo-600 dark:text-indigo-400">
                Learn. Prove. Work. Grow.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to={user ? '/dashboard' : '/auth?mode=register'}
                  className="btn-primary px-6 py-3 text-sm"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/marketplace" className="btn-secondary px-6 py-3 text-sm">
                  Explore Opportunities
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Role-based dashboards
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Rule-based skill matching
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  Transparent sample mode
                </span>
              </div>
            </div>

            {/* Clean architectural preview panel */}
            <div className="lg:col-span-5">
              <div className="surface-card p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Unified Student Ecosystem
                    </p>
                    <p className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-white">
                      Three Integrated Modules
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    Active Demo
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#0D1526]">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                      <Briefcase className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Student Marketplace
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Skill-matched gigs, proposals, submissions & feedback
                      </p>
                    </div>
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      92% match
                    </span>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#0D1526]">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
                      <Store className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Local Business Connect
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Startups, cafes & NGOs posting real micro-projects
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      4 Clients
                    </span>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-[#0D1526]">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                      <Landmark className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        GovConnect Discovery
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        NATS, Skill India, NCS & state portal eligibility checks
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      Official links
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 text-center dark:border-slate-800">
                  <div>
                    <p className="font-display text-lg font-bold text-slate-900 dark:text-white">8</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Skill Categories</p>
                  </div>
                  <div>
                    <p className="font-display text-lg font-bold text-slate-900 dark:text-white">3</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">User Roles</p>
                  </div>
                  <div>
                    <p className="font-display text-lg font-bold text-slate-900 dark:text-white">100%</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Verified Flows</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Modules Section */}
      <section id="modules" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Platform Architecture
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Three integrated modules built for student growth
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Move smoothly from building proof-of-work to serving real neighbourhood businesses and
            discovering official public-sector pathways.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Briefcase,
              title: 'Student Freelance Marketplace',
              description:
                'Filter beginner-to-advanced gigs across web development, design, writing, video editing, data entry, and marketing with transparent rule-based skill matching.',
              points: [
                'Smart skill & interest match scores',
                'Proposal & application status tracking',
                'Deliverable uploads & client reviews',
              ],
              to: '/marketplace',
              cta: 'Browse Marketplace',
            },
            {
              icon: Store,
              title: 'Local Business Connect',
              description:
                'Dedicated workspace where local shops, startups, and NGOs post digital tasks, compare student portfolios, select talent, and track project milestones.',
              points: [
                'Streamlined task posting workflow',
                'Student skill & portfolio inspection',
                'Progress tracking & planned milestones',
              ],
              to: '/business-connect',
              cta: 'Open Business Connect',
            },
            {
              icon: Landmark,
              title: 'GovConnect Opportunity Hub',
              description:
                'Discover government apprenticeships, internships, skill development, recruitment, and entrepreneurship references with preliminary eligibility checks.',
              points: [
                'NCS, Skill India, NATS & NAPS links',
                'Criteria-by-criteria preliminary check',
                'Clear disclaimers & official URLs',
              ],
              to: '/govconnect',
              cta: 'Explore GovConnect',
            },
          ].map((mod) => {
            const Icon = mod.icon;
            return (
              <div key={mod.title} className="surface-card-hover flex flex-col p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {mod.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {mod.description}
                </p>
                <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  {mod.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      {pt}
                    </li>
                  ))}
                </ul>
                <Link
                  to={mod.to}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400"
                >
                  {mod.cta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-y border-slate-200/80 bg-white py-16 sm:py-20 dark:border-slate-800 dark:bg-[#0D1526]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              How It Works
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              From classroom skills to real-world credibility
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: '01',
                icon: Users,
                title: 'Create Your Profile',
                desc: 'Register as a student or business. Add education, skills, interests, or organisation details.',
              },
              {
                step: '02',
                icon: Sparkles,
                title: 'Match With Opportunities',
                desc: 'Our transparent rule-based engine surfaces suitable freelance projects and GovConnect pathways.',
              },
              {
                step: '03',
                icon: FileCheck2,
                title: 'Apply & Deliver Work',
                desc: 'Submit tailored proposals, track milestones, upload deliverables, and receive client reviews.',
              },
              {
                step: '04',
                icon: Award,
                title: 'Prove & Grow',
                desc: 'Showcase finished projects in a shareable public portfolio to unlock bigger opportunities.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="surface-card p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-bold tracking-wider text-indigo-600 dark:text-indigo-400">
                      STEP {item.step}
                    </span>
                    <Icon className="h-4 w-4 text-slate-400" />
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="surface-card p-7">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
              <TrendingUp className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
              Benefits for Students
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              {[
                'Build real client-backed portfolio projects before graduation.',
                'Discover beginner-friendly tasks matched clearly against your skills.',
                'Track every proposal, active deadline, and client review in one workspace.',
                'Check preliminary eligibility for government apprenticeships and schemes.',
                'Share a clean public portfolio URL with recruiters and local clients.',
              ].map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-card p-7">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-300">
              <Rocket className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
              Benefits for Local Businesses & NGOs
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              {[
                'Post affordable digital tasks like websites, menus, posters, reels, and SEO.',
                'Review verified student skills and real portfolio samples before selecting.',
                'Manage applications cleanly across Pending, Under Review, Accepted, and Completed.',
                'Track project progress and leave structured feedback to mentor emerging talent.',
                'Administrator-moderated listings keep the ecosystem trustworthy and reliable.',
              ].map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl border border-indigo-200/80 bg-indigo-600 px-7 py-8 text-white sm:flex-row sm:items-center dark:border-indigo-500/30 dark:bg-indigo-600/90">
          <div>
            <h3 className="font-display text-2xl font-bold">Ready to explore the live platform?</h3>
            <p className="mt-1 text-sm text-indigo-100">
              Sign in with one of our preloaded demo accounts or create a brand-new student or
              business account in seconds.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
            >
              Try Demo Accounts
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
