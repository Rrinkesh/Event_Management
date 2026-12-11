import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../lib/api';
import { getErrorMessage } from '../../lib/errors';
import { formatDateTime } from '../../lib/format';
import useEvent from '../../lib/useEvent';
import LoadingState from '../../components/LoadingState';
import ErrorAlert from '../../components/ErrorAlert';

export default function ParticipantDetail() {
  const { id, regId } = useParams();
  const { event } = useEvent(id);
  const [registration, setRegistration] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/events/${id}/registrations/${regId}`)
      .then(({ data }) => setRegistration(data.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id, regId]);

  if (error) return <ErrorAlert message={error} />;
  if (!registration || !event) return <LoadingState label="Loading participant..." />;

  // Show answers in the same order and with the same labels as the form
  const answers = [...event.formFields]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((field) => ({ label: field.label, value: registration.answers?.[field.key] }));

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link to={`/events/${id}/participants`} className="text-sm text-indigo-600">← Back to participants</Link>

      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 pb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{registration.name || registration.email}</h1>
            <p className="text-sm text-gray-500">{registration.ticketName}</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-sm font-semibold text-indigo-700">{registration.registrationId}</p>
            <p className="text-xs text-gray-500">Registered {formatDateTime(registration.createdAt)}</p>
          </div>
        </div>

        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          {answers.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-sm text-gray-500">{label}</dt>
              <dd className="mt-0.5 break-words font-medium text-gray-900">
                {Array.isArray(value) ? value.join(', ') : value || '-'}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
