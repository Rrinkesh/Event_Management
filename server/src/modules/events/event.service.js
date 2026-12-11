const mongoose = require('mongoose');
const Event = require('./Event.model');
const ApiError = require('../../utils/ApiError');

// Ownership check: the event must belong to this organization.
// Returns 404 for other orgs' events so their IDs aren't revealed.
async function findOwnedEvent(id, orgId) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Event not found');
  const event = await Event.findOne({ _id: id, organization: orgId });
  if (!event) throw new ApiError(404, 'Event not found');
  return event;
}

function seatsLeft(event) {
  const ticketSeats = event.tickets.reduce((sum, t) => sum + t.remaining, 0);
  return Math.max(0, Math.min(event.maxRegistrations - event.registrationCount, ticketSeats));
}

function getRegistrationStatus(event) {
  const now = new Date();
  if (event.status === 'cancelled') return 'cancelled';
  if (event.status !== 'published') return 'closed';
  if (now < event.registrationOpensAt) return 'not_started';
  if (now > event.registrationClosesAt || now > event.endsAt) return 'ended';
  if (seatsLeft(event) <= 0) return 'sold_out';
  return 'open';
}

// Only the fields a visitor should see (no organization id, no internal counters)
function toPublicEvent(event) {
  const {
    organization, registrationCount, tickets, formFields, landingPage, status, __v, ...rest
  } = event.toObject();

  return {
    ...rest,
    landingPage: {
      ...landingPage,
      sections: landingPage.sections
        .filter((s) => s.isVisible)
        .sort((a, b) => a.order - b.order),
    },
    formFields: [...formFields].sort((a, b) => a.order - b.order),
    tickets: tickets.map((t) => ({
      id: t._id,
      name: t.name,
      description: t.description,
      remaining: t.remaining,
    })),
    registrationStatus: getRegistrationStatus(event),
    seatsLeft: seatsLeft(event),
  };
}

module.exports = { findOwnedEvent, seatsLeft, getRegistrationStatus, toPublicEvent };
