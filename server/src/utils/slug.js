const slugify = require('slugify');
const Event = require('../modules/events/Event.model');

async function generateUniqueSlug(title) {
  const base = slugify(title, { lower: true, strict: true }).slice(0, 60) || 'event';
  let slug = base;
  let counter = 1;
  while (await Event.exists({ slug })) {
    counter += 1;
    slug = `${base}-${counter}`;
  }
  return slug;
}

module.exports = { generateUniqueSlug };
