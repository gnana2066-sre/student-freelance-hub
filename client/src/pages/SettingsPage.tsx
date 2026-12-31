import { useState, useEffect } from 'react';
import { Sun, Moon, Globe, Database, LogOut } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../lib/api';
import { cn } from '../lib/utils';

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user, studentProfile, dataMode, refreshUser, logout } = useAuth();
  const { showToast } = useToast();
  const [portfolioPublic, setPortfolioPublic] = useState(true);

  useEffect(() => {
    if (studentProfile) setPortfolioPublic(studentProfile.portfolioPublic);
  }, [studentProfile]);

  const togglePortfolioVisibility = async () => {
    const next = !portfolioPublic;
    setPortfolioPublic(next);
    try {
      await apiRequest('/profile/student', {
        method: 'PUT',
        body: JSON.stringify({ portfolioPublic: next }),
      });
      await refreshUser();
      showToast(
        next ? 'Public portfolio sharing enabled.' : 'Portfolio set to private.',
        'success'
      );
    } catch (err) {
      setPortfolioPublic(!next);
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage appearance, privacy preferences, and environment diagnostics.
        </p>
      </div>

      {/* Theme */}
      <div className="surface-card p-6">
        <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Appearance
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Your selected theme is saved locally and persists across page refreshes.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 max-w-sm">
          <button
            onClick={() => setTheme('light')}
            className={cn(
              'flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition',
              theme === 'light'
                ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
            )}
          >
            <Sun className="h-4 w-4" />
            Light Mode
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={cn(
              'flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition',
              theme === 'dark'
                ? 'border-indigo-400 bg-indigo-500/15 text-indigo-300'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
            )}
          >
            <Moon className="h-4 w-4" />
            Dark Mode
          </button>
        </div>
      </div>

      {/* Portfolio privacy (Student) */}
      {user?.role === 'student' && (
        <div className="surface-card flex items-center justify-between gap-4 p-6">
          <div>
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
              <Globe className="h-4 w-4 text-indigo-500" />
              Public Portfolio Link
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Allow local businesses and recruiters to view your showcase at{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 dark:bg-slate-800">
                /p/{user.username}
              </code>
              . Private details (email, age, district) are never exposed.
            </p>
          </div>
          <button
            onClick={togglePortfolioVisibility}
            className={cn(
              'relative h-6 w-11 shrink-0 rounded-full transition',
              portfolioPublic ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
            )}
            aria-label="Toggle public portfolio visibility"
          >
            <span
              className={cn(
                'block h-5 w-5 transform rounded-full bg-white shadow transition',
                portfolioPublic ? 'translate-x-5' : 'translate-x-0.5'
              )}
            />
          </button>
        </div>
      )}

      {/* System Status */}
      <div className="surface-card p-6">
        <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
          <Database className="h-4 w-4 text-indigo-500" />
          Storage & API Mode
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Active database mode:{' '}
          <strong className="capitalize">
            {dataMode === 'postgres' ? 'PostgreSQL (Production)' : 'Demonstration Mode (Local JSON Store)'}
          </strong>
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          To switch to PostgreSQL, configure <code>DATABASE_URL</code> in <code>.env</code> and
          execute <code>server/db/schema.sql</code>.
        </p>
      </div>

      {user && (
        <div className="surface-card flex items-center justify-between p-6">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Session
            </h2>
            <p className="text-xs text-slate-500">Signed in as {user.email}</p>
          </div>
          <button onClick={logout} className="btn-danger py-2 text-xs">
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
