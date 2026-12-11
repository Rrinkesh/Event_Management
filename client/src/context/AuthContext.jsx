import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import api from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [org, setOrg] = useState(null);
  const [needsRegistration, setNeedsRegistration] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(true);

  // Loads the organization profile from our backend
  const loadProfile = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      setOrg(data.data);
      setNeedsRegistration(false);
      setAuthError('');
    } catch (err) {
      setOrg(null);
      if (err.response?.status === 404) {
        // Firebase account exists, but no organization profile yet
        setNeedsRegistration(true);
        setAuthError('');
      } else if (err.response?.status === 403) {
        // Deactivated by the admin
        setAuthError(err.response.data?.message || 'This account has been deactivated');
        setNeedsRegistration(false);
        await signOut(auth);
      }
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await loadProfile();
      } else {
        setOrg(null);
        setNeedsRegistration(false);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, [loadProfile]);

  const logout = () => {
    setAuthError('');
    return signOut(auth);
  };

  const value = {
    firebaseUser,
    org,
    needsRegistration,
    authError,
    loading,
    refreshProfile: loadProfile,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
