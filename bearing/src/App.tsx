import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState, lazy, Suspense } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AppLayout } from './components/layout/AppLayout';
import { Onboarding } from './pages/Onboarding';
import { useUserStore } from './stores/userStore';
import { useSettingsStore } from './stores/settingsStore';
import { useDomainStore } from './stores/domainStore';
import { useTaskStore } from './stores/taskStore';
import { useProjectStore } from './stores/projectStore';
import { useGoalStore } from './stores/goalStore';
import { useCaptureStore } from './stores/captureStore';
import { useTheme } from './hooks/useTheme';

// Lazy load pages for code splitting
const Compass = lazy(() => import('./pages/Compass').then((m) => ({ default: m.Compass })));
const Domains = lazy(() => import('./pages/Domains').then((m) => ({ default: m.Domains })));
const DomainDetail = lazy(() => import('./pages/DomainDetail').then((m) => ({ default: m.DomainDetail })));
const Projects = lazy(() => import('./pages/Projects').then((m) => ({ default: m.Projects })));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail').then((m) => ({ default: m.ProjectDetail })));
const DailyFlow = lazy(() => import('./pages/DailyFlow').then((m) => ({ default: m.DailyFlow })));
const QuickCapture = lazy(() => import('./pages/QuickCapture').then((m) => ({ default: m.QuickCapture })));
const Vault = lazy(() => import('./pages/Vault').then((m) => ({ default: m.Vault })));
const Reflect = lazy(() => import('./pages/Reflect').then((m) => ({ default: m.Reflect })));
const Settings = lazy(() => import('./pages/Settings').then((m) => ({ default: m.Settings })));

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="w-8 h-8 skeleton rounded-full" />
    </div>
  );
}

function AppContent() {
  const profile = useUserStore((s) => s.profile);

  // Initialise theme
  useTheme();

  if (!profile.onboarded) {
    return <Onboarding />;
  }

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Compass />} />
          <Route path="/domains" element={<Domains />} />
          <Route path="/domains/:id" element={<DomainDetail />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/today" element={<DailyFlow />} />
          <Route path="/capture" element={<QuickCapture />} />
          <Route path="/vault" element={<Vault />} />
          <Route path="/reflect" element={<Reflect />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  const loadProfile = useUserStore((s) => s.loadProfile);
  const loadSettings = useSettingsStore((s) => s.loadSettings);
  const loadDomains = useDomainStore((s) => s.loadDomains);
  const loadTasks = useTaskStore((s) => s.loadTasks);
  const loadProjects = useProjectStore((s) => s.loadProjects);
  const loadGoals = useGoalStore((s) => s.loadGoals);
  const loadCaptures = useCaptureStore((s) => s.loadCaptures);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadProfile();
    loadSettings();
    loadDomains();
    loadTasks();
    loadProjects();
    loadGoals();
    loadCaptures();
    setReady(true);
  }, [loadProfile, loadSettings, loadDomains, loadTasks, loadProjects, loadGoals, loadCaptures]);

  if (!ready) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="w-8 h-8 skeleton rounded-full" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <AnimatePresence mode="wait">
        <AppContent />
      </AnimatePresence>
    </BrowserRouter>
  );
}
