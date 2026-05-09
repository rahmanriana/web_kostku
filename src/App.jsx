import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';

import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Explore from './pages/Explore';
import KostDetail from './pages/KostDetail';
import Favorites from './pages/Favorites';
import Profile from './pages/Profile';
import AddKost from './pages/AddKost';
import OwnerDashboard from './pages/OwnerDashboard';

const ProtectedRoute = ({ children, requireOwner = false }) => {
  const { isAuthenticated, loading, isOwner } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireOwner && !isOwner) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AppRouter = () => {
  const { isAuthenticated, isOwner } = useAuth();

  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/login" element={
          isAuthenticated ? <Navigate to={isOwner ? "/dashboard" : "/"} replace /> : <Login />
        } />

        <Route path="/register" element={
          isAuthenticated ? <Navigate to={isOwner ? "/dashboard" : "/"} replace /> : <Register />
        } />

        <Route path="/" element={
          isAuthenticated && isOwner ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          )
        } />

        <Route path="/explore" element={
          <ProtectedRoute>
            <Explore />
          </ProtectedRoute>
        } />

        <Route path="/kost/:id" element={
          <ProtectedRoute>
            <KostDetail />
          </ProtectedRoute>
        } />

        <Route path="/favorites" element={
          <ProtectedRoute>
            <Favorites />
          </ProtectedRoute>
        } />

        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />

        <Route path="/dashboard" element={
          <ProtectedRoute requireOwner>
            <OwnerDashboard />
          </ProtectedRoute>
        } />

        <Route path="/add-kost" element={
          <ProtectedRoute requireOwner>
            <AddKost />
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppRouter />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            style: { background: '#22c55e' }
          },
          error: {
            style: { background: '#ef4444' }
          }
        }}
      />
    </AuthProvider>
  );
}

export default App;
