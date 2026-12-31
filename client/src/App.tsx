import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { AppShell } from './components/layout/AppShell';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { ProjectDetailsPage } from './pages/ProjectDetailsPage';
import { LocalBusinessPage } from './pages/LocalBusinessPage';
import { GovConnectPage } from './pages/GovConnectPage';
import { GovOpportunityDetailsPage } from './pages/GovOpportunityDetailsPage';
import { MyApplicationsPage } from './pages/MyApplicationsPage';
import { MyProjectsPage } from './pages/MyProjectsPage';
import { MyPortfolioPage } from './pages/MyPortfolioPage';
import { PublicPortfolioPage } from './pages/PublicPortfolioPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminPage } from './pages/AdminPage';
import { AboutContactHelpPage } from './pages/AboutContactHelpPage';

function WithShell({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public standalone pages */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/info" element={<AboutContactHelpPage />} />
              <Route path="/p/:username" element={<PublicPortfolioPage />} />

              {/* Workspace pages with Sidebar + Topbar */}
              <Route path="/dashboard" element={<WithShell><DashboardPage /></WithShell>} />
              <Route path="/marketplace" element={<WithShell><MarketplacePage /></WithShell>} />
              <Route path="/projects/:id" element={<WithShell><ProjectDetailsPage /></WithShell>} />
              <Route path="/business-connect" element={<WithShell><LocalBusinessPage /></WithShell>} />
              <Route path="/govconnect" element={<WithShell><GovConnectPage /></WithShell>} />
              <Route path="/govconnect/:id" element={<WithShell><GovOpportunityDetailsPage /></WithShell>} />
              <Route path="/my-applications" element={<WithShell><MyApplicationsPage /></WithShell>} />
              <Route path="/my-projects" element={<WithShell><MyProjectsPage /></WithShell>} />
              <Route path="/my-portfolio" element={<WithShell><MyPortfolioPage /></WithShell>} />
              <Route path="/profile" element={<WithShell><ProfilePage /></WithShell>} />
              <Route path="/settings" element={<WithShell><SettingsPage /></WithShell>} />
              <Route path="/admin" element={<WithShell><AdminPage /></WithShell>} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
