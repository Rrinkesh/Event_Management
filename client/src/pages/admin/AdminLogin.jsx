import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import api from '../../lib/api';
import { getErrorMessage } from '../../lib/errors';
import { inputClass } from '../../lib/ui';
import FormField from '../../components/FormField';
import ErrorAlert from '../../components/ErrorAlert';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
      await api.get('/admin/me');
      navigate('/admin', { replace: true });
    } catch (err) {
      if (err.response?.status === 403) {
        await signOut(auth);
        setError('This account does not have platform admin access.');
      } else if (err.response) {
        setError(getErrorMessage(err));
      } else {
        setError('Invalid email or password');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 py-10">
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-violet-500/20 blur-3xl" />
      <form onSubmit={handleSubmit} noValidate className="relative w-full max-w-sm space-y-5 rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-white/10 sm:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            ✦ Platform Admin
          </span>
          <h1 className="mt-3 text-2xl font-bold text-slate-900">Admin sign in</h1>
          <p className="mt-1 text-sm text-slate-500">Manage organizations, events, and moderation.</p>
        </div>

        <ErrorAlert message={error} />

        <FormField label="Admin email" error={fieldErrors.email}>
          <input name="email" type="email" placeholder="admin@eventplatform.dev" value={form.email}
            onChange={handleChange} className={inputClass} autoComplete="email" />
        </FormField>

        <FormField label="Password" error={fieldErrors.password}>
          <input name="password" type="password" placeholder="••••••••" value={form.password}
            onChange={handleChange} className={inputClass} autoComplete="current-password" />
        </FormField>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-slate-900 px-4 py-2.5 font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>

        <p className="text-center text-sm text-gray-600">
          Organization user? <Link to="/login" className="text-indigo-600 hover:underline">Organization login</Link>
        </p>
      </form>
    </div>
  );
}
