/**
 * Admin Auth API — GET session status, POST login / logout
 */
const {
  isAuthConfigured,
  signToken,
  getSessionFromReq,
  setSessionCookie,
  clearSessionCookie,
  verifyCredentials,
} = require('./_lib/auth');

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return req.body;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    if (!isAuthConfigured()) {
      return res.status(200).json({ configured: false, authenticated: false });
    }
    const session = getSessionFromReq(req);
    return res.status(200).json({
      configured: true,
      authenticated: Boolean(session),
      email: session ? session.email : null,
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const body = parseBody(req);
  if (body.action === 'logout') {
    clearSessionCookie(res);
    return res.status(200).json({ ok: true });
  }

  if (!isAuthConfigured()) {
    return res.status(503).json({
      error: 'Admin auth environment variables (ADMIN_EMAIL, ADMIN_PASSWORD, SESSION_SECRET) are not configured on this server.',
    });
  }

  const email = String(body.email || '').trim();
  const password = String(body.password || '');
  if (!verifyCredentials(email, password)) {
    return res.status(401).json({ error: 'Invalid admin email or password.' });
  }

  const token = signToken(email);
  setSessionCookie(res, token);
  return res.status(200).json({ ok: true, email });
};
