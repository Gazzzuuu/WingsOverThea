// Wings Over Thea - the front of the shop: full screen, settings in some kind of order, and something polite to say when it all goes wrong.
'use strict';
const FRONT = {
  ver: () => window.ITCH ? `Version ${window.ITCH}` : window.STAMP ? 'Build ' + STAMP : '',
  // ---- full screen ----
  can: () => !!(document.fullscreenEnabled && document.documentElement.requestFullscreen), full: () => !!document.fullscreenElement,
  async flip() { try { if (this.full()) { await document.exitFullscreen(); } else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (navigator.keyboard && navigator.keyboard.lock) await navigator.keyboard.lock(['Escape']).catch(() => {}); } } catch (e) { } this.sync(); },
  sync() { for (const b of document.querySelectorAll('[data-full]')) { b.hidden = !this.can(); b.textContent = this.full() ? 'Leave full screen' : 'Full screen'; } },
  // ---- settings, grouped by what you are trying to fix ----
  G: [['The game', ['hard', 'auto', 'chaos']], ['Picture', ['look', 'crunch', 'gfx', 'fov', 'shk', 'soft']], ['Sound', ['vol', 'engv', 'boomv']], ['Mouse and steering', ['sens', 'inv', 'yoke']]],
  tidy(el) {
    if (el.id === 'set3' || el.dataset.tidy) return; el.dataset.tidy = 1; const by = {}; for (const c of [...el.children]) { const k = c.dataset.crunch ? 'crunch' : (c.querySelector('[data-k]') || {}).dataset && c.querySelector('[data-k]').dataset.k; if (k) by[k] = c; }
    for (const [t, ks] of this.G) { const f = document.createElement('fieldset'), l = document.createElement('legend'); l.textContent = t; f.append(l); for (const k of ks) if (by[k]) { f.append(by[k]); delete by[k]; } el.append(f); } for (const k in by) el.lastChild.append(by[k]);
    if (el.id === 'set') { const b = document.createElement('button'); b.type = 'button'; b.className = 'wipe'; b.textContent = 'Delete everything I have saved'; b.onclick = () => { if (b._a > Date.now()) { try { localStorage.removeItem('twentyfive1'); } catch (e) { } SAVE.put = () => {}; location.reload(); } else { b._a = Date.now() + 4000; b.textContent = 'Press again. This cannot be undone'; setTimeout(() => { b.textContent = 'Delete everything I have saved'; }, 4000); } }; el.append(b); }
  },
  // ---- when something breaks ----
  log: [], bad: 0, note(e) { const s = String(e && (e.stack || e.message) || e).slice(0, 900); if (this.log.length < 8 && !this.log.includes(s)) this.log.push(s); },
  // a mistake in one frame is nobody's business. A whole second of them is
  frame(e) { this.note(e); if (++this.bad > 70 && !this.up) this.sorry('Something has broken and it is not putting itself back together.', 'Your progress was saved when the last mission ended.'); }, fine() { if (this.bad) this.bad = Math.max(0, this.bad - .25); },
  sorry(h, t) {
    this.up = 1; try { GAME.unlock(); } catch (e) { } const d = document.createElement('section'); d.id = 'oops'; d.setAttribute('role', 'alertdialog'); d.innerHTML = '<div><h2></h2><p></p><div class="row"><button type="button" class="btn">Load the game again</button><button type="button" class="btn q">Copy a report</button></div><textarea readonly hidden aria-label="Report"></textarea></div>'; d.querySelector('h2').textContent = h; d.querySelector('p').textContent = t + (window.ITCH ? ' A report pasted in the comments under the game helps a lot.' : ''); const [a, b] = d.querySelectorAll('button'), x = d.querySelector('textarea'); a.onclick = () => location.reload();
    b.onclick = async () => { let g = ''; try { const c = GAME.r.getContext(), i = c.getExtension('WEBGL_debug_renderer_info'); g = i ? c.getParameter(i.UNMASKED_RENDERER_WEBGL) : ''; } catch (e) { } const s = [this.ver(), navigator.userAgent, g, `${innerWidth}x${innerHeight}`, `${GAME.state} ${GAME.fl ? GAME.fl.kind + ' ' + (GAME.fl.t || '') : ''} ${Math.round(GAME.t || 0)}s`, ...this.log].join('\n'); let ok = 0; try { await navigator.clipboard.writeText(s); ok = 1; } catch (e) { } if (ok) b.textContent = 'Copied'; else { x.hidden = false; x.value = s; x.focus(); x.select(); } }; document.body.append(d); a.focus();
  },
  // ---- somebody with an opinion ----
  ra: [0, 0, 0], rate(ms) { if (GAME.state !== 'play' || !(ms > 0) || ms > 400 || document.hidden) return; const r = this.ra; r[0] += ms; r[1]++; if (ms > 34) r[2]++; },
  ask(from) { const q = $('#' + from), f = $('#fb'), T_ = [$('#fb1'), $('#fb2')]; q.hidden = true; f.hidden = false; $('#fbd').textContent = ''; $('#fbo').hidden = true; $('#fbx').onclick = () => { f.hidden = true; q.hidden = false; (from === 'end' ? $('#efb') : $('#pfb')).focus({ preventScroll: true }); }; if (!this.fh) { this.fh = 1; for (const k of ['keydown', 'keyup', 'keypress']) f.addEventListener(k, e => { if (e.code !== 'Escape') e.stopPropagation(); else if (k === 'keydown') { e.stopPropagation(); $('#fbx').click(); } }); $('#fbs').onclick = e => { const b = e.target.closest('button'); if (b) for (const o of $('#fbs').children) o.setAttribute('aria-pressed', String(o === b)); }; $('#fbc').onclick = () => this.copy(); } T_[0].focus({ preventScroll: true }); },
  async copy() {
    let g = ''; try { const c = GAME.r.getContext(), i = c.getExtension('WEBGL_debug_renderer_info'); g = i ? c.getParameter(i.UNMASKED_RENDERER_WEBGL) : ''; } catch (e) { } const r = this.ra, a = [...$('#fbs').children].find(b => b.getAttribute('aria-pressed') === 'true'), F = GAME.fl || {}, v = id => $(id).value.trim() || '-';
    const s = ['WINGS OVER THEA', `Fly again: ${a ? a.textContent : '-'}`, `Best moment: ${v('#fb1')}`, `Stuck or bored: ${v('#fb2')}`, `Last flight: ${F.t || F.kind || '-'}, ${GAME.state === 'end' ? GAME.won ? 'came home' : 'did not' : 'still flying'}, ${Math.round((GAME.t || 0) / 60)} min. Raids flown: ${TOUR().n | 0}`, `${this.ver()}. ${POST.w}x${POST.h}, ${r[1] ? Math.round(1000 * r[1] / r[0]) + ' fps, ' + Math.round(100 * r[2] / r[1]) + '% slow frames' : 'no frame rate'}. ${g}`, ...(this.log.length ? ['Errors: ' + this.log.map(l => l.split('\n')[0]).join(' / ').slice(0, 400)] : [])].join('\n'), o = $('#fbo'); o.value = s; o.hidden = false; let ok = 0; try { await navigator.clipboard.writeText(s); ok = 1; } catch (e) { } if (!ok) { o.focus(); o.select(); try { ok = document.execCommand('copy'); } catch (e) { } }
    $('#fbd').textContent = ok ? window.ITCH ? 'Copied. Paste it in the comments under the game. Thank you.' : 'Copied. Paste it in a message to whoever sent you the game. Thank you.' : 'Select the text below and copy it.';
  },
  // ---- once, before anything is drawn ----
  hook() {
    const st = GAME.settings; GAME.settings = function (el) { OPT.soft ??= matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 0; st.call(this, el); FRONT.tidy(el); };
    const r = GAME.r, cv = r.domElement; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.note('context lost'); if (!this.up) this.sorry('The graphics card has let go of the picture.', 'This happens when a computer sleeps, or when something else needs the card. Load the game again and it will be fine.'); });
    const fg = FLASH.go; FLASH.go = function (x, y, z, k) { return fg.call(this, x, y, z, OPT.soft ? k * .22 : k); }; const pr = POST.render; POST.render = function (o) { if (OPT.soft) { this.u.wh.value *= .25; this.u.dz.value *= .5; } return pr.call(this, o); };
    addEventListener('keydown', e => { if (e.altKey && e.code === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); this.flip(); } }, true); document.addEventListener('fullscreenchange', () => this.sync()); document.addEventListener('visibilitychange', () => { const c = AU.on && AU.c; if (!c || NET.on) return; if (document.hidden) c.suspend && c.suspend(); else c.resume && c.resume(); });
    $('#efb').onclick = () => { AU.ui(); this.ask('end'); }; $('#pfb').onclick = () => { AU.ui(); this.ask('pause'); };
    for (const b of document.querySelectorAll('[data-full]')) b.onclick = () => { AU.start(); AU.ui(); this.flip(); }; this.sync();
    let ok = 0; try { localStorage.setItem('wot_t', '1'); ok = localStorage.getItem('wot_t') === '1'; localStorage.removeItem('wot_t'); } catch (e) { } if (!ok) { const p = document.createElement('p'); p.id = 'nosave'; p.textContent = 'This browser will not save your progress. Turn off private browsing, or allow cookies for this page.'; $('#menu').append(p); }
  }
};
addEventListener('error', e => { if (e.target && e.target.tagName === 'SCRIPT') { const q = $('#lt'); if (q) q.textContent = 'Part of the game did not arrive. Check your connection and load the page again.'; FRONT.note('missing ' + e.target.src); } else if (e.error) FRONT.note(e.error); }, true);
addEventListener('unhandledrejection', e => FRONT.note(e.reason));
