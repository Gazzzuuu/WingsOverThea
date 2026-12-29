// Twenty-Five - who you are in this crew, and the morning you signed for it.
'use strict';
const ROLES = {
  pilot: { n: 'Pilot', at: ['pilot'], has: ['calm'], d: 'You fly her, and you bring her back. When she is hit it is your hands that keep her level, and nobody jumps until you say so.', e: 'Blasts and rammings throw her about far less while you are at the controls.' },
  co: { n: 'Co-pilot', at: ['co'], has: ['quick'], d: 'You keep the whole machine running: flying when the pilot cannot, giving the orders, and sending men where they are needed.', e: 'Every man you send does the job half as fast again.' },
  eng: { n: 'Flight engineer', at: ['top'], has: ['ext', 'fix'], d: 'Four engines, the fuel, the fires and the top turret. If something is broken, everybody looks at you.', e: 'Repairs, patches and restarts go twice as fast. The fire bottle refills in half the time.' },
  nav: { n: 'Navigator', at: ['nav'], has: ['lean', 'eyes'], d: 'You know where we are. You sit in the nose with the chart, a pencil and a very cold window.', e: 'She burns a quarter less fuel, and enemies show up on the scope from further off.' },
  bomb: { n: 'Bombardier', at: ['bomb'], has: ['bombs'], d: 'Nineteen other people do all this so that you can have sixty quiet seconds over the target. After that you have the nose turret.', e: 'Half as many again of the bombs on your signal count.' },
  radio: { n: 'Radio operator', at: ['radio'], has: ['set'], d: 'You work the scope and the sets. The gunners see what you see, and the escort comes when you call it.', e: 'The scope reaches half as far again, and you can call for fighter cover twice.' },
  gun: { n: 'Gunner', at: ['port', 'star', 'ball', 'rear'], has: ['cool', 'hot'], d: 'You keep them off us. Pick a window, a turret or the lonely seat in the tail, and learn to lead your target.', e: 'Your guns hit half as hard again and take three times as long to overheat.' }
};
const ROLEOF = h => Object.keys(ROLES).find(k => ROLES[k].at.includes(h));
const ROLE = { k: 'pilot', pos: 'pilot', is: k => ROLE.k === k, set(pos) { this.pos = HOMES.includes(pos) ? pos : 'pilot'; this.k = ROLEOF(this.pos); CREW.me = HOMES.indexOf(this.pos); }, has(k) { return ROLES[this.k].has.includes(k); } };

// the aircraft on her hardstand at first light, and a camera that walks round to look at whichever place you are thinking of
const YARD = {
  on: 0, at: null, E: V(0, 6, -24), L: V(0, 1, -2),
  SEE: { pilot: [[-8, 3.0, -13], [-.4, .9, -5.2]], co: [[8, 3.0, -13], [.4, .9, -5.2]], nav: [[-6.5, .3, -14.5], [-.5, -.1, -7.6]], bomb: [[4.6, -.2, -17], [0, -.3, -8.6]], top: [[5.5, 5.4, -10], [0, 1.9, -4.1]], radio: [[-8, 5.2, 1], [0, 1.2, .4]], ball: [[-5.4, -1.7, 8.5], [0, -1.5, 3]], port: [[-7.6, 1.0, 11], [-1.0, .4, 5.6]], star: [[7.6, 1.0, 11], [1.0, .4, 5.6]], rear: [[4.2, 2.6, 23.5], [0, 1.1, 15.2]] },
  open(pos) { GAME.state = 'title'; WING.clear(); AIR.clear(); LAND.use(FLIGHT('tour', 0).land(), OUT); SKY.set('dawn'); SEA.set(.3); FIELD.base(); const P = LAND.th.pads[0], [x, z] = FIELD.at(P, 196, -70); CREW.reset(); CREW.open = 0; AC.reset({ x, z, h: P.h - PI / 2 + .1, ground: true, lights: 1 }); AC.repaint(); PL.reset({ inside: false }); GAME.goals = []; GAME.S = null; GAME.poi = null; GAME.track = null; this.on = 1; this.t = 0; this.at = pos || null; const g = this.goal(); this.E.copy(g[0]); this.L.copy(g[1]); },
  close() { this.on = 0; }, goal() { const q = this.SEE[this.at]; if (!q) { const a = (this.t || 0) * .05 + 3.7; return [AC.toWorld(Math.sin(a) * 25, 5.5, Math.cos(a) * 25 + 2), AC.toWorld(0, .2, 1)]; } return [AC.toWorld(...q[0]), AC.toWorld(...q[1])]; },
  view(dt) { this.t += dt; const [e, l] = this.goal(), k = 1 - Math.exp(-dt * 2.2); this.E.lerp(e, k); this.L.lerp(l, k); const g = LAND.g(this.E.x, this.E.z) + .7, C = CAM; C.position.copy(this.E); if (C.position.y < g) C.position.y = g; C.position.x += Math.sin(this.t * .5) * .08; C.position.y += Math.sin(this.t * .37) * .05; C.up.set(0, 1, 0); C.lookAt(this.L); if (innerWidth > 900) C.rotateY(.20); C.near = .3; C.updateMatrixWorld(); }
};

const ENLIST = {
  pos: 'pilot', cb: null,
  open(cb, o = {}) { this.cb = cb; this.back = o.back; this.pos = o.pos || 'pilot'; for (const q of ['title', 'brief', 'roster', 'end', 'lob']) $('#' + q).hidden = true; $('#hud').hidden = true; $('#enl').hidden = false; $('#ename').value = SAVE.d.name || ''; YARD.open(this.pos); this.draw(); },
  draw() {
    const k = ROLEOF(this.pos), R = ROLES[k]; $('#eroles').innerHTML = Object.keys(ROLES).map(q => `<button type="button" role="radio" aria-checked="${q === k}" data-r="${q}">${esc(ROLES[q].n)}</button>`).join('');
    $('#ecard').innerHTML = `<h3>${esc(R.n)}</h3><p>${esc(R.d)}</p><p class="ed">${esc(R.e)}</p>${R.at.length > 1 ? `<div class="est" role="group" aria-label="Which gun">${R.at.map(h => `<button type="button" data-h="${h}" aria-pressed="${h === this.pos}">${esc(STN[h].n)}</button>`).join('')}</div>` : ''}`; const c = TOUR().crew[HOMES.indexOf(this.pos)]; $('#ewho').textContent = this.pos === 'pilot' ? 'You will have nine men behind you.' : `${c ? c.n : 'The other man'} goes to another crew. A pilot called ${CAP().n} has the left-hand seat.`;
  },
  init() {
    $('#eroles').onclick = e => { const b = e.target.closest('button'); if (!b) return; AU.start(); AU.click(); const R = ROLES[b.dataset.r]; if (!R.at.includes(this.pos)) this.pos = R.at[0]; YARD.at = this.pos; this.draw(); $('#eroles [aria-checked=true]').focus({ preventScroll: true }); };
    $('#eroles').onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const L = Object.keys(ROLES), i = (L.indexOf(ROLEOF(this.pos)) + d + L.length) % L.length; this.pos = ROLES[L[i]].at[0]; YARD.at = this.pos; this.draw(); $('#eroles [aria-checked=true]').focus({ preventScroll: true }); };
    $('#ecard').onclick = e => { const b = e.target.closest('button'); if (!b) return; AU.click(); this.pos = b.dataset.h; YARD.at = this.pos; this.draw(); }; $('#ego').onclick = () => { AU.start(); SAVE.d.name = $('#ename').value.trim().slice(0, 14); SAVE.put(); AU.noise('lowpass', 300, 90, .12, .8); $('#estamp').hidden = false; setTimeout(() => { $('#estamp').hidden = true; $('#enl').hidden = true; YARD.close(); this.cb(this.pos); }, 620); }; $('#eno').onclick = () => { $('#enl').hidden = true; YARD.close(); GAME.title(); };
  }
};
// somebody has to fly her if you do not
const CAP = () => { const T_ = TOUR(); return T_.cap || (T_.cap = { n: pick(['Jack Mercer', 'Tom Halloran', 'Will Prentiss', 'Dan Aldridge']), f: pick(NAMES.c), m: 0, k: 0, w: 0, s: .6 }); };
