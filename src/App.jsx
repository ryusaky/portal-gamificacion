import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, BookOpen, Trophy, Award, Menu, X, LogOut, Shield } from 'lucide-react';
import coursesData from './data/courses.json';
import { saveToken, getToken, removeToken } from './utils/api';
import { getAchievements } from './utils/storage';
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
  const [authView, setAuthView] = useState('login'); // 'login', 'register', 'verify'
  const [verificationToken, setVerificationToken] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Check for verification token in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    if (token) {
      setVerificationToken(token);
      setAuthView('verify');
      // Clear URL parameters
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Check authentication on mount
  useEffect(() => {
    const token = getToken();
    if (token) {
      // In a real app, you would validate the token with the backend
      // For now, we'll just check if it exists
      // You could decode the JWT to get user info
      try {
        // Simple JWT decode (not secure, just for demo)
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({
          id: payload.userId,
          username: payload.username,
          email: payload.email,
          role: payload.role
        });
      } catch (error) {
        // Invalid token, clear it
        removeToken();
      }
    }
  }, []);

  const handleLoginSuccess = (userData, token) => {
    saveToken(token);
    setUser(userData);
    setCurrentView('dashboard');
  };

  const handleRegisterSuccess = () => {
    // After registration, switch to login
    setAuthView('login');
  };

  const handleVerified = () => {
    setAuthView('login');
    setVerificationToken(null);
  };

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

  // Show email verification screen
  if (authView === 'verify' && verificationToken) {
    return (
      <VerifyEmail
        token={verificationToken}
        onVerified={handleVerified}
      />
    );
  }

  // Show authentication screens if not logged in
  if (!user) {
    if (authView === 'register') {
      return (
        <Register
          onRegisterSuccess={handleRegisterSuccess}
          onSwitchToLogin={() => setAuthView('login')}
        />
      );
    }

    return (
      <Login
        onLoginSuccess={handleLoginSuccess}
        onSwitchToRegister={() => setAuthView('register')}
      />
    );
  }

  // Main App with Navigation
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
      {/* Navigation Bar */}
      <nav
        className="glass-card"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          borderRadius: 0,
          borderLeft: 'none',
          borderRight: 'none',
          borderTop: 'none'
        }}
      >
        <div className="container">
          <div className="flex-between">
            <div className="flex" style={{ alignItems: 'center', gap: '1rem' }}>
              <Trophy size={32} style={{ color: '#ffd700' }} />
              <div>
                <h3 style={{ marginBottom: '0.25rem' }}>Capacitación</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 0 }}>
                  {user.username}
                </p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="flex" style={{ gap: '0.5rem', display: 'none' }} id="desktop-nav">
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    className={isActive ? 'btn btn-primary' : 'btn btn-secondary'}
                    onClick={() => navigate(item.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                  >
                    <Icon size={20} />
                    {item.label}
                  </button>
                );
              })}
              <button
                className="btn btn-secondary"
                onClick={handleLogout}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                title="Cerrar sesión"
              >
                <LogOut size={20} />
                Salir
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="btn btn-secondary"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              id="mobile-menu-btn"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Mobile Navigation */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                style={{ overflow: 'hidden', marginTop: '1rem' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {navItems.map(item => {
                    const Icon = item.icon;
                    const isActive = currentView === item.id;
                    return (
                      <button
                        key={item.id}
                        className={isActive ? 'btn btn-primary' : 'btn btn-secondary'}
                        onClick={() => navigate(item.id)}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}
                      >
                        <Icon size={20} />
                        {item.label}
                      </button>
                    );
                  })}
                  <button
                    className="btn btn-secondary"
                    onClick={handleLogout}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}
                  >
                    <LogOut size={20} />
                    Cerrar Sesión
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>

      {/* Main Content */}
      <div style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
        <AnimatePresence mode="wait">
          {currentView === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Dashboard user={user} onNavigate={navigate} />
            </motion.div>
          )}

          {currentView === 'courses' && (
            <motion.div
              key="courses"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <CourseList
                courses={coursesData.courses}
                onSelectCourse={handleSelectCourse}
              />
            </motion.div>
          )}

          {currentView === 'modules' && selectedCourse && (
            <motion.div
              key="modules"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="container">
                <button
                  className="btn btn-secondary mb-3"
                  onClick={handleBackToCourses}
                >
                  ← Volver a Cursos
                </button>

                <div className="glass-card mb-4">
                  <h1 className="mb-2">{selectedCourse.title}</h1>
                  <p>{selectedCourse.description}</p>
                </div>

                <div className="grid grid-2">
                  {selectedCourse.modules.map((module, index) => (
                    <motion.div
                      key={module.id}
                      className="glass-card"
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleSelectModule(module)}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                    >
                      <h3 className="mb-2">{module.title}</h3>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        {module.lessons.length} {module.lessons.length === 1 ? 'lección' : 'lecciones'}
                      </p>
                      <button className="btn btn-primary mt-2" style={{ width: '100%' }}>
                        Comenzar →
                      </button>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {currentView === 'viewer' && selectedModule && !showQuiz && (
            <motion.div
              key="viewer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <CourseViewer
                course={selectedCourse}
                module={selectedModule}
                onBack={handleBackToModules}
                onStartQuiz={handleStartQuiz}
              />
            </motion.div>
          )}

          {currentView === 'viewer' && selectedModule && showQuiz && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Quiz
                user={user}
                course={selectedCourse}
                module={selectedModule}
                onBack={handleBackToModules}
                onComplete={handleQuizComplete}
              />
            </motion.div>
          )}

          {currentView === 'leaderboard' && (
            <motion.div
              key="leaderboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Leaderboard user={user} />
            </motion.div>
          )}

          {currentView === 'achievements' && (
            <motion.div
              key="achievements"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="container">
                <h1 className="mb-2">Tus Logros</h1>
                <p className="mb-4">Desbloquea insignias completando capacitaciones</p>

                <div className="grid grid-3">
                  {coursesData.achievements.map((achievement, index) => {
                    const unlockedAchievements = getAchievements();
                    const isUnlocked = unlockedAchievements.includes(achievement.id);

                    return (
                      <motion.div
                        key={achievement.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <AchievementBadge
                          achievement={achievement}
                          unlocked={isUnlocked}
                        />
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {currentView === 'admin' && (
            <motion.div
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <AdminDashboard />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Responsive CSS */}
      <style>{`
        @media (min-width: 768px) {
          #desktop-nav {
            display: flex !important;
          }
          #mobile-menu-btn {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}

export default App;
