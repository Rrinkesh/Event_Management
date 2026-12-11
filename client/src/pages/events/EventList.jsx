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
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Your events</h1>
          <p className="text-sm text-slate-500">Create, customize, publish, and track your event lineup.</p>
        </div>
        <Link to="/events/new" className={buttonPrimary}>+ Create event</Link>
      </div>

      <div className="flex gap-2">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              tab === t.value
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/25'
                : 'bg-white text-slate-600 ring-1 ring-slate-200/80 hover:bg-slate-100'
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
          {events.map((event) => {
            const pct = event.maxRegistrations > 0
              ? Math.min(100, Math.round((event.registrationCount / event.maxRegistrations) * 100))
              : 0;
            return (
              <Link
                key={event._id}
                to={`/events/${event._id}`}
                className="group flex gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/75 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/10"
              >
                {event.bannerUrl ? (
                  <BannerMedia
                    src={event.bannerUrl}
                    type={event.bannerType}
                    autoPlay={false}
                    className="h-24 w-32 flex-shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-24 w-32 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 p-2 text-center text-xs font-bold text-white">
                    {event.title}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="truncate font-bold text-slate-900 transition-colors group-hover:text-indigo-600">{event.title}</h2>
                    <StatusBadge status={event.status} />
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-500">{formatDateTime(event.startsAt)}</p>
                  <p className="mt-1 text-xs capitalize text-slate-500">
                    {event.mode} · {event.category}
                  </p>
                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-xs text-slate-500">
                      <span>{event.registrationCount} / {event.maxRegistrations} registered</span>
                      <span className="font-semibold text-slate-700">{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
