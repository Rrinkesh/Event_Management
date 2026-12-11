// Platform Admin Dashboard: manages all organizations (activate/deactivate) and moderates events (take down/restore)
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { getErrorMessage } from '../../lib/errors';
import { formatDateTime } from '../../lib/format';
import { inputClass } from '../../lib/ui';
import useDebounce from '../../lib/useDebounce';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import LoadingState from '../../components/LoadingState';
import ErrorAlert from '../../components/ErrorAlert';

const EVENT_STATUSES = ['', 'published', 'draft', 'unpublished', 'closed', 'cancelled', 'taken_down'];

export default function AdminDashboard() {
  const [tab, setTab] = useState('organizations');
  const [overview, setOverview] = useState(null);
  const [orgs, setOrgs] = useState([]);
  const [events, setEvents] = useState([]);

  const [orgSearch, setOrgSearch] = useState('');
  const [orgStatus, setOrgStatus] = useState('');
  const [eventSearch, setEventSearch] = useState('');
  const [eventStatus, setEventStatus] = useState('');

  const debouncedOrgSearch = useDebounce(orgSearch, 250);
  const debouncedEventSearch = useDebounce(eventSearch, 250);

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');

  const loadOverview = useCallback(async () => {
    const { data } = await api.get('/admin/overview');
    setOverview(data.data);
  }, []);

  const loadOrgs = useCallback(async () => {
    const { data } = await api.get('/admin/organizations', {
      params: { search: debouncedOrgSearch, status: orgStatus },
    });
    setOrgs(data.data);
  }, [debouncedOrgSearch, orgStatus]);

  const loadEvents = useCallback(async () => {
    const { data } = await api.get('/admin/events', {
      params: { search: debouncedEventSearch, status: eventStatus },
    });
    setEvents(data.data);
  }, [debouncedEventSearch, eventStatus]);

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([loadOverview(), loadOrgs(), loadEvents()])
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [loadOverview, loadOrgs, loadEvents]);

  async function toggleOrg(org) {
    const nextActive = !org.isActive;
    if (
      !nextActive &&
      !window.confirm(`Deactivate "${org.name}"? Their account and public event pages will be blocked.`)
    ) {
      return;
    }

    setBusyId(org._id);
    setError('');
    try {
      await api.patch(`/admin/organizations/${org._id}/status`, { isActive: nextActive });
      await Promise.all([loadOverview(), loadOrgs()]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId('');
    }
  }

  async function takeDownEvent(event) {
    const reason = window.prompt(
      `Take down "${event.title}"? Enter an optional moderation note:`,
      'Reported or inappropriate content'
    );
    if (reason === null) return;

    setBusyId(event._id);
    setError('');
    try {
      await api.patch(`/admin/events/${event._id}/takedown`, { reason });
      await Promise.all([loadOverview(), loadEvents()]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId('');
    }
  }

  async function restoreEvent(event) {
    if (!window.confirm(`Restore "${event.title}" back to unpublished?`)) return;

    setBusyId(event._id);
    setError('');
    try {
      await api.patch(`/admin/events/${event._id}/restore`);
      await Promise.all([loadOverview(), loadEvents()]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId('');
    }
  }

  if (loading && !overview) return <LoadingState label="Loading admin dashboard..." />;

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-indigo-500/20 blur-2xl" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">Administration</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Platform Overview</h1>
          <p className="mt-1 text-sm text-slate-300">Manage organizations, moderate events, and track platform registrations.</p>
        </div>
      </div>

      <ErrorAlert message={error} />

      {overview && (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Organizations" value={overview.totalOrganizations} />
          <StatCard label="Active organizations" value={overview.activeOrganizations} />
          <StatCard label="Total events" value={overview.totalEvents} />
          <StatCard label="Total registrations" value={overview.totalRegistrations} />
        </section>
      )}

      <div className="flex gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'organizations', label: `Organizations (${orgs.length})` },
          { id: 'events', label: `Events (${events.length})` },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === item.id
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-slate-200/80 hover:bg-slate-100'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'organizations' ? (
        <section className="space-y-4">
          <div className="grid gap-3 rounded-xl bg-white p-4 shadow-sm sm:grid-cols-3">
            <input
              className={`${inputClass} sm:col-span-2`}
              placeholder="Search organizations by name, email or phone"
              value={orgSearch}
              onChange={(e) => setOrgSearch(e.target.value)}
            />
            <select className={inputClass} value={orgStatus} onChange={(e) => setOrgStatus(e.target.value)}>
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Deactivated</option>
            </select>
          </div>

          {orgs.length === 0 ? (
            <EmptyState message="No organizations found." />
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {orgs.map((org) => (
                  <div key={org._id} className="space-y-3 rounded-xl bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-gray-900">{org.name}</p>
                        <p className="text-sm text-gray-600">{org.email}</p>
                        <p className="text-xs text-gray-500">{org.phone}</p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          org.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {org.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-600">
                      <span>{org.eventCount} events · {org.registrationCount} registrations</span>
                      <button
                        disabled={busyId === org._id}
                        onClick={() => toggleOrg(org)}
                        className={`rounded-lg border px-3 py-1 font-medium disabled:opacity-50 ${
                          org.isActive
                            ? 'border-red-300 text-red-600 hover:bg-red-50'
                            : 'border-green-300 text-green-700 hover:bg-green-50'
                        }`}
                      >
                        {org.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden overflow-x-auto rounded-xl bg-white shadow-sm md:block">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50 text-left text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Organization</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Phone</th>
                    <th className="px-4 py-3 font-medium">Events</th>
                    <th className="px-4 py-3 font-medium">Registrations</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orgs.map((org) => (
                    <tr key={org._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{org.name}</td>
                      <td className="px-4 py-3 text-gray-600">{org.email}</td>
                      <td className="px-4 py-3 text-gray-600">{org.phone}</td>
                      <td className="px-4 py-3 text-gray-600">{org.eventCount}</td>
                      <td className="px-4 py-3 text-gray-600">{org.registrationCount}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            org.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {org.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          disabled={busyId === org._id}
                          onClick={() => toggleOrg(org)}
                          className={`rounded-lg border px-3 py-1 text-xs font-medium disabled:opacity-50 ${
                            org.isActive
                              ? 'border-red-300 text-red-600 hover:bg-red-50'
                              : 'border-green-300 text-green-700 hover:bg-green-50'
                          }`}
                        >
                          {org.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </>
          )}
        </section>
      ) : (
        <section className="space-y-4">
          <div className="grid gap-3 rounded-xl bg-white p-4 shadow-sm sm:grid-cols-3">
            <input
              className={`${inputClass} sm:col-span-2`}
              placeholder="Search events by title or slug"
              value={eventSearch}
              onChange={(e) => setEventSearch(e.target.value)}
            />
            <select className={inputClass} value={eventStatus} onChange={(e) => setEventStatus(e.target.value)}>
              {EVENT_STATUSES.map((s) => (
                <option key={s || 'all'} value={s}>
                  {s ? s.replace('_', ' ') : 'All statuses'}
                </option>
              ))}
            </select>
          </div>

          {events.length === 0 ? (
            <EmptyState message="No events found." />
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {events.map((event) => (
                  <div key={event._id} className="space-y-3 rounded-xl bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-gray-900">{event.title}</p>
                        <p className="text-xs text-gray-500">
                          {event.organization?.name || '-'} · {formatDateTime(event.startsAt)}
                        </p>
                        {event.moderationNote && (
                          <p className="mt-1 text-xs text-red-600">{event.moderationNote}</p>
                        )}
                      </div>
                      <StatusBadge status={event.status} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-xs">
                      <span className="text-gray-600">{event.registrationCount} / {event.maxRegistrations} registered</span>
                      <div className="inline-flex items-center gap-2">
                        {['published', 'closed'].includes(event.status) && (
                          <Link
                            to={`/event/${event.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg border border-gray-300 px-3 py-1 font-medium text-gray-700"
                          >
                            View
                          </Link>
                        )}
                        {event.status === 'taken_down' ? (
                          <button
                            disabled={busyId === event._id}
                            onClick={() => restoreEvent(event)}
                            className="rounded-lg border border-green-300 px-3 py-1 font-medium text-green-700 disabled:opacity-50"
                          >
                            Restore
                          </button>
                        ) : (
                          <button
                            disabled={busyId === event._id}
                            onClick={() => takeDownEvent(event)}
                            className="rounded-lg border border-red-300 px-3 py-1 font-medium text-red-600 disabled:opacity-50"
                          >
                            Take down
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden overflow-x-auto rounded-xl bg-white shadow-sm md:block">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50 text-left text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Event</th>
                    <th className="px-4 py-3 font-medium">Organization</th>
                    <th className="px-4 py-3 font-medium">Starts</th>
                    <th className="px-4 py-3 font-medium">Registrations</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {events.map((event) => (
                    <tr key={event._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{event.title}</p>
                        <p className="text-xs text-gray-500">
                          /{event.slug}
                          {event.moderationNote && (
                            <span className="ml-2 text-red-600">· {event.moderationNote}</span>
                          )}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        <p>{event.organization?.name || '-'}</p>
                        {event.organization && !event.organization.isActive && (
                          <span className="text-xs text-red-600">Org deactivated</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-600">{formatDateTime(event.startsAt)}</td>
                      <td className="px-4 py-3 text-gray-600">
                        {event.registrationCount} / {event.maxRegistrations}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={event.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          {['published', 'closed'].includes(event.status) && (
                            <Link
                              to={`/event/${event.slug}`}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-lg border border-gray-300 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                            >
                              View
                            </Link>
                          )}
                          {event.status === 'taken_down' ? (
                            <button
                              disabled={busyId === event._id}
                              onClick={() => restoreEvent(event)}
                              className="rounded-lg border border-green-300 px-3 py-1 text-xs font-medium text-green-700 hover:bg-green-50 disabled:opacity-50"
                            >
                              Restore
                            </button>
                          ) : (
                            <button
                              disabled={busyId === event._id}
                              onClick={() => takeDownEvent(event)}
                              className="rounded-lg border border-red-300 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              Take down
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
