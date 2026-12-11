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
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-6 text-white shadow-lg shadow-indigo-500/20 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">Organization Dashboard</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Welcome, {org.name}</h1>
            <p className="mt-1 text-sm text-indigo-100/90">Here is what is happening across your events.</p>
          </div>
          <Link
            to="/events/new"
            className="inline-flex items-center justify-center rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50 active:scale-[0.98]"
          >
            + Create event
          </Link>
        </div>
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

      <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/75">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Recent registrations</h2>
          <span className="text-xs font-medium text-slate-400">Latest sign-ups</span>
        </div>
        {recentRegistrations.length === 0 ? (
          <EmptyState message="No registrations yet. They will appear here once participants sign up." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {recentRegistrations.map((r) => {
              const display = r.name || r.email || '?';
              return (
                <li key={r._id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                      {display.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">{display}</p>
                      <p className="truncate text-sm text-slate-500">
                        {r.event?.title} · <span className="font-medium text-slate-700">{r.ticketName}</span>
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-slate-400">{formatDateTime(r.createdAt)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function EventListCard({ title, events, dateKey }) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/75">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        <Link to="/events" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
          View all →
        </Link>
      </div>
      {events.length === 0 ? (
        <EmptyState message="Nothing to show yet." />
      ) : (
        <ul className="divide-y divide-slate-100">
          {events.map((event) => (
            <li key={event._id} className="flex items-center justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <Link to={`/events/${event._id}`} className="block truncate font-semibold text-slate-900 transition hover:text-indigo-600">
                  {event.title}
                </Link>
                <p className="mt-0.5 text-xs text-slate-500">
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
