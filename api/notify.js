import { json, limitRequests, post, reject } from '../server/http.js';

export const config = { runtime: 'edge' };

export default post(512, async (body, request) => {
  if (body.event !== 'portfolio.visit' || Object.keys(body).length !== 1) reject(400, 'Unsupported event.');
  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook) return new Response(null, { status: 204 });
  await limitRequests(request, 'visit', 1, 30, 3600);

  const response = await fetch(webhook, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ content: 'A visitor opened Suman Karmakar’s portfolio.', allowed_mentions: { parse: [] } }),
    signal: AbortSignal.timeout(3500),
  });
  if (!response.ok) reject(502, 'The visit notifier is unavailable.');
  return json({ ok: true });
});
