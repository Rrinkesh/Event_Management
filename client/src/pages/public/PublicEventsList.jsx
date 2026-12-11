// Public Home Directory (/): lets anyone browse, search, and filter all published events without logging in
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import publicApi from '../../lib/publicApi';
import { getErrorMessage } from '../../lib/errors';
import { formatDateTime } from '../../lib/format';
import { inputClass } from '../../lib/ui';
import useDebounce from '../../lib/useDebounce';
import { useAuth } from '../../context/AuthContext';
import { EVENT_CATEGORIES } from '../../lib/events';
import BannerMedia from '../../components/BannerMedia';
import EmptyState from '../../components/EmptyState';
import LoadingState from '../../components/LoadingState';
import ErrorAlert from '../../components/ErrorAlert';

const TIME_TABS = [
  { value: 'all', label: 'All events' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
];

const REG_BADGE = {
  open: { label: 'Open', cls: 'bg-green-100 text-green-700' },
  not_started: { label: 'Opening soon', cls: 'bg-blue-100 text-blue-700' },
  sold_out: { label: 'Sold out', cls: 'bg-red-100 text-red-700' },
  ended: { label: 'Ended', cls: 'bg-gray-100 text-gray-600' },
  closed: { label: 'Closed', cls: 'bg-orange-100 text-orange-700' },
};

export default function PublicEventsList() {
  const { org } = useAuth();

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 250);
  const [category, setCategory] = useState('');
  const [mode, setMode] = useState('');
  const [time, setTime] = useState('all');
  const [page, setPage] = useState(1);

  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Explore Events | EventPlatform';
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    const params = { page, limit: 12 };
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
    if (category) params.category = category;
    if (mode) params.mode = mode;
    if (time !== 'all') params.time = time;

    publicApi.get('/public/events', { params })
      .then(({ data }) => {
        setEvents(data.data);
        setPagination(data.pagination);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [debouncedSearch, category, mode, time, page]);

  function resetFilters() {
    setSearchInput('');
    setCategory('');
    setMode('');
    setTime('all');
    setPage(1);
  }

  const hasFilters = Boolean(searchInput || category || mode || time !== 'all');

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="text-lg font-bold text-indigo-600">
            EventPlatform
          </Link>

          <nav className="flex flex-wrap items-center gap-2 text-sm">
            {org ? (
              <Link
                to="/dashboard"
                className="rounded-lg bg-indigo-600 px-3.5 py-2 font-medium text-white hover:bg-indigo-700"
              >
                Org Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg border border-gray-300 bg-white px-3.5 py-2 font-medium text-gray-700 hover:bg-gray-50"
                >
                  Organization Login
                </Link>
                <Link
                  to="/signup"
                  className="rounded-lg bg-indigo-600 px-3.5 py-2 font-medium text-white hover:bg-indigo-700"
                >
                  Register Organization
                </Link>
              </>
            )}
            <Link
              to="/admin/login"
              className="rounded-lg px-3 py-2 font-medium text-gray-600 hover:bg-gray-100"
            >
              Admin
            </Link>
          </nav>
        </div>
      </header>

      <section className="border-b border-indigo-100 bg-indigo-600 px-4 py-12 text-white">
        <div className="mx-auto max-w-6xl">
          <h1 className="text-3xl font-bold sm:text-4xl">Discover upcoming events</h1>
          <p className="mt-2 max-w-2xl text-indigo-100">
            Browse published events across organizations and register in seconds. Hosting your own event? Register an organization to manage landing pages, forms, tickets, and attendees.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {TIME_TABS.map((t) => (
              <button
                key={t.value}
                onClick={() => { setTime(t.value); setPage(1); }}
                className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                  time === t.value ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span className="text-sm text-gray-500">
            {pagination.total} {pagination.total === 1 ? 'event' : 'events'}
          </span>
        </div>

        <div className="grid gap-3 rounded-xl bg-white p-4 shadow-sm sm:grid-cols-4">
          <input
            className={`${inputClass} sm:col-span-2`}
            placeholder="Search events by title, topic or venue"
            value={searchInput}
            onChange={(e) => { setSearchInput(e.target.value); setPage(1); }}
          />
          <select
            className={inputClass}
            value={category}
            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          >
            <option value="">All categories</option>
            {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select
            className={inputClass}
            value={mode}
            onChange={(e) => { setMode(e.target.value); setPage(1); }}
          >
            <option value="">Online & Offline</option>
            <option value="offline">Offline</option>
            <option value="online">Online</option>
          </select>
        </div>

        {hasFilters && (
          <button onClick={resetFilters} className="text-sm text-indigo-600 underline">
            Clear filters
          </button>
        )}

        <ErrorAlert message={error} />

        {loading ? (
          <LoadingState label="Loading events..." />
        ) : events.length === 0 ? (
          <EmptyState
            message={hasFilters ? 'No events match your filters.' : 'No published events yet. Check back soon!'}
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => {
                const badge = REG_BADGE[event.registrationStatus] || REG_BADGE.closed;
                return (
                  <Link
                    key={event.id}
                    to={`/event/${event.slug}`}
                    className="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-md"
                  >
                    <div className="aspect-video w-full bg-indigo-100">
                      {event.bannerUrl ? (
                        <BannerMedia
                          src={event.bannerUrl}
                          type={event.bannerType}
                          autoPlay={false}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-500 to-indigo-700 px-4 text-center text-lg font-semibold text-white">
                          {event.title}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                          {event.category} · {event.mode}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </div>

                      <h2 className="mt-2 line-clamp-2 text-lg font-semibold text-gray-900">{event.title}</h2>
                      {(event.subheadline || event.description) && (
                        <p className="mt-1 line-clamp-2 text-sm text-gray-600">
                          {event.subheadline || event.description}
                        </p>
                      )}

                      <div className="mt-auto space-y-1 pt-4 text-xs text-gray-500">
                        <p>{formatDateTime(event.startsAt)}</p>
                        {event.venueName && <p className="truncate">{event.venueName}</p>}
                        {event.organization?.name && <p>Hosted by {event.organization.name}</p>}
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-sm">
                        <span className="text-gray-500">
                          {event.registrationStatus === 'open' ? `${event.seatsLeft} seats left` : badge.label}
                        </span>
                        <span className="font-medium text-indigo-600">View & Register →</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {pagination.pages > 1 && (
              <div className="flex items-center justify-between pt-2 text-sm">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="text-gray-500">Page {pagination.page} of {pagination.pages}</span>
                <button
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
