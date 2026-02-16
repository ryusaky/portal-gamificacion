import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, BookOpen, Trophy, Award, Menu, X, LogOut, Shield } from 'lucide-react';
import { saveToken, getToken, removeToken, getCourses, getUserAchievements, getUserProgress } from './utils/api';
import Login from './components/Login';
import Register from './components/Register';
import VerifyEmail from './components/VerifyEmail';
import Dashboard from './components/Dashboard';
import CourseList from './components/CourseList';
import CourseViewer from './components/CourseViewer';
import Quiz from './components/Quiz';
import Leaderboard from './components/Leaderboard';
import AchievementBadge from './components/AchievementBadge';
import AdminDashboard from './components/AdminDashboard';

function App() {
  const [user, setUser] = useState(null);
  const [authView, setAuthView] = useState('login');
  const [verificationToken, setVerificationToken] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Datos dinámicos del backend
  const [courses, setCourses] = useState([]);
  const [userProgress, setUserProgress] = useState({});
  const [unlockedAchievements, setUnlockedAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load data from backend
  const loadAppData = async () => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const [coursesData, achievementsData, progressData] = await Promise.all([
        getCourses(),
        getUserAchievements(),
        getUserProgress()
      ]);
      setCourses(coursesData.courses || []);
      setUnlockedAchievements(achievementsData.achievements || []);
      setUserProgress(progressData.progress || {});
    } catch (error) {
      console.error('Error loading app data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Check authentication on mount
  useEffect(() => {
    const token = getToken();
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({
          id: payload.userId,
          username: payload.username,
          email: payload.email,
          role: payload.role
        });
        loadAppData();
      } catch (error) {
        removeToken();
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const handleLoginSuccess = (userData, token) => {
    saveToken(token);
    setUser(userData);
    loadAppData();
    setCurrentView('dashboard');
  };

  // ... (mismos handlers de navegación: logout, selectCourse, etc.)
  const handleLogout = () => {
    removeToken();
    setUser(null);
    setAuthView('login');
    setCurrentView('dashboard');
    setSelectedCourse(null);
    setSelectedModule(null);
    setShowQuiz(false);
  };

  const handleSelectCourse = (course) => {
    setSelectedCourse(course);
    setCurrentView('modules');
  };

  const handleSelectModule = (module) => {
    setSelectedModule(module);
    setCurrentView('viewer');
    setShowQuiz(false);
  };

  const handleStartQuiz = () => {
    setShowQuiz(true);
  };

  const handleQuizComplete = () => {
    loadAppData(); // Recargar logros tras el quiz
    setCurrentView('leaderboard');
  };

  const handleBackToCourses = () => {
    setSelectedCourse(null);
    setSelectedModule(null);
    setShowQuiz(false);
    setCurrentView('courses');
  };

  const handleBackToModules = () => {
    setSelectedModule(null);
    setShowQuiz(false);
    setCurrentView('modules');
  };

  const navigate = (view) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
  };

  if (loading && user) {
    return (
      <div className="flex-center" style={{ height: '100vh', flexDirection: 'column', gap: '1rem' }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        >
          <Trophy size={48} color="var(--primary)" />
        </motion.div>
        <p>Cargando tu progreso...</p>
      </div>
    );
  }

  // Auth views
  if (!user) {
    if (authView === 'register') return <Register onRegisterSuccess={() => setAuthView('login')} onSwitchToLogin={() => setAuthView('login')} />;
    return <Login onLoginSuccess={handleLoginSuccess} onSwitchToRegister={() => setAuthView('register')} />;
  }

  const navItems = [
    { id: 'dashboard', label: 'Inicio', icon: Home },
    { id: 'courses', label: 'Cursos', icon: BookOpen },
    { id: 'leaderboard', label: 'Ranking', icon: Trophy },
    { id: 'achievements', label: 'Logros', icon: Award }
  ];

  if (user && (user.role === 'admin' || user.role === 'auditor')) {
    navItems.push({ id: 'admin', label: 'Administración', icon: Shield });
  }

  return (
    <div style={{ minHeight: '100vh' }}>
      <nav className="glass-card" style={{ position: 'sticky', top: 0, zIndex: 100, borderRadius: 0, border: 'none', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div className="container">
          <div className="flex-between">
            <div className="flex" style={{ alignItems: 'center', gap: '1rem' }}>
              <Trophy size={32} style={{ color: '#ffd700' }} />
              <div>
                <h3 style={{ marginBottom: '0.25rem' }}>Capacitación</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 0 }}>{user.username}</p>
              </div>
            </div>

            <div className="flex" style={{ gap: '0.5rem', display: 'none' }} id="desktop-nav">
              {navItems.map(item => (
                <button key={item.id} className={currentView === item.id ? 'btn btn-primary' : 'btn btn-secondary'} onClick={() => navigate(item.id)}>
                  <item.icon size={20} style={{ marginRight: '0.5rem' }} />
                  {item.label}
                </button>
              ))}
              <button className="btn btn-secondary" onClick={handleLogout}><LogOut size={20} style={{ marginRight: '0.5rem' }} />Salir</button>
            </div>

            <button className="btn btn-secondary" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} id="mobile-menu-btn">
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      <div style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
        <AnimatePresence mode="wait">
          {currentView === 'dashboard' && <Dashboard user={user} onNavigate={navigate} />}

          {currentView === 'courses' && (
            <CourseList courses={courses} progress={userProgress} onSelectCourse={handleSelectCourse} />
          )}

          {currentView === 'modules' && selectedCourse && (
            <div className="container">
              <button className="btn btn-secondary mb-3" onClick={handleBackToCourses}>← Volver a Cursos</button>
              <div className="glass-card mb-4" style={{ background: `linear-gradient(135deg, ${selectedCourse.color}20, transparent)` }}>
                <h1 className="mb-2">{selectedCourse.title}</h1>
                <p style={{ color: 'var(--text-secondary)' }}>{selectedCourse.description}</p>
              </div>
              <div className="grid grid-2">
                {selectedCourse.modules.map((module) => {
                  const isCompleted = userProgress[selectedCourse.id]?.[module.id]?.completed;
                  return (
                    <div
                      key={module.id}
                      className={`glass-card clickable ${isCompleted ? 'completed-module' : ''}`}
                      onClick={() => handleSelectModule(module)}
                      style={{ borderLeft: `4px solid ${isCompleted ? '#00f2fe' : selectedCourse.color}` }}
                    >
                      <div className="flex-between">
                        <h3>{module.title}</h3>
                        {isCompleted && <CheckCircle color="#00f2fe" size={24} />}
                      </div>
                      <p className="mt-2" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        {isCompleted ? 'Módulo completado ✓' : 'Pendiente de completar'}
                      </p>
                      <button className={`btn ${isCompleted ? 'btn-secondary' : 'btn-primary'} mt-3`} style={{ width: '100%' }}>
                        {isCompleted ? 'Repasar Módulo' : 'Comenzar →'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {currentView === 'viewer' && selectedModule && !showQuiz && (
            <CourseViewer course={selectedCourse} module={selectedModule} onBack={handleBackToModules} onStartQuiz={handleStartQuiz} />
          )}

          {currentView === 'viewer' && selectedModule && showQuiz && (
            <Quiz user={user} course={selectedCourse} module={selectedModule} onBack={handleBackToModules} onComplete={handleQuizComplete} />
          )}

          {currentView === 'leaderboard' && <Leaderboard user={user} />}

          {currentView === 'achievements' && (
            <div className="container">
              <h1>Tus Logros</h1>
              <p className="mb-4">Desbloquea insignias completando capacitaciones</p>
              <div className="grid grid-3">
                {unlockedAchievements.map((achievement) => (
                  <AchievementBadge key={achievement.id} achievement={achievement} unlocked={true} />
                ))}
              </div>
            </div>
          )}

          {currentView === 'admin' && <AdminDashboard onDataRefresh={loadAppData} />}
        </AnimatePresence>
      </div>
      <style>{`
        @media (min-width: 768px) { #desktop-nav { display: flex !important; } #mobile-menu-btn { display: none !important; } }
        .clickable:hover { transform: translateY(-5px); transition: transform 0.2s; }
      `}</style>
    </div>
  );
}

export default App;
