import { Link } from 'react-router-dom';
import { Logo } from '../common/Logo';

export function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white dark:border-slate-800 dark:bg-[#0E1627]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              An AI-supported student opportunity ecosystem connecting college learners with real
              freelance projects, local businesses, and official government career pathways.
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Preliminary eligibility checks and sample demonstration records are clearly labelled.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Modules
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/marketplace" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Student Marketplace
                </Link>
              </li>
              <li>
                <Link to="/business-connect" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Local Business Connect
                </Link>
              </li>
              <li>
                <Link to="/govconnect" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  GovConnect
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Sign In / Register
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Resources
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/info#about" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  About
                </Link>
              </li>
              <li>
                <Link to="/info#contact" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/info#help" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                  Help & FAQ
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <span>© 2026 Student Freelance Hub. All rights reserved.</span>
          <span>Built for innovation challenge demonstration · Learn. Prove. Work. Grow.</span>
        </div>
      </div>
    </footer>
  );
}
