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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-indigo-50/40 to-emerald-50/40 px-4 py-10">
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-emerald-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-indigo-200/30 blur-3xl" />

      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl shadow-slate-200/70 ring-1 ring-slate-200/75">
        <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-600 px-6 py-7 text-center text-white">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-xl font-bold ring-1 ring-white/30 backdrop-blur-sm">
            ✓
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight">You are registered!</h1>
          <p className="mt-1 text-xs text-indigo-50/90">Your unique pass ID and QR ticket have been emailed to you.</p>
        </div>

        <div className="space-y-6 p-6 text-center sm:p-8">
          {qrCodeDataUrl && (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-5">
              <img
                src={qrCodeDataUrl}
                alt={`QR ticket for ${registrationId}`}
                className="h-44 w-44 rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-slate-200/60"
              />
              <p className="rounded-full bg-indigo-50 px-3 py-1 font-mono text-xs font-bold tracking-wide text-indigo-700">
                {registrationId}
              </p>
              <a
                href={qrCodeDataUrl}
                download={`${registrationId}-ticket.png`}
                className={`${buttonPrimary} inline-block text-sm`}
              >
                Download QR Ticket
              </a>
            </div>
          )}

          <div className="relative border-t border-dashed border-slate-200 pt-5">
            <dl className="space-y-3 rounded-2xl bg-slate-50 p-4 text-left text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Event</dt>
                <dd className="text-right font-semibold text-slate-900">{eventTitle}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Ticket</dt>
                <dd className="font-semibold text-slate-900">{ticketName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Starts</dt>
                <dd className="text-right font-semibold text-slate-900">{formatDateTime(startsAt)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Registration ID</dt>
                <dd className="font-mono font-bold text-indigo-700">{registrationId}</dd>
              </div>
            </dl>
          </div>

          <Link to={`/event/${slug}`} className="inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-700">
            ← Back to event page
          </Link>
        </div>
      </div>
    </div>
  );
}
