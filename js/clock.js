// Twenty-Five - what time it is, and showing it when time jumps.
'use strict';
const CLOCK = {
  m: 485, keep: 0, K: 5, // minutes past midnight. The world is small, so a minute in the air is five on the clock
  start(f) { if (this.keep) { this.keep = 0; return; } const k = f.nx ? f.nx.sky : f.sky, w = { night: 1370, moon: 1370, golden: 1080, dusk: 1080, dawn: 350 }, q = typeof k === 'string' ? w[k] || (/night|moon|dark|star/.test(k) ? 1370 : /dusk|sun|gold/.test(k) ? 1080 : 540) : 540; this.m = q - 55; }, tick(dt) { this.m += dt / 60 * this.K; },
  hm(m = this.m) { m = ((Math.floor(m) % 1440) + 1440) % 1440; return `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; },
  words(n) { n = Math.max(1, Math.round(n)); const h = n / 60 | 0, m = n % 60, p = (v, w) => `${v} ${w}${v === 1 ? '' : 's'}`; return h ? m ? `${p(h, 'hour')} and ${p(m, 'minute')}` : p(h, 'hour') : p(m, 'minute'); },
  face() { let s = ''; for (let i = 0; i < 60; i++) s += `<path d="M0-${i % 5 ? 90 : 82}V-94" transform="rotate(${i * 6})" stroke-width="${i % 5 ? 1.4 : 4}"/>`; for (let i = 1; i < 13; i++) { const a = i * PI / 6; s += `<text x="${(Math.sin(a) * 67).toFixed(1)}" y="${(7 - Math.cos(a) * 67).toFixed(1)}">${i}</text>`; } return `<svg class="clk" viewBox="-104 -104 208 208" aria-hidden="true"><circle r="101" class="rim"/><circle r="96" class="fc"/>${s}<path class="sweep"/><path class="hh" d="M0 12V-48"/><path class="mh" d="M0 16V-78"/><circle r="6" class="pin"/></svg>`; },
  // turn the hands to a time, with the part that has gone by coloured in
  set(e, m, m0) { if (!e) return; e.querySelector('.hh').setAttribute('transform', `rotate(${(m / 2 % 360).toFixed(1)})`); e.querySelector('.mh').setAttribute('transform', `rotate(${(m * 6 % 360).toFixed(1)})`); const w = e.querySelector('.sweep'), d = Math.min(359.9, (m - m0) * 6); if (!(d > .5)) return w.setAttribute('d', ''); const p = a => `${(Math.sin(a * DEG) * 80).toFixed(2)} ${(-Math.cos(a * DEG) * 80).toFixed(2)}`; w.setAttribute('d', `M0 0L${p(m0 * 6)}A80 80 0 ${d > 180 ? 1 : 0} 1 ${p(m0 * 6 + d)}Z`); }
};
// time jumps: the screen goes dark, the clock runs, and then you are there
const SKIP = {
  on: 0, t: 0, IN: .4, RUN: 2.1, HOLD: .55, OUT: .35,
  // from what, to what, how many minutes, and what has to happen while nobody is looking
  go(from, to, n, f, wait = .6) {
    if (this.on) { f(); return; } NET.tap('sk+', from, to, n, Math.round(CLOCK.m)); this.show_(from, to, n, f);
  },
  // a guest sees the same clock, but it is the host who does the travelling
  show_(from, to, n, f) {
     const e = $('#skip'), up = s => s ? s[0].toUpperCase() + s.slice(1) : ''; this.RUN = 1.1 + .6 * Math.sqrt(Math.max(1, n) / 10); Object.assign(this, { on: 1, t: 0, n, m0: CLOCK.m, f, st: GAME.fl, d: 0 }); GAME.tc = 1; for (const k in KEY) KEY[k] = 0; MOU.l = MOU.r = 0; HUD.nl = 0; if (CHART.on) CHART.toggle(0);
    e.innerHTML = `<p class="sk0">Skipping ahead in time</p><div class="skr">${CLOCK.face()}<div><b id="skd">${CLOCK.hm()}</b><p id="skn"></p></div></div><p class="skw"><span>${esc(up(from))}</span><i></i><span class="to">${esc(up(to))}</span></p>`; e.hidden = false; e.style.opacity = 0; this.c = e.querySelector('.clk'); this.show(0);
  },
  show(u) { const e = u * u * (3 - 2 * u), m = this.m0 + this.n * e; CLOCK.set(this.c, m, this.m0); $('#skd').textContent = CLOCK.hm(m); $('#skn').textContent = u >= 1 ? `${CLOCK.words(this.n)} later` : `${CLOCK.words(Math.max(1, this.n * e))} gone by`; $('#skip .skw i').style.setProperty('--u', e); },
  // which sky belongs to this hour. Bad weather stays bad until it gets dark
  sky(n, m) { const h = (((m % 1440) + 1440) % 1440) / 60; if (/red|ghost|polar|sands/.test(n)) return n; if (h >= 20.5 || h < 4.5) return n === 'moon' ? n : 'night'; if (h < 6.4) return 'dawn'; if (h >= 18.9) return 'dusk'; if (/overcast|storm|fog|haze|cold/.test(n)) return n; return h < 9.4 ? 'morning' : h < 16.4 ? 'day' : 'golden'; },
  light(a, b) { const n = SKY.name, p = this.sky(n, a), q = this.sky(n, b); if (p !== q && q !== n) { SKY.set(q); if (GAME.sky_) GAME.sky_(); } else { const d = (b - a) * .25 * DEG, s = ENV.uSun.value, x = s.x, z = s.z; s.x = x * Math.cos(d) - z * Math.sin(d); s.z = x * Math.sin(d) + z * Math.cos(d); } },
  hurry() { if (this.d) this.t = Math.max(this.t, this.IN + this.RUN + this.HOLD); },
  tick(dt) {
    const e = $('#skip'); this.t += dt; const t = this.t, a = this.IN, b = a + this.RUN, c = b + this.HOLD, d = c + this.OUT; e.style.opacity = t < a ? t / a : t < c ? 1 : clamp(1 - (t - c) / this.OUT); if (t >= a && !this.d) { this.d = 1; CLOCK.m = this.m0 + this.n; CLOCK.keep = 1; const f = this.f; this.f = null; if (f && GAME.state === 'play' && GAME.fl === this.st) f(); CLOCK.keep = 0; if (GAME.state === 'play' && GAME.fl === this.st && GAME.S && !GAME.S.cus) this.light(this.m0, this.m0 + this.n); } this.show(clamp((t - a) / this.RUN)); if (t >= d) this.end(); return t < c;
  },
  end() { this.on = 0; $('#skip').hidden = true; }
};
