// Public Event Page (/event/:slug): shows the landing page, quick facts, ticket picker, and registration form
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import publicApi from '../../lib/publicApi';
import { getErrorMessage } from '../../lib/errors';
import { formatDateTime } from '../../lib/format';
import { normalizeLandingPage } from '../../lib/landing';
import LandingPreview from '../../components/landing/LandingPreview';
import RegistrationForm from '../../components/public/RegistrationForm';
import LoadingState from '../../components/LoadingState';

const CLOSED_MESSAGES = {
  not_started: 'Registrations open soon.',
  sold_out: 'This event is sold out.',
  ended: 'Registrations for this event have ended.',
  closed: 'Registrations are closed.',
  cancelled: 'This event has been cancelled.',
};

export default function PublicEventPage() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(true);
    publicApi.get(`/public/events/${slug}`)
      .then(({ data }) => setEvent(data.data))
      .catch((err) => setError(getErrorMessage(err, 'Event not found')))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (event) document.title = `${event.title} | EventPlatform`;
  }, [event]);

  async function shareLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted browsers
    }
  }

  if (loading) return <Centered><LoadingState label="Loading event..." /></Centered>;
  if (error) {
    return (
      <Centered>
        <h1 className="text-xl font-semibold text-gray-900">Event not found</h1>
        <p className="mt-2 text-gray-500">{error}</p>
        <Link to="/" className="mt-4 text-sm font-medium text-indigo-600 underline">Browse all events</Link>
      </Centered>
    );
  }

  const page = normalizeLandingPage(event.landingPage);
  const isOpen = event.registrationStatus === 'open';
  const primary = page.theme.primaryColor;

  const registrationCard = (
    <section
      id="register"
      className="rounded-2xl border border-gray-200 bg-white p-6 shadow-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Register</h2>
          <p className="text-xs text-gray-500">Free entry · Instant confirmation &amp; QR pass</p>
        </div>
        {isOpen ? (
          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
            {event.seatsLeft} seats left
          </span>
        ) : (
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600 capitalize">
            {(event.registrationStatus || 'closed').replace('_', ' ')}
          </span>
        )}
      </div>

      <div className="mt-5">
        {isOpen ? (
          <RegistrationForm event={event} slug={slug} />
        ) : (
          <div className="space-y-2 py-4 text-center">
            <p className="font-medium text-gray-700">
              {CLOSED_MESSAGES[event.registrationStatus] || 'Registrations are closed.'}
            </p>
            {event.registrationStatus === 'not_started' && (
              <p className="text-xs text-gray-500">
                Opens {formatDateTime(event.registrationOpensAt)}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="sticky top-0 z-20 border-b border-gray-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/" className="shrink-0 text-sm font-semibold text-indigo-600 hover:underline">
              ← All events
            </Link>
            <span className="hidden text-gray-300 sm:inline">|</span>
            <span className="hidden truncate text-sm font-medium text-gray-700 sm:inline">{event.title}</span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={shareLink}
              className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              {copied ? 'Link copied!' : 'Share'}
            </button>
            {isOpen && (
              <a
                href="#register"
                className="rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:opacity-95"
                style={{ backgroundColor: primary }}
              >
                Register
              </a>
            )}
          </div>
        </div>
      </nav>

      <LandingPreview
        event={event}
        page={page}
        ctaHref="#register"
        hideEmptySections
        sidebar={registrationCard}
      />

      <footer className="border-t border-gray-200 bg-white px-6 py-6 text-center text-xs text-gray-400">
        <Link to="/" className="underline hover:text-gray-600">Browse all events</Link> · Powered by{' '}
        <Link to="/login" className="underline hover:text-gray-600">EventPlatform</Link>
      </footer>
    </div>
  );
}

function Centered({ children }) {
  return <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center text-gray-600">{children}</div>;
}
