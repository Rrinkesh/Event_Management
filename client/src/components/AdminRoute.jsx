import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

export default function AdminRoute({ children }) {
  const { firebaseUser, loading } = useAuth();
  const [status, setStatus] = useState('checking'); // checking | authorized | unauthorized

  useEffect(() => {
    if (loading) return;
    if (!firebaseUser) {
      setStatus('unauthorized');
      return;
    }

    let cancelled = false;
    setStatus('checking');
    api.get('/admin/me')
      .then(() => {
        if (!cancelled) setStatus('authorized');
      })
      .catch(() => {
        if (!cancelled) setStatus('unauthorized');
      });

    return () => {
      cancelled = true;
    };
  }, [firebaseUser, loading]);

  if (loading || status === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center text-gray-500">
        Verifying admin access...
      </div>
    );
  }

  if (status !== 'authorized') {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
