// Organization Profile: lets a logged-in organization update its name, phone, description, and logo
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import { getErrorMessage } from '../lib/errors';
import { assetUrl } from '../lib/assets';
import { buttonPrimary, inputClass } from '../lib/ui';
import FormField from '../components/FormField';

export default function OrganizationProfile() {
  const { org, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    name: org?.name || '',
    phone: org?.phone || '',
    description: org?.description || '',
  });
  const [logo, setLogo] = useState(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const update = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaved(false);

    if (form.name.trim().length < 2) return setError('Organization name is too short');
    if (!/^\+?[0-9]{8,15}$/.test(form.phone.trim())) return setError('Enter a valid phone number');

    setSaving(true);
    try {
      const body = new FormData();
      body.append('name', form.name.trim());
      body.append('phone', form.phone.trim());
      body.append('description', form.description.trim());
      if (logo) body.append('logo', logo);

      await api.patch('/organizations/me', body);
      await refreshProfile();
      setLogo(null);
      setSaved(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Organization profile</h1>
        <p className="text-sm text-gray-500">Update your organization details and logo.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-xl bg-white p-6 shadow-sm">
        {error && <p className="rounded bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        {saved && <p className="rounded bg-green-50 p-3 text-sm text-green-700">Profile updated.</p>}

        <FormField label="Email" hint="Login email cannot be changed.">
          <input className={`${inputClass} bg-gray-100 text-gray-500`} value={org?.email || ''} disabled />
        </FormField>

        <FormField label="Organization name">
          <input className={inputClass} value={form.name} onChange={(e) => update('name', e.target.value)} required />
        </FormField>

        <FormField label="Phone">
          <input className={inputClass} value={form.phone} onChange={(e) => update('phone', e.target.value)} required />
        </FormField>

        <FormField label="Description">
          <textarea rows={4} className={inputClass} value={form.description}
            onChange={(e) => update('description', e.target.value)} maxLength={1000} />
        </FormField>

        <FormField label="Organization logo" hint="JPG, PNG or WEBP, max 5 MB">
          {org?.logoUrl && (
            <img src={assetUrl(org.logoUrl)} alt={org.name} className="mb-2 h-16 w-16 rounded-lg border object-cover" />
          )}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="text-sm"
            onChange={(e) => { setLogo(e.target.files[0] || null); setSaved(false); }} />
        </FormField>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className={buttonPrimary}>
            {saving ? 'Saving...' : 'Save profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
