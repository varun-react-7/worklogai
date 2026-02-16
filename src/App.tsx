import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'sonner';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Admin from './pages/Admin';
import Settings from './pages/Settings';
import Navbar from './components/layout/Navbar';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import { PageTransition } from './components/layout/PageTransition';

const LoadingScreen = () => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="h-screen w-full flex items-center justify-center bg-background"
  >
    <Loader2 className="h-10 w-10 animate-spin text-primary" />
  </motion.div>
);

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, loading } = useAuth();
  
  if (loading) return null; // Let the parent LoadingScreen handle initial load
  
  return session ? children : <Navigate to="/login" replace />;
};


function AppContent() {
  const location = useLocation();
  const { session, loading } = useAuth();
  const isLoginPage = location.pathname === '/login';

  return (
    <>
      <Toaster position="top-right" theme="system" richColors />
      <AnimatePresence mode="wait">
        {loading ? (
          <LoadingScreen key="loading" />
        ) : (
          <motion.div 
            key="app-content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
            {!isLoginPage && session && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }} 
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="sticky top-0 z-50"
              >
                <Navbar />
              </motion.div>
            )}
            <main className={!isLoginPage && session ? "container mx-auto px-4 py-8" : ""}>
              <AnimatePresence mode="wait">
                <Routes location={location} key={location.pathname}>
                  <Route path="/login" element={
                    <PageTransition>
                      <Login />
                    </PageTransition>
                  } />
                  <Route path="/" element={
                    <PrivateRoute>
                      <PageTransition>
                        <Dashboard />
                      </PageTransition>
                    </PrivateRoute>
                  } />
                  <Route path="/history" element={
                    <PrivateRoute>
                      <PageTransition>
                        <History />
                      </PageTransition>
                    </PrivateRoute>
                  } />
                  <Route path="/admin" element={
                    <PrivateRoute>
                      <PageTransition>
                        <Admin />
                      </PageTransition>
                    </PrivateRoute>
                  } />
                  <Route path="/settings" element={
                    <PrivateRoute>
                      <PageTransition>
                        <Settings />
                      </PageTransition>
                    </PrivateRoute>
                  } />
                </Routes>
              </AnimatePresence>
            </main>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}
