// Shared leaderboard for Vercel. Stores one best time per name in a Redis sorted set.
// Needs a Redis database with a REST API: add "Upstash Redis" from the Vercel Marketplace
// (Storage tab). It sets UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN (or KV_REST_API_*).
import { nameIsBad } from './_profanity.js';

const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const KEY = 'flight:scores';
const MIN_MS = 30000;          // faster than this is not humanly possible
const MAX_MS = 6 * 3600000;

async function redis(cmd) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

async function top() {
  const flat = await redis(['ZRANGE', KEY, '0', '9', 'WITHSCORES']);
  const scores = [];
  const bad = [];
  for (let i = 0; i < flat.length; i += 2) {
    if (nameIsBad(flat[i])) bad.push(flat[i]);   // anything that got in before, or around, the check
    else scores.push({ name: flat[i], time: Number(flat[i + 1]) });
  }
  if (bad.length) { try { await redis(['ZREM', KEY, ...bad]); } catch (e) {} }
  return scores;
}

const cleanName = (s) =>
  String(s || '').replace(/[^\p{L}\p{N} _.\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'Leaderboard storage is not configured.' });
  try {
    if (req.method === 'GET') return res.status(200).json({ scores: await top() });
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
      const name = cleanName(body.name);
      const time = Math.round(Number(body.time));
      if (!name || !Number.isFinite(time) || time < MIN_MS || time > MAX_MS)
        return res.status(400).json({ error: 'Invalid name or time.' });
      if (nameIsBad(name) || nameIsBad(body.name)) return res.status(400).json({ error: 'That name is not allowed.' });
      await redis(['ZADD', KEY, 'LT', String(time), name]); // LT: only replaces a slower time
      return res.status(200).json({ scores: await top() });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    return res.status(500).json({ error: 'Leaderboard error.' });
  }
}
