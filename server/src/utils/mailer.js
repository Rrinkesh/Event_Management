const nodemailer = require('nodemailer');
const QRCode = require('qrcode');
const env = require('../config/env');

const isSmtpConfigured = Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);

const transporter = isSmtpConfigured
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      auth: { user: env.smtp.user, pass: env.smtp.pass },
    })
  : null;

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Sends the registration confirmation email with the unique ID and inline QR ticket PNG
async function sendRegistrationEmail({
  to,
  name,
  eventTitle,
  ticketName,
  registrationId,
  startsAt,
  organizationName,
  organizationEmail,
}) {
  if (!transporter) {
    console.warn('SMTP not configured; skipping confirmation email for', registrationId);
    return;
  }

  const qrBuffer = await QRCode.toBuffer(registrationId, { width: 260, margin: 2 });
  const formattedDate = new Date(startsAt).toUTCString();
  const safeDisplay = organizationName ? organizationName.replace(/["\r\n]/g, '') : 'Event Platform';
  const fromAddress = env.smtp.from || `"${safeDisplay}" <${env.smtp.user}>`;

  await transporter.sendMail({
    from: fromAddress,
    replyTo: organizationEmail || undefined,
    to,
    subject: `Your ticket & QR code for ${eventTitle}`,
    text: [
      `Hi ${name || 'there'},`,
      '',
      `You're registered for ${eventTitle} (${ticketName}).`,
      organizationName ? `Hosted by: ${organizationName}${organizationEmail ? ` (${organizationEmail})` : ''}` : '',
      `Registration ID: ${registrationId}`,
      `Starts: ${formattedDate}`,
      '',
      'Your QR ticket is attached to this email. Show it at check-in.',
    ].filter(Boolean).join('\n'),
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #111827;">
        <h2 style="margin: 0 0 8px;">You're registered for ${escapeHtml(eventTitle)}</h2>
        <p style="margin: 0 0 20px; color: #4b5563;">Hi ${escapeHtml(name || 'there')}, here is your event pass${organizationName ? ` from <strong>${escapeHtml(organizationName)}</strong>` : ''}.</p>
        <div style="border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px; text-align: center; background: #f9fafb;">
          <img src="cid:ticket-qr" alt="QR Ticket for ${escapeHtml(registrationId)}" width="200" height="200" style="display: block; margin: 0 auto 12px;" />
          <p style="margin: 0; font-size: 12px; color: #6b7280;">Registration ID</p>
          <p style="margin: 4px 0 0; font-family: monospace; font-size: 18px; font-weight: bold; color: #4338ca;">${escapeHtml(registrationId)}</p>
        </div>
        <table style="width: 100%; margin-top: 20px; font-size: 14px; border-collapse: collapse;">
          ${organizationName ? `<tr><td style="padding: 6px 0; color: #6b7280;">Organizer</td><td style="padding: 6px 0; text-align: right; font-weight: 600;">${escapeHtml(organizationName)}${organizationEmail ? ` (${escapeHtml(organizationEmail)})` : ''}</td></tr>` : ''}
          <tr><td style="padding: 6px 0; color: #6b7280;">Ticket</td><td style="padding: 6px 0; text-align: right; font-weight: 600;">${escapeHtml(ticketName)}</td></tr>
          <tr><td style="padding: 6px 0; color: #6b7280;">Starts</td><td style="padding: 6px 0; text-align: right; font-weight: 600;">${escapeHtml(formattedDate)}</td></tr>
        </table>
      </div>
    `,
    attachments: [
      {
        filename: `${registrationId}-ticket.png`,
        content: qrBuffer,
        cid: 'ticket-qr',
      },
    ],
  });
}

module.exports = { sendRegistrationEmail };
