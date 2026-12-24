// A made-up developer, for the example reel.
export function demo(year = 2026) {
  let s = 41; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const days = [], times = [], shape = [.3, .4, .7, .5, .9, 1.1, .5, .8, 1.4, 2, 1.7, 1.2];
  for (let t = Date.UTC(year, 0, 1); t < Date.UTC(year, 11, 24); t += 864e5) {
    const d = new Date(t), m = d.getUTCMonth(), rest = [0, 6].includes(d.getUTCDay()) ? .35 : .8;
    days.push([d.toISOString().slice(0, 10), rnd() < rest * Math.min(1, shape[m]) || (m === 9 && d.getUTCDate() < 28) ? Math.ceil(rnd() ** 2 * 16 * shape[m]) : 0]);
  }
  days.find((d) => d[0] === `${year}-10-17`)[1] = 143;
  const curve = [9, 6, 3, 1, 0, 0, 1, 2, 5, 9, 12, 11, 7, 9, 13, 14, 12, 9, 7, 8, 12, 17, 21, 16];
  curve.forEach((n, h) => { for (let i = 0; i < n; i++) times.push(new Date(year, 9, 1 + i, h, 12).getTime() / 1000); });
  const repos = [['moonbase', 412, 'TypeScript'], ['tiny-synth', 371, 'Rust'], ['recipe-box', 188, 'TypeScript'], ['dotfiles', 96, 'Shell'], ['weather-lamp', 74, 'Python'], ['chess-clock', 41, 'Swift'], ['blog', 33, 'TypeScript'], ['pixel-garden', 27, 'Rust'], ['advent', 24, 'Python'], ['garage-door', 9, 'Python'], ['zine', 6, 'TypeScript'], ['tide-table', 3, 'Rust']].map(([name, commits, lang]) => ({ name, commits, lang, private: false }));
  return { user: { login: 'example', name: 'Example' }, year, days, times, repos, commits: 1284, prs: 163, issues: 22, reviews: 40, hidden: 0, pr: { sample: 100, merged: 91, medianMinutes: 134 } };
}
