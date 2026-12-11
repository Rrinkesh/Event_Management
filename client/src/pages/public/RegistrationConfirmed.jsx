// Registration Confirmation: shows the unique registration ID and downloadable PNG QR ticket
import { useLocation, useParams, Link } from 'react-router-dom';
import { formatDateTime } from '../../lib/format';
import { buttonPrimary } from '../../lib/ui';

export default function RegistrationConfirmed() {
  const { slug } = useParams();
  const { state } = useLocation();

  // Refreshing the page or opening the link directly loses the router state
  if (!state) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-gray-600">We could not find your registration details here.</p>
        <p className="text-sm text-gray-500">Check your email for the confirmation and QR ticket.</p>
        <Link to={`/event/${slug}`} className="text-indigo-600 underline">Back to event</Link>
      </div>
    );
  }

  const { registrationId, eventTitle, ticketName, startsAt, qrCodeDataUrl } = state;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-md space-y-6 rounded-xl bg-white p-8 text-center shadow">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl text-green-600">
          ✓
        </div>

        <div>
          <h1 className="text-2xl font-bold text-gray-900">You are registered</h1>
          <p className="mt-1 text-sm text-gray-500">Your unique ID and QR ticket have been emailed to you.</p>
        </div>

        {qrCodeDataUrl && (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-5">
            <img
              src={qrCodeDataUrl}
              alt={`QR ticket for ${registrationId}`}
              className="h-44 w-44 rounded-lg bg-white p-2 shadow-sm"
            />
            <p className="font-mono text-sm font-semibold text-indigo-700">{registrationId}</p>
            <a
              href={qrCodeDataUrl}
              download={`${registrationId}-ticket.png`}
              className={`${buttonPrimary} inline-block text-sm`}
            >
              Download QR Ticket
            </a>
          </div>
        )}

        <dl className="space-y-3 rounded-lg bg-gray-50 p-4 text-left text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Event</dt>
            <dd className="text-right font-medium text-gray-900">{eventTitle}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Ticket</dt>
            <dd className="font-medium text-gray-900">{ticketName}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Starts</dt>
            <dd className="text-right font-medium text-gray-900">{formatDateTime(startsAt)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-gray-500">Registration ID</dt>
            <dd className="font-mono font-semibold text-indigo-700">{registrationId}</dd>
          </div>
        </dl>

        <Link to={`/event/${slug}`} className="inline-block text-sm text-indigo-600 underline">
          Back to event page
        </Link>
      </div>
    </div>
  );
}
