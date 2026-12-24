export const hosts = (env) => ({ web: env.GITHUB_WEB || 'https://github.com', api: env.GITHUB_API || 'https://api.github.com' });
const UA = 'commit-reel';

// Reels open in December. Through February you still get the year that just ended.
export const reelYear = (now = new Date()) => now.getUTCMonth() < 2 ? now.getUTCFullYear() - 1 : now.getUTCFullYear();

const YEAR = `query($from:DateTime!,$to:DateTime!){viewer{id login name avatarUrl
 pullRequests(first:100,orderBy:{field:CREATED_AT,direction:DESC}){nodes{createdAt mergedAt}}
 contributionsCollection(from:$from,to:$to){totalCommitContributions totalPullRequestContributions totalIssueContributions totalPullRequestReviewContributions restrictedContributionsCount
  contributionCalendar{weeks{contributionDays{date contributionCount}}}
  commitContributionsByRepository(maxRepositories:100){repository{id name nameWithOwner isPrivate primaryLanguage{name}} contributions{totalCount}}}}}`;
const TIMES = `query($ids:[ID!]!,$me:ID!,$from:GitTimestamp!){nodes(ids:$ids){... on Repository{defaultBranchRef{target{... on Commit{history(first:100,since:$from,author:{id:$me}){nodes{oid authoredDate}}}}}}}}`;

export class GitHubError extends Error { constructor(status) { super('GitHub answered ' + status); this.status = status; } }

async function ask(env, token, query, variables) {
  const res = await fetch(hosts(env).api + '/graphql', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json', 'user-agent': UA },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new GitHubError(res.status);
  const body = await res.json();
  // Partial errors are normal: private repositories come back as null without repo access.
  if (!body.data) throw new GitHubError(502);
  return body.data;
}

export function shape(viewer, nodes, year, now = new Date()) {
  const c = viewer.contributionsCollection, today = now.toISOString().slice(0, 10);
  const days = c.contributionCalendar.weeks.flatMap((w) => w.contributionDays)
    .filter((d) => d.date.startsWith(year + '-') && d.date <= today).map((d) => [d.date, d.contributionCount]);
  const repos = c.commitContributionsByRepository.filter((r) => r.repository)
    .map((r) => ({ name: r.repository.name, full: r.repository.nameWithOwner, private: r.repository.isPrivate, lang: r.repository.primaryLanguage?.name || null, commits: r.contributions.totalCount }))
    .sort((a, b) => b.commits - a.commits);
  const seen = new Set(), times = [];
  for (const n of nodes || []) for (const x of n?.defaultBranchRef?.target?.history?.nodes || [])
    if (!seen.has(x.oid) && x.authoredDate.startsWith(String(year))) { seen.add(x.oid); times.push(Date.parse(x.authoredDate) / 1000); }
  const mine = viewer.pullRequests.nodes.filter((p) => p && p.createdAt.startsWith(String(year)));
  const waits = mine.filter((p) => p.mergedAt).map((p) => (Date.parse(p.mergedAt) - Date.parse(p.createdAt)) / 60000).sort((a, b) => a - b);
  return {
    user: { login: viewer.login, name: viewer.name || viewer.login }, year, days, repos, times,
    commits: c.totalCommitContributions, prs: c.totalPullRequestContributions, issues: c.totalIssueContributions,
    reviews: c.totalPullRequestReviewContributions, hidden: c.restrictedContributionsCount,
    pr: { sample: mine.length, merged: waits.length, medianMinutes: waits.length ? Math.round(waits[Math.floor(waits.length / 2)]) : null },
  };
}

export async function fetchYear(env, token, year, now = new Date()) {
  const from = `${year}-01-01T00:00:00Z`, end = `${year}-12-31T23:59:59Z`;
  const { viewer } = await ask(env, token, YEAR, { from, to: end });
  const ids = viewer.contributionsCollection.commitContributionsByRepository.filter((r) => r.repository)
    .sort((a, b) => b.contributions.totalCount - a.contributions.totalCount).slice(0, 10).map((r) => r.repository.id);
  const nodes = ids.length ? (await ask(env, token, TIMES, { ids, me: viewer.id, from })).nodes : [];
  return shape(viewer, nodes, year, now);
}

export async function exchange(env, code, verifier, redirect_uri) {
  const res = await fetch(hosts(env).web + '/login/oauth/access_token', {
    method: 'POST', headers: { accept: 'application/json', 'content-type': 'application/json', 'user-agent': UA },
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, code_verifier: verifier, redirect_uri }),
  });
  if (!res.ok) throw new GitHubError(res.status);
  return (await res.json()).access_token || null;
}

export async function disconnect(env, token) {
  const res = await fetch(`${hosts(env).api}/applications/${env.GITHUB_CLIENT_ID}/grant`, {
    method: 'DELETE',
    headers: { authorization: 'Basic ' + btoa(env.GITHUB_CLIENT_ID + ':' + env.GITHUB_CLIENT_SECRET), accept: 'application/vnd.github+json', 'content-type': 'application/json', 'user-agent': UA },
    body: JSON.stringify({ access_token: token }),
  });
  return res.status === 204 || res.status === 404 || res.status === 422;
}
