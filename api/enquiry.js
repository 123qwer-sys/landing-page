/**
 * Serverless Enquiry Endpoint (Vercel / Netlify-compatible Node handler stub)
 *
 * Replace the console.log block with your preferred email/CRM provider
 * (e.g. Resend, SendGrid, Nodemailer SMTP, or Formspree webhook) using
 * environment variables. Never commit API keys to source control.
 *
 * Required env vars (example for Resend):
 *   RESEND_API_KEY
 *   ENQUIRY_TO_EMAIL=puralifesciences@gmail.com
 *   ENQUIRY_FROM_EMAIL=no-reply@puralifesciences.in
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON payload' });
    }
  }

  const { name, organisation, email, phone, interest, message, website } = body || {};

  // Simple honeypot check (if a hidden `website` field is populated, silently accept)
  if (website) {
    return res.status(200).json({ ok: true });
  }

  if (!name || !organisation || !email || !phone || !message) {
    return res.status(400).json({ error: 'Missing required enquiry fields.' });
  }
  if (!EMAIL_RE.test(String(email))) {
    return res.status(400).json({ error: 'Invalid email address.' });
  }

  const clean = {
    name: String(name).trim().slice(0, 120),
    organisation: String(organisation).trim().slice(0, 160),
    email: String(email).trim().slice(0, 160),
    phone: String(phone).trim().slice(0, 40),
    interest: String(interest || 'General').trim().slice(0, 100),
    message: String(message).trim().slice(0, 3000),
    receivedAt: new Date().toISOString(),
  };

  // TODO: Wire up email delivery provider here, e.g.:
  // await fetch('https://api.resend.com/emails', {
  //   method: 'POST',
  //   headers: {
  //     Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify({
  //     from: process.env.ENQUIRY_FROM_EMAIL,
  //     to: [process.env.ENQUIRY_TO_EMAIL],
  //     reply_to: clean.email,
  //     subject: `New Enquiry: ${clean.interest} — ${clean.organisation}`,
  //     text: `${clean.name} (${clean.organisation})\n${clean.email} | ${clean.phone}\n\n${clean.message}`,
  //   }),
  // });

  console.log('[enquiry]', clean);
  return res.status(200).json({ ok: true, message: 'Enquiry received.' });
};
