import test from 'node:test';
import assert from 'node:assert/strict';
import { facts, slides, type, masked, readAi, modelName } from '../public/js/story.js';
import { demo } from '../public/js/demo.js';
import { reelYear, shape } from '../lib/github.js';
import { imagePaths, pickLogo } from '../lib/logo.js';

const utc = (s) => new Date(s * 1000).getUTCHours();
const bare = (days, more = {}) => ({ user: { login: 'a' }, year: 2026, days, times: [], repos: [], commits: 0, prs: 0, hidden: 0, pr: { sample: 0, merged: 0, medianMinutes: null }, ...more });

test('an empty year gets one helpful slide, not a broken story', () => {
  const d = bare([['2026-01-01', 0]]); assert.deepEqual(slides(d, facts(d, utc)), ['empty']);
});
test('a tiny account only gets slides it has data for', () => {
  const d = bare([['2026-03-01', 2], ['2026-03-02', 0]], { commits: 2, repos: [{ name: 'x', commits: 2, lang: 'C', private: false }] });
  assert.deepEqual(slides(d, facts(d, utc)), ['cover', 'total', 'top', 'type', 'card']);
});
test('a tie for first place skips the quiz', () => {
  const r = (n, commits) => ({ name: n, commits, lang: null, private: false });
  const d = bare([['2026-03-01', 9]], { repos: [r('a', 3), r('b', 3), r('c', 3)] });
  assert.ok(!slides(d, facts(d, utc)).includes('quiz'));
});
test('streak survives an empty today, and dates are right', () => {
  const d = bare([['2026-12-20', 0], ['2026-12-21', 1], ['2026-12-22', 4], ['2026-12-23', 1], ['2026-12-24', 0]]);
  assert.deepEqual(facts(d, utc).streak, { length: 3, end: '2026-12-23', live: true, start: '2026-12-21' });
});
test('private names stay hidden until revealed', () => {
  const r = [{ name: 'client-work', private: true }, { name: 'open', private: false }];
  assert.deepEqual(masked(r, false).map((x) => x.name), ['Secret project 1', 'open']);
  assert.deepEqual(masked(r, true).map((x) => x.name), ['client-work', 'open']);
});
test('a hidden project hides its logo too', () => {
  assert.equal(masked([{ name: 'a', private: true, logo: 'x' }], false)[0].logo, undefined); assert.equal(masked([{ name: 'a', private: true, logo: 'x' }], true)[0].logo, 'x');
});
test('logo search prefers the app icon and ignores other brands', () => {
  const paths = imagePaths(JSON.stringify({ tree: ['node_modules/x/logo.png', 'web/ServerLogos/logo-jellyfin.png', 'src/tapedeck/web/icon-512.png', 'ios/T/AppIcon.appiconset/AppIcon-1024.png', 'ios/T/AppIcon.appiconset/AppIcon-dark-1024.png', 'a.txt'].map((path) => ({ path })) }));
  assert.equal(paths.length, 5); assert.match(pickLogo(paths), /AppIcon-1024|icon-512/); assert.ok(!/dark/.test(pickLogo(paths)));
  assert.equal(pickLogo(['node_modules/x/logo.png', 'web/logo-jellyfin.png']), null);
});
test('AI links are checked before anything is shown', () => {
  const link = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), good = { v: 1, year: 2026, total: 9, output: 2, since: '2026-09-14', models: [['claude-opus-5-6', 9]] };
  assert.equal(readAi(link(good)).total, 9);
  for (const bad of [{ total: '9' }, { total: 0 }, { since: '<b>' }, { models: [] }, { models: 'x' }, { v: 2 }, { year: 'x' }]) assert.equal(readAi(link({ ...good, ...bad })), null, JSON.stringify(bad));
  assert.equal(readAi('not-json'), null);
  assert.deepEqual(['claude-opus-5-6', 'claude-haiku-5-5-20261001', 'claude-opus-5', 'gpt-6-luna', 'other'].map(modelName), ['Opus 5.6', 'Haiku 5.5', 'Opus 5', 'GPT-6 Luna', 'other']);
});
test('every developer type can be reached', () => {
  const base = demo(), f = facts(base, utc), flat = { ...f, night: 0, morning: 0, week: Array(7).fill(1), total: 7, active: 10, langs: [], streak: { length: 1 }, best: ['', 1] };
  const d = { ...base, prs: 0, commits: 100, repos: [] };
  const langs = Array.from({ length: 6 }, (_, i) => ({ name: String(i), share: 1 / 6 }));
  assert.equal(type(d, flat).id, 'steady');
  assert.equal(type(d, { ...flat, night: .5 }).id, 'night');
  assert.equal(type(d, { ...flat, morning: .9 }).id, 'dawn');
  assert.equal(type(d, { ...flat, total: 100, week: [40, 4, 4, 4, 4, 4, 40] }).id, 'weekend');
  assert.equal(type({ ...d, prs: 80 }, flat).id, 'merge');
  assert.equal(type(d, { ...flat, langs }).id, 'poly');
  assert.equal(type({ ...d, repos: Array(20).fill({}) }, flat).id, 'starter');
  assert.equal(type(d, { ...flat, streak: { length: 60 } }).id, 'metronome');
  assert.equal(type(d, { ...flat, total: 100, best: ['', 50] }).id, 'sprinter');
});
test('January and February show the year that just ended', () => {
  assert.equal(reelYear(new Date('2027-01-05')), 2026); assert.equal(reelYear(new Date('2026-12-24')), 2026); assert.equal(reelYear(new Date('2027-03-01')), 2027);
});
test('repositories GitHub will not show us are skipped safely', () => {
  const viewer = { login: 'a', name: null, pullRequests: { nodes: [{ createdAt: '2026-02-01T00:00:00Z', mergedAt: '2026-02-01T01:00:00Z' }, { createdAt: '2025-02-01T00:00:00Z', mergedAt: null }] }, contributionsCollection: { totalCommitContributions: 5, restrictedContributionsCount: 4, contributionCalendar: { weeks: [{ contributionDays: [{ date: '2025-12-31', contributionCount: 9 }, { date: '2026-01-01', contributionCount: 1 }, { date: '2026-01-09', contributionCount: 1 }] }] }, commitContributionsByRepository: [{ repository: null, contributions: { totalCount: 4 } }, { repository: { name: 'z', isPrivate: false, primaryLanguage: null }, contributions: { totalCount: 1 } }] } };
  const y = shape(viewer, [null, { defaultBranchRef: null }], 2026, new Date('2026-01-05'));
  assert.deepEqual(y.days, [['2026-01-01', 1]]); assert.equal(y.repos.length, 1); assert.deepEqual(y.pr, { sample: 1, merged: 1, medianMinutes: 60 });
});
