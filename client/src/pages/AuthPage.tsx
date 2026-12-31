import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  ArrowRight,
  GraduationCap,
  Store,
  ShieldCheck,
  Sun,
  Moon,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../lib/api';
import { Logo } from '../components/common/Logo';
import { cn } from '../lib/utils';

interface DemoAccount {
  role: 'student' | 'business' | 'admin';
  label: string;
  name: string;
  email: string;
  hint: string;
}

export function AuthPage() {
  const [params] = useSearchParams();
  const [mode, setMode] = useState<'login' | 'register'>(
    params.get('mode') === 'register' ? 'register' : 'login'
  );
  const [role, setRole] = useState<'student' | 'business'>('student');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [college, setCollege] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('Startup');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [demoAccounts, setDemoAccounts] = useState<DemoAccount[]>([]);
  const [demoPasswordHint, setDemoPasswordHint] = useState('Demo@1234');

  const { login, register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    apiRequest<{ accounts: DemoAccount[]; demoPasswordHint: string }>('/auth/demo-accounts')
      .then((res) => {
        setDemoAccounts(res.accounts);
        setDemoPasswordHint(res.demoPasswordHint);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const u = await login(email.trim(), password);
        showToast(`Welcome back, ${u.fullName}!`, 'success');
        navigate(u.role === 'admin' ? '/admin' : u.role === 'business' ? '/business-connect' : '/dashboard');
      } else {
        if (password.length < 8) {
          setError('Password must be at least 8 characters.');
          setSubmitting(false);
          return;
        }
        const u = await register({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          role,
          college: role === 'student' ? college.trim() : undefined,
          businessName: role === 'business' ? businessName.trim() : undefined,
          businessType: role === 'business' ? businessType : undefined,
        });
        showToast(`Account created! Welcome, ${u.fullName}.`, 'success');
        navigate('/profile');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const quickLogin = async (acc: DemoAccount) => {
    setError('');
    setMode('login');
    setEmail(acc.email);
    setPassword(demoPasswordHint);
    setSubmitting(true);
    try {
      const u = await login(acc.email, demoPasswordHint);
      showToast(`Signed in as ${u.fullName} (${acc.label})`, 'success');
      navigate(u.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] dark:bg-[#0B1120]">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <button
          onClick={toggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-[#141E33] dark:text-slate-300"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>

      <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 pb-16 pt-4 sm:px-6 lg:grid-cols-12">
        {/* Form Card */}
        <div className="surface-card p-6 sm:p-8 lg:col-span-7">
          <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1 dark:bg-[#0D1526]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={cn(
                'flex-1 rounded-lg py-2 text-sm font-semibold transition',
                mode === 'login'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#1A2540] dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              )}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={cn(
                'flex-1 rounded-lg py-2 text-sm font-semibold transition',
                mode === 'register'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-[#1A2540] dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
              )}
            >
              Create Account
            </button>
          </div>

          <h1 className="mt-6 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {mode === 'login' ? 'Welcome back' : 'Join Student Freelance Hub'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {mode === 'login'
              ? 'Sign in to access your role-based dashboard and active opportunities.'
              : 'Choose your role to get started with tailored tools and navigation.'}
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <span className="label-text">Account Role *</span>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole('student')}
                      className={cn(
                        'flex items-center gap-3 rounded-xl border p-3.5 text-left transition',
                        role === 'student'
                          ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-500/15'
                          : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60'
                      )}
                    >
                      <GraduationCap className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          Student
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Apply & build portfolio
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('business')}
                      className={cn(
                        'flex items-center gap-3 rounded-xl border p-3.5 text-left transition',
                        role === 'business'
                          ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-500/15'
                          : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60'
                      )}
                    >
                      <Store className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          Business
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Post tasks & hire talent
                        </p>
                      </div>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="label-text">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Kavya Menon"
                    className="input-field"
                  />
                </div>

                {role === 'student' ? (
                  <div>
                    <label className="label-text">College / University</label>
                    <input
                      type="text"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      placeholder="e.g. Anna University, Chennai"
                      className="input-field"
                    />
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label-text">Business / NGO Name *</label>
                      <input
                        type="text"
                        required
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="e.g. Sunrise Bakery"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-text">Organisation Type</label>
                      <select
                        value={businessType}
                        onChange={(e) => setBusinessType(e.target.value)}
                        className="input-field"
                      >
                        <option value="Startup">Startup</option>
                        <option value="Small Shop">Small Shop</option>
                        <option value="Small Business">Small Business</option>
                        <option value="NGO">NGO</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                )}
              </>
            )}

            <div>
              <label className="label-text">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Password *</label>
              <input
                type="password"
                required
                minLength={mode === 'register' ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter your password'}
                className="input-field"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting
                ? mode === 'login'
                  ? 'Signing in...'
                  : 'Creating account...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
            By continuing, you acknowledge this is a demonstration ecosystem with secure scrypt
            password hashing and role-based access control.{' '}
            <Link to="/info" className="text-indigo-600 hover:underline dark:text-indigo-400">
              Learn more
            </Link>
          </p>
        </div>

        {/* Demo Accounts Sidebar */}
        <div className="space-y-4 lg:col-span-5">
          <div className="surface-card p-6">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <Sparkles className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-wider">
                Quick Demo Access
              </span>
            </div>
            <h2 className="mt-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              Explore all 3 user roles immediately
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Click any card below to sign in with preloaded sample data. Demo password:{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {demoPasswordHint}
              </code>
            </p>

            <div className="mt-4 space-y-3">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={submitting}
                  onClick={() => quickLogin(acc)}
                  className="flex w-full items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-left transition hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-700/80 dark:bg-[#0D1526] dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600 shadow-sm dark:bg-[#161F33] dark:text-indigo-400">
                    {acc.role === 'student' && <GraduationCap className="h-4 w-4" />}
                    {acc.role === 'business' && <Store className="h-4 w-4" />}
                    {acc.role === 'admin' && <ShieldCheck className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {acc.label}
                    </p>
                    <p className="truncate text-xs font-medium text-indigo-600 dark:text-indigo-400">
                      {acc.email}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {acc.hint}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
