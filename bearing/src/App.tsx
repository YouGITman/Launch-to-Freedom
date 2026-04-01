import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AppLayout } from './components/layout/AppLayout';
import { Onboarding } from './pages/Onboarding';
import { Compass } from './pages/Compass';
import { Domains } from './pages/Domains';
import { DomainDetail } from './pages/DomainDetail';
import { Projects } from './pages/Projects';
import { ProjectDetail } from './pages/ProjectDetail';
import { DailyFlow } from './pages/DailyFlow';
import { QuickCapture } from './pages/QuickCapture';
import { Vault } from './pages/Vault';
import { Reflect } from './pages/Reflect';
import { Settings } from './pages/Settings';
import { useUserStore } from './stores/userStore';
import { useSettingsStore } from './stores/settingsStore';
import { useDomainStore } from './stores/domainStore';
import { useTaskStore } from './stores/taskStore';
import { useProjectStore } from './stores/projectStore';
import { useGoalStore } from './stores/goalStore';
import { useCaptureStore } from './stores/captureStore';
import { useTheme } from './hooks/useTheme';

function AppContent() {
  const profile = useUserStore((s) => s.profile);

  // Initialise theme
  useTheme();

  if (!profile.onboarded) {
    return <Onboarding />;
  }

  return (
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
