/**
 * Auth-Protected Admin State API — GET & PUT /api/admin/state
 * Stores site CMS sections in `site_state` (_id: 'default') and leads in `enquiries`.
 */
const { getDb, isConfigured } = require('../_lib/db');
const { getSessionFromReq } = require('../_lib/auth');

const CMS_KEYS = ['products', 'partners', 'growth', 'offices', 'compliance', 'settings', 'content'];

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
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized. Please sign in.' });
  }
  if (!isConfigured()) {
    return res.status(503).json({ error: 'MONGODB_URI is not configured.' });
  }

  try {
    const db = await getDb();

    if (req.method === 'GET') {
      const [doc, enquiries] = await Promise.all([
        db.collection('site_state').findOne({ _id: 'default' }, { projection: { _id: 0 } }),
        db.collection('enquiries').find({}).sort({ createdAt: -1 }).limit(500).toArray(),
      ]);
      const cleanEnquiries = enquiries.map((e) => {
        const copy = Object.assign({}, e);
        delete copy._id;
        return copy;
      });
      return res.status(200).json({
        ok: true,
        state: doc ? Object.assign({}, doc, { enquiries: cleanEnquiries }) : null,
      });
    }

    if (req.method === 'PUT') {
      const body = parseBody(req);
      const update = { updatedAt: new Date().toISOString(), updatedBy: session.email };
      if (body.section && CMS_KEYS.includes(body.section) && body.value !== undefined) {
        update[body.section] = body.value;
      } else if (body.state && typeof body.state === 'object') {
        CMS_KEYS.forEach((k) => {
          if (body.state[k] !== undefined) update[k] = body.state[k];
        });
      } else {
        return res.status(400).json({ error: 'Invalid state update payload.' });
      }
      await db.collection('site_state').updateOne(
        { _id: 'default' },
        { $set: update },
        { upsert: true }
      );
      return res.status(200).json({ ok: true, updatedAt: update.updatedAt });
    }

    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    console.error('[admin/state] MongoDB error:', err && err.message ? err.message : err);
    return res.status(502).json({ error: 'Database operation failed.' });
  }
};
