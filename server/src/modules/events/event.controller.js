const Event = require('./Event.model');
const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');
const { generateUniqueSlug } = require('../../utils/slug');
const { findOwnedEvent } = require('./event.service');
const { DEFAULT_FORM_FIELDS, DEFAULT_SECTIONS } = require('./event.defaults');
const { fileUrl } = require('../../middleware/upload');

// Which status changes are allowed from which current status
const STATUS_RULES = {
  publish: { from: ['draft', 'unpublished', 'closed'], to: 'published' },
  unpublish: { from: ['published'], to: 'unpublished' },
  close: { from: ['published'], to: 'closed' },
  cancel: { from: ['draft', 'published', 'unpublished', 'closed'], to: 'cancelled' },
};

exports.listEvents = asyncHandler(async (req, res) => {
  const filter = { organization: req.org._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.time === 'upcoming') filter.endsAt = { $gte: new Date() };
  if (req.query.time === 'past') filter.endsAt = { $lt: new Date() };

  const events = await Event.find(filter)
    .sort({ startsAt: -1 })
    .select('-landingPage -formFields -tickets');

  res.json({ success: true, data: events });
});

exports.createEvent = asyncHandler(async (req, res) => {
  const slug = await generateUniqueSlug(req.body.title);

  const event = await Event.create({
    ...req.body,
    organization: req.org._id,
    slug,
    landingPage: { headline: req.body.title, sections: DEFAULT_SECTIONS },
    formFields: DEFAULT_FORM_FIELDS,
    tickets: [],
  });

  res.status(201).json({ success: true, data: event });
});

exports.getEvent = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.params.id, req.org._id);
  res.json({ success: true, data: event });
});

exports.updateEvent = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.params.id, req.org._id);
  if (event.status === 'taken_down') {
    throw new ApiError(403, 'Taken-down events cannot be modified');
  }

  Object.assign(event, req.body);

  if (event.endsAt <= event.startsAt) {
    throw new ApiError(400, 'End must be after start');
  }
  if (event.registrationOpensAt >= event.registrationClosesAt) {
    throw new ApiError(400, 'Registration must close after it opens');
  }
  if (event.registrationClosesAt > event.endsAt) {
    throw new ApiError(400, 'Registration cannot close after the event ends');
  }
  if (event.maxRegistrations < event.registrationCount) {
    throw new ApiError(
      400,
      `Maximum registrations cannot be less than ${event.registrationCount} (already registered)`
    );
  }

  await event.save();
  res.json({ success: true, data: event });
});

exports.deleteEvent = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.params.id, req.org._id);
  if (event.registrationCount > 0) {
    throw new ApiError(409, 'This event has registrations. Cancel it instead of deleting.');
  }
  await event.deleteOne();
  res.json({ success: true, message: 'Event deleted' });
});

exports.changeStatus = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.params.id, req.org._id);
  const { action } = req.body;
  const rule = STATUS_RULES[action];

  if (!rule.from.includes(event.status)) {
    throw new ApiError(409, `Cannot ${action} an event that is ${event.status}`);
  }
  if (action === 'publish') {
    if (!event.tickets.length) throw new ApiError(400, 'Add at least one ticket category before publishing');
    if (!event.landingPage.headline) throw new ApiError(400, 'Add a landing page headline before publishing');
  }

  event.status = rule.to;
  await event.save();
  res.json({ success: true, data: { status: event.status } });
});

// Banner (any image or video) and logo, sent as multipart form-data
exports.uploadMedia = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.params.id, req.org._id);

  if (req.files?.banner?.[0]) {
    const bannerFile = req.files.banner[0];
    event.bannerUrl = fileUrl(bannerFile);
    event.bannerType = bannerFile.mimetype?.startsWith('video/') ? 'video' : 'image';
  }
  if (req.files?.logo?.[0]) event.logoUrl = fileUrl(req.files.logo[0]);

  await event.save();
  res.json({
    success: true,
    data: { bannerUrl: event.bannerUrl, bannerType: event.bannerType, logoUrl: event.logoUrl },
  });
});
