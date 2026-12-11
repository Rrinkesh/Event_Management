// Event Analytics: displays total sign-ups, seats remaining, per-ticket progress bars, and daily chart
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../lib/api';
import { getErrorMessage } from '../../lib/errors';
import StatCard from '../../components/StatCard';
import StatsChart from '../../components/StatsChart';
import LoadingState from '../../components/LoadingState';
import ErrorAlert from '../../components/ErrorAlert';

export default function EventStats() {
  const { id } = useParams();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/events/${id}/registrations/stats`)
      .then(({ data }) => setStats(data.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  if (error) return <ErrorAlert message={error} />;
  if (!stats) return <LoadingState label="Loading stats..." />;

  const fillPercent = stats.maxRegistrations
    ? Math.round((stats.totalRegistrations / stats.maxRegistrations) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <Link to={`/events/${id}`} className="text-sm text-indigo-600">← Back to event</Link>
        <h1 className="text-2xl font-bold text-gray-900">Stats</h1>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total registrations" value={stats.totalRegistrations} />
        <StatCard label="Seats remaining" value={stats.seatsLeft} />
        <StatCard label="Capacity used" value={`${fillPercent}%`} />
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-semibold text-gray-900">By ticket category</h2>
        {stats.perTicket.length === 0 ? (
          <p className="text-sm text-gray-500">No ticket categories yet.</p>
        ) : (
          <ul className="space-y-4">
            {stats.perTicket.map((ticket) => {
              const percent = ticket.quantity ? Math.round((ticket.registered / ticket.quantity) * 100) : 0;
              return (
                <li key={ticket.id}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium text-gray-900">{ticket.name}</span>
                    <span className="text-gray-500">
                      {ticket.registered} / {ticket.quantity} · {ticket.remaining} left
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                    <div className="h-full rounded-full bg-indigo-500" style={{ width: `${percent}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-semibold text-gray-900">Registrations over time</h2>
        <StatsChart data={stats.registrationsOverTime} />
      </section>
    </div>
  );
}
