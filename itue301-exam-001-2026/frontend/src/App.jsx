import React, { Suspense, lazy, useState, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/LoginPage';
import MyLeavesPage from './pages/MyLeavesPage';
import ApplyLeavePage from './pages/ApplyLeavePage';

// Lazy-load the HR Panel
const HRPanel = lazy(() => import('./pages/HRPanel'));

const AppContent = () => {
  const { token, loading } = useContext(AuthContext);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f8fafc' }}>
        <p style={{ fontSize: '1rem', color: '#64748b', fontWeight: '500' }}>Loading user profiles...</p>
      </div>
    );
  }

  // If NOT logged in, only show the Login route wrapper (no navbar/sidebar layout)
  if (!token) {
    return (
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  // If logged in, show full layout with Navbar, Sidebar, and Main content area
  return (
    <>
      <Navbar toggleSidebar={toggleSidebar} />
      <div className="app-container">
        <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
        <main className="main-content">
          <Suspense fallback={
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <p style={{ color: '#64748b' }}>Loading portal modules...</p>
            </div>
          }>
            <Routes>
              {/* Redirect root to dashboard */}
              <Route path="/" element={<Navigate to="/my-leaves" replace />} />
              
              {/* Protected Employee Routes */}
              <Route
                path="/my-leaves"
                element={
                  <ProtectedRoute>
                    <MyLeavesPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/apply"
                element={
                  <ProtectedRoute allowedRoles={['employee']}>
                    <ApplyLeavePage />
                  </ProtectedRoute>
                }
              />

              {/* Protected HR Admin Route (Lazy Loaded) */}
              <Route
                path="/hr"
                element={
                  <ProtectedRoute allowedRoles={['hr']}>
                    <HRPanel />
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/my-leaves" replace />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
