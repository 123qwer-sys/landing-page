/**
 * Stateless Signed Cookie Auth Helper (Zero Extra Dependencies)
 * Uses Node built-in `crypto` HMAC-SHA256 + timingSafeEqual.
 */
const crypto = require('crypto');

const COOKIE_NAME = 'pura_admin_session';
const TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getSecret() {
  return process.env.SESSION_SECRET || '';
}

function isAuthConfigured() {
  return Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && process.env.SESSION_SECRET);
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''));
  const bufB = Buffer.from(String(b || ''));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(email) {
  const payload = Buffer.from(JSON.stringify({
    email,
    exp: Date.now() + TTL_MS,
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || !getSecret()) return null;
  const parts = String(token).split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', getSecret()).update(payload).digest('base64url');
  if (!safeEqual(sig, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data || !data.email || Date.now() > Number(data.exp)) return null;
    return data;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const raw = (req.headers && req.headers.cookie) || '';
  const map = {};
  raw.split(';').forEach((pair) => {
    const idx = pair.indexOf('=');
    if (idx === -1) return;
    const k = pair.slice(0, idx).trim();
    const v = pair.slice(idx + 1).trim();
    map[k] = decodeURIComponent(v);
  });
  return map;
}

function getSessionFromReq(req) {
  const cookies = parseCookies(req);
  return verifyToken(cookies[COOKIE_NAME]);
}

function setSessionCookie(res, token) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.floor(TTL_MS / 1000)}`,
  ];
  if (isProd) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(res) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [
    `${COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isProd) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function verifyCredentials(email, password) {
  if (!isAuthConfigured()) return false;
  const emailOk = safeEqual(String(email || '').trim().toLowerCase(), process.env.ADMIN_EMAIL.trim().toLowerCase());
  const passOk = safeEqual(password, process.env.ADMIN_PASSWORD);
  return emailOk && passOk;
}

module.exports = {
  isAuthConfigured,
  signToken,
  getSessionFromReq,
  setSessionCookie,
  clearSessionCookie,
  verifyCredentials,
};
