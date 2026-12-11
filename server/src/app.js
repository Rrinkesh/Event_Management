// Main Express application: sets security/CORS headers, mounts all API modules, and handles errors
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const errorHandler = require('./middleware/error');

const authRoutes = require('./modules/auth/auth.routes');
const organizationRoutes = require('./modules/organizations/organizations.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');
const eventRoutes = require('./modules/events/event.routes');
const landingPageRoutes = require('./modules/landingPage/landingPage.routes');
const formRoutes = require('./modules/forms/form.routes');
const ticketRoutes = require('./modules/tickets/ticket.routes');
const registrationRoutes = require('./modules/registrations/registration.routes');
const publicRoutes = require('./modules/public/public.routes');
const adminRoutes = require('./modules/admin/admin.routes');

const app = express();

// Security headers and frontend CORS whitelist
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: env.clientUrl }));
app.use(express.json({ limit: '1mb' }));

// Health check for Render / uptime monitoring
app.get('/api/health', (req, res) => res.json({ success: true, message: 'API is running' }));

// Feature routes
app.use('/api/auth', authRoutes);
app.use('/api/organizations', organizationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/events/:id/landing-page', landingPageRoutes);
app.use('/api/events/:id/form', formRoutes);
app.use('/api/events/:id/tickets', ticketRoutes);
app.use('/api/events/:id/registrations', registrationRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);

// Catch unknown routes and pass errors to the central error handler
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use(errorHandler);

module.exports = app;
