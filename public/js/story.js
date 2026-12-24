// Turns a year of GitHub data into facts and picks which slides fit. No DOM, so it can be tested on its own.
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const sum = (a) => a.reduce((x, y) => x + y, 0);
export const dayName = (iso) => `${MONTHS[+iso.slice(5, 7) - 1]} ${+iso.slice(8)}`;
export const hourName = (h) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;

export function facts(data, hourOf = (s) => new Date(s * 1000).getHours()) {
  const total = sum(data.days.map((d) => d[1])), active = data.days.filter((d) => d[1]).length;
  const months = Array(12).fill(0), week = Array(7).fill(0), hours = Array(24).fill(0);
  let best = ['', 0], run = 0, streak = { length: 0, end: '' };
  for (const [date, n] of data.days) {
    months[+date.slice(5, 7) - 1] += n; week[new Date(date + 'T00:00:00Z').getUTCDay()] += n;
    if (n > best[1]) best = [date, n];
    run = n ? run + 1 : 0;
    if (run >= streak.length && run) streak = { length: run, end: date };
  }
  for (const s of data.times) hours[hourOf(s)]++;
  // Today can still be empty without ending a streak.
  const last = data.days.slice(-2).map((d) => d[0]);
  streak.live = streak.length > 0 && last.includes(streak.end);
  streak.start = streak.length ? new Date(Date.parse(streak.end) - (streak.length - 1) * 864e5).toISOString().slice(0, 10) : '';
  const named = sum(data.repos.map((r) => r.commits)), byLang = new Map();
  for (const r of data.repos) if (r.lang) byLang.set(r.lang, (byLang.get(r.lang) || 0) + r.commits);
  const tongue = sum([...byLang.values()]);
  const langs = [...byLang].map(([name, n]) => ({ name, share: n / tongue })).sort((a, b) => b.share - a.share);
  const top = months.indexOf(Math.max(...months));
  return { total, active, months, week, hours, best, streak, named, langs, topMonth: top, night: data.times.length ? sum(hours.slice(0, 5)) / data.times.length : 0, morning: data.times.length ? sum(hours.slice(5, 10)) / data.times.length : 0, topHour: hours.indexOf(Math.max(...hours)) };
}

const TYPES = {
  night: ['The Night', 'Shift', 'Everyone logs off, and that’s when you start. Your best commits have moonlight on them.'],
  dawn: ['The Early', 'Commit', 'You had a green square before most people had coffee.'],
  weekend: ['The Weekend', 'Builder', 'Saturday is a workday when the project is yours.'],
  merge: ['The Merge', 'Machine', 'Open, review, merge, repeat. Your branches don’t get to grow old.'],
  poly: ['The', 'Polyglot', 'New language, same confidence. You pick the tool, then you learn it.'],
  starter: ['The Serial', 'Starter', 'There’s always one more idea, and it always gets its own repo.'],
  metronome: ['The', 'Metronome', 'You show up. Then you show up again. That’s the whole trick.'],
  sprinter: ['The', 'Sprinter', 'Quiet for a while, then everything ships at once.'],
  steady: ['The Steady', 'Hand', 'No drama, no all-nighters. Just work that keeps landing.'],
};
export function type(data, f) {
  const enough = data.times.length >= 20, prs = data.prs, score = {
    night: enough ? f.night / .2 : 0, dawn: enough ? f.morning / .4 : 0,
    weekend: f.total >= 20 ? (f.week[0] + f.week[6]) / f.total / .42 : 0,
    merge: prs >= 50 ? prs / Math.max(1, data.commits) / .3 : 0,
    poly: f.langs.filter((l) => l.share >= .05).length / 5, starter: data.repos.length / 15,
    metronome: Math.max(f.streak.length / 30, f.active / Math.max(1, data.days.length) / .7),
    sprinter: f.total >= 50 ? f.best[1] / f.total / .15 : 0,
  };
  const [k, v] = Object.entries(score).sort((a, b) => b[1] - a[1])[0];
  const id = v >= 1 ? k : 'steady';
  return { id, first: TYPES[id][0], second: TYPES[id][1], line: TYPES[id][2] };
}

export function slides(data, f) {
  if (!f.total) return ['empty'];
  const r = data.repos, out = ['cover', 'total'];
  if (f.best[1] >= 10) out.push('burst');
  if (f.months.filter(Boolean).length >= 3) out.push('months');
  if (data.times.length >= 20) out.push('clock');
  if (r.length >= 3 && r[0].commits > r[1].commits) out.push('quiz');
  if (r.length) out.push('top');
  if (r.length >= 3) out.push('list');
  if (data.prs >= 3) out.push('prs');
  if (f.langs.length >= 2) out.push('langs');
  if (f.streak.length >= 3) out.push('streak');
  if (data.ai) out.push('ai');
  if (r.length >= 8) out.push('wall');
  return [...out, 'type', 'card'];
}

// The story is only for its owner. The card is made to be shared, so private names stay off it until they say otherwise.
export function masked(repos, reveal) {
  let n = 0;
  return repos.map((r) => ({ ...r, logo: r.private && !reveal ? undefined : r.logo, name: r.private && !reveal ? `Secret project ${++n}` : r.name.length > 22 ? r.name.slice(0, 21) + '…' : r.name }));
}

// AI totals arrive in a link the person's own agent made, so check every field before showing it.
export function readAi(code) {
  try {
    const text = new TextDecoder().decode(Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))), a = JSON.parse(text);
    const num = (x) => Number.isFinite(x) && x >= 0 && x < 1e15, models = (Array.isArray(a.models) ? a.models : []).filter((m) => Array.isArray(m) && typeof m[0] === 'string' && num(m[1])).slice(0, 5).map((m) => [m[0].slice(0, 40), m[1]]);
    if (a.v !== 1 || !Number.isInteger(a.year) || !num(a.total) || !a.total || !num(a.output) || !/^\d{4}-(0[1-9]|1[0-2])-\d\d$/.test(a.since) || !models.length) return null;
    return { year: a.year, total: a.total, output: Math.min(a.output, a.total), since: a.since, models };
  } catch { return null; }
}
export function modelName(id) {
  const c = id.match(/^claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?:-\d{8})?$/);
  if (c) return `${c[1][0].toUpperCase()}${c[1].slice(1)} ${c[2]}${c[3] ? '.' + c[3] : ''}`;
  const g = id.match(/^gpt-([\d.]+)(?:-(.+))?$/);
  return g ? `GPT-${g[1]}${g[2] ? ' ' + g[2][0].toUpperCase() + g[2].slice(1) : ''}` : id;
}
