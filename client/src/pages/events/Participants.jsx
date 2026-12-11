import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import api from '../../lib/api';
import { getErrorMessage } from '../../lib/errors';
import { formatDateTime } from '../../lib/format';
import { buttonSecondary, inputClass } from '../../lib/ui';
import { downloadFile } from '../../lib/download';
import useDebounce from '../../lib/useDebounce';
import useEvent from '../../lib/useEvent';
import EmptyState from '../../components/EmptyState';
import LoadingState from '../../components/LoadingState';
import ErrorAlert from '../../components/ErrorAlert';

export default function Participants() {
  const { id } = useParams();
  const { event } = useEvent(id);
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters live in the URL so a refresh or shared link keeps the same view
  const search = searchParams.get('search') || '';
  const ticketId = searchParams.get('ticketId') || '';
  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';
  const page = Number(searchParams.get('page')) || 1;

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput, 300);

  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  // Push the debounced search into the URL and reset to page 1
  useEffect(() => {
    if (debouncedSearch === search) return;
    updateParams({ search: debouncedSearch, page: '' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Fetch whenever a filter or page changes
  useEffect(() => {
    setLoading(true);
    setError('');
    api.get(`/events/${id}/registrations`, {
      params: { search, ticketId, from, to, page, limit: 20 },
    })
      .then(({ data }) => {
        setRows(data.data);
        setPagination(data.pagination);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, search, ticketId, from, to, page]);

  function updateParams(changes) {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setSearchParams(next);
  }

  function clearFilters() {
    setSearchInput('');
    setSearchParams({});
  }

  async function handleExport() {
    setExporting(true);
    try {
      await downloadFile(`/events/${id}/registrations/export`, `${event?.slug || 'event'}-participants.csv`);
    } catch (err) {
      setError(getErrorMessage(err, 'Export failed'));
    } finally {
      setExporting(false);
    }
  }

  const hasFilters = search || ticketId || from || to;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to={`/events/${id}`} className="text-sm text-indigo-600">← Back to event</Link>
          <h1 className="text-2xl font-bold text-gray-900">Participants</h1>
          <p className="text-sm text-gray-500">{pagination.total} registered</p>
        </div>
        <button onClick={handleExport} disabled={exporting || pagination.total === 0} className={buttonSecondary}>
          {exporting ? 'Exporting...' : 'Export CSV'}
        </button>
      </div>

      <div className="grid gap-3 rounded-xl bg-white p-4 shadow-sm md:grid-cols-5">
        <input
          className={`${inputClass} md:col-span-2`}
          placeholder="Search name, email or phone"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select className={inputClass} value={ticketId} onChange={(e) => updateParams({ ticketId: e.target.value, page: '' })}>
          <option value="">All tickets</option>
          {event?.tickets.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
        </select>
        <input type="date" className={inputClass} value={from} onChange={(e) => updateParams({ from: e.target.value, page: '' })} aria-label="Registered from" />
        <input type="date" className={inputClass} value={to} onChange={(e) => updateParams({ to: e.target.value, page: '' })} aria-label="Registered to" />
      </div>

      {hasFilters && (
        <button onClick={clearFilters} className="text-sm text-indigo-600 underline">Clear filters</button>
      )}

      <ErrorAlert message={error} />

      {loading ? (
        <LoadingState label="Loading participants..." />
      ) : rows.length === 0 ? (
        <EmptyState message={hasFilters ? 'No participants match these filters.' : 'No registrations yet.'} />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {rows.map((r) => (
              <Link
                key={r._id}
                to={`/events/${id}/participants/${r._id}`}
                className="block rounded-xl bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-indigo-600">{r.name || r.email}</p>
                  <span className="font-mono text-xs text-gray-500">{r.registrationId}</span>
                </div>
                <p className="mt-1 text-sm text-gray-600">{r.email}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
                  <span>{r.ticketName}{r.phone ? ` · ${r.phone}` : ''}</span>
                  <span>{formatDateTime(r.createdAt)}</span>
                </div>
              </Link>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-xl bg-white shadow-sm md:block">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50 text-left text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Ticket</th>
                  <th className="px-4 py-3 font-medium">Registered</th>
                  <th className="px-4 py-3 font-medium">ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((r) => (
                  <tr key={r._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <Link to={`/events/${id}/participants/${r._id}`} className="font-medium text-indigo-600 hover:underline">
                        {r.name || '-'}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{r.email}</td>
                    <td className="px-4 py-3 text-gray-600">{r.phone || '-'}</td>
                    <td className="px-4 py-3 text-gray-600">{r.ticketName}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDateTime(r.createdAt)}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{r.registrationId}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-sm">
            <button
              disabled={pagination.page <= 1}
              onClick={() => updateParams({ page: String(pagination.page - 1) })}
              className={buttonSecondary}
            >
              Previous
            </button>
            <span className="text-gray-500">Page {pagination.page} of {pagination.pages}</span>
            <button
              disabled={pagination.page >= pagination.pages}
              onClick={() => updateParams({ page: String(pagination.page + 1) })}
              className={buttonSecondary}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
