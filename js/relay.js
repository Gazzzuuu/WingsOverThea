// Wings Over Thea - the long way round: when two networks refuse to talk directly, everything goes through a public message relay.
'use strict';
const MQ = {
  URLS: () => window.__mq || ['wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'],
  // one line to one relay server: MQTT 3.1.1, only the few messages we need, nothing stored on the server
  line(url, sub, got, state) {
    const te = new TextEncoder(), td = new TextDecoder(), L = { url, up: 0, shut: 0, ws: null }; let buf = new Uint8Array(0), ping = 0, tries = 0;
    const str = s => { const b = te.encode(s); return [b.length >> 8, b.length & 255, ...b]; }, pack = (h, parts) => { let n = 0; for (const p of parts) n += p.length; const len = []; let k = n; do { let b = k % 128; k = Math.floor(k / 128); if (k) b |= 128; len.push(b); } while (k); const o = new Uint8Array(1 + len.length + n); o[0] = h; o.set(len, 1); let at = 1 + len.length; for (const p of parts) { o.set(p, at); at += p.length; } return o; };
    const raw = b => { try { L.ws && L.ws.readyState === 1 && L.ws.send(b); } catch (e) { } };
    L.pub = (topic, text) => { if (!L.up || L.ws.bufferedAmount > 6e4) return false; raw(pack(0x30, [str(topic), te.encode(text)])); return true; };
    const one = (h, b) => { const t = h >> 4; if (t === 2) { if (b[1] !== 0) return L.ws.close(); raw(pack(0x82, [[0, 1], str(sub), [0]])); } else if (t === 9) { L.up = 1; tries = 0; state && state(L); } else if (t === 3) { const n = b[0] << 8 | b[1]; let m = null; try { m = JSON.parse(td.decode(b.subarray(2 + n))); } catch (e) { return; } got(m, L); } };
    const feed = d => { const a = new Uint8Array(d), q = new Uint8Array(buf.length + a.length); q.set(buf); q.set(a, buf.length); buf = q; for (;;) { if (buf.length < 2) return; let n = 0, m = 1, i = 1, b; do { if (i >= buf.length) return; b = buf[i++]; n += (b & 127) * m; m *= 128; } while (b & 128 && i < 5); if (n > 3e5) return L.ws.close(); if (buf.length < i + n) return; const h = buf[0], body = buf.slice(i, i + n); buf = buf.slice(i + n); one(h, body); } };
    const go = () => { if (L.shut) return; let w; try { w = L.ws = new WebSocket(url, 'mqtt'); } catch (e) { return; } w.binaryType = 'arraybuffer'; buf = new Uint8Array(0); const T = setTimeout(() => w.close(), 9000); w.onopen = () => raw(pack(0x10, [str('MQTT'), [4, 2, 0, 40], str('wot' + Math.random().toString(36).slice(2, 14))])); w.onmessage = e => { clearTimeout(T); feed(e.data); }; w.onclose = () => { clearTimeout(T); L.up = 0; if (!L.shut && ++tries < 40) setTimeout(go, Math.min(15000, 900 * tries)); }; w.onerror = () => {}; };
    ping = setInterval(() => raw(new Uint8Array([0xC0, 0])), 20000); L.close = () => { L.shut = 1; clearInterval(ping); setTimeout(() => { try { raw(new Uint8Array([0xE0, 0])); L.ws.close(); } catch (e) { } }, 250); }; go(); return L;
  },
  // sends at most ten times a second and only ever the newest state, so a slow line never falls behind
  slow(send) { const W = new Map(); let t = 0, last = 0; const run = () => { t = 0; last = Date.now(); for (const [k, m] of W) if (send(m) !== false) W.delete(k); }; return m => { if (m.x) { W.delete(m.i); send(m); return; } W.set(m.i, m); if (!t) t = setTimeout(run, Math.max(0, 95 - (Date.now() - last))); }; }
};
