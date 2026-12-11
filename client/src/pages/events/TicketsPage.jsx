import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../lib/api';
import { getErrorMessage } from '../../lib/errors';
import { buttonPrimary, buttonSecondary, inputClass } from '../../lib/ui';
import useEvent from '../../lib/useEvent';
import FormField from '../../components/FormField';

const MAX_TICKETS = 10;
const QUICK_ADD = ['General', 'Student Pass', 'VIP'];

const normalizeTicket = (t) => ({
  id: t._id,
  name: t.name,
  description: t.description || '',
  quantity: t.quantity,
  sold: t.sold || 0,
  remaining: t.remaining ?? t.quantity,
});

function validateTickets(tickets) {
  const problems = [];
  if (tickets.length === 0) problems.push('Add at least one ticket category.');

  const names = tickets.map((t) => t.name.trim().toLowerCase());
  if (new Set(names).size !== names.length) problems.push('Ticket names must be unique.');

  tickets.forEach((t) => {
    if (t.name.trim().length < 2) problems.push('Each ticket needs a name of at least 2 characters.');
    const quantity = Number(t.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      problems.push(`"${t.name || 'Ticket'}" needs a quantity of 1 or more.`);
    } else if (quantity < t.sold) {
      problems.push(`"${t.name}" cannot go below ${t.sold} (already sold).`);
    }
  });

  return [...new Set(problems)];
}

export default function TicketsPage() {
  const { id } = useParams();
  const { event, error: loadError, loading } = useEvent(id);

  const [tickets, setTickets] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [problems, setProblems] = useState([]);

  useEffect(() => {
    if (event && !tickets) setTickets(event.tickets.map(normalizeTicket));
  }, [event, tickets]);

  if (loadError) return <p className="rounded bg-red-50 p-4 text-red-600">{loadError}</p>;
  if (loading || !tickets) return <p className="text-gray-500">Loading tickets...</p>;

  const totalQuantity = tickets.reduce((sum, t) => sum + (Number(t.quantity) || 0), 0);
  const overCapacity = totalQuantity > event.maxRegistrations;

  function update(index, patch) {
    setTickets(tickets.map((t, i) => (i === index ? { ...t, ...patch } : t)));
    setDirty(true);
    setProblems([]);
  }

  function addTicket(name = '') {
    if (tickets.length >= MAX_TICKETS) return;
    setTickets([...tickets, { id: null, name, description: '', quantity: 50, sold: 0, remaining: 50 }]);
    setDirty(true);
  }

  function removeTicket(index) {
    setTickets(tickets.filter((_, i) => i !== index));
    setDirty(true);
  }

  async function save() {
    const found = validateTickets(tickets);
    setProblems(found);
    if (found.length) return;

    setSaving(true);
    setSaveError('');
    try {
      const payload = {
        tickets: tickets.map((t) => ({
          ...(t.id ? { id: t.id } : {}),
          name: t.name.trim(),
          description: t.description.trim(),
          quantity: Number(t.quantity),
        })),
      };
      const { data } = await api.put(`/events/${id}/tickets`, payload);
      setTickets(data.data.map(normalizeTicket));
      setDirty(false);
    } catch (err) {
      setSaveError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to={`/events/${id}`} className="text-sm text-indigo-600">← Back to event</Link>
          <h1 className="text-2xl font-bold text-gray-900">Tickets</h1>
          <p className="text-sm text-gray-500">
            Registrations are free. Categories decide who can register and how many seats each group gets.
          </p>
        </div>
        <button onClick={save} disabled={saving || !dirty} className={buttonPrimary}>
          {saving ? 'Saving...' : 'Save tickets'}
        </button>
      </div>

      {saveError && <p className="rounded bg-red-50 p-3 text-sm text-red-600">{saveError}</p>}
      {problems.length > 0 && (
        <div className="rounded bg-red-50 p-3 text-sm text-red-600">
          {problems.map((p) => <p key={p}>{p}</p>)}
        </div>
      )}

      {overCapacity && (
        <div className="rounded bg-yellow-50 p-3 text-sm text-yellow-800">
          Ticket quantities add up to {totalQuantity}, but the event allows {event.maxRegistrations} registrations.
          Registrations stop at {event.maxRegistrations}.
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {QUICK_ADD.filter((name) => !tickets.some((t) => t.name === name)).map((name) => (
          <button key={name} type="button" onClick={() => addTicket(name)} disabled={tickets.length >= MAX_TICKETS} className={buttonSecondary}>
            + {name}
          </button>
        ))}
        <button type="button" onClick={() => addTicket()} disabled={tickets.length >= MAX_TICKETS} className={buttonSecondary}>
          + Custom ticket
        </button>
      </div>

      {tickets.length === 0 && (
        <p className="rounded-xl border-2 border-dashed border-gray-300 p-8 text-center text-gray-500">
          No ticket categories yet. You need at least one before you can publish.
        </p>
      )}

      <ul className="space-y-4">
        {tickets.map((ticket, index) => {
          const hasSales = ticket.sold > 0;
          return (
            <li key={ticket.id || `new-${index}`} className="space-y-4 rounded-xl bg-white p-5 shadow-sm">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Category name">
                  <input className={inputClass} maxLength={60} value={ticket.name}
                    onChange={(e) => update(index, { name: e.target.value })} placeholder="e.g. Student Pass" />
                </FormField>
                <FormField label="Quantity" hint={hasSales ? `${ticket.sold} already sold` : undefined}>
                  <input type="number" min={Math.max(1, ticket.sold)} className={inputClass} value={ticket.quantity}
                    onChange={(e) => update(index, { quantity: e.target.value })} />
                </FormField>
              </div>

              <FormField label="Description (optional)">
                <input className={inputClass} maxLength={300} value={ticket.description}
                  onChange={(e) => update(index, { description: e.target.value })} placeholder="Who this ticket is for" />
              </FormField>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3 text-sm">
                <p className="text-gray-600">
                  Sold <span className="font-medium text-gray-900">{ticket.sold}</span> ·
                  Remaining <span className="font-medium text-gray-900">{Math.max(0, Number(ticket.quantity) - ticket.sold)}</span>
                </p>
                <button
                  type="button"
                  onClick={() => removeTicket(index)}
                  disabled={hasSales}
                  title={hasSales ? 'This category has registrations and cannot be removed' : undefined}
                  className="text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Remove category
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
