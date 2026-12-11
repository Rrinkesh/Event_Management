// Event Hub: manages publish/unpublish/close/cancel/delete, shareable public link, and links to builders/stats
import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../../lib/api';
import { getErrorMessage } from '../../lib/errors';
import { formatDateTime } from '../../lib/format';
import { buttonSecondary } from '../../lib/ui';
import StatusBadge from '../../components/StatusBadge';

// Which actions the backend allows from each status (mirrors STATUS_RULES on the server)
const ACTIONS_BY_STATUS = {
  draft: ['publish', 'cancel'],
  published: ['unpublish', 'close', 'cancel'],
  unpublished: ['publish', 'cancel'],
  closed: ['publish', 'cancel'],
  cancelled: [],
  taken_down: [],
};

const ACTION_LABELS = {
  publish: 'Publish',
  unpublish: 'Unpublish',
  close: 'Close registrations',
  cancel: 'Cancel event',
};

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notice] = useState(location.state?.notice || '');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/events/${id}`);
      setEvent(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function changeStatus(action) {
    if (action === 'cancel' && !window.confirm('Cancel this event? Attendees keep their registrations, but the event stops accepting sign-ups.')) {
      return;
    }
    setBusy(true);
    setActionError('');
    try {
      await api.patch(`/events/${id}/status`, { action });
      await load();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function deleteEvent() {
    if (!window.confirm('Delete this event permanently? This cannot be undone.')) return;
    setBusy(true);
    setActionError('');
    try {
      await api.delete(`/events/${id}`);
      navigate('/events', { replace: true });
    } catch (err) {
      setActionError(getErrorMessage(err));
      setBusy(false);
    }
  }

  if (error) return <p className="rounded bg-red-50 p-4 text-red-600">{error}</p>;
  if (!event) return <p className="text-gray-500">Loading event...</p>;

  const actions = ACTIONS_BY_STATUS[event.status] || [];
  const publicPath = `/event/${event.slug}`;
  const publicUrl = `${window.location.origin}${publicPath}`;
  const isPubliclyVisible = ['published', 'closed'].includes(event.status);

  async function copyPublicLink() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setActionError('Could not copy link to clipboard');
    }
  }

  return (
    <div className="space-y-6">
      {notice && <p className="rounded bg-yellow-50 p-4 text-sm text-yellow-800">{notice}</p>}
      {event.status === 'taken_down' && (
        <p className="rounded bg-red-50 p-4 text-sm text-red-700">
          This event was taken down by platform administration
          {event.moderationNote ? `: ${event.moderationNote}` : '.'}
        </p>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="truncate text-2xl font-bold text-gray-900">{event.title}</h1>
            <StatusBadge status={event.status} />
          </div>
          <p className="mt-1 text-sm text-gray-500">
            {formatDateTime(event.startsAt)} to {formatDateTime(event.endsAt)} · {event.mode} · {event.category}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {event.status !== 'taken_down' && (
            <Link to={`/events/${event._id}/edit`} className={buttonSecondary}>
              Edit details
            </Link>
          )}
          {actions.map((action) => (
            <button
              key={action}
              disabled={busy}
              onClick={() => changeStatus(action)}
              className={action === 'cancel' ? 'rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50' : buttonSecondary}
            >
              {ACTION_LABELS[action]}
            </button>
          ))}
          {event.registrationCount === 0 && (
            <button
              disabled={busy}
              onClick={deleteEvent}
              className="rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {actionError && <p className="rounded bg-red-50 p-3 text-sm text-red-600">{actionError}</p>}

      <section className="grid gap-4 sm:grid-cols-3">
        <InfoCard label="Registrations" value={`${event.registrationCount} / ${event.maxRegistrations}`} />
        <InfoCard label="Registration window" value={`${formatDateTime(event.registrationOpensAt)} to ${formatDateTime(event.registrationClosesAt)}`} small />
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Public link</p>
          <p className="mt-1 break-all text-sm font-semibold text-gray-900">{publicUrl}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyPublicLink}
              className="rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              {copied ? 'Copied!' : 'Copy link'}
            </button>
            {isPubliclyVisible ? (
              <Link
                to={publicPath}
                target="_blank"
                rel="noreferrer"
                className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
              >
                Open public page ↗
              </Link>
            ) : (
              <span className="text-xs text-gray-400">Publish to make live</span>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-2 font-semibold text-gray-900">Details</h2>
        <p className="whitespace-pre-line text-sm text-gray-700">{event.description || 'No description yet.'}</p>
        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <div><dt className="text-gray-500">Venue</dt><dd>{event.venue?.name || event.venue?.address || event.venue?.meetingUrl || '-'}</dd></div>
          <div><dt className="text-gray-500">Organizer</dt><dd>{event.organizer?.name}</dd></div>
          <div><dt className="text-gray-500">Contact email</dt><dd>{event.contact?.email}</dd></div>
          <div><dt className="text-gray-500">Contact phone</dt><dd>{event.contact?.phone}</dd></div>
        </dl>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <BuilderCard
          title="Landing page"
          description="Design the public page for this event."
          to={`/events/${event._id}/landing`}
          cta="Edit page"
        />
        <BuilderCard
          title="Registration form"
          description="Choose the fields participants fill in."
          to={`/events/${event._id}/form`}
          cta="Edit form"
        />
        <BuilderCard
          title="Tickets"
          description="Set categories and seat limits."
          to={`/events/${event._id}/tickets`}
          cta="Manage tickets"
        />
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <BuilderCard
          title="Participants"
          description="View, search and export everyone who registered."
          to={`/events/${event._id}/participants`}
          cta="View participants"
        />
        <BuilderCard
          title="Stats"
          description="Registrations by ticket and over time."
          to={`/events/${event._id}/stats`}
          cta="View stats"
        />
      </section>

      <p className="text-sm text-gray-500">
        <Link to="/events" className="text-indigo-600">Back to events</Link>
      </p>
    </div>
  );
}

function InfoCard({ label, value, small }) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`mt-1 break-words font-semibold text-gray-900 ${small ? 'text-sm' : 'text-2xl'}`}>{value}</p>
    </div>
  );
}

function BuilderCard({ title, description, to, cta }) {
  return (
    <Link to={to} className="block rounded-xl bg-white p-5 shadow-sm transition hover:shadow-md">
      <h3 className="font-semibold text-gray-900">{title}</h3>
      <p className="mt-1 text-sm text-gray-500">{description}</p>
      <span className="mt-4 inline-block text-sm font-medium text-indigo-600">{cta} →</span>
    </Link>
  );
}
