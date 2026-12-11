const mongoose = require('mongoose');
const Organization = require('../organizations/Organization.model');
const Event = require('../events/Event.model');
const Registration = require('../registrations/Registration.model');
const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');
const { escapeRegex } = require('../../utils/regex');

// Returns the verified admin's Firebase identity (protected by requireAuth + requireAdmin)
exports.getMe = (req, res) => {
  res.json({
    success: true,
    data: {
      uid: req.firebaseUser.uid,
      email: req.firebaseUser.email,
    },
  });
};

// Platform-wide counters shown at the top of the Admin Dashboard
exports.getOverview = asyncHandler(async (req, res) => {
  const [
    totalOrganizations,
    activeOrganizations,
    totalEvents,
    publishedEvents,
    takenDownEvents,
    totalRegistrations,
  ] = await Promise.all([
    Organization.countDocuments(),
    Organization.countDocuments({ isActive: true }),
    Event.countDocuments(),
    Event.countDocuments({ status: 'published' }),
    Event.countDocuments({ status: 'taken_down' }),
    Registration.countDocuments(),
  ]);

  res.json({
    success: true,
    data: {
      totalOrganizations,
      activeOrganizations,
      inactiveOrganizations: totalOrganizations - activeOrganizations,
      totalEvents,
      publishedEvents,
      takenDownEvents,
      totalRegistrations,
    },
  });
});

// Lists all organizations with aggregated event and registration counts
exports.listOrganizations = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status === 'active') filter.isActive = true;
  if (req.query.status === 'inactive') filter.isActive = false;

  if (req.query.search) {
    const pattern = new RegExp(escapeRegex(String(req.query.search).slice(0, 100)), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }, { phone: pattern }];
  }

  const [orgs, eventTotals] = await Promise.all([
    Organization.find(filter).sort({ createdAt: -1 }).lean(),
    Event.aggregate([
      {
        $group: {
          _id: '$organization',
          eventCount: { $sum: 1 },
          registrationCount: { $sum: '$registrationCount' },
        },
      },
    ]),
  ]);

  const statsByOrg = new Map(eventTotals.map((t) => [t._id.toString(), t]));
  const data = orgs.map((org) => {
    const stats = statsByOrg.get(org._id.toString());
    return {
      ...org,
      eventCount: stats?.eventCount || 0,
      registrationCount: stats?.registrationCount || 0,
    };
  });

  res.json({ success: true, data });
});

// Activates or deactivates an organization (deactivated orgs cannot log in or serve public events)
exports.updateOrganizationStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Organization not found');

  const org = await Organization.findByIdAndUpdate(
    req.params.id,
    { isActive: req.body.isActive },
    { new: true }
  );
  if (!org) throw new ApiError(404, 'Organization not found');

  res.json({ success: true, data: org });
});

// Lists all events across every organization for admin moderation
exports.listEvents = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  if (req.query.search) {
    const pattern = new RegExp(escapeRegex(String(req.query.search).slice(0, 100)), 'i');
    filter.$or = [{ title: pattern }, { slug: pattern }];
  }

  const events = await Event.find(filter)
    .sort({ createdAt: -1 })
    .populate('organization', 'name email isActive')
    .select('title slug category startsAt endsAt mode status moderationNote registrationCount maxRegistrations organization createdAt')
    .lean();

  res.json({ success: true, data: events });
});

// Takes down a reported/inappropriate event so it is hidden from public pages and cannot be republished
exports.takeDownEvent = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Event not found');

  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'Event not found');
  if (event.status === 'taken_down') throw new ApiError(409, 'Event is already taken down');

  event.status = 'taken_down';
  event.moderationNote = req.body.reason || 'Taken down by platform admin';
  await event.save();

  res.json({ success: true, data: event });
});

// Restores a taken-down event to "unpublished" so the organizer can review and publish it again
exports.restoreEvent = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Event not found');

  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'Event not found');
  if (event.status !== 'taken_down') throw new ApiError(409, 'Only taken down events can be restored');

  event.status = 'unpublished';
  event.moderationNote = '';
  await event.save();

  res.json({ success: true, data: event });
});
