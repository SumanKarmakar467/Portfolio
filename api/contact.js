import { digest, json, limitRequests, post, reject } from '../server/http.js';

export const config = { runtime: 'edge' };

const validEmail = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

export default post(12_000, async (body, request) => {
  const { name, email, message, website } = body;
  if (website || typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string'
    || !name.trim() || name.length > 100 || !validEmail.test(email.trim()) || email.length > 254
    || message.trim().length < 10 || message.length > 2000 || /[\r\n]/.test(name)) {
    reject(400, 'Check your name, email address, and message.');
  }

  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!key || !from || !to) reject(503, 'Web delivery is unavailable. You can send this as an email draft.');
  await limitRequests(request, 'contact', 4, 40, 600);

  const sender = name.trim();
  const replyTo = email.trim();
  const note = message.trim();
  const idempotencyKey = await digest(JSON.stringify([sender, replyTo, note]));
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${key}`,
      'content-type': 'application/json',
      'Idempotency-Key': `portfolio-contact/${idempotencyKey}`,
    },
    body: JSON.stringify({ from, to: [to], reply_to: replyTo, subject: 'Portfolio inquiry for Suman Karmakar', text: `From: ${sender} <${replyTo}>\n\n${note}` }),
    signal: AbortSignal.timeout(8500),
  });
  if (!response.ok) reject(502, 'The email service couldn’t accept the message. Try again or send an email draft.');
  const payload = await response.json();
  if (typeof payload.id !== 'string' || !payload.id) reject(502, 'The email service did not confirm acceptance.');
  return json({ accepted: true });
});
