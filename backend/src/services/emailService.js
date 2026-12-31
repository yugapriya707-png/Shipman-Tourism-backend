const transporter = require('../config/mailer');
const env = require('../config/env');

async function sendEmail({ to, subject, html, text }) {
  if (!to) return { skipped: true };

  if (!env.smtp.enabled || !transporter) {
    console.log(`[EMAIL-DEV] To: ${to} | Subject: ${subject}`);
    return { skipped: true, mode: 'console' };
  }

  try {
    const info = await transporter.sendMail({
      from: env.smtp.from,
      to,
      subject,
      text: text || subject,
      html: html || `<p>${text || subject}</p>`,
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error('[EMAIL-ERROR]', err.message);
    return { sent: false, error: err.message };
  }
}

async function sendBookingConfirmationEmail(booking, bus) {
  return sendEmail({
    to: booking.email,
    subject: `Booking Received - ${booking.bookingCode} | SHIPMAN TOURISM`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
        <div style="background:#0B2545;color:#fff;padding:20px;">
          <h2 style="margin:0;">SHIPMAN TOURISM</h2>
          <p style="margin:6px 0 0;color:#93c5fd;">Sempatti Bus Stand, Dindigul, Tamil Nadu</p>
        </div>
        <div style="padding:20px;color:#1e293b;">
          <p>Hello <strong>${booking.customerName}</strong>,</p>
          <p>Thank you for choosing <strong>Shipman Tourism</strong>! Your bus rental booking has been recorded.</p>
          <table style="width:100%;border-collapse:collapse;margin:16px 0;">
            <tr><td style="padding:6px 0;color:#64748b;">Booking ID</td><td><strong>${booking.bookingCode}</strong></td></tr>
            <tr><td style="padding:6px 0;color:#64748b;">Selected Bus</td><td>${bus?.name || 'Tourist Bus'}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;">Journey</td><td>${booking.journeyDate} (${booking.pickupTime}) → ${booking.returnDate} (${booking.returnTime})</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;">Destination</td><td>${booking.destination}</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;">Total Rental Price</td><td><strong>₹${Number(booking.totalRentalPrice).toLocaleString('en-IN')}</strong></td></tr>
            <tr><td style="padding:6px 0;color:#64748b;">Advance Required</td><td>₹${Number(booking.advanceAmount).toLocaleString('en-IN')} (Non-refundable)</td></tr>
            <tr><td style="padding:6px 0;color:#64748b;">Security Deposit</td><td>₹${(Number(booking.securityDeposit) + Number(booking.additionalDeposit)).toLocaleString('en-IN')} (Refundable)</td></tr>
          </table>
          <p style="font-size:13px;color:#475569;">Please bring your original physical driving licence at pickup (Sempatti Bus Stand). For support, call 8608898610 / 9840775651.</p>
        </div>
      </div>
    `,
  });
}

async function sendPasswordResetEmail(user, resetLink) {
  return sendEmail({
    to: user.email,
    subject: 'Password Reset Request | SHIPMAN TOURISM',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:10px;">
        <h2 style="color:#0B2545;">SHIPMAN TOURISM</h2>
        <p>Hello ${user.fullName},</p>
        <p>We received a request to reset your password. Click the button below within 30 minutes:</p>
        <p><a href="${resetLink}" style="background:#F97316;color:#fff;padding:12px 22px;text-decoration:none;border-radius:6px;display:inline-block;">Reset Password</a></p>
        <p style="font-size:12px;color:#64748b;">If you did not request this, please ignore this email.</p>
      </div>
    `,
  });
}

module.exports = { sendEmail, sendBookingConfirmationEmail, sendPasswordResetEmail };
