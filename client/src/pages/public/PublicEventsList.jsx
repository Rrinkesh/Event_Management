// Public Home Directory (/): lets anyone browse, search, and filter all published events without logging in
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import publicApi from '../../lib/publicApi';
import { getErrorMessage } from '../../lib/errors';
import { formatDateTime } from '../../lib/format';
import { inputClass, buttonPrimary, buttonSecondary } from '../../lib/ui';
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
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5">
          <Link to="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm text-white shadow-sm shadow-indigo-500/30">
              ✦
            </span>
            <span>EventPlatform</span>
          </Link>

          <nav className="flex flex-wrap items-center gap-2.5 text-sm">
            {org ? (
              <Link to="/dashboard" className={buttonPrimary}>
                Org Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className={buttonSecondary}>
                  Organization Login
                </Link>
                <Link to="/signup" className={buttonPrimary}>
                  Register Organization
                </Link>
              </>
            )}
            <Link
              to="/admin/login"
              className="rounded-xl px-3 py-2 font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            >
              Admin
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 px-4 pb-16 pt-14 text-white sm:pb-20 sm:pt-16">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-fuchsia-400/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium tracking-wide text-indigo-50 ring-1 ring-white/25 backdrop-blur-sm">
            ✦ Discover &amp; register in seconds
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
            Experiences worth showing up for
          </h1>
          <p className="mt-3 max-w-2xl text-base text-indigo-100/90 sm:text-lg">
            Browse published events across organizations, pick your ticket, and get an instant QR pass. Hosting your own event? Launch a custom page in minutes.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-7 px-4 pb-14">
        <div className="relative z-10 -mt-8 grid gap-3 rounded-2xl bg-white p-4 shadow-xl shadow-slate-200/60 ring-1 ring-slate-200/70 sm:grid-cols-4">
          <div className="relative sm:col-span-2">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 6.05 6.05a7.5 7.5 0 0 0 10.6 10.6Z" />
            </svg>
            <input
              className={`${inputClass} pl-10`}
              placeholder="Search events by title, topic or venue"
              value={searchInput}
              onChange={(e) => { setSearchInput(e.target.value); setPage(1); }}
            />
          </div>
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
            <option value="">Online &amp; Offline</option>
            <option value="offline">Offline</option>
            <option value="online">Online</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {TIME_TABS.map((t) => (
              <button
                key={t.value}
                onClick={() => { setTime(t.value); setPage(1); }}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  time === t.value
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/25'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200/80 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
            {hasFilters && (
              <button
                onClick={resetFilters}
                className="ml-1 rounded-full px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
              >
                Clear filters
              </button>
            )}
          </div>
          <span className="text-sm font-medium text-slate-500">
            {pagination.total} {pagination.total === 1 ? 'event' : 'events'}
          </span>
        </div>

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
                const hostName = event.organization?.name || '';
                return (
                  <Link
                    key={event.id}
                    to={`/event/${event.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/75 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10"
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                      {event.bannerUrl ? (
                        <BannerMedia
                          src={event.bannerUrl}
                          type={event.bannerType}
                          autoPlay={false}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 px-5 text-center text-lg font-bold text-white">
                          {event.title}
                        </div>
                      )}
                      <span className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-semibold shadow-sm backdrop-blur-sm ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                          {event.category}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium capitalize text-slate-600">
                          {event.mode}
                        </span>
                      </div>

                      <h2 className="mt-2.5 line-clamp-2 text-lg font-bold text-slate-900 transition-colors group-hover:text-indigo-600">
                        {event.title}
                      </h2>
                      {(event.subheadline || event.description) && (
                        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                          {event.subheadline || event.description}
                        </p>
                      )}

                      <div className="mt-auto space-y-1.5 pt-4 text-xs text-slate-500">
                        <p className="flex items-center gap-1.5 font-medium text-slate-600">
                          <span aria-hidden="true">📅</span>
                          <span>{formatDateTime(event.startsAt)}</span>
                        </p>
                        {event.venueName && (
                          <p className="flex items-center gap-1.5 truncate">
                            <span aria-hidden="true">📍</span>
                            <span className="truncate">{event.venueName}</span>
                          </p>
                        )}
                        {hostName && (
                          <p className="flex items-center gap-1.5 pt-0.5">
                            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                              {hostName.charAt(0).toUpperCase()}
                            </span>
                            <span className="truncate">Hosted by {hostName}</span>
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-sm">
                        <span className="text-xs font-medium text-slate-500">
                          {event.registrationStatus === 'open' ? `${event.seatsLeft} seats left` : badge.label}
                        </span>
                        <span className="font-semibold text-indigo-600 transition-transform group-hover:translate-x-0.5">
                          View &amp; Register →
                        </span>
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
                  className={buttonSecondary}
                >
                  Previous
                </button>
                <span className="font-medium text-slate-500">Page {pagination.page} of {pagination.pages}</span>
                <button
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                  className={buttonSecondary}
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
