import { facts, type, slides, masked, dayName, hourName, modelName, MONTHS } from './story.js';
const C = { ink: '#1b0c2e', paper: '#f5f2f8', pink: '#ff5fa4', blue: '#2f3cff', green: '#16cf72', yellow: '#ffd51a', orange: '#ff5a2b', lilac: '#c8b4ff' };
const F = (n) => n.toLocaleString('en-US'), pl = (n, w) => `${F(n)} ${w}${n === 1 ? '' : 's'}`;
const short = (n) => Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pct = (x) => { const p = Math.round(x * 100); return p < 1 ? 'Under 1%' : p + '%'; };
const $ = (q, e) => e.querySelector(q), $$ = (q, e) => [...e.querySelectorAll(q)];

// Every ribbon is one path drawn several times, each stroke thinner than the last.
const rib = (d, w, cols, n = 7, dur = 1.6) => `<g class="rib" style="--d:${dur}s">${[...Array(n)].map((_, i) => `<path pathLength="1" d="${d}" stroke="${cols[i % cols.length]}" stroke-width="${w * (1 - i / n)}"/>`).join('')}</g>`;
const svg = (box, inner, style = '', fit = 'xMidYMid slice') => `<svg class="art" aria-hidden="true" viewBox="${box}" preserveAspectRatio="${fit}" style="${style}">${inner}</svg>`;
const TWO = 'M-60 150 L10 150 C40 150 34 118 40 92 C46 58 66 42 94 42 C126 42 146 66 146 98 C146 160 46 186 46 262 L172 262';
const LAST = {
  6: 'M330 78 C318 52 298 42 276 42 C226 42 210 100 210 165 L210 206 C210 240 236 262 270 262 C304 262 328 238 328 204 C328 170 304 146 270 146 C236 146 210 172 210 206',
  7: 'M196 42 L324 42 C324 110 262 150 256 293',
  8: 'M269 146 C238 146 216 124 216 95 C216 64 240 42 269 42 C298 42 322 64 322 95 C322 124 300 146 269 146 C236 146 210 172 210 204 C210 238 236 262 269 262 C302 262 328 238 328 204 C328 172 302 146 269 146',
};
const digits = (year) => /^202[678]$/.test(year) ? [TWO, LAST[year % 10]] : null;
const tones = [['blue', 'pink'], ['ink', 'green'], ['orange', 'ink'], ['yellow', 'blue'], ['pink', 'ink']];
const letter = (r) => r.name.startsWith('Secret project') ? '?' : (r.name.match(/[\p{L}\p{N}]/u) || ['#'])[0].toUpperCase();
const tile = (r, i, style = '') => r.logo ? `<img class="icon" alt="" src="${esc(r.logo)}" style="${style}">` : `<svg class="icon" aria-hidden="true" viewBox="0 0 100 100" style="${style}"><rect width="100" height="100" fill="${C[tones[i % 5][0]]}"/><text x="50" y="73" text-anchor="middle" font-family="Archivo" font-weight="900" font-size="66" style="font-stretch:125%" fill="${C[tones[i % 5][1]]}">${esc(letter(r))}</text></svg>`;
const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M16 5v14"/></svg>', PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';

const secret = (data) => data.repos.some((r) => r.private) ? '<label class="reveal"><input type="checkbox" data-reveal> Show private names on this card</label>' : '';

function build(id, x) {
  const { data, f, repos, year, kind, soFar, pub } = x, lead = repos[0], max = Math.max(...f.months);
  switch (id) {
    case 'empty': return { bg: 'blue', fg: 'paper', t: 0, h: `<h2>No contributions showed up for ${year}</h2><p class="gap">If your work was private, turn on private contributions in your GitHub profile settings, then come back.</p><div class="row end"><a class="btn" href="/reel">Try again</a></div>` };
    case 'cover': {
      const d = digits(year);
      return { bg: 'blue', fg: 'paper', t: 7, h: `<h2><span class="fit" data-fit=".86">Your year</span><span class="fit" data-fit=".7">in code</span></h2><p class="gap clip">Starring @${esc(data.user.login)}</p>${d ? svg('0 0 360 300', rib(d[0], 62, [C.pink, C.ink], 8, 1.5) + rib(d[1], 62, [C.yellow, C.ink], 8, 2.1), 'top:auto;bottom:17cqh;height:auto;overflow:visible', 'xMidYMax meet') : `<span class="big fit" data-fit="1" style="margin:auto 0;color:var(--yellow)">${year}</span>`}<div class="row end"><button class="btn" data-next>Start</button></div>` };
    }
    case 'total': return { bg: 'ink', fg: 'paper', t: 8, h: `<h2>You made</h2><span class="big fit" data-fit="1" data-n="${f.total}" style="color:var(--green);margin:1.5cqh 0 2cqh">${F(f.total)}</span><p>contribution${f.total === 1 ? '' : 's'} in ${year}${soFar}. You showed up on ${pl(f.active, 'day')}, and each square below is one day.${data.hidden ? ` ${F(data.hidden)} came from private projects, and GitHub shares only that count.` : ''}</p><div data-days style="flex:1;min-height:0;margin-top:3cqh"></div>` };
    case 'burst': return { bg: 'pink', fg: 'ink', t: 8, h: `<div data-burst class="art" style="top:9cqh;height:91cqh"></div><div class="panel"><h2>${dayName(f.best[0])} got out of hand</h2><span class="big fit" data-fit=".999" data-n="${f.best[1]}" style="margin:2cqh 0">${F(f.best[1])}</span><p>contributions in one day${f.best[1] <= 1200 ? ', one for every square here' : ''}. It was your biggest day of the year.</p></div>` };
    case 'months': return { bg: 'yellow', fg: 'ink', t: 8, h: `<h2>${MONTHS[f.topMonth]} was your month</h2><p class="gap">${pct(f.months[f.topMonth] / f.total)} of your year landed right there.</p><div class="months">${f.months.map((m, i) => `<div><span>${MONTHS[i].slice(0, 3)}</span><i class="slide" style="--i:${150 + i * 70};width:${m / max * 60}cqw"></i><b class="late" style="--i:${500 + i * 70}">${F(m)}</b></div>`).join('')}</div>` };
    case 'clock': {
      const top = Math.max(...f.hours), petal = (h) => { const r0 = 46, r1 = r0 + 118 * f.hours[h] / top, a = (h - .44) * Math.PI / 12, b = (h + .44) * Math.PI / 12, p = (r, t) => `${(180 + r * Math.sin(t)).toFixed(1)} ${(180 - r * Math.cos(t)).toFixed(1)}`; return `<path class="late" style="--i:${200 + h * 45}" d="M${p(r0, a)}L${p(r1, a)}A${r1} ${r1} 0 0 1 ${p(r1, b)}L${p(r0, b)}Z" fill="${h === f.topHour ? C.yellow : h < 5 ? C.pink : C.lilac}"/>`; };
      return { bg: 'ink', fg: 'paper', t: 8, h: `<h2>${hourName(f.topHour)} is your hour</h2><p class="gap">More of your recent commits landed then than at any other time of day.</p><svg viewBox="14 14 332 332" class="clock" aria-hidden="true">${f.hours.map((_, h) => petal(h)).join('')}<g fill="${C.paper}" font-weight="750" font-size="14" text-anchor="middle" font-family="Archivo"><text x="180" y="162">12 am</text><text x="180" y="208">12 pm</text><text x="213" y="185">6</text><text x="147" y="185">6</text></g></svg><p>${f.night ? `<b style="color:var(--pink)">${pct(f.night)}</b> came between midnight and 5 am. ` : 'None came between midnight and 5 am. '}Based on ${F(data.times.length)} ${pub}commits.</p>` };
    }
    case 'quiz': {
      const three = [1, 0, 2].map((i) => [repos[i], i]);
      return { bg: 'orange', fg: 'ink', t: 0, h: `<h2>One ${pub}project got more commits than any other. Which one?</h2><div class="choices">${three.map(([r, i]) => `<button class="choice" data-c="${i}">${tile(r, i)}<span class="clip">${esc(r.name)}<small></small></span></button>`).join('')}</div><p data-answer aria-live="polite" style="min-height:3em">Take a guess.</p>` };
    }
    case 'top': return { bg: 'blue', fg: 'paper', t: 8, h: `${svg('0 0 360 640', `<g class="spin">${[330, 286, 242, 198, 154].map((r, i) => `<circle cx="180" cy="280" r="${r}" fill="none" stroke="${i === 2 ? C.yellow : i % 2 ? C.ink : C.pink}" stroke-width="22" stroke-dasharray="${r * 4.4} ${r * .5} ${r * .9} ${r * .483}"/>`).join('')}</g>`)}${tile(lead, 1, 'width:min(48cqw,28cqh);margin:13cqh auto auto;position:relative;z-index:2')}<div class="foot"><h2>Your top ${pub}project</h2><span class="plate slide" data-fit=".98" data-max="13" style="--i:500;margin:1.4cqh 0 2cqh">${esc(lead.name)}</span><p><b>${F(lead.commits)}</b> commit${lead.commits === 1 ? '' : 's'}${f.named > lead.commits ? `, ${pct(lead.commits / f.named)} of your ${pub}commits` : ''}.${pub && data.hidden ? ' <a href="/auth/login?private">Include private projects</a>' : ''}</p></div>` };
    case 'list': return { bg: 'lilac', fg: 'ink', t: 9, h: `<h2>Your top ${pub}projects</h2><ol class="top5">${repos.slice(0, 5).map((r, i) => `<li><span class="n">${i + 1}</span>${tile(r, i)}<div><span class="plate slide" data-shrink style="--i:${200 + i * 130}">${esc(r.name)}</span><small>${pl(r.commits, 'commit')}</small></div></li>`).join('')}</ol>` };
    case 'prs': {
      const m = data.pr.medianMinutes, wait = m === null ? '' : m < 90 ? pl(Math.max(1, m), 'minute') : m < 2880 ? pl(Math.round(m / 60), 'hour') : pl(Math.round(m / 1440), 'day');
      return { bg: 'green', fg: 'ink', t: 8, h: `${svg('0 0 360 640', rib('M250 58 L250 210 C250 300 110 300 110 400 L110 700', 84, [C.ink, C.paper], 8, 1.7) + rib('M110 58 L110 700', 84, [C.ink, C.yellow], 8, 1.4))}<div class="foot"><h2>You opened</h2><span class="big fit" data-fit=".98" data-n="${data.prs}" data-tall style="margin:1.4cqh 0 2cqh">${F(data.prs)}</span><p>${pub}pull requests.${data.pr.merged >= 3 ? ` Of your latest ${data.pr.sample}, ${data.pr.merged} are merged. Half of those took ${wait} or less.` : ''}</p></div>` };
    }
    case 'langs': {
      const ls = f.langs.slice(0, 4), rest = f.langs.slice(4).reduce((a, l) => a + l.share, 0), bands = rest ? [...ls, { name: 'Everything else', share: rest }] : ls, bg = ['blue', 'yellow', 'orange', 'pink', 'ink'], fg = ['paper', 'ink', 'ink', 'ink', 'paper'];
      return { bg: 'orange', fg: 'ink', bar: 'paper', t: 8, h: `<div class="bands">${bands.map((l, i) => `<div style="--i:${i * 110};flex:${Math.max(l.share, i ? .09 : .3)};background:var(--${bg[i]});color:var(--${fg[i]});${i ? '' : 'padding-top:12.5cqh'}">${i === 4 ? `<span style="margin:auto 0">Everything else, ${pct(l.share).toLowerCase()}</span>` : `${i ? '' : `<h2 style="margin-bottom:auto">You speak ${esc(l.name)} first</h2>`}<b data-shrink style="font-size:min(${[13.2, 12, 9.5, 8.4][i]}cqw,${[9, 6, 4.4, 3.8][i]}cqh)">${esc(l.name)}</b><span>${pct(l.share)} of ${pub}commits</span>`}</div>`).join('')}</div>` };
    }
    case 'streak': {
      const n = Math.min(f.streak.length, 48), k = 6, P = [...Array(n)].map((_, i) => { const r = Math.floor(i / k), c = i % k; return [30 + (r % 2 ? k - 1 - c : c) * 52, 30 + r * 52]; });
      return { bg: 'pink', fg: 'ink', t: 8, h: `<h2>${f.streak.live ? 'You’re on' : 'You had'} a <span style="white-space:nowrap">${f.streak.length}-day</span> streak</h2><p class="gap">It’s your longest of the year${f.streak.live ? ', and it’s still going' : ''}.</p><svg viewBox="0 0 320 ${P[n - 1][1] + 30}" class="snake" aria-hidden="true"><g class="rib" style="--d:2.2s"><path pathLength="1" stroke="${C.ink}" stroke-width="13" d="M${P.map((p) => p.join(' ')).join('L')}"/></g>${P.map((p, i) => `<circle class="pop" style="--i:${150 + i * 50}" cx="${p[0]}" cy="${p[1]}" r="19" fill="${i === n - 1 ? C.yellow : C.ink}" stroke="${C.ink}" stroke-width="5"/>`).join('')}</svg><p>${dayName(f.streak.start)} to ${dayName(f.streak.end)}.</p>` };
    }
    case 'ai': {
      const a = data.ai, cols = [C.blue, C.pink, C.green, C.yellow, C.lilac], k = a.models.length, gap = k > 1 ? 232 / (k - 1) : 0, y0 = k > 1 ? 24 : 140;
      const path = (y) => `M26 140 C130 140 110 ${y} 200 ${y}`;
      return { bg: 'paper', fg: 'ink', t: 9, h: `<h2>Your agents went through</h2><span class="big fit" data-fit="1" style="margin:1.5cqh 0 1.6cqh">${short(a.total)}</span><p>AI tokens. They wrote ${short(a.output)} of those themselves, and the rest was reading.</p><svg viewBox="0 0 320 280" class="crew" aria-hidden="true">${a.models.map((_, i) => `<g class="rib" style="--d:${1 + i * .15}s"><path pathLength="1" d="${path(y0 + i * gap)}" stroke="${C.ink}" stroke-width="24"/><path pathLength="1" d="${path(y0 + i * gap)}" stroke="${cols[i]}" stroke-width="14"/></g>`).join('')}<circle class="pop" style="--i:100" cx="34" cy="140" r="30" fill="${C.orange}" stroke="${C.ink}" stroke-width="5"/>${a.models.map((m, i) => `<g class="late" style="--i:${900 + i * 130}" font-family="Archivo" fill="${C.ink}"><text x="210" y="${y0 + i * gap - 1}" font-weight="850" font-size="16.5">${esc(modelName(m[0]).slice(0, 14))}</text><text x="210" y="${y0 + i * gap + 16}" font-weight="600" font-size="13.5">${short(m[1])}</text></g>`).join('')}</svg><p>Counted from logs going back to ${dayName(a.since)}.</p>` };
    }
    case 'wall': { const top = Math.log10(lead.commits + 1) || 1, show = repos.slice(0, 32), crowd = show.length > 22 ? .84 : show.length > 14 ? 1 : 1.25; return { bg: 'paper', fg: 'ink', t: 0, h: `<h2>${repos.length} ${pub}projects got a commit from you</h2><div class="wall">${show.map((r, i) => { const z = (Math.log10(r.commits + 1) / top) ** 1.7; return `<button class="pop" style="--i:${100 + i * 28};font-size:min(${((2.9 + z * 4) * crowd).toFixed(2)}cqw,${((1.6 + z * 2.3) * crowd).toFixed(2)}cqh)" data-p="${i}">${esc(r.name)}</button>`; }).join('')}</div><p data-wall aria-live="polite">Tap a project to see its commits.</p>` }; }
    case 'type': return { bg: 'ink', fg: 'paper', t: 8, h: `${svg('0 0 360 640', rib('M-40 330 C70 330 70 170 180 170 C290 170 290 330 400 330', 150, [C.yellow, C.ink], 8, 1.6) + (kind.id === 'night' ? `<circle class="pop" style="--i:900" cx="180" cy="292" r="62" fill="${C.paper}"/><circle class="pop" style="--i:1100" cx="206" cy="276" r="54" fill="${C.ink}"/>` : `<circle class="pop" style="--i:900" cx="180" cy="300" r="58" fill="${C.orange}"/>`))}<div style="margin-top:auto;position:relative;z-index:2"><p>Your developer type</p><span class="big fit" data-fit="${kind.first === 'The' ? .42 : 1}" style="color:var(--yellow);margin:1.4cqh 0 .8cqh">${kind.first}</span><span class="big fit" data-fit="1" data-tall style="color:var(--yellow);margin:0 0 2.4cqh">${kind.second}</span><p>${kind.line}</p></div>` };
    case 'card': return { bg: 'blue', fg: 'paper', t: 0, cls: 'last', h: `<canvas class="card" width="1080" height="1620" role="img" aria-label="Summary card: ${pl(f.total, 'contribution')}, ${pl(data.prs, 'pull request')}, ${f.streak.length}-day streak, ${kind.first} ${kind.second}"></canvas><div class="sw">${['pink', 'yellow', 'green', 'lilac'].map((k) => `<button aria-label="${k} card" data-k="${k}" style="background-color:var(--${k})"></button>`).join('')}</div>${secret(data)}<div class="row"><button class="btn" data-save>Save image</button><button class="btn ghost" data-again>Replay</button></div>${data.ai || data.user.login === 'example' ? '' : '<a class="plus" href="/ai">Add your AI tokens</a>'}` };
  }
}

export async function mount(app, data, { loop = false, still = 0 } = {}) {
  const f = facts(data), kind = type(data, f), stop = new AbortController(), on = { signal: stop.signal };
  const ids = slides(data, f), repos = masked(data.repos, true), pics = {};
  let reveal = false, S, cur = -1, el = 0, pause = false, hold = false, lastT = 0, ck = 'pink', dn = null;
  const quiet = () => still || matchMedia('(prefers-reduced-motion:reduce)').matches;
  // GitHub leaves private repositories out of project details, so say so instead of naming a false winner.
  const pub = data.repos.some((r) => r.private) || !data.hidden ? '' : 'public ';
  const soFar = data.days.length && data.days.at(-1)[0].endsWith('12-31') ? '' : ' so far';
  app.innerHTML = `<button class="arrow" data-pv aria-label="Previous"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="stage"><div class="bar"><div class="segs"></div><button class="ctl" data-pp></button></div></div><button class="arrow" data-nx aria-label="Next"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
  app.classList.toggle('still', !!still);
  const st = $('.stage', app), segs = $('.segs', app), pp = $('[data-pp]', app);
  await Promise.all([document.fonts.load('900 40px Archivo'), document.fonts.load('500 40px Archivo'), ...repos.slice(0, 5).filter((r) => r.logo).map((r) => { const m = new Image(); m.src = r.logo; pics[r.logo] = m; return m.decode().catch(() => {}); })]);

  function make() {
    $$('.s', st).forEach((e) => e.remove()); segs.innerHTML = '';
    S = ids.map((id, i) => { const s = build(id, { data, f, repos, year: data.year, kind, soFar, pub }), e = document.createElement('section'); e.className = 's ' + (s.cls || ''); e.dataset.id = id; e.style.cssText = `--bg:var(--${s.bg});--fg:var(--${s.fg})`; e.innerHTML = s.h; e.inert = true; e.setAttribute('aria-label', `Story ${i + 1} of ${ids.length}`); st.append(e); segs.insertAdjacentHTML('beforeend', '<i><b></b></i>'); return { ...s, e }; });
    wire(); layout();
  }
  const room = (x) => { const p = x.parentElement, c = getComputedStyle(p); return p.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); };
  function layout() {
    $$('[data-fit]', st).forEach((x) => { x.style.fontSize = '100px'; const cap = Math.min(x.dataset.max ? st.clientWidth * x.dataset.max / 100 : 1e4, x.hasAttribute('data-tall') || x.classList.contains('big') ? st.clientHeight * .16 : 1e4); x.style.fontSize = Math.min(cap, 100 * room(x) * x.dataset.fit / x.offsetWidth) + 'px'; });
    $$('[data-shrink]', st).forEach((x) => { x.style.scale = ''; x.style.width = 'max-content'; const k = room(x) / x.offsetWidth; if (k < 1) { x.style.scale = k; x.style.transformOrigin = '0 50%'; } });
    const days = $('[data-days]', st), burst = $('[data-burst]', st), top = f.best[1];
    const lvl = (n) => n === 0 ? '#34234b' : n > top * .6 ? '#b4ffd2' : n > top * .25 ? C.green : n > top * .08 ? '#12a05c' : '#0d6b45';
    if (days) squares(days, data.days.length, (i) => lvl(data.days[i][1]), (i) => 200 + i * 4);
    if (burst) { const n = Math.min(top, 1200); squares(burst, n, () => C.ink, (i) => (i * 7919 % n) / n * 1300); }
    if ($('canvas', st)) card();
  }
  function squares(box, n, color, delay) { const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return; let c = 1; while (Math.ceil(n / c) * W / c > H) c++; const u = W / c, g = u * .16; box.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true">${[...Array(n)].map((_, i) => `<rect class="pop" style="--i:${delay(i) | 0}" x="${(i % c * u + g / 2).toFixed(1)}" y="${(Math.floor(i / c) * u + g / 2).toFixed(1)}" width="${(u - g).toFixed(1)}" height="${(u - g).toFixed(1)}" rx="${(Math.min(u, 60) * .16).toFixed(1)}" fill="${color(i)}"/>`).join('')}</svg>`; }
  function count(e) {
    $$('[data-n]', e).forEach((x) => { const n = +x.dataset.n; if (quiet()) return; const t0 = performance.now(); x.style.minWidth = x.offsetWidth + 'px'; (function step(t) { const k = Math.min(1, Math.max(0, (t - t0) / 1400)); x.textContent = F(Math.round(n * (1 - (1 - k) ** 4))); if (k < 1 && x.closest('.on')) requestAnimationFrame(step); else x.textContent = F(n); })(t0); });
  }
  function go(i) {
    if (loop && i >= S.length) i = 0;
    if (i < 0 || i >= S.length || i === cur) return;
    app.classList.toggle('back', i < cur && !(loop && i === 0)); S.forEach((s) => s.e.classList.remove('prev'));
    if (cur >= 0) { S[cur].e.classList.remove('on'); S[cur].e.classList.add('prev'); S[cur].e.inert = true; }
    cur = i; el = 0; const s = S[i]; s.e.classList.add('on'); s.e.inert = false;
    $('.bar', app).style.setProperty('--fg', C[s.bar || s.fg]);
    $$('b', segs).forEach((b, j) => { b.style.transform = `scaleX(${j < i ? 1 : 0})`; });
    $('[data-pv]', app).disabled = !i; $('[data-nx]', app).disabled = !loop && i === S.length - 1; pp.style.visibility = s.t || loop ? 'visible' : 'hidden'; count(s.e);
    document.documentElement.toggleAttribute('data-end', i === S.length - 1);
  }
  function setPause(v) { pause = v; app.classList.toggle('paused', v); pp.innerHTML = v ? PLAY : PAUSE; pp.setAttribute('aria-label', v ? 'Play' : 'Pause'); }
  function tick(t) {
    if (stop.signal.aborted) return;
    const dt = Math.min(250, t - lastT), s = S[cur], b = segs.children[cur].firstChild, time = s.t || (loop ? 6 : 0); lastT = t;
    if (!time) b.style.transform = 'scaleX(1)'; else if (!pause && !hold && !document.hidden) { el += dt / 1000; b.style.transform = `scaleX(${Math.min(1, el / time)})`; if (el >= time) go(cur + 1); }
    requestAnimationFrame(tick);
  }
  function card() {
    const list = masked(data.repos, reveal), cv = $('canvas', st), x = cv.getContext('2d'), W = 1080, d = digits(data.year);
    const font = (w, s, wide = 1) => { x.font = `${w} ${s}px Archivo`; x.fontStretch = wide ? 'expanded' : 'normal'; };
    const text = (t, X, y, max) => { let s = t; while (x.measureText(s).width > max && s.length > 2) s = s.slice(0, -2).trimEnd() + '…'; x.fillText(s, X, y); };
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = C[ck]; x.fillRect(0, 0, W, 1620);
    x.save(); x.beginPath(); x.rect(0, 0, W, 640); x.clip(); x.fillStyle = C.ink; x.fillRect(0, 0, W, 640);
    if (d) { x.translate(318, 6); x.scale(2.1, 2.1); x.lineJoin = 'round'; for (const [p, k] of [[d[0].replace('M-60', 'M-220'), ck], [d[1], 'paper']]) for (let i = 0; i < 8; i++) { x.strokeStyle = i % 2 ? C.ink : C[k]; x.lineWidth = 60 * (1 - i / 8); x.stroke(new Path2D(p)); } } else { x.fillStyle = C[ck]; font(900, 330); x.fillText(data.year, 50, 440); }
    x.restore(); x.fillStyle = C.ink; x.textBaseline = 'alphabetic'; font(500, 34, 0);
    if (list.length) x.fillText(`Top ${pub}projects`, 70, 740);
    x.fillText('Contributions', 620, 740); x.fillText(pub ? 'Public pull requests' : 'Pull requests', 620, 930); x.fillText('Longest streak', 620, 1120); x.fillText('Developer type', 620, 1310);
    font(850, 80); x.fillText(F(f.total), 614, 830); x.fillText(F(data.prs), 614, 1020); x.fillText(pl(f.streak.length, 'day'), 614, 1210); font(850, 42); const who = `${kind.first} ${kind.second}`; font(850, Math.min(42, 42 * 390 / x.measureText(who).width)); x.fillText(who, 620, 1370);
    list.slice(0, 5).forEach((r, i) => { const y = 780 + i * 124, t = tones[i % 5][0] === ck ? ['paper', 'ink'] : tones[i % 5]; x.fillStyle = C[t[0]]; x.beginPath(); x.roundRect(70, y, 100, 100, 22); x.fill(); x.fillStyle = C[t[1]]; font(900, 66); x.textAlign = 'center'; if (r.logo) { x.save(); x.clip(); x.drawImage(pics[r.logo], 70, y, 100, 100); x.restore(); } else x.fillText(letter(r), 120, y + 73); x.textAlign = 'left'; x.fillStyle = C.ink; font(850, 40); font(850, Math.max(30, Math.min(40, 40 * 395 / x.measureText(r.name).width))); text(r.name, 196, y + 48, 400); font(500, 32, 0); x.fillText(pl(r.commits, 'commit'), 196, y + 88); });
    x.fillStyle = C.ink; x.fillRect(70, 1470, 940, 5); font(850, 38); x.fillText('Commit Reel ' + data.year, 70, 1545); font(500, 34, 0); x.textAlign = 'right'; x.fillText('@' + data.user.login, 1010, 1545); x.textAlign = 'left';
    $$('.sw button', st).forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === ck));
  }
  function wire() {
    const click = (q, fn) => $$(q, st).forEach((b) => b.addEventListener('click', () => fn(b)));
    click('[data-next]', () => go(cur + 1)); click('[data-again]', () => { setPause(false); go(0); });
    click('.sw button', (b) => { ck = b.dataset.k; card(); });
    click('.choice', (b) => { const w = b.closest('.choices'); if (w.classList.contains('done')) return go(cur + 1); w.classList.add('done'); $$('.choice', w).forEach((c) => { c.classList.toggle('right', c.dataset.c === '0'); $('small', c).textContent = pl(repos[c.dataset.c].commits, 'commit'); }); $('[data-answer]', st).textContent = `${b.dataset.c === '0' ? 'You got it.' : 'Not quite.'} ${repos[0].name} beat ${repos[1].name} by ${pl(repos[0].commits - repos[1].commits, 'commit')}.`; });
    click('[data-p]', (b) => { $$('[data-p]', st).forEach((z) => z.setAttribute('aria-pressed', z === b)); const r = repos[b.dataset.p]; $('[data-wall]', st).textContent = `${r.name} got ${pl(r.commits, 'commit')}.`; });
    click('[data-save]', () => $('canvas', st).toBlob(async (blob) => {
      const name = `commit-reel-${data.year}.png`, file = new File([blob], name, { type: 'image/png' });
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) { try { return void await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3);
    }));
    $('[data-reveal]', st)?.addEventListener('change', (e) => { reveal = e.target.checked; card(); });
  }
  st.addEventListener('pointerdown', (e) => { if (e.target.closest('button,a,label')) return; dn = { x: e.clientX, t: performance.now() }; hold = true; }, on);
  addEventListener('pointerup', (e) => { hold = false; if (!dn) return; const dx = e.clientX - dn.x, q = performance.now() - dn.t, r = st.getBoundingClientRect(); dn = null; if (Math.abs(dx) > 45) go(cur + (dx < 0 ? 1 : -1)); else if (q < 350) go(cur + ((e.clientX - r.left) / r.width < .33 ? -1 : 1)); }, on);
  addEventListener('pointercancel', () => { hold = false; dn = null; }, on);
  addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(cur + 1); else if (e.key === 'ArrowLeft') go(cur - 1); else if (e.key === ' ' && !e.target.closest('button,a,input')) { e.preventDefault(); setPause(!pause); } }, on);
  $('[data-pv]', app).onclick = () => go(cur - 1); $('[data-nx]', app).onclick = () => go(cur + 1); pp.onclick = () => setPause(!pause);
  let z; addEventListener('resize', () => { clearTimeout(z); z = setTimeout(layout, 120); }, on);
  make(); setPause(!!still); go(still ? still - 1 : 0); requestAnimationFrame((t) => { lastT = t; tick(t); });
  return { stop: () => stop.abort() };
}
