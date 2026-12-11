import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { buttonPrimary, inputClass } from '../lib/ui';
import FormField from '../components/FormField';
import ErrorAlert from '../components/ErrorAlert';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const navigate = useNavigate();
  const { org, needsRegistration, authError, loading: authLoading } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!authLoading && org) return <Navigate to="/dashboard" replace />;
  if (!authLoading && needsRegistration) return <Navigate to="/signup" replace />;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: undefined }));
  };

  function validate() {
    const e = {};
    if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Enter your password';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setFieldErrors(errs);

    setError('');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, form.email.trim(), form.password);
      navigate('/dashboard', { replace: true });
    } catch {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <form onSubmit={handleSubmit} noValidate className="w-full max-w-sm space-y-5 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <div>
          <Link to="/" className="text-sm font-semibold text-indigo-600">EventPlatform</Link>
          <h1 className="mt-1 text-2xl font-bold text-gray-900">Organization login</h1>
          <p className="text-sm text-gray-500">Sign in to manage your events and attendees.</p>
        </div>

        <ErrorAlert message={error || authError} />

        <FormField label="Email" error={fieldErrors.email}>
          <input name="email" type="email" placeholder="you@organization.com" value={form.email}
            onChange={handleChange} className={inputClass} autoComplete="email" />
        </FormField>

        <FormField label="Password" error={fieldErrors.password}>
          <input name="password" type="password" placeholder="••••••••" value={form.password}
            onChange={handleChange} className={inputClass} autoComplete="current-password" />
        </FormField>

        <button type="submit" disabled={loading} className={`${buttonPrimary} w-full py-2.5`}>
          {loading ? 'Logging in...' : 'Log in'}
        </button>

        <p className="text-center text-sm text-gray-600">
          New organization? <Link to="/signup" className="font-medium text-indigo-600 hover:underline">Sign up</Link>
        </p>
        <p className="text-center text-xs text-gray-500">
          Platform admin? <Link to="/admin/login" className="text-indigo-600 hover:underline">Admin sign in</Link> ·{' '}
          <Link to="/" className="text-indigo-600 hover:underline">Browse all events</Link>
        </p>
      </form>
    </div>
  );
}
