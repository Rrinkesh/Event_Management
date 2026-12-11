// Organizer Event List: displays this organization's events with All / Upcoming / Past tabs
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { getErrorMessage } from '../../lib/errors';
import { formatDateTime } from '../../lib/format';
import { buttonPrimary } from '../../lib/ui';
import BannerMedia from '../../components/BannerMedia';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import LoadingState from '../../components/LoadingState';
import ErrorAlert from '../../components/ErrorAlert';

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
];

export default function EventList() {
  const [tab, setTab] = useState('all');
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError('');
    const params = tab === 'all' ? {} : { time: tab };

    api.get('/events', { params })
      .then(({ data }) => setEvents(data.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [tab]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Events</h1>
        <Link to="/events/new" className={buttonPrimary}>+ Create event</Link>
      </div>

      <div className="flex gap-2">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              tab === t.value ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <ErrorAlert message={error} />

      {loading ? (
        <LoadingState label="Loading events..." />
      ) : events.length === 0 ? (
        <EmptyState
          message="You have not created any events in this view yet."
          action={<Link to="/events/new" className={buttonPrimary}>Create your first event</Link>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((event) => (
            <Link
              key={event._id}
              to={`/events/${event._id}`}
              className="flex gap-4 rounded-xl bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              {event.bannerUrl ? (
                <BannerMedia
                  src={event.bannerUrl}
                  type={event.bannerType}
                  autoPlay={false}
                  className="h-20 w-28 flex-shrink-0 rounded-lg object-cover"
                />
              ) : (
                <div className="h-20 w-28 flex-shrink-0 rounded-lg bg-indigo-100" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="truncate font-semibold text-gray-900">{event.title}</h2>
                  <StatusBadge status={event.status} />
                </div>
                <p className="mt-1 text-sm text-gray-500">{formatDateTime(event.startsAt)}</p>
                <p className="mt-1 text-sm text-gray-500 capitalize">
                  {event.mode} · {event.registrationCount} / {event.maxRegistrations} registered
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
