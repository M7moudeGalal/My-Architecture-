import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Toast } from '@/components/ui/Toast';
import { CustomCursor } from '@/components/ui/CustomCursor';
import { useToastStore } from '@/store/toastStore';
import { useTheme } from '@/hooks/useTheme';
import { LandingPage } from '@/pages/Landing/LandingPage';
import { CreateArchitecturePage } from '@/pages/CreateArchitecture/CreateArchitecturePage';
import { ArchitecturePage } from '@/pages/Architecture/ArchitecturePage';
import { GenoAIPage } from '@/pages/GenoAI/GenoAIPage';
import { FreeWorkspacePage } from '@/pages/FreeWorkspace/FreeWorkspacePage';
import { TutorialPage } from '@/pages/Tutorial/TutorialPage';

function AppContent() {
  useTheme();
  const location = useLocation();
  const { toasts, dismissToast } = useToastStore();

  const isWorkspace =
    location.pathname.startsWith('/architecture') ||
    location.pathname.startsWith('/free-workspace');

  return (
    <div className="min-h-screen bg-surface text-content-primary flex flex-col transition-colors duration-300">
      <CustomCursor />
      <Navbar />

      <main className="flex-1 flex flex-col">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/geno-ai" element={<GenoAIPage />} />
          <Route path="/create" element={<CreateArchitecturePage />} />
          <Route path="/architecture" element={<ArchitecturePage />} />
          <Route path="/free-workspace" element={<FreeWorkspacePage />} />
          <Route path="/tutorial" element={<TutorialPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isWorkspace && <Footer />}

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
