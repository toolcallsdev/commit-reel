import { disconnect } from '../../lib/github.js';
import { SESSION, cookie, open, readCookie } from '../../lib/session.js';

export async function onRequestPost({ request, env }) {
  if (request.headers.get('origin') !== new URL(request.url).origin) return new Response(null, { status: 403 });
  const token = await open(readCookie(request, SESSION), env.SESSION_SECRET);
  let removed = true;
  if (token) try { removed = await disconnect(env, token); } catch { removed = false; }
  // Keep the cookie if GitHub didn't confirm, so the person can try again.
  return Response.json({ removed }, { headers: { 'cache-control': 'no-store', ...(removed && { 'set-cookie': cookie(SESSION, '', 0) }) } });
}
