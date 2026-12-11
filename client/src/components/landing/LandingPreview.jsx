import { formatDateTime } from '../../lib/format';
import { assetUrl } from '../../lib/assets';
import { isHttpUrl, useGoogleFont } from '../../lib/landing';
import BannerMedia from '../BannerMedia';

export default function LandingPreview({
  event,
  page,
  ctaHref,
  hideEmptySections = false,
  sidebar = null,
}) {
  useGoogleFont(page.theme.fontFamily);

  const { primaryColor, backgroundColor, fontFamily } = page.theme;
  const highlights = page.highlights.filter(Boolean);
  const visibleSections = page.sections.filter((s) => {
    if (!s.isVisible) return false;
    if (!hideEmptySections) return true;
    return hasSectionContent(s, event);
  });

  return (
    <div style={{ backgroundColor, fontFamily: `"${fontFamily}", sans-serif`, color: '#111827' }}>
      <Hero event={event} page={page} ctaHref={ctaHref} />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        <QuickFacts event={event} primaryColor={primaryColor} />

        {highlights.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2">
            {highlights.map((item, index) => (
              <li
                key={index}
                className="rounded-full px-3.5 py-1 text-sm font-medium"
                style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}
              >
                ✦ {item}
              </li>
            ))}
          </ul>
        )}

        <div className={`mt-8 ${sidebar ? 'grid gap-8 lg:grid-cols-12 lg:items-start' : 'space-y-8'}`}>
          <div className={sidebar ? 'space-y-6 lg:col-span-7' : 'space-y-8'}>
            {visibleSections.length === 0 && event.description && (
              <section className="rounded-2xl border border-gray-200/80 bg-white/80 p-6 shadow-sm">
                <h2 className="mb-3 text-xl font-bold" style={{ color: primaryColor }}>
                  About the Event
                </h2>
                <p className="whitespace-pre-line leading-relaxed text-gray-700">{event.description}</p>
              </section>
            )}

            {visibleSections.map((section) => (
              <section
                key={section.type}
                className="rounded-2xl border border-gray-200/80 bg-white/80 p-6 shadow-sm"
              >
                <h2 className="mb-4 text-xl font-bold" style={{ color: primaryColor }}>
                  {section.title}
                </h2>
                <SectionBody section={section} event={event} color={primaryColor} />
              </section>
            ))}
          </div>

          {sidebar && <div className="lg:sticky lg:top-20 lg:col-span-5">{sidebar}</div>}
        </div>
      </div>
    </div>
  );
}

function hasSectionContent(section, event) {
  const { type, content } = section;
  switch (type) {
    case 'about':
      return Boolean(content.text || event.description);
    case 'venue':
      return Boolean(content.address || event.venue?.name || event.venue?.address || event.venue?.meetingUrl);
    case 'contact':
      return Boolean(
        content.email || content.phone || content.website || event.contact?.email || event.contact?.phone
      );
    case 'schedule':
    case 'speakers':
    case 'sponsors':
    case 'faqs':
      return Array.isArray(content.items) && content.items.length > 0;
    default:
      return true;
  }
}

function Hero({ event, page, ctaHref }) {
  const logo = assetUrl(event.logoUrl);
  const primary = page.theme.primaryColor;
  const headline = page.headline || event.title;
  const date = formatDateTime(event.startsAt);

  const ctaButton = (className, style) =>
    ctaHref ? (
      <a href={ctaHref} className={className} style={style}>
        Register now →
      </a>
    ) : (
      <span className={className} style={style}>
        Register now →
      </span>
    );

  if (page.template === 'modern') {
    return (
      <header className="border-b border-gray-200/70 bg-gradient-to-br from-white via-white to-gray-50">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-2 md:items-center lg:py-14">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              {logo && <img src={logo} alt="" className="h-12 w-12 rounded-xl border object-cover shadow-sm" />}
              <span
                className="rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider"
                style={{ backgroundColor: `${primary}18`, color: primary }}
              >
                {event.category} · {event.mode}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
              {headline}
            </h1>
            {page.subheadline && <p className="text-lg text-gray-600">{page.subheadline}</p>}
            <p className="text-sm font-medium text-gray-500">
              {date} · {event.mode === 'online' ? 'Online event' : event.venue?.name || 'Venue TBA'}
            </p>
            <div className="pt-2">
              {ctaButton(
                'inline-flex items-center rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95',
                { backgroundColor: primary }
              )}
            </div>
          </div>

          <div className="aspect-video overflow-hidden rounded-2xl bg-gray-200 shadow-lg ring-1 ring-black/5">
            {event.bannerUrl ? (
              <BannerMedia
                src={event.bannerUrl}
                type={event.bannerType}
                controls
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                className="flex h-full items-center justify-center p-6 text-center text-2xl font-bold text-white"
                style={{ background: `linear-gradient(135deg, ${primary}, #1e1b4b)` }}
              >
                {headline}
              </div>
            )}
          </div>
        </div>
      </header>
    );
  }

  // Classic layout: full-width hero with rich gradient scrim
  return (
    <header
      className="relative flex min-h-[340px] items-center justify-center overflow-hidden text-center text-white sm:min-h-[380px]"
      style={{ background: `linear-gradient(135deg, ${primary}, #111827)` }}
    >
      {event.bannerUrl && (
        <BannerMedia
          src={event.bannerUrl}
          type={event.bannerType}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/45 to-black/35" />

      <div className="relative mx-auto max-w-3xl space-y-4 px-4 py-14 sm:px-6">
        {logo && (
          <img
            src={logo}
            alt=""
            className="mx-auto h-16 w-16 rounded-2xl border-2 border-white/80 bg-white object-cover shadow-md"
          />
        )}
        <div className="flex justify-center">
          <span className="rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
            {event.category} · {event.mode}
          </span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{headline}</h1>
        {page.subheadline && <p className="mx-auto max-w-2xl text-base text-white/90 sm:text-lg">{page.subheadline}</p>}
        <p className="text-sm text-white/80">
          {date} · {event.mode === 'online' ? 'Online event' : event.venue?.name || 'Venue TBA'}
        </p>
        <div className="pt-2">
          {ctaButton(
            'inline-flex items-center rounded-xl bg-white px-6 py-3 text-sm font-semibold shadow-md transition hover:bg-gray-50',
            { color: primary }
          )}
        </div>
      </div>
    </header>
  );
}

function QuickFacts({ event, primaryColor }) {
  const locationLabel = event.mode === 'online'
    ? 'Online Event'
    : event.venue?.name || event.venue?.address || 'Venue TBA';

  const items = [
    { label: 'Starts', value: formatDateTime(event.startsAt) },
    { label: 'Ends', value: formatDateTime(event.endsAt) },
    { label: event.mode === 'online' ? 'Format' : 'Location', value: locationLabel },
    { label: 'Hosted by', value: event.organizer?.name || 'Organizer' },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl border border-gray-200/80 bg-white/90 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: primaryColor }}>
            {item.label}
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-gray-900">{item.value}</p>
        </div>
      ))}
    </div>
  );
}

function SectionBody({ section, event, color }) {
  const { type, content } = section;
  const empty = <p className="text-sm opacity-60">Nothing added yet.</p>;

  switch (type) {
    case 'about': {
      const text = content.text || event.description;
      return text ? <p className="whitespace-pre-line leading-relaxed text-gray-700">{text}</p> : empty;
    }

    case 'schedule':
      return content.items.length === 0 ? empty : (
        <ol className="space-y-4">
          {content.items.map((item, i) => (
            <li key={i} className="flex gap-4 border-l-2 pl-4" style={{ borderColor: color }}>
              <span className="w-24 flex-shrink-0 text-sm font-semibold text-gray-900">{item.time}</span>
              <div>
                <p className="font-medium text-gray-900">{item.title}</p>
                {item.speaker && <p className="text-sm text-gray-500">{item.speaker}</p>}
              </div>
            </li>
          ))}
        </ol>
      );

    case 'speakers':
      return content.items.length === 0 ? empty : (
        <div className="grid gap-4 sm:grid-cols-2">
          {content.items.map((item, i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-gray-50/70 p-4">
              <p className="font-semibold text-gray-900">{item.name}</p>
              {item.role && <p className="mt-0.5 text-sm text-gray-600">{item.role}</p>}
            </div>
          ))}
        </div>
      );

    case 'sponsors':
      return content.items.length === 0 ? empty : (
        <div className="flex flex-wrap gap-3">
          {content.items.map((item, i) => {
            const label = (
              <span className="inline-block rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-800">
                {item.name}
              </span>
            );
            return isHttpUrl(item.url) ? (
              <a key={i} href={item.url} target="_blank" rel="noreferrer noopener" className="hover:opacity-80">
                {label}
              </a>
            ) : (
              <span key={i}>{label}</span>
            );
          })}
        </div>
      );

    case 'venue':
      return (
        <div className="space-y-2 text-gray-700">
          {event.venue?.name && <p className="font-semibold text-gray-900">{event.venue.name}</p>}
          <p className="whitespace-pre-line">
            {content.address || event.venue?.address || (event.mode === 'online' ? 'Online event — link shared after registration.' : 'Venue to be announced.')}
          </p>
          {isHttpUrl(content.mapUrl) && (
            <a
              href={content.mapUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-block text-sm font-medium underline"
              style={{ color }}
            >
              View on map →
            </a>
          )}
        </div>
      );

    case 'faqs':
      return content.items.length === 0 ? empty : (
        <div className="space-y-2">
          {content.items.map((item, i) => (
            <details key={i} className="rounded-xl border border-gray-200 bg-gray-50/60 p-4">
              <summary className="cursor-pointer font-medium text-gray-900">{item.question}</summary>
              <p className="mt-2 whitespace-pre-line text-sm text-gray-600">{item.answer}</p>
            </details>
          ))}
        </div>
      );

    case 'contact': {
      const email = content.email || event.contact?.email;
      const phone = content.phone || event.contact?.phone;
      const website = content.website;
      return (
        <ul className="space-y-1.5 text-sm text-gray-700">
          {email && (
            <li>
              Email:{' '}
              <a href={`mailto:${email}`} className="font-medium underline" style={{ color }}>
                {email}
              </a>
            </li>
          )}
          {phone && (
            <li>
              Phone:{' '}
              <a href={`tel:${phone}`} className="font-medium underline" style={{ color }}>
                {phone}
              </a>
            </li>
          )}
          {isHttpUrl(website) && (
            <li>
              Website:{' '}
              <a href={website} target="_blank" rel="noreferrer noopener" className="font-medium underline" style={{ color }}>
                {website}
              </a>
            </li>
          )}
          {!email && !phone && !website && empty}
        </ul>
      );
    }

    default:
      return null;
  }
}
