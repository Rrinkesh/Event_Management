// Edit Event: updates event details and replaces banner (image/video) or logo for an existing event
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../../lib/api';
import { getErrorMessage } from '../../lib/errors';
import { toDateTimeLocal, toIsoString } from '../../lib/format';
import { assetUrl } from '../../lib/assets';
import { buttonPrimary, buttonSecondary, inputClass } from '../../lib/ui';
import useEvent from '../../lib/useEvent';
import BannerMedia from '../../components/BannerMedia';
import FormField from '../../components/FormField';
import { EVENT_CATEGORIES, EMAIL_RE, PHONE_RE } from '../../lib/events';

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { event, error: loadError, loading } = useEvent(id);

  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState(null);
  const [logo, setLogo] = useState(null);

  useEffect(() => {
    if (event && !form) {
      setForm({
        title: event.title || '',
        description: event.description || '',
        category: event.category || '',
        mode: event.mode || 'offline',
        startsAt: toDateTimeLocal(event.startsAt),
        endsAt: toDateTimeLocal(event.endsAt),
        registrationOpensAt: toDateTimeLocal(event.registrationOpensAt),
        registrationClosesAt: toDateTimeLocal(event.registrationClosesAt),
        maxRegistrations: String(event.maxRegistrations ?? 1),
        venueName: event.venue?.name || '',
        venueAddress: event.venue?.address || '',
        meetingUrl: event.venue?.meetingUrl || '',
        organizerName: event.organizer?.name || '',
        organizerEmail: event.organizer?.email || '',
        organizerPhone: event.organizer?.phone || '',
        contactEmail: event.contact?.email || '',
        contactPhone: event.contact?.phone || '',
      });
    }
  }, [event, form]);

  if (loadError) return <p className="rounded bg-red-50 p-4 text-red-600">{loadError}</p>;
  if (loading || !form) return <p className="text-gray-500">Loading event...</p>;

  if (event.status === 'taken_down') {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <p className="rounded bg-red-50 p-4 text-sm text-red-700">
          This event has been taken down by platform administration and cannot be edited.
        </p>
        <Link to={`/events/${id}`} className="text-sm text-indigo-600">← Back to event</Link>
      </div>
    );
  }

  const update = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  function validate() {
    const e = {};
    if (form.title.trim().length < 3) e.title = 'Title must be at least 3 characters';
    if (!form.category) e.category = 'Choose a category';
    if (!form.startsAt) e.startsAt = 'Required';
    if (!form.endsAt) e.endsAt = 'Required';
    else if (form.startsAt && new Date(form.endsAt) <= new Date(form.startsAt)) {
      e.endsAt = 'End must be after start';
    }
    if (!form.registrationOpensAt) e.registrationOpensAt = 'Required';
    if (!form.registrationClosesAt) e.registrationClosesAt = 'Required';
    else if (form.registrationOpensAt && new Date(form.registrationOpensAt) >= new Date(form.registrationClosesAt)) {
      e.registrationClosesAt = 'Must close after registration opens';
    } else if (form.endsAt && new Date(form.registrationClosesAt) > new Date(form.endsAt)) {
      e.registrationClosesAt = 'Cannot close after the event ends';
    }

    const max = Number(form.maxRegistrations);
    if (!Number.isInteger(max) || max < Math.max(1, event.registrationCount || 0)) {
      e.maxRegistrations = event.registrationCount > 0
        ? `Must be at least ${event.registrationCount} (already registered)`
        : 'Enter a whole number, 1 or more';
    }

    if (form.mode === 'offline' && form.venueAddress.trim().length < 3) {
      e.venueAddress = 'Add the venue address';
    }
    if (form.mode === 'online' && !/^https?:\/\//.test(form.meetingUrl)) {
      e.meetingUrl = 'Enter a link starting with http:// or https://';
    }

    if (form.organizerName.trim().length < 2) e.organizerName = 'Enter the organizer name';
    if (!EMAIL_RE.test(form.organizerEmail)) e.organizerEmail = 'Enter a valid email';
    if (!PHONE_RE.test(form.organizerPhone)) e.organizerPhone = 'Enter a valid phone number';
    if (!EMAIL_RE.test(form.contactEmail)) e.contactEmail = 'Enter a valid email';
    if (!PHONE_RE.test(form.contactPhone)) e.contactPhone = 'Enter a valid phone number';

    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      mode: form.mode,
      startsAt: toIsoString(form.startsAt),
      endsAt: toIsoString(form.endsAt),
      registrationOpensAt: toIsoString(form.registrationOpensAt),
      registrationClosesAt: toIsoString(form.registrationClosesAt),
      maxRegistrations: Number(form.maxRegistrations),
      venue: {
        name: form.venueName.trim(),
        address: form.venueAddress.trim(),
        meetingUrl: form.mode === 'online' ? form.meetingUrl.trim() : '',
      },
      organizer: {
        name: form.organizerName.trim(),
        email: form.organizerEmail.trim(),
        phone: form.organizerPhone.trim(),
      },
      contact: {
        email: form.contactEmail.trim(),
        phone: form.contactPhone.trim(),
      },
    };

    try {
      await api.patch(`/events/${id}`, payload);

      let notice = '';
      if (banner || logo) {
        try {
          const files = new FormData();
          if (banner) files.append('banner', banner);
          if (logo) files.append('logo', logo);
          await api.post(`/events/${id}/media`, files);
        } catch (err) {
          notice = `Details saved, but images failed to upload: ${getErrorMessage(err)}`;
        }
      }

      navigate(`/events/${id}`, { replace: true, state: { notice } });
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link to={`/events/${id}`} className="text-sm text-indigo-600">← Back to event</Link>
        <h1 className="mt-1 text-2xl font-bold text-gray-900">Edit event details</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-xl bg-white p-6 shadow-sm">
        <div className="grid gap-5">
          <FormField label="Event name" error={errors.title}>
            <input className={inputClass} value={form.title} onChange={(e) => update('title', e.target.value)} />
          </FormField>

          <FormField label="Description">
            <textarea rows={4} className={inputClass} value={form.description} onChange={(e) => update('description', e.target.value)} />
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Category" error={errors.category}>
              <select className={inputClass} value={form.category} onChange={(e) => update('category', e.target.value)}>
                <option value="">Select a category</option>
                {EVENT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </FormField>

            <FormField label="Event type">
              <div className="flex gap-4 pt-2">
                {['offline', 'online'].map((mode) => (
                  <label key={mode} className="flex items-center gap-2 text-sm capitalize">
                    <input type="radio" name="mode" value={mode} checked={form.mode === mode} onChange={() => update('mode', mode)} />
                    {mode}
                  </label>
                ))}
              </div>
            </FormField>
          </div>
        </div>

        <div className="grid gap-5 border-t border-gray-100 pt-5 sm:grid-cols-2">
          <FormField label="Starts at" error={errors.startsAt}>
            <input type="datetime-local" className={inputClass} value={form.startsAt} onChange={(e) => update('startsAt', e.target.value)} />
          </FormField>
          <FormField label="Ends at" error={errors.endsAt}>
            <input type="datetime-local" className={inputClass} value={form.endsAt} onChange={(e) => update('endsAt', e.target.value)} />
          </FormField>
          <FormField label="Registration opens" error={errors.registrationOpensAt}>
            <input type="datetime-local" className={inputClass} value={form.registrationOpensAt} onChange={(e) => update('registrationOpensAt', e.target.value)} />
          </FormField>
          <FormField label="Registration closes" error={errors.registrationClosesAt}>
            <input type="datetime-local" className={inputClass} value={form.registrationClosesAt} onChange={(e) => update('registrationClosesAt', e.target.value)} />
          </FormField>
        </div>

        <FormField label="Maximum registrations" error={errors.maxRegistrations}>
          <input type="number" min={Math.max(1, event.registrationCount || 0)} className={inputClass}
            value={form.maxRegistrations} onChange={(e) => update('maxRegistrations', e.target.value)} />
        </FormField>

        {form.mode === 'offline' ? (
          <div className="grid gap-5">
            <FormField label="Venue name">
              <input className={inputClass} value={form.venueName} onChange={(e) => update('venueName', e.target.value)} />
            </FormField>
            <FormField label="Venue address" error={errors.venueAddress}>
              <textarea rows={2} className={inputClass} value={form.venueAddress} onChange={(e) => update('venueAddress', e.target.value)} />
            </FormField>
          </div>
        ) : (
          <FormField label="Meeting link" error={errors.meetingUrl}>
            <input className={inputClass} value={form.meetingUrl} onChange={(e) => update('meetingUrl', e.target.value)} />
          </FormField>
        )}

        <div className="grid gap-5 border-t border-gray-100 pt-5 sm:grid-cols-2">
          <FormField label="Organizer name" error={errors.organizerName}>
            <input className={inputClass} value={form.organizerName} onChange={(e) => update('organizerName', e.target.value)} />
          </FormField>
          <FormField label="Organizer email" error={errors.organizerEmail}>
            <input type="email" className={inputClass} value={form.organizerEmail} onChange={(e) => update('organizerEmail', e.target.value)} />
          </FormField>
          <FormField label="Organizer phone" error={errors.organizerPhone}>
            <input className={inputClass} value={form.organizerPhone} onChange={(e) => update('organizerPhone', e.target.value)} />
          </FormField>
          <FormField label="Public contact email" error={errors.contactEmail}>
            <input type="email" className={inputClass} value={form.contactEmail} onChange={(e) => update('contactEmail', e.target.value)} />
          </FormField>
          <FormField label="Public contact phone" error={errors.contactPhone}>
            <input className={inputClass} value={form.contactPhone} onChange={(e) => update('contactPhone', e.target.value)} />
          </FormField>
        </div>

        <div className="grid gap-5 border-t border-gray-100 pt-5 sm:grid-cols-2">
          <FormField label="Replace banner (optional)" hint="Any image or video format, max 50 MB">
            {event.bannerUrl && (
              <BannerMedia
                src={event.bannerUrl}
                type={event.bannerType}
                controls
                autoPlay={false}
                className="mb-2 h-20 w-36 rounded object-cover"
              />
            )}
            <input type="file" accept="image/*,video/*"
              onChange={(e) => setBanner(e.target.files[0] || null)} className="text-sm" />
          </FormField>
          <FormField label="Replace logo (optional)" hint="JPG, PNG or WEBP, max 5 MB">
            {event.logoUrl && (
              <img src={assetUrl(event.logoUrl)} alt="" className="mb-2 h-16 w-16 rounded object-cover" />
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setLogo(e.target.files[0] || null)} className="text-sm" />
          </FormField>
        </div>

        {submitError && <p className="rounded bg-red-50 p-3 text-sm text-red-600">{submitError}</p>}

        <div className="flex justify-end gap-3 pt-2">
          <Link to={`/events/${id}`} className={buttonSecondary}>Cancel</Link>
          <button type="submit" disabled={submitting} className={buttonPrimary}>
            {submitting ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
