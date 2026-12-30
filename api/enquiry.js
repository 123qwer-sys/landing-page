/**
 * Public Enquiry Endpoint — POST /api/enquiry
 * 1) Saves enquiry to MongoDB Atlas `enquiries` collection (when MONGODB_URI is set)
 * 2) Sends email notification via Resend API (when RESEND_API_KEY is set)
 */
const { getDb, isConfigured } = require('./_lib/db');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch {
      return res.status(400).json({ error: 'Invalid JSON payload.' });
    }
  }

  const { name, organisation, email, phone, interest, message, website } = body || {};

  // Honeypot anti-spam check
  if (website) return res.status(200).json({ ok: true });

  if (!name || !organisation || !email || !phone || !message) {
    return res.status(400).json({ error: 'Missing required enquiry fields.' });
  }
  if (!EMAIL_RE.test(String(email))) {
    return res.status(400).json({ error: 'Invalid email address.' });
  }

  const clean = {
    id: 'enq-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
    name: String(name).trim().slice(0, 120),
    organisation: String(organisation).trim().slice(0, 160),
    email: String(email).trim().slice(0, 160),
    phone: String(phone).trim().slice(0, 40),
    interest: String(interest || 'General Enquiry').trim().slice(0, 100),
    message: String(message).trim().slice(0, 3000),
    status: 'new',
    createdAt: new Date().toISOString(),
  };

  let savedToDb = false;
  let emailed = false;

  // 1) Save lead into MongoDB Atlas
  if (isConfigured()) {
    try {
      const db = await getDb();
      await db.collection('enquiries').insertOne(Object.assign({}, clean));
      savedToDb = true;
    } catch (err) {
      console.error('[enquiry] MongoDB insert error:', err && err.message ? err.message : err);
    }
  }

  // 2) Send email via Resend
  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey) {
    const toEmail = process.env.ENQUIRY_TO_EMAIL || 'puralifesciences@gmail.com';
    const fromEmail = process.env.ENQUIRY_FROM_EMAIL || 'Pura Lifesciences <onboarding@resend.dev>';
    const textBody = [
      'New Website Enquiry — Pura Lifesciences',
      '----------------------------------------',
      `Name:         ${clean.name}`,
      `Organisation: ${clean.organisation}`,
      `Email:        ${clean.email}`,
      `Phone:        ${clean.phone}`,
      `Interest:     ${clean.interest}`,
      `Received At:  ${clean.createdAt}`,
      '',
      'Message:',
      clean.message,
    ].join('\n');

    const htmlBody =
      '<div style="font-family:Inter,Arial,sans-serif;color:#092B3C;max-width:600px;margin:0 auto;border:1px solid #DAE2E8;border-radius:6px;overflow:hidden;">' +
      '<div style="background:#092B3C;padding:20px 24px;border-bottom:4px solid #0E7C7B;">' +
      '<h2 style="margin:0;color:#FFFFFF;font-size:20px;">New Website Enquiry</h2>' +
      `<p style="margin:4px 0 0;color:#90D1BB;font-size:13px;">Pura Lifesciences · ${escapeHtml(clean.interest)}</p></div>` +
      '<div style="padding:24px;background:#FFFFFF;">' +
      `<p><strong>Name:</strong> ${escapeHtml(clean.name)}<br><strong>Organisation:</strong> ${escapeHtml(clean.organisation)}<br>` +
      `<strong>Email:</strong> ${escapeHtml(clean.email)}<br><strong>Phone:</strong> ${escapeHtml(clean.phone)}</p>` +
      `<div style="margin-top:16px;padding:14px;background:#F4F7F9;border-left:3px solid #0E7C7B;white-space:pre-wrap;">${escapeHtml(clean.message)}</div></div></div>`;

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: clean.email,
          subject: `New Enquiry: ${clean.interest} — ${clean.organisation}`,
          text: textBody,
          html: htmlBody,
        }),
      });
      emailed = response.ok;
      if (!response.ok) console.error('[enquiry] Resend error:', response.status, await response.text().catch(() => ''));
    } catch (err) {
      console.error('[enquiry] Resend exception:', err && err.message ? err.message : err);
    }
  }

  if (!savedToDb && !emailed) {
    return res.status(503).json({
      error: 'Backend delivery is not configured yet (set MONGODB_URI and/or RESEND_API_KEY in Vercel).',
    });
  }

  return res.status(200).json({ ok: true, id: clean.id, savedToDb, emailed, message: 'Enquiry received.' });
};
