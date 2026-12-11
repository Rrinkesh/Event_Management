// 4-Step Event Creation Wizard: validates each step, creates the event, then uploads optional banner/logo
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import { getErrorMessage } from '../../lib/errors';
import { toIsoString } from '../../lib/format';
import { buttonPrimary, buttonSecondary, inputClass } from '../../lib/ui';
import { useAuth } from '../../context/AuthContext';
import { EVENT_CATEGORIES, EMAIL_RE, PHONE_RE } from '../../lib/events';
import FormField from '../../components/FormField';

const STEPS = ['Basics', 'Schedule & venue', 'Organizer & contact', 'Review & media'];

export default function CreateEvent() {
  const navigate = useNavigate();
  const { org } = useAuth();

  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState(null);
  const [logo, setLogo] = useState(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    mode: 'offline',

    startsAt: '',
    endsAt: '',
    registrationOpensAt: '',
    registrationClosesAt: '',
    maxRegistrations: '100',
    venueName: '',
    venueAddress: '',
    meetingUrl: '',

    organizerName: org?.name || '',
    organizerEmail: org?.email || '',
    organizerPhone: org?.phone || '',
    contactEmail: org?.email || '',
    contactPhone: org?.phone || '',
  });

  const update = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  // Each step checks only its own fields. Mirrors the backend rules so users get
  // feedback before a request is sent.
  function validateStep(current) {
    const e = {};

    if (current === 0) {
      if (form.title.trim().length < 3) e.title = 'Title must be at least 3 characters';
      if (!form.category) e.category = 'Choose a category';
    }

    if (current === 1) {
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
      if (!Number.isInteger(max) || max < 1) e.maxRegistrations = 'Enter a whole number, 1 or more';

      if (form.mode === 'offline' && form.venueAddress.trim().length < 3) {
        e.venueAddress = 'Add the venue address';
      }
      if (form.mode === 'online' && !/^https?:\/\//.test(form.meetingUrl)) {
        e.meetingUrl = 'Enter a link starting with http:// or https://';
      }
    }

    if (current === 2) {
      if (form.organizerName.trim().length < 2) e.organizerName = 'Enter the organizer name';
      if (!EMAIL_RE.test(form.organizerEmail)) e.organizerEmail = 'Enter a valid email';
      if (!PHONE_RE.test(form.organizerPhone)) e.organizerPhone = 'Enter a valid phone number';
      if (!EMAIL_RE.test(form.contactEmail)) e.contactEmail = 'Enter a valid email';
      if (!PHONE_RE.test(form.contactPhone)) e.contactPhone = 'Enter a valid phone number';
    }

    return e;
  }

  function goNext() {
    const stepErrors = validateStep(step);
    if (Object.keys(stepErrors).length) return setErrors(stepErrors);
    setErrors({});
    setStep((s) => s + 1);
  }

  function goBack() {
    setErrors({});
    setStep((s) => s - 1);
  }

  async function handleSubmit() {
    // Re-check every step, in case the user jumped around
    for (let i = 0; i < STEPS.length - 1; i++) {
      const stepErrors = validateStep(i);
      if (Object.keys(stepErrors).length) {
        setStep(i);
        return setErrors(stepErrors);
      }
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
      const { data } = await api.post('/events', payload);
      const eventId = data.data._id;

      // The event exists now. If the media upload fails, send the user to the
      // event page with a notice instead of losing their work.
      let notice = '';
      if (banner || logo) {
        try {
          const files = new FormData();
          if (banner) files.append('banner', banner);
          if (logo) files.append('logo', logo);
          await api.post(`/events/${eventId}/media`, files);
        } catch (err) {
          notice = `Event created, but the images did not upload: ${getErrorMessage(err)}. You can try again from the event page.`;
        }
      }

      navigate(`/events/${eventId}`, { replace: true, state: { notice } });
    } catch (err) {
      setSubmitError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  const isLastStep = step === STEPS.length - 1;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Create an event</h1>
        <p className="text-sm text-gray-500">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
      </div>

      <Stepper current={step} onSelectStep={(idx) => { setErrors({}); setStep(idx); }} />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          // Pressing Enter should move to the next step, not submit early
          if (isLastStep) handleSubmit();
          else goNext();
        }}
        className="space-y-6 rounded-xl bg-white p-6 shadow-sm"
      >
        {step === 0 && <StepBasics form={form} errors={errors} update={update} />}
        {step === 1 && <StepSchedule form={form} errors={errors} update={update} />}
        {step === 2 && <StepOrganizer form={form} errors={errors} update={update} />}
        {step === 3 && (
          <StepReview
            form={form}
            setBanner={setBanner}
            setLogo={setLogo}
            banner={banner}
            logo={logo}
            goTo={setStep}
          />
        )}

        {submitError && <p className="rounded bg-red-50 p-3 text-sm text-red-600">{submitError}</p>}

        <div className="flex justify-between pt-4">
          <button type="button" onClick={goBack} disabled={step === 0 || submitting} className={buttonSecondary}>
            Back
          </button>
          {isLastStep ? (
            <button type="submit" disabled={submitting} className={buttonPrimary}>
              {submitting ? 'Creating event...' : 'Create event'}
            </button>
          ) : (
            <button type="submit" className={buttonPrimary}>Next</button>
          )}
        </div>
      </form>
    </div>
  );
}

function Stepper({ current, onSelectStep }) {
  return (
    <ol className="flex items-center gap-2 overflow-x-auto pb-1">
      {STEPS.map((label, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={label} className="flex flex-shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={!done}
              onClick={() => done && onSelectStep(index)}
              className={`flex items-center gap-2 ${done ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                  done ? 'bg-green-500 text-white' : active ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}
              >
                {done ? '✓' : index + 1}
              </span>
              <span className={`text-sm ${active ? 'font-medium text-gray-900' : 'text-gray-500'}`}>{label}</span>
            </button>
            {index < STEPS.length - 1 && <span className="mx-2 h-px w-6 bg-gray-300" />}
          </li>
        );
      })}
    </ol>
  );
}

function StepBasics({ form, errors, update }) {
  return (
    <div className="grid gap-5">
      <FormField label="Event name" error={errors.title}>
        <input className={inputClass} value={form.title} onChange={(e) => update('title', e.target.value)} placeholder="TechFest 2027" />
      </FormField>

      <FormField label="Description" hint="Shown on your public page later. You can edit it anytime.">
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
  );
}

function StepSchedule({ form, errors, update }) {
  return (
    <div className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Starts at" error={errors.startsAt}>
          <input type="datetime-local" className={inputClass} value={form.startsAt} onChange={(e) => update('startsAt', e.target.value)} />
        </FormField>
        <FormField label="Ends at" error={errors.endsAt}>
          <input type="datetime-local" className={inputClass} value={form.endsAt} onChange={(e) => update('endsAt', e.target.value)} />
        </FormField>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Registration opens" error={errors.registrationOpensAt}>
          <input type="datetime-local" className={inputClass} value={form.registrationOpensAt} onChange={(e) => update('registrationOpensAt', e.target.value)} />
        </FormField>
        <FormField label="Registration closes" error={errors.registrationClosesAt}>
          <input type="datetime-local" className={inputClass} value={form.registrationClosesAt} onChange={(e) => update('registrationClosesAt', e.target.value)} />
        </FormField>
      </div>

      <FormField label="Maximum registrations" error={errors.maxRegistrations} hint="The overall cap across all ticket categories.">
        <input type="number" min="1" className={inputClass} value={form.maxRegistrations} onChange={(e) => update('maxRegistrations', e.target.value)} />
      </FormField>

      {form.mode === 'offline' ? (
        <>
          <FormField label="Venue name">
            <input className={inputClass} value={form.venueName} onChange={(e) => update('venueName', e.target.value)} placeholder="Main Auditorium" />
          </FormField>
          <FormField label="Venue address" error={errors.venueAddress}>
            <textarea rows={2} className={inputClass} value={form.venueAddress} onChange={(e) => update('venueAddress', e.target.value)} />
          </FormField>
        </>
      ) : (
        <FormField label="Meeting link" error={errors.meetingUrl} hint="Zoom, Google Meet, or any other link.">
          <input className={inputClass} value={form.meetingUrl} onChange={(e) => update('meetingUrl', e.target.value)} placeholder="https://meet.google.com/..." />
        </FormField>
      )}
    </div>
  );
}

function StepOrganizer({ form, errors, update }) {
  return (
    <div className="grid gap-5">
      <p className="text-sm text-gray-500">Prefilled from your organization profile. Change them if this event uses different details.</p>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Organizer name" error={errors.organizerName}>
          <input className={inputClass} value={form.organizerName} onChange={(e) => update('organizerName', e.target.value)} />
        </FormField>
        <FormField label="Organizer email" error={errors.organizerEmail}>
          <input type="email" className={inputClass} value={form.organizerEmail} onChange={(e) => update('organizerEmail', e.target.value)} />
        </FormField>
        <FormField label="Organizer phone" error={errors.organizerPhone}>
          <input className={inputClass} value={form.organizerPhone} onChange={(e) => update('organizerPhone', e.target.value)} />
        </FormField>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Public contact email" error={errors.contactEmail}>
          <input type="email" className={inputClass} value={form.contactEmail} onChange={(e) => update('contactEmail', e.target.value)} />
        </FormField>
        <FormField label="Public contact phone" error={errors.contactPhone}>
          <input className={inputClass} value={form.contactPhone} onChange={(e) => update('contactPhone', e.target.value)} />
        </FormField>
      </div>
    </div>
  );
}

function StepReview({ form, banner, logo, setBanner, setLogo, goTo }) {
  const MAX_BANNER_BYTES = 50 * 1024 * 1024;
  const rows = [
    ['Name', form.title],
    ['Category', form.category],
    ['Type', form.mode],
    ['Starts', form.startsAt && new Date(form.startsAt).toLocaleString('en-IN')],
    ['Ends', form.endsAt && new Date(form.endsAt).toLocaleString('en-IN')],
    ['Registration', form.registrationOpensAt && `${new Date(form.registrationOpensAt).toLocaleString('en-IN')} to ${new Date(form.registrationClosesAt).toLocaleString('en-IN')}`],
    ['Capacity', form.maxRegistrations],
    ['Organizer', form.organizerName],
  ];

  function handleBannerChange(e) {
    const file = e.target.files[0] || null;
    if (!file) {
      setBanner(null);
      return;
    }
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      window.alert('Please choose an image or video file for the banner.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_BANNER_BYTES) {
      window.alert('Banner file must be 50 MB or smaller.');
      e.target.value = '';
      return;
    }
    setBanner(file);
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-gray-200 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Summary</h3>
          <button type="button" onClick={() => goTo(0)} className="text-sm text-indigo-600">Edit</button>
        </div>
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          {rows.map(([label, value]) => (
            <div key={label} className="flex gap-2">
              <dt className="w-28 flex-shrink-0 text-gray-500">{label}</dt>
              <dd className="truncate font-medium capitalize text-gray-900">{value || '-'}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Event banner (optional)" hint="Any image or video format, max 50 MB">
          <input type="file" accept="image/*,video/*" onChange={handleBannerChange} className="text-sm" />
          {banner && (
            <span className="text-xs text-gray-500">
              Selected ({banner.type.startsWith('video/') ? 'video' : 'image'}): {banner.name}
            </span>
          )}
        </FormField>
        <FormField label="Event logo (optional)" hint="JPG, PNG or WEBP, max 5 MB">
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setLogo(e.target.files[0] || null)} className="text-sm" />
          {logo && <span className="text-xs text-gray-500">Selected: {logo.name}</span>}
        </FormField>
      </div>

      <p className="text-sm text-gray-500">
        After creating the event, you'll be taken to its page. Ticket categories, the landing page, and the registration form are set up next. Your event stays a draft until you publish it.
      </p>
    </div>
  );
}
