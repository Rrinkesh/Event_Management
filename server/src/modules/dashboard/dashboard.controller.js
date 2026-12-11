const Event = require('../events/Event.model');
const Registration = require('../registrations/Registration.model');
const asyncHandler = require('../../utils/asyncHandler');

// Organization Dashboard: fetches event totals, upcoming/past events, and recent sign-ups in parallel
exports.getDashboard = asyncHandler(async (req, res) => {
  const orgId = req.org._id;
  const now = new Date();

  const [totalEvents, activeEvents, upcomingEvents, pastEvents, totals, recentRegistrations] =
    await Promise.all([
      Event.countDocuments({ organization: orgId }),
      Event.countDocuments({ organization: orgId, status: 'published' }),
      Event.find({ organization: orgId, endsAt: { $gte: now } })
        .sort({ startsAt: 1 }).limit(5)
        .select('title slug startsAt status registrationCount'),
      Event.find({ organization: orgId, endsAt: { $lt: now } })
        .sort({ endsAt: -1 }).limit(5)
        .select('title slug endsAt status registrationCount'),
      Event.aggregate([
        { $match: { organization: orgId } },
        { $group: { _id: null, total: { $sum: '$registrationCount' } } },
      ]),
      Registration.find({ organization: orgId })
        .sort({ createdAt: -1 }).limit(5)
        .populate('event', 'title slug')
        .select('name email ticketName event createdAt'),
    ]);

  res.json({
    success: true,
    data: {
      stats: {
        totalEvents,
        activeEvents,
        totalRegistrations: totals[0]?.total || 0,
      },
      upcomingEvents,
      pastEvents,
      recentRegistrations,
    },
  });
});
