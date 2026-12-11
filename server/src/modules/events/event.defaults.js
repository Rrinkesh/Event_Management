const DEFAULT_FORM_FIELDS = [
  { key: 'full_name', label: 'Full Name', type: 'short_text', required: true, order: 0 },
  { key: 'email', label: 'Email', type: 'email', required: true, order: 1 },
  { key: 'phone', label: 'Phone', type: 'phone', required: true, order: 2 },
];

const DEFAULT_SECTIONS = [
  { type: 'about', title: 'About the Event', order: 0 },
  { type: 'schedule', title: 'Event Schedule', order: 1 },
  { type: 'venue', title: 'Venue Details', order: 2 },
  { type: 'faqs', title: 'FAQs', order: 3 },
  { type: 'contact', title: 'Contact Information', order: 4 },
];

module.exports = { DEFAULT_FORM_FIELDS, DEFAULT_SECTIONS };
