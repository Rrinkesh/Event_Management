import { useEffect } from 'react';

export const FONTS = ['Inter', 'Poppins', 'Roboto', 'Merriweather'];

export const SECTION_META = {
  about: { label: 'About the Event', defaultTitle: 'About the Event', defaultContent: { text: '' } },
  schedule: { label: 'Event Schedule', defaultTitle: 'Schedule', defaultContent: { items: [] } },
  speakers: { label: 'Speakers / Guests', defaultTitle: 'Speakers', defaultContent: { items: [] } },
  sponsors: { label: 'Sponsors', defaultTitle: 'Sponsors', defaultContent: { items: [] } },
  venue: { label: 'Venue Details', defaultTitle: 'Venue', defaultContent: { address: '', mapUrl: '' } },
  faqs: { label: 'FAQs', defaultTitle: 'FAQs', defaultContent: { items: [] } },
  contact: { label: 'Contact Information', defaultTitle: 'Contact', defaultContent: { email: '', phone: '', website: '' } },
};

// Only http(s) links are rendered. Blocks javascript: and other unsafe schemes.
export const isHttpUrl = (value) => /^https?:\/\//i.test(value || '');

export function createSection(type) {
  return {
    type,
    title: SECTION_META[type].defaultTitle,
    isVisible: true,
    content: structuredClone(SECTION_META[type].defaultContent),
  };
}

// Events created before this part may have sections with content: {}.
// Merging with defaults guarantees every editor field exists.
export function normalizeSection(section) {
  const meta = SECTION_META[section.type];
  return {
    type: section.type,
    title: section.title ?? meta.defaultTitle,
    isVisible: section.isVisible ?? true,
    content: { ...structuredClone(meta.defaultContent), ...(section.content || {}) },
  };
}

export function normalizeLandingPage(page) {
  return {
    template: page.template || 'classic',
    theme: { ...page.theme },
    headline: page.headline || '',
    subheadline: page.subheadline || '',
    highlights: page.highlights || [],
    sections: [...(page.sections || [])]
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(normalizeSection),
  };
}

// Loads the chosen Google Font once, when it is selected
export function useGoogleFont(family) {
  useEffect(() => {
    const id = `font-${family}`;
    if (!family || document.getElementById(id)) return;

    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${family}:wght@400;600;700&display=swap`;
    document.head.appendChild(link);
  }, [family]);
}
