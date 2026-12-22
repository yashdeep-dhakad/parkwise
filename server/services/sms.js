const env = require('../config/env');

// Booking-confirmation SMS via Twilio's REST API (no SDK dependency — uses global fetch).
// If TWILIO_* is not configured (or SMS is disabled), the message is written to the server log (demo mode).

function smsConfigured() {
  return Boolean(env.smsEnabled && env.twilio.accountSid && env.twilio.authToken && env.twilio.from);
}

// Turns a loosely-typed phone number into E.164 (e.g. "98765 43210" -> "+919876543210").
function toE164(phone, countryCode = env.twilio.defaultCountryCode) {
  if (!phone) return '';
  let digits = String(phone).replace(/[^\d+]/g, '');
  const hadPlus = digits.startsWith('+');
  digits = digits.replace(/\+/g, '');
  if (!digits) return '';
  if (hadPlus) return `+${digits}`;
  if (digits.startsWith('00')) return `+${digits.slice(2)}`;
  const local = digits.replace(/^0+/, '');
  if (countryCode && local.length <= 10) return `+${countryCode}${local}`;
  return `+${digits}`;
}

const VEHICLE = { car: 'Car', bike: 'Two-wheeler', other: 'Other' };
const money = (paise) => `Rs.${(Number(paise || 0) / 100).toFixed(2)}`;
const when = (d) => new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });

// Builds the SMS text for a confirmed booking.
function renderBookingSms(booking) {
  const b = booking.toObject ? booking.toObject() : booking;
  const place = b.location?.name || 'your parking';
  const slot = b.slot?.code ? ` Slot ${b.slot.code}.` : '';
  const text =
    `ParkWise: booking ${b.reference} confirmed. ${place}.${slot} ` +
    `${VEHICLE[b.vehicleType] || b.vehicleType}, ${when(b.startTime)} to ${when(b.endTime)} IST. ` +
    `Paid ${money(b.amountPaise)}. Show the QR at the entrance.`;
  return text.slice(0, 300);
}

// Low-level send. Returns { sent, simulated, id }.
async function sendSms({ to, body }) {
  const dest = toE164(to);
  if (!dest) throw new Error('No recipient mobile number.');
  if (!smsConfigured()) {
    console.log(`\n[sms] (demo) Twilio not configured — SMS logged, not sent.\n[sms] To: ${dest}\n[sms] Message: ${body}\n`);
    return { sent: false, simulated: true, to: dest };
  }
  const url = `https://api.twilio.com/2010-04-01/Accounts/${env.twilio.accountSid}/Messages.json`;
  const auth = Buffer.from(`${env.twilio.accountSid}:${env.twilio.authToken}`).toString('base64');
  const params = new URLSearchParams({ To: dest, From: env.twilio.from, Body: body });
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || `Twilio returned ${res.status}`);
  return { sent: true, simulated: false, to: dest, id: data.sid };
}

// Renders + sends the booking confirmation SMS. Returns { skipped: true } when there is no number.
async function sendBookingSms(booking, user) {
  const to = booking?.contactPhone || user?.phone || '';
  const body = renderBookingSms(booking);
  if (!to) return { sent: false, simulated: false, skipped: true, to: '', body };
  const result = await sendSms({ to, body });
  return { ...result, body };
}

module.exports = { smsConfigured, toE164, renderBookingSms, sendSms, sendBookingSms };
