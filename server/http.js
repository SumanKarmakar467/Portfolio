const localRates = new Map();
const encoder = new TextEncoder();
const rateScript = "local n = redis.call('INCR', KEYS[1]); if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end; return n";

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function json(body, status = 200, headers = {}) {
  return Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } });
}

export function reject(status, message) {
  throw new RequestError(status, message);
}

async function readJson(request, limit) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) {
    reject(415, 'Send an application/json request.');
  }
  if (Number(request.headers.get('content-length')) > limit) reject(413, 'This request is too large.');
  if (!request.body) reject(400, 'A request body is required.');

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) reject(413, 'This request is too large.');
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
  } finally {
    if (size > limit) await reader.cancel().catch(() => {});
    reader.releaseLock();
  }

  let body;
  try { body = JSON.parse(text); }
  catch { reject(400, 'The request contains invalid JSON.'); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) reject(400, 'Send a JSON object.');
  return body;
}

export function post(limit, handle) {
  return async (request) => {
    if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405, { allow: 'POST' });
    const origin = request.headers.get('origin');
    if ((origin && origin !== new URL(request.url).origin) || request.headers.get('sec-fetch-site') === 'cross-site') {
      return json({ error: 'This request must come from the portfolio.' }, 403);
    }
    try {
      return await handle(await readJson(request, limit), request);
    } catch (error) {
      if (error instanceof RequestError) return json({ error: error.message }, error.status);
      return json({ error: 'This service is temporarily unavailable.' }, 503);
    }
  };
}

export async function digest(value) {
  const hash = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function hits(key, seconds) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url || token) {
    if (!url || !token) reject(503, 'The service is temporarily unavailable.');
    const response = await fetch(url, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify(['EVAL', rateScript, '1', key, String(seconds)]),
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) reject(503, 'The service is temporarily unavailable.');
    const { result } = await response.json();
    if (!Number.isInteger(result)) reject(503, 'The service is temporarily unavailable.');
    return result;
  }

  const now = Date.now();
  const previous = localRates.get(key);
  if (previous && previous.expires > now) return ++previous.count;
  if (localRates.size > 500) {
    for (const [entry, rate] of localRates) if (rate.expires <= now) localRates.delete(entry);
    if (localRates.size > 1000) reject(429, 'Too many requests. Try again shortly.');
  }
  localRates.set(key, { count: 1, expires: now + seconds * 1000 });
  return 1;
}

export async function limitRequests(request, route, individual, global, seconds) {
  const ip = process.env.VERCEL
    ? request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()
    : null;
  const key = ip ? (await digest(ip)).slice(0, 24) : 'local';
  if (await hits(`lunar:${route}:visitor:${key}`, seconds) > individual
    || await hits(`lunar:${route}:total`, seconds) > global) {
    reject(429, 'Too many requests. Try again shortly.');
  }
}
