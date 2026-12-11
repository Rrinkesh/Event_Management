const crypto = require('crypto');
const QRCode = require('qrcode');
const Organization = require('../organizations/Organization.model');
const Event = require('../events/Event.model');
const Registration = require('../registrations/Registration.model');
const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');
const { toPublicEvent, getRegistrationStatus, seatsLeft } = require('../events/event.service');
const { validateAnswers, extractContact } = require('../registrations/registration.validator');
const { sendRegistrationEmail } = require('../../utils/mailer');
const { escapeRegex } = require('../../utils/regex');

const CLOSED_MESSAGES = {
  not_started: 'Registrations have not opened yet',
  sold_out: 'Sorry, this event is sold out',
  ended: 'Registrations for this event have ended',
  closed: 'Registrations are closed',
  cancelled: 'This event has been cancelled',
};

const generateRegistrationId = () => `REG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

// GET /api/public/events?search=&category=&mode=&time=&page=&limit=
exports.listPublicEvents = asyncHandler(async (req, res) => {
  const activeOrgIds = await Organization.find({ isActive: true }).distinct('_id');
  const filter = {
    organization: { $in: activeOrgIds },
    status: { $in: ['published', 'closed'] },
  };

  if (req.query.category) filter.category = req.query.category;
  if (req.query.mode && ['online', 'offline'].includes(req.query.mode)) {
    filter.mode = req.query.mode;
  }
  if (req.query.time === 'upcoming') filter.endsAt = { $gte: new Date() };
  if (req.query.time === 'past') filter.endsAt = { $lt: new Date() };

  if (req.query.search) {
    const pattern = new RegExp(escapeRegex(String(req.query.search).slice(0, 100)), 'i');
    filter.$or = [{ title: pattern }, { description: pattern }, { 'venue.name': pattern }];
  }

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));

  const [events, total] = await Promise.all([
    Event.find(filter)
      .sort({ startsAt: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('organization', 'name logoUrl')
      .select(
        'title slug description category startsAt endsAt mode venue.name bannerUrl bannerType logoUrl maxRegistrations registrationOpensAt registrationClosesAt registrationCount status tickets.remaining landingPage.subheadline organization'
      ),
    Event.countDocuments(filter),
  ]);

  const data = events.map((event) => ({
    id: event._id,
    title: event.title,
    slug: event.slug,
    description: event.description,
    subheadline: event.landingPage?.subheadline || '',
    category: event.category,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    mode: event.mode,
    venueName: event.venue?.name || '',
    bannerUrl: event.bannerUrl || '',
    bannerType: event.bannerType || 'image',
    logoUrl: event.logoUrl || '',
    organization: event.organization
      ? { name: event.organization.name, logoUrl: event.organization.logoUrl || '' }
      : null,
    registrationStatus: getRegistrationStatus(event),
    seatsLeft: seatsLeft(event),
  }));

  res.json({
    success: true,
    data,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

// GET /api/public/events/:slug. Anyone can view published or closed events of active orgs.
exports.getPublicEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({ slug: req.params.slug, status: { $in: ['published', 'closed'] } })
    .populate('organization', 'isActive');
  if (!event || !event.organization?.isActive) throw new ApiError(404, 'Event not found');
  res.json({ success: true, data: toPublicEvent(event) });
});

// POST /api/public/events/:slug/register
exports.registerForEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({ slug: req.params.slug, status: 'published' })
    .populate('organization', 'isActive name email');
  if (!event || !event.organization?.isActive) throw new ApiError(404, 'Event not found');

  const status = getRegistrationStatus(event);
  if (status !== 'open') throw new ApiError(409, CLOSED_MESSAGES[status] || 'Registrations are closed');

  const ticket = event.tickets.id(req.body.ticketId);
  if (!ticket || ticket.remaining <= 0) throw new ApiError(409, 'The selected ticket is sold out');

  // 1. Validate the answers against this event's form
  const answers = validateAnswers(event.formFields, req.body.answers);
  const contact = extractContact(event.formFields, answers);

  // 2. Reject duplicate emails early (the unique index is the final guard)
  if (await Registration.exists({ event: event._id, email: contact.email })) {
    throw new ApiError(409, 'This email is already registered for this event');
  }

  // 3. Reserve a seat atomically. This succeeds only if both the overall
  //    limit and this ticket still have room.
  const reserved = await Event.findOneAndUpdate(
    {
      _id: event._id,
      status: 'published',
      $expr: { $lt: ['$registrationCount', '$maxRegistrations'] },
      tickets: { $elemMatch: { _id: ticket._id, remaining: { $gt: 0 } } },
    },
    {
      $inc: {
        registrationCount: 1,
        'tickets.$.remaining': -1,
        'tickets.$.sold': 1,
      },
    },
    { new: true }
  );
  if (!reserved) throw new ApiError(409, 'Sorry, seats just ran out');

  // 4. Create the registration. If that fails, give the seat back.
  const releaseSeat = () => Event.updateOne(
    { _id: event._id, 'tickets._id': ticket._id },
    { $inc: { registrationCount: -1, 'tickets.$.remaining': 1, 'tickets.$.sold': -1 } }
  );

  let registration;
  try {
    registration = await Registration.create({
      registrationId: generateRegistrationId(),
      event: event._id,
      organization: event.organization._id || event.organization,
      ticketId: ticket._id,
      ticketName: ticket.name,
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      answers,
    });
  } catch (err) {
    await releaseSeat();
    if (err.code === 11000) throw new ApiError(409, 'This email is already registered for this event');
    throw err;
  }

  // 5. Generate QR code for the confirmation screen & send email without blocking response
  const qrCodeDataUrl = await QRCode.toDataURL(registration.registrationId, { width: 260, margin: 2 });

  sendRegistrationEmail({
    to: contact.email,
    name: contact.name,
    eventTitle: event.title,
    ticketName: ticket.name,
    registrationId: registration.registrationId,
    startsAt: event.startsAt,
    organizationName: event.organization?.name,
    organizationEmail: event.organization?.email,
  }).catch((err) => console.error('Confirmation email failed:', err.message));

  res.status(201).json({
    success: true,
    data: {
      registrationId: registration.registrationId,
      eventTitle: event.title,
      ticketName: ticket.name,
      startsAt: event.startsAt,
      qrCodeDataUrl,
    },
  });
});
