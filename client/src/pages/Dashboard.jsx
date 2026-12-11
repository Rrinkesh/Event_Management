// Organization Dashboard: shows event totals, upcoming/past events, and recent participant sign-ups
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { getErrorMessage } from '../lib/errors';
import { formatDate, formatDateTime } from '../lib/format';
import { buttonPrimary } from '../lib/ui';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import LoadingState from '../components/LoadingState';
import ErrorAlert from '../components/ErrorAlert';

export default function Dashboard() {
  const { org } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard')
      .then(({ data: res }) => setData(res.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState label="Loading dashboard..." />;
  if (error) return <ErrorAlert message={error} />;

  const { stats, upcomingEvents, pastEvents, recentRegistrations } = data;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {org.name}</h1>
          <p className="text-sm text-gray-500">Here is what is happening with your events.</p>
        </div>
        <Link to="/events/new" className={buttonPrimary}>+ Create event</Link>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total events" value={stats.totalEvents} />
        <StatCard label="Active events" value={stats.activeEvents} />
        <StatCard label="Total registrations" value={stats.totalRegistrations} />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <EventListCard title="Upcoming events" events={upcomingEvents} dateKey="startsAt" />
        <EventListCard title="Past events" events={pastEvents} dateKey="endsAt" />
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Recent registrations</h2>
        {recentRegistrations.length === 0 ? (
          <EmptyState message="No registrations yet. They will appear here once participants sign up." />
        ) : (
          <ul className="divide-y divide-gray-100">
            {recentRegistrations.map((r) => (
              <li key={r._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="font-medium text-gray-900">{r.name || r.email}</p>
                  <p className="text-sm text-gray-500">
                    {r.event?.title} · {r.ticketName}
                  </p>
                </div>
                <span className="text-sm text-gray-400">{formatDateTime(r.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function EventListCard({ title, events, dateKey }) {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">{title}</h2>
      {events.length === 0 ? (
        <EmptyState message="Nothing to show yet." />
      ) : (
        <ul className="divide-y divide-gray-100">
          {events.map((event) => (
            <li key={event._id} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <Link to={`/events/${event._id}`} className="block truncate font-medium text-indigo-600 hover:underline">
                  {event.title}
                </Link>
                <p className="text-sm text-gray-500">
                  {formatDate(event[dateKey])} · {event.registrationCount} registered
                </p>
              </div>
              <StatusBadge status={event.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
