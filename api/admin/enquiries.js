/**
 * Auth-Protected Admin Enquiries API — POST / PATCH / DELETE /api/admin/enquiries
 */
const { getDb, isConfigured } = require('../_lib/db');
const { getSessionFromReq } = require('../_lib/auth');

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return req.body;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const session = getSessionFromReq(req);
  if (!session) return res.status(401).json({ error: 'Unauthorized.' });
  if (!isConfigured()) return res.status(503).json({ error: 'MONGODB_URI is not configured.' });

  try {
    const db = await getDb();
    const col = db.collection('enquiries');
    const body = parseBody(req);

    if (req.method === 'POST') {
      const entry = {
        id: String(body.id || ('enq-' + Date.now().toString(36))),
        name: String(body.name || '').trim().slice(0, 120),
        organisation: String(body.organisation || '').trim().slice(0, 160),
        email: String(body.email || '').trim().slice(0, 160),
        phone: String(body.phone || '').trim().slice(0, 40),
        interest: String(body.interest || 'General Enquiry').trim().slice(0, 100),
        message: String(body.message || '').trim().slice(0, 3000),
        status: String(body.status || 'new').trim().toLowerCase(),
        createdAt: body.createdAt || new Date().toISOString(),
      };
      if (!entry.name || !entry.email) return res.status(400).json({ error: 'Name and email are required.' });
      await col.insertOne(entry);
      delete entry._id;
      return res.status(201).json({ ok: true, enquiry: entry });
    }

    if (req.method === 'PATCH') {
      if (!body.id || !body.status) return res.status(400).json({ error: 'id and status are required.' });
      await col.updateOne(
        { id: String(body.id) },
        { $set: { status: String(body.status).trim().toLowerCase(), updatedAt: new Date().toISOString() } }
      );
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      const id = String(body.id || (req.query && req.query.id) || '');
      if (!id) return res.status(400).json({ error: 'id is required.' });
      await col.deleteOne({ id });
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', 'POST, PATCH, DELETE');
    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    console.error('[admin/enquiries] MongoDB error:', err && err.message ? err.message : err);
    return res.status(502).json({ error: 'Database operation failed.' });
  }
};
