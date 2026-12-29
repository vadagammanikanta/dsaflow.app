import React, { useState, useEffect, lazy, Suspense, Component } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Header from './components/Layout/Header';
import Navbar from './components/Layout/Navbar';
import CommandPalette from './components/Layout/CommandPalette';
import StuckDrawer from './components/Learning/StuckDrawer';
import Dashboard from './components/Learning/Dashboard';
import Roadmap from './components/Learning/Roadmap';
import LearningHub from './components/Learning/LearningHub';
import AuthGate from './components/Auth/AuthGate';
import PaywallGate from './components/Auth/PaywallGate';
import { TermsPage, PrivacyPage } from './components/Support/LegalPages';
import './index.css';
import './styles/components.css';
import './styles/ai.css';
import './styles/powerup.css';
import './styles/landing.css';

const Arena = lazy(() => import('./components/Arena/Arena'));
const WebIDE = lazy(() => import('./components/IDE/WebIDE'));
const Visualizer = lazy(() => import('./components/Visualizer/Visualizer'));
const MockQuiz = lazy(() => import('./components/Quiz/MockQuiz'));
const Platforms = lazy(() => import('./components/Platforms/Platforms'));
const Support = lazy(() => import('./components/Support/Support'));
const DsaFlowAI = lazy(() => import('./components/AI/DsaFlowAI'));
const AdminDashboard = lazy(() => import('./components/Admin/AdminDashboard'));
const Patterns = lazy(() => import('./components/Patterns/Patterns'));
const StudyPlanner = lazy(() => import('./components/Learning/StudyPlanner'));
const Leaderboard = lazy(() => import('./components/Learning/Leaderboard'));
const Duels = lazy(() => import('./components/Learning/Duels'));
const PatternSpeedrun = lazy(() => import('./components/Learning/PatternSpeedrun'));
const ComplexityBattle = lazy(() => import('./components/Visualizer/ComplexityBattle'));
const PlacementTest = lazy(() => import('./components/Learning/PlacementTest'));
const RevisionJournal = lazy(() => import('./components/Learning/RevisionJournal'));
const PredictStepper = lazy(() => import('./components/Visualizer/PredictStepper'));
const TimedMockRound = lazy(() => import('./components/Learning/TimedMockRound'));
const Profile = lazy(() => import('./components/Profile/Profile'));

class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div style={{ maxWidth: '520px', margin: '64px auto', padding: '28px', borderRadius: '18px', background: 'var(--bg-card)', border: '1px solid var(--border-card)', textAlign: 'center', display: 'grid', gap: '12px' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-primary)' }}>Something interrupted this view</h2>
        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          {this.state.message}
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', marginTop: '4px' }}>
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
            Reload App
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              this.setState({ hasError: false, message: '' });
              window.location.assign('/');
            }}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }
}

const PageLoader = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--text-muted)', flexDirection: 'column', gap: '12px' }}>
    <div style={{ width: '32px', height: '32px', border: '3px solid var(--border-glass)', borderTop: '3px solid var(--accent-purple)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
    <span style={{ fontSize: '0.85rem' }}>Loading...</span>
  </div>
);

const QUOTES = [
  { text: 'An algorithm must be seen to be believed.', author: 'Donald Knuth' },
  { text: 'First, solve the problem. Then, write the code.', author: 'John Johnson' },
  { text: 'Data structures + algorithms = programs. Master both.', author: 'Niklaus Wirth' },
  { text: 'Debugging is twice as hard as writing the code in the first place.', author: 'Brian Kernighan' },
  { text: 'Consistency beats talent every single time. Code daily.', author: 'dsaflow.app' },
  { text: 'Clean code always looks like it was written by someone who cares.', author: 'Robert C. Martin' },
  { text: 'DP is just recursion with a memory. So is learning.', author: 'dsaflow.app' },
  { text: 'Binary search cuts problems in half. So does asking the right question.', author: 'dsaflow.app' },
];

function QuotesTicker() {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setQuoteIdx(prev => (prev + 1) % QUOTES.length);
        setFade(true);
      }, 400);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const activeQuote = QUOTES[quoteIdx];
  return (
    <div className="quotes-ticker" id="quotes-ticker" style={{ display: 'block' }}>
      <div className="quotes-ticker-inner">
        <span className="quote-icon">💡</span>
        <div
          className="quote-slide-wrapper"
          style={{
            opacity: fade ? 1 : 0,
            transition: 'opacity 0.4s ease, transform 0.4s ease',
            transform: fade ? 'translateY(0)' : 'translateY(-6px)',
          }}
        >
          <p className="quote-text">&ldquo;{activeQuote.text}&rdquo;</p>
          <p className="quote-author">— {activeQuote.author}</p>
        </div>
      </div>
    </div>
  );
}

function AppLayout() {
  const { user, trial, loading } = useAuth();
  const location = useLocation();
  const isFlushRoute = location.pathname === '/ai' || location.pathname === '/admin-dsa-secret';
  const [cmdOpen, setCmdOpen] = useState(false);
  const [stuckOpen, setStuckOpen] = useState(false);
  const [stuckProblemId, setStuckProblemId] = useState(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((open) => !open);
      }
    };
    const onOpenCmd = () => setCmdOpen(true);
    const onOpenStuck = (e) => {
      setStuckProblemId(e?.detail?.problemId || null);
      setStuckOpen(true);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('dsaflow:open-cmdk', onOpenCmd);
    window.addEventListener('dsaflow:open-stuck', onOpenStuck);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('dsaflow:open-cmdk', onOpenCmd);
      window.removeEventListener('dsaflow:open-stuck', onOpenStuck);
    };
  }, []);

  if (location.pathname === '/terms') return <TermsPage />;
  if (location.pathname === '/privacy') return <PrivacyPage />;
  if (location.pathname === '/admin-dsa-secret') {
    return (
      <RouteErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <AdminDashboard />
        </Suspense>
      </RouteErrorBoundary>
    );
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', color: 'white', background: '#070810' }}>
        Loading...
      </div>
    );
  }

  if (!user) return <AuthGate />;
  if (trial && !trial.hasAccess) return <PaywallGate />;

  return (
    <>
      <div className="background-glow"></div>
      <div className="app-container">
        <Header />
        <Navbar />
        <main className={`main-content ${isFlushRoute ? 'main-content--flush' : ''}`} style={{ position: 'relative' }}>
          <RouteErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/roadmap" element={<Roadmap />} />
              <Route path="/learn" element={<LearningHub />} />
              <Route path="/arena" element={<Arena />} />
              <Route path="/ide" element={<WebIDE />} />
              <Route path="/visualizer" element={<Visualizer />} />
              <Route path="/platforms" element={<Platforms />} />
              <Route path="/quiz" element={<MockQuiz />} />
              <Route path="/ai" element={<DsaFlowAI />} />
              <Route path="/support" element={<Support />} />
              <Route path="/patterns" element={<Patterns />} />
              <Route path="/planner" element={<StudyPlanner />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/duels" element={<Duels />} />
              <Route path="/speedrun" element={<PatternSpeedrun />} />
              <Route path="/battle" element={<ComplexityBattle />} />
              <Route path="/placement" element={<PlacementTest />} />
              <Route path="/revisions" element={<RevisionJournal />} />
              <Route path="/step-through" element={<PredictStepper />} />
              <Route path="/mock-round" element={<TimedMockRound />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/admin-dsa-secret" element={<AdminDashboard />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          </RouteErrorBoundary>
        </main>
      </div>
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
      <StuckDrawer open={stuckOpen} initialProblemId={stuckProblemId} onClose={() => setStuckOpen(false)} />
      <QuotesTicker />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <Router>
          <AppLayout />
        </Router>
      </AppProvider>
    </AuthProvider>
  );
}

export default App;
