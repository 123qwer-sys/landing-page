/**
 * Cached MongoDB Atlas Connection Helper for Vercel Serverless Functions
 * Reuses a single MongoClient across warm invocations to avoid connection storms.
 */
const { MongoClient } = require('mongodb');

let cachedClient = null;
let cachedDb = null;

function isConfigured() {
  return Boolean(process.env.MONGODB_URI);
}

async function getDb() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured.');
  }
  if (cachedDb) return cachedDb;

  if (!cachedClient) {
    cachedClient = new MongoClient(process.env.MONGODB_URI, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
    });
    await cachedClient.connect();
  }

  const dbName = process.env.MONGODB_DB || 'pura_lifesciences';
  cachedDb = cachedClient.db(dbName);
  return cachedDb;
}

module.exports = { getDb, isConfigured };
