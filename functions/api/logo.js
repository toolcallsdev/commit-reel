import { hosts } from '../../lib/github.js';
import { imagePaths, pickLogo } from '../../lib/logo.js';
import { SESSION, open, readCookie } from '../../lib/session.js';

const TYPES = { png: 'image/png', svg: 'image/svg+xml', webp: 'image/webp' };
const none = (status) => new Response(null, { status, headers: { 'cache-control': 'private, no-store' } });

export async function onRequestGet({ request, env }) {
  const repo = new URL(request.url).searchParams.get('repo') || '';
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || /(^|\/)\.{1,2}(\/|$)/.test(repo)) return none(400);
  const token = await open(readCookie(request, SESSION), env.SESSION_SECRET);
  if (!token) return none(401);
  const ask = (path, accept) => fetch(`${hosts(env).api}/repos/${repo}/${path}`, { headers: { authorization: 'Bearer ' + token, accept, 'user-agent': 'commit-reel' } });
  const tree = await ask('git/trees/HEAD?recursive=1', 'application/vnd.github+json');
  if (!tree.ok) return none(404);
  const path = pickLogo(imagePaths(await tree.text()));
  if (!path) return none(204);
  const file = await ask('contents/' + path.split('/').map(encodeURIComponent).join('/'), 'application/vnd.github.raw+json');
  if (!file.ok || +file.headers.get('content-length') > 4e6) return none(404);
  // A repo's SVG is someone else's file, so it may only ever be shown as a picture.
  return new Response(file.body, { headers: { 'content-type': TYPES[path.split('.').at(-1).toLowerCase()], 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox" } });
}
