import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, HelpCircle, Info, Send, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { Footer } from '../components/layout/Footer';

export function AboutContactHelpPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] dark:bg-[#0B1120]">
      <header className="border-b border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#0E1627]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <Link to="/" className="btn-secondary py-2 text-xs">
            <ArrowLeft className="h-4 w-4" />
            Back Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-12 px-4 py-12 sm:px-6">
        <section id="about" className="surface-card p-7">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <Info className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">About</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
            Student Freelance Hub
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Student Freelance Hub is an AI-supported student opportunity ecosystem designed to help
            college students turn academic skills into verified real-world proof. It integrates
            three core modules: the <strong>Student Freelance Marketplace</strong>,{' '}
            <strong>Local Business Connect</strong>, and <strong>GovConnect</strong>.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Transparency principle: skill recommendations currently run on a transparent rule-based
            matcher engineered to accept external AI APIs in production, payment/escrow workflows are
            marked as planned features, and GovConnect preliminary eligibility checks always link
            directly to official government portals.
          </p>
        </section>

        <section id="help" className="surface-card p-7">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <HelpCircle className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Help & FAQ</span>
          </div>
          <div className="mt-4 space-y-4">
            {[
              {
                q: 'Are the project listings and government notifications live?',
                a: 'In Demonstration Mode, all preloaded listings are clearly labelled as sample records so you can explore every workflow safely. Administrators can add verified live GovConnect listings from the Admin Console.',
              },
              {
                q: 'How does the AI-supported project recommendation work?',
                a: 'It uses a transparent rule-based engine comparing your listed skills, interests, and project difficulty. It explains every matched skill and is structured so a real AI recommendation API can be connected via backend environment variables.',
              },
              {
                q: 'Are payments or escrow processed through the app?',
                a: 'No. Milestone tracking is provided as a planning and progress feature only. Actual payments are not processed unless a real payment gateway is integrated in production.',
              },
              {
                q: 'How do I connect PostgreSQL?',
                a: 'Set DATABASE_URL in your .env file, run server/db/schema.sql and server/db/seed.sql against PostgreSQL, and restart the Express API server.',
              },
            ].map((faq) => (
              <div
                key={faq.q}
                className="rounded-xl border border-slate-200/80 p-4 dark:border-slate-800"
              >
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{faq.q}</h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="surface-card p-7">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <Mail className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Contact</span>
          </div>
          <h2 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">
            Send Feedback or Partnership Inquiries
          </h2>

          {sent ? (
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>
                Message captured in demo UI. For production deployments, wire this form to an email
                service or support ticket endpoint.
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Name *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-field"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="label-text">Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field"
                    placeholder="you@example.com"
                  />
                </div>
              </div>
              <div>
                <label className="label-text">Message *</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="input-field resize-none"
                  placeholder="How can we help?"
                />
              </div>
              <button type="submit" className="btn-primary">
                <Send className="h-4 w-4" />
                Send Message
              </button>
            </form>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
