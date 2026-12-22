const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const missing = ['MONGO_URI', 'JWT_SECRET'].filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`\n[config] Missing required environment variables: ${missing.join(', ')}`);
  console.error('[config] Copy server/.env.example to server/.env and fill it in.\n');
  process.exit(1);
}

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  },
  // Transactional email (booking confirmations). Optional: when unset, emails are logged instead of sent.
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: String(process.env.SMTP_SECURE || '').toLowerCase() === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
  mailFrom: process.env.MAIL_FROM || 'ParkWise <no-reply@parkwise.local>',
  // Transactional SMS (booking confirmations) via Twilio. Optional: when unset, texts are logged instead of sent.
  smsEnabled: String(process.env.SMS_ENABLED || 'true').toLowerCase() !== 'false',
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID || '',
    authToken: process.env.TWILIO_AUTH_TOKEN || '',
    from: process.env.TWILIO_FROM || '',
    // Default country code used when a number is entered without one (India).
    defaultCountryCode: process.env.SMS_DEFAULT_COUNTRY_CODE || '91',
  },
  holdMinutes: Number(process.env.HOLD_MINUTES) || 10,
  cancelBeforeHours: Number(process.env.CANCEL_BEFORE_HOURS) || 2,
  checkInEarlyMinutes: 15,
};
