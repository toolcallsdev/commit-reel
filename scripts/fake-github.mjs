// Local stand-in for GitHub sign-in, so the full flow runs without an OAuth app.
// Data requests go to the real GitHub with your own `gh` login. HIDE_PRIVATE=1 acts like a login without repo access.
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
const token = execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim();
const read = async (req) => { let s = ''; for await (const c of req) s += c; return s; };
createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost'), json = (o, s = 200) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
  if (url.pathname === '/login/oauth/authorize') { const to = new URL(url.searchParams.get('redirect_uri')); to.searchParams.set('code', 'local'); to.searchParams.set('state', url.searchParams.get('state')); res.writeHead(302, { location: to.href }); return res.end(); }
  if (url.pathname === '/login/oauth/access_token') return json({ access_token: 'local' });
  if (url.pathname.endsWith('/grant')) { await read(req); res.writeHead(204); return res.end(); }
  if (url.pathname === '/graphql') {
    const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: 'Bearer ' + token, 'user-agent': 'commit-reel-local' }, body: await read(req) }), body = await r.json();
    const c = body.data?.viewer?.contributionsCollection;
    if (process.env.HIDE_PRIVATE && c) { c.commitContributionsByRepository = c.commitContributionsByRepository.filter((x) => !x.repository.isPrivate); c.restrictedContributionsCount = 5200; }
    return json(body, r.status);
  }
  json({}, 404);
}).listen(+process.env.PORT || 8798, '127.0.0.1');
