import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import publicApi from '../../lib/publicApi';
import { getErrorMessage } from '../../lib/errors';
import { buttonPrimary } from '../../lib/ui';
import { validateRegistration } from '../../lib/registration';
import FormRenderer from '../forms/FormRenderer';
import ErrorAlert from '../ErrorAlert';

export default function RegistrationForm({ event, slug }) {
  const navigate = useNavigate();
  const availableTickets = event.tickets.filter((t) => t.remaining > 0);

  const [ticketId, setTicketId] = useState(availableTickets[0]?.id || '');
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const setValue = (key, value) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');

    if (!ticketId) return setSubmitError('Choose a ticket category.');

    const fieldErrors = validateRegistration(event.formFields, values);
    if (Object.keys(fieldErrors).length) {
      setErrors(fieldErrors);
      return setSubmitError('Please fix the highlighted fields.');
    }

    setSubmitting(true);
    try {
      const { data } = await publicApi.post(`/public/events/${slug}/register`, {
        ticketId,
        answers: cleanAnswers(event.formFields, values),
      });
      navigate(`/event/${slug}/confirmed`, { state: data.data });
    } catch (err) {
      const details = err.response?.data?.details;
      if (details?.length) {
        setErrors(Object.fromEntries(details.map((d) => [d.field, d.message])));
      }
      setSubmitError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <fieldset className="space-y-2.5">
        <legend className="mb-2 text-sm font-semibold text-gray-800">Select Ticket</legend>
        {event.tickets.length === 0 && <p className="text-sm text-gray-500">No tickets available.</p>}
        {event.tickets.map((ticket) => {
          const soldOut = ticket.remaining <= 0;
          const selected = ticketId === ticket.id;
          return (
            <label
              key={ticket.id}
              className={`flex items-start gap-3 rounded-xl border p-3.5 transition ${
                soldOut
                  ? 'cursor-not-allowed border-gray-200 bg-gray-50 opacity-50'
                  : selected
                  ? 'cursor-pointer border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600'
                  : 'cursor-pointer border-gray-200 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              <input
                type="radio"
                name="ticket"
                className="mt-1"
                value={ticket.id}
                disabled={soldOut}
                checked={selected}
                onChange={() => setTicketId(ticket.id)}
              />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-gray-900">{ticket.name}</span>
                {ticket.description && <span className="mt-0.5 block text-xs text-gray-500">{ticket.description}</span>}
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-xs font-semibold text-gray-900">Free</span>
                <span className={`text-xs ${soldOut ? 'text-red-600' : 'text-gray-500'}`}>
                  {soldOut ? 'Sold out' : `${ticket.remaining} left`}
                </span>
              </span>
            </label>
          );
        })}
      </fieldset>

      <FormRenderer fields={event.formFields} values={values} errors={errors} onChange={setValue} />

      <ErrorAlert message={submitError} />

      <button type="submit" disabled={submitting || !ticketId} className={`${buttonPrimary} w-full py-3`}>
        {submitting ? 'Completing registration...' : 'Complete registration'}
      </button>
    </form>
  );
}

function cleanAnswers(fields, values) {
  return Object.fromEntries(
    fields
      .filter((f) => values[f.key] !== undefined && values[f.key] !== '' && values[f.key] !== null)
      .map((f) => [f.key, values[f.key]])
  );
}
