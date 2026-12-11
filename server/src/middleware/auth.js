const { getAuth } = require('firebase-admin/auth');
require('../config/firebase');
const env = require('../config/env');
const Organization = require('../modules/organizations/Organization.model');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Step A: verify the Firebase ID token
const requireAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new ApiError(401, 'Missing auth token');

  try {
    req.firebaseUser = await getAuth().verifyIdToken(token);
  } catch {
    throw new ApiError(401, 'Invalid or expired token');
  }
  next();
});

// Step B: load the organization that owns this Firebase account
const requireOrganization = asyncHandler(async (req, res, next) => {
  const org = await Organization.findOne({ firebaseUid: req.firebaseUser.uid });
  if (!org) throw new ApiError(404, 'Organization profile not found. Please complete registration.');
  if (!org.isActive) throw new ApiError(403, 'This account has been deactivated');

  req.org = org;
  next();
});

// Step C: verify the Firebase user is a platform admin
const requireAdmin = (req, res, next) => {
  const email = req.firebaseUser?.email?.toLowerCase();
  const isClaimAdmin = req.firebaseUser?.admin === true;
  const isAllowlisted = Boolean(email && env.adminEmails.includes(email));

  if (!isClaimAdmin && !isAllowlisted) {
    return next(new ApiError(403, 'Admin access required'));
  }
  next();
};

// Use both together on any owner-only route
const protectOrganization = [requireAuth, requireOrganization];
const protectAdmin = [requireAuth, requireAdmin];

module.exports = { requireAuth, requireOrganization, requireAdmin, protectOrganization, protectAdmin };
