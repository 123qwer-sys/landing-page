/**
 * Public CMS Read API — GET /api/site-content
 * Returns non-sensitive website content from MongoDB Atlas (`site_state` doc).
 * Customer enquiries are NEVER exposed here.
 */
const { getDb, isConfigured } = require('./_lib/db');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  if (!isConfigured()) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ configured: false, data: null });
  }

  try {
    const db = await getDb();
    const doc = await db.collection('site_state').findOne(
      { _id: 'default' },
      { projection: { _id: 0, enquiries: 0 } }
    );
    // Cache briefly at edge for snappy page loads, stale-while-revalidate
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120');
    return res.status(200).json({ configured: true, data: doc || null });
  } catch (err) {
    console.error('[site-content] MongoDB error:', err && err.message ? err.message : err);
    return res.status(502).json({ error: 'Database unavailable.' });
  }
};
