// Wings Over Thea - what each mission really asks of you, what happens when it goes wrong, and where you pick it up again.
'use strict';
const STAKE = {
  // any: jobs on the way in, n: how many of them have to work out. must: things that simply have to happen
  R: {
    tree: { any: ['train', 'conv'], n: 1, t: 'Stop the train or the lorry convoy before they warn the refinery', say: ['radio', 'The train’s on the wireless. They’re telling the refinery everything. How many we are. How HIGH we are.'], h: 'They knew you were coming', b: 'The train and the convoy both got through, and every gun at Bir Kharaz was awake and pointing the right way. The group turned back. Stop at least one of them.' },
    blvd: { any: ['ba', 'br', 'par', 'gen'], n: 2, t: 'Clear the way: at least two of the barges, the ammunition train, the tanks and the General’s car', say: ['co', 'There’s too much still shooting at us! I can’t hold her straight for the bombs! Breaking off!'], h: 'The door stayed shut', b: 'Too many guns were still firing when you reached the end of the street, and nobody can post a bomb through a door like that. Clear at least two targets on the way in.' },
    fjord: { any: ['w0', 'eb', 'w1', 'fp'], n: 2, must: ['light'], t: 'Break the defences: at least two of the two wires, the torpedo boats and the seaplanes', say: ['nav', 'They’ve told the ship everything. She’s moving out behind the smoke. We’ve lost her, Skipper.'], h: 'The Grimnir got away', b: 'Too many of the guards were still there to raise the alarm, and the battleship made smoke and slipped off its moorings. Break at least two of the defences on the way in.', mh: 'Too heavy', mb: 'There is a wall at the end of the fjord, and you were too heavy to climb over it. Throw at least three things out of the waist window.', wall: 1 },
    rock: { any: ['bz', 'vk'], n: 1, must: ['cut'], t: 'Stop the flying bombs or the rockets. One of the two', say: ['radio', 'It’s on the wireless from home. The first ones have landed. They want to know why we didn’t stop them.'], h: 'They got through', b: 'The flying bombs and the rockets both got away, and our cities were at the other end. Shoot down five flying bombs or three rockets.', mh: 'Too high', mb: 'The rocket pulled you up until the wings let go. The wire has to be cut in the radio room, and there is not much time.' },
    bell: { M: { twin: ['Again', 'You saw it happen, and then it happened. The tower on the left cliff fires as you pass it. Shoot it first.', 1], chain: ['Still there', 'The bell was still hanging when you ran out of valley. On quiet nights people hear four engines up there, going round and round. Shoot through all three chains.'] } },
    voice: { any: ['r1', 'r2'], n: 1, t: 'Do not believe the voices', say: ['co', 'I don’t know who’s talking any more. I don’t know which of you is real. I’m turning us round.'], h: 'It talked you into it', b: 'You believed it twice, and after that nobody on board knew who to listen to. It can hear you, but it cannot see. Go and look for yourself.', M: { r3: ['The wrong navigator', 'One of the two voices knew where the mountain was. So did the other one. Go to the nose and look at the real navigator, then tell the co-pilot.', 1], r4: ['Nice and slow', 'The co-pilot did exactly what your voice told him to do, all the way into the sea. Pull the intercom plug in the radio room.', 1], horn: ['It is still out there', 'You left it on its rock, and it knows all your names now. Shoot seven of its horns while you circle.'] } },
    eye: { M: { mir: ['It saw you', 'With the mirrors still up, there was no dark place left in the valley. Shoot down at least four of the balloons that carry them.', 1], lens: ['Looked back', 'You flew straight at it, and it looked straight at you. Shoot the lens before it has finished opening.', 1] } },
    lava: { any: ['sb', 'tg'], n: 1, t: 'Sink three submarines, or silence four guns on the crater wall', say: ['ball', 'They’re going out through the crack! The submarines are getting away!'], h: 'The submarines slipped out', b: 'With their guns still firing, the submarines sailed out through the crack in the wall. Sink three of them, or silence four of the guns.' }
  },
  r: null, dn: 0, sh: 0, id: '', reset() { this.r = null; this.dn = 0; this.sh = 0; this.id = ''; this.lk = 0; },
  // called as soon as a mission has set itself up
  arm(g, f) {
    this.reset(); const S = GAME.S; if (!S) return; const s = STORY.L[f.st]; this.id = s && !f.nx && !f.back ? s.id : ''; if (NET.on) return;
    // she can be shot down now. Only the films, and the parts where you are asleep, still hold her up
    if (S.cus) for (const [k, fn] of [['floor', v => v >= 40 ? v : 0], ['keep', v => Math.min(v || 0, 2)]]) { let v = S[k]; Object.defineProperty(S, k, { configurable: true, enumerable: true, get: () => fn(v), set: q => { v = q; } }); }
    const r = this.r = this.R[this.id] || null; if (!r || f.m) { this.r = null; return; } const cnt = v => (r.any || []).filter(q => GAME.goals.some(w => w.id === q && w.s === v)).length; this.cnt = cnt;
    if (r.any) g.at(f.cp ? 1 : 24, () => { if (GAME.S === S && cnt('ok') < r.n) g.goal('need', r.t, { n: () => `${Math.min(r.n, cnt('ok'))} of ${r.n}` }); });
    g.each(() => { if (this.dn || GAME.S !== S) return; for (const m in r.M || {}) if (GAME.goals.some(q => q.id === m && q.s === 'bad')) { const [h, t, w] = r.M[m]; this.fail(h, t, null, w); } if (!r.any) return; const k = cnt('ok'), b = cnt('bad'); if (k >= r.n) g.ok('need'); else if (r.any.length - b < r.n) { g.bad('need'); this.fail(r.h, r.b, r.say); } if (r.must) for (const m of r.must) if (GAME.goals.some(q => q.id === m && q.s === 'bad')) this.fail(r.mh, r.mb, null, r.wall); });
  },
  tick() {
    const S = GAME.S, f = GAME.fl; if (NET.on || !S || !f || AC.dead || GAME.state !== 'play') return;
    // slid to a stop in a field with nobody flying her: that is the end of it, wherever it is
    if (AC.ground && AC.doom && AC.v < 4 && !AC.landed) { this.st = this.st || GAME.t; if (GAME.t - this.st > 3) { AC.landed = 1; this.st = 0; GAME.on.landed ? GAME.on.landed(1) : TRIP.end(0, 'Down behind the lines', 'She came down in one piece, more or less, and a long way from home.'); return; } } else this.st = 0;
    // anybody standing about in the wrong place goes back to his post
    if (!(this.ct > GAME.t && this.ct < GAME.t + 3)) { this.ct = GAME.t + 2; for (const c of CREW.men) { const h = STN[c.at]; if (c.i && !c.job && h && !c.hum && CREW.able(c) && c.at !== 'ball' && Math.hypot(c.x - h.x, c.z - h.z) > 1.2) c.job = { k: 'man', st: c.at, ph: 'go', t: 0, quiet: 1 }; } }
    if (f.m && S.jump && !S.home && !S.ld) { const k = S.ph >= 5 ? 'run' : S.ph === 3 && (S.early || AC.x >= S.jx) ? 'coast' : ''; if (k && !(f.cp && (f.cp.k === k || f.cp.k === 'run'))) f.cp = { k, t: k === 'run' ? 'the bomb run' : 'the enemy coast' }; }
  },
  fail(h, t, say, wall) {
    if (this.dn || GAME.state !== 'play' || AC.dead) return; this.dn = 1; const S = GAME.S; GAME.tc = 1; PHASE.reset(); if (say) CREW.say(say[0], say[1], 1); HUD.news('Trouble', 'The mission has failed', 2); AU.tone('triangle', 330, 311, .5, .07); AU.tone('triangle', 262, 233, 1.1, .07, { at: .45 });
    if (wall) { AC.shake = 2; AU.boom(1); AU.clank(2); FX.boom(AC.x, AC.y - 4, AC.z, 2.4); PL.dizzy(1); SLOW.next = 0; SLOW.go(2.4, .3, 0); for (const e of AC.eng) e.fire = 1; } GAME.ats.push({ t: GAME.t + (wall ? 1.6 : 4.6), f: () => { if (GAME.S === S) TRIP.end(0, h, t); } });
  },
  // ---- picking it up again ----
  save(S, t) { if (NET.on || this.r && this.r.any && this.cnt('bad') && !this.cnt('ok') || this.dn || this.r && this.r.M && GAME.goals.some(q => this.r.M[q.id] && q.s === 'bad')) return; // no use starting again from a place that is already lost
    const q = {}; for (const k in S) if (typeof S[k] === 'number' && !['s', 'floor', 'keep', 'fin'].includes(k)) q[k] = S[k]; GAME.fl.cp = { low: 1, t, s: S.s, S: q, G: GAME.goals.map(w => ({ id: w.id, t: w.t, s: w.s, o: { opt: w.o && w.o.opt } })), hull: AC.hull }; HUD.pop('Checkpoint'); },
  load(g, S) { const c = GAME.fl.cp; if (!c || !c.low) return 0; for (const k in c.S) S[k] = c.S[k]; for (const w of c.G) GAME.goals.push({ ...w, t0: SEA.real || 0 }); AC.hull = Math.max(75, c.hull); g.at(.2, () => HUD.card('Once more', `From ${c.t}.`)); return c.s; },
  // she did not survive the landing. The work was done, so only the landing is flown again
  down() { const S = GAME.S, f = GAME.fl; if (NET.on || !S || !f || f.kind === 'train' || f.cp && f.cp.land || !LX.home() || !(S.ld || S.ok)) return; const raid = !!f.m; if (raid && !(S.drop > 0 && S.good)) return; if (!raid && !S.ok) return; f.cp = { land: 1, t: 'the landing', ev: LX.k, R: raid ? RAID.res(1, 'home', '') : TRIP.res(1) }; },
  again(f) {
    const c = f.cp; if (!c) return WHOLE.again(f); if (!c.land) { const n = WHOLE.again(f); n.cp = c; return n; }
    const n = { kind: f.kind, st: f.st, t: f.t, date: f.date, i: f.i, m: null, b: [], sea: .3, sky: f.sky, land: f.land, back: 1, cp: c, src: f.src || f }; n.run = g => { FIELD.base(); const P = LAND.th.pads[0], S = TRIP.open(g, { x: P.x - Math.sin(P.h) * 3000, y: P.y + 220, z: P.z + Math.cos(P.h) * 3000, h: P.h, v: 64, bombs: 0, fuel: .2 }); S.ok = S.ld = 1; LX.next = c.ev; PHASE.final(); g.goal('land', 'Land the aircraft, or let the co-pilot do it'); g.on('landed', () => { g.ok('land'); const R = c.R; GAME.finish(1, R); if (n.kind === 'tour') RAID.commit(R); }); }; return n;
  },
  fresh(f) { const s = f.src || f; s.cp = null; return WHOLE.again(s); },
  // how the end screen reads when it went wrong
  end(R) {
    const f = GAME.fl, e = $('#es'), lost = !GAME.won && !NET.on && f.kind !== 'train'; if (e) e.remove(); if (!lost) return; $('#en').textContent = f.cp ? `Try again from ${f.cp.t}` : 'Try again'; $('#er').textContent = f.kind === 'tour' ? 'Back to the field' : 'From the start'; $('#er').hidden = f.kind !== 'tour' && !f.cp; $('#em').hidden = false;
    if (f.kind === 'tour' && f.cp) { const b = document.createElement('button'); b.className = 'btn q'; b.id = 'es'; b.textContent = 'From the start'; b.onclick = () => { $('#end').hidden = true; GAME.start(this.fresh(f)); }; $('#er').before(b); }
  }
};
