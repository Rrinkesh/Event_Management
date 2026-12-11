import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { firebaseUser, org, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-gray-500">
        Loading...
      </div>
    );
  }

  if (!firebaseUser) return <Navigate to="/login" replace />;

  // Logged in but no org profile yet: they must finish sign-up
  if (!org) return <Navigate to="/signup" replace />;

  return children;
}
