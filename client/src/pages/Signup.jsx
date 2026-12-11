import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../lib/errors';
import { buttonPrimary, inputClass } from '../lib/ui';
import FormField from '../components/FormField';
import ErrorAlert from '../components/ErrorAlert';

const EMPTY_FORM = { name: '', email: '', phone: '', password: '', description: '' };
const ALLOWED_LOGO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_LOGO_BYTES = 5 * 1024 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Signup() {
  const navigate = useNavigate();
  const { firebaseUser, org, needsRegistration, refreshProfile, logout } = useAuth();
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [logo, setLogo] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!logo) {
      setLogoPreview('');
      return undefined;
    }
    const url = URL.createObjectURL(logo);
    setLogoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [logo]);

  if (org) return <Navigate to="/dashboard" replace />;

  const finishingProfile = Boolean(firebaseUser && needsRegistration);
  const email = finishingProfile ? firebaseUser.email || '' : form.email;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: undefined }));
  };

  function handleLogoChange(e) {
    const file = e.target.files[0] || null;
    if (!file) {
      setLogo(null);
      return;
    }
    if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
      setError('Logo must be a JPG, PNG, or WEBP image.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setError('Logo must be 5 MB or smaller.');
      e.target.value = '';
      return;
    }
    setError('');
    setLogo(file);
  }

  function validate() {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Organization name must be at least 2 characters';
    if (!finishingProfile && !EMAIL_RE.test(email.trim())) e.email = 'Enter a valid email address';
    if (!/^\+?[0-9]{8,15}$/.test(form.phone.trim())) e.phone = 'Enter 8–15 digits (optional leading +)';
    if (!finishingProfile && form.password.length < 6) e.password = 'Password must be at least 6 characters';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setFieldErrors(errs);

    setError('');
    setLoading(true);

    try {
      if (!finishingProfile) {
        await createUserWithEmailAndPassword(auth, email.trim(), form.password);
      }

      const body = new FormData();
      body.append('name', form.name.trim());
      body.append('email', email.trim());
      body.append('phone', form.phone.trim());
      body.append('description', form.description.trim());
      if (logo) body.append('logo', logo);

      await api.post('/auth/register', body);

      await refreshProfile();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setError('An account with this email already exists. Please log in.');
      } else {
        if (!finishingProfile && auth.currentUser) {
          await refreshProfile();
        }
        setError(getErrorMessage(err));
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-indigo-50/40 to-violet-50/60 px-4 py-10">
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-indigo-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-violet-200/30 blur-3xl" />
      <form onSubmit={handleSubmit} noValidate className="relative w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl shadow-slate-200/60 ring-1 ring-slate-200/75 sm:p-8">
        <div>
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-xs text-white shadow-sm shadow-indigo-500/25">
              ✦
            </span>
            <span>EventPlatform</span>
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            {finishingProfile ? 'Complete your organization' : 'Create your organization'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">Set up your organization profile to host events.</p>
        </div>

        {finishingProfile && (
          <div className="flex items-center justify-between gap-2 rounded-lg bg-indigo-50 p-3 text-sm text-indigo-800">
            <span>Signed in as <strong>{email}</strong>. Finish your profile below.</span>
            <button type="button" onClick={logout} className="shrink-0 font-medium underline">
              Switch account
            </button>
          </div>
        )}

        <ErrorAlert message={error} />

        <FormField label="Organization name" error={fieldErrors.name}>
          <input name="name" placeholder="TechCorp Events" value={form.name} onChange={handleChange} className={inputClass} />
        </FormField>

        <FormField label="Email" error={fieldErrors.email}>
          <input name="email" type="email" placeholder="team@techcorp.com" value={email} onChange={handleChange}
            className={`${inputClass} disabled:bg-gray-100 disabled:text-gray-600`}
            disabled={finishingProfile} autoComplete="email" />
        </FormField>

        <FormField label="Phone" error={fieldErrors.phone}>
          <input name="phone" placeholder="+919876543210" value={form.phone} onChange={handleChange} className={inputClass} />
        </FormField>

        {!finishingProfile && (
          <FormField label="Password" error={fieldErrors.password} hint="Minimum 6 characters">
            <input name="password" type="password" placeholder="••••••••" value={form.password}
              onChange={handleChange} className={inputClass} autoComplete="new-password" />
          </FormField>
        )}

        <FormField label="Description (optional)">
          <textarea name="description" placeholder="Tell attendees what your organization does" rows={3}
            value={form.description} onChange={handleChange} className={inputClass} maxLength={1000} />
        </FormField>

        <FormField label="Logo (optional)" hint="JPG, PNG or WEBP, max 5 MB">
          {logoPreview && (
            <img src={logoPreview} alt="Logo preview" className="mb-2 h-16 w-16 rounded-lg border object-cover" />
          )}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleLogoChange} className="text-sm" />
        </FormField>

        <button type="submit" disabled={loading} className={`${buttonPrimary} w-full py-2.5`}>
          {loading ? 'Saving...' : finishingProfile ? 'Complete registration' : 'Sign up'}
        </button>

        {!finishingProfile && (
          <p className="text-center text-sm text-gray-600">
            Already registered? <Link to="/login" className="font-medium text-indigo-600 hover:underline">Log in</Link> ·{' '}
            <Link to="/" className="font-medium text-indigo-600 hover:underline">Browse events</Link>
          </p>
        )}
      </form>
    </div>
  );
}
