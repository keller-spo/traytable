/* Circuit solver (nodal analysis with Newton iteration), chip logic, and the sketch runtime */
function rot(x, y, r) { return r === 1 ? [-y, x] : r === 2 ? [-x, -y] : r === 3 ? [y, -x] : [x, y]; }
function pinXY(c, p) { const [x, y] = rot(p.x, p.y, c.r || 0); return [c.x + x, c.y + y]; }
let _hm = null, _hk = '';
function holeMap(doc) { const bs = doc.parts.filter(c => PARTS[c.t].bb), k = bs.map(c => [c.id, c.t, c.x, c.y, c.r].join()).join(';'); if (k === _hk && _hm) return _hm; const m = new Map(); for (const c of bs) for (const p of PARTS[c.t].pins) { const [x, y] = pinXY(c, p); m.set(x + ',' + y, c.id + ':' + p.k); } _hk = k; return _hm = m; }

function makeNets(doc) {
  const par = new Map(), f = k => { let r = k; while (par.has(r) && par.get(r) !== r) r = par.get(r); if (r !== k) par.set(k, r); return r; }, u = (a, b) => { a = f(a); b = f(b); if (a !== b) par.set(a, b); };
  const holes = holeMap(doc);
  for (const c of doc.parts) {
    const D = PARTS[c.t];
    if (D.group) for (const p of D.pins) u(c.id + ':' + p.k, c.id + ':=' + D.group(p.k));
    if (!D.bb) for (const p of D.pins) { const [x, y] = pinXY(c, p), h = holes.get(x + ',' + y); if (h) u(c.id + ':' + p.k, h); }
  }
  for (const w of doc.wires) u(w.a[0] + ':' + w.a[1], w.b[0] + ':' + w.b[1]);
  return (id, k) => f(id + ':' + k);
}

class Circuit {
  constructor(doc) {
    this.doc = doc; const net = makeNets(doc), memo = new Map(); this.net = (id, k) => { const q = id + ':' + k; let r = memo.get(q); if (r === undefined) memo.set(q, r = net(id, k)); return r; };
    this.uno = doc.parts.find(c => PARTS[c.t].board); this.B = this.uno ? PARTS[this.uno.t].board : null; const s = doc.parts.find(c => PARTS[c.t].src);
    this.gnd = this.uno ? this.net(this.uno.id, 'GND') : s ? this.net(s.id, '-') : null; this.pinNet = this.B ? this.B.keys.map(k => this.net(this.uno.id, k)) : [];
    this.state = {}; for (const c of doc.parts) this.state[c.id] = { v: 0, il: 0, press: 0, out: [] }; this.time = 0; this.solveMs = .05; this.rebuild();
  }
  rebuild() {
    this.idx = new Map(); this.els = []; this.meas = []; this.cache = new Map(); this.dyn = false; this.logic = []; this.x = null;
    const nd = k => { if (k === this.gnd) return -1; if (!this.idx.has(k)) this.idx.set(k, this.idx.size); return this.idx.get(k); }, add = e => this.els.push(e) - 1;
    if (this.uno) { nd(this.net(this.uno.id, '5V')); nd(this.net(this.uno.id, '3V3')); }
    for (const c of this.doc.parts) {
      const D = PARTS[c.t], S = this.state[c.id]; if (D.els) D.els(c, {
        n: k => nd(this.net(c.id, k)), s: S, C: this,
        R: (a, b, r) => add({ k: 'R', a, b, g: 1 / r }), V: (a, b, v, r) => add({ k: 'V', a, b, v, g: 1 / r }), D: (a, b, is, n, off = 0) => add({ k: 'D', a, b, is, n, off, vd: 0 }),
        Cap: (a, b, C) => { this.dyn = true; return add({ k: 'C', a, b, C, S }); }, Ind: (a, b, L) => { this.dyn = true; return add({ k: 'H', a, b, L, S }); }, Wave: (a, b, f, r) => { this.dyn = true; return add({ k: 'W', a, b, f, g: 1 / r }); },
        Q: (c, b, e, pol = 1) => add({ k: 'Q', c, b, e, x: 0, y: 0, pol }), Mos: (d, g, s, pol) => add({ k: 'M', d, g, s, pol, gg: 1e-9 }), X: (a, b, f, r) => add({ k: 'X', a, b, f, g: 1 / r }), I: (a, b, i) => add({ k: 'I', a, b, i }),
        L: (a, vcc, gnd, i, o = {}) => add({ k: 'L', a, vcc, gnd, i, S, g: 1 / (o.r || 40), dh: o.dh || 0, dl: o.dl || 0 }), Sw: (a, b, i, r = .1) => add({ k: 'S', a, b, i, S, g: 1 / r }), Op: (p, n, o, vp, vn) => add({ k: 'O', p, n, o, vp, vn, g: 1 / 75, vd: 0 }),
        mv: (key, a, b) => this.meas.push({ id: c.id, key, a, b, v: 1 }), mi: (key, el) => this.meas.push({ id: c.id, key, el })
      });
      if (D.step) { const pn = {}; for (const p of D.pins) { const k = this.net(c.id, p.k); pn[p.k] = k === this.gnd ? -1 : this.idx.has(k) ? this.idx.get(k) : -2; } this.logic.push({ c, S, D, pn }); }
    }
    this.N = this.idx.size;
  }
  logKey() { let s = ''; for (const l of this.logic) s += l.S.out.map(v => v === null ? 'z' : +v).join('') + ','; return s; }
  step(x) { let ch = false; for (const l of this.logic) { const v = k => { const n = l.pn[k]; return n < 0 ? 0 : x[n]; }, o = l.S.out, b = o.map(q => q); l.D.step(l.c, l.S, v, this); const q = l.S.out; if (q.length !== b.length || q.some((z, i) => z !== b[i])) ch = true; } return ch; }
  solve(drive, gref, dt) {
    const N = this.N, x = this.x && this.x.length === N ? this.x : new Float64Array(N), els = this.els, V = n => n < 0 ? 0 : x[n], W = N, t0 = performance.now();
    const G = this.G && this.G.length === N * N ? this.G : this.G = new Float64Array(N * N), I = new Float64Array(N); let it = 0, ok = false;
    const sg = (a, b, g) => { if (a >= 0) G[a * W + a] += g; if (b >= 0) G[b * W + b] += g; if (a >= 0 && b >= 0) { G[a * W + b] -= g; G[b * W + a] -= g; } };
    const si = (a, b, i) => { if (a >= 0) I[a] -= i; if (b >= 0) I[b] += i; };
    const lim = (v, o, n, is) => { const vc = n * Math.log(n / (1.4142 * is)); if (v > vc && Math.abs(v - o) > 2 * n) { if (o > 0) { const a = 1 + (v - o) / n; return a > 0 ? o + n * Math.log(a) : vc; } return n * Math.log(Math.max(v, 1e-9) / n); } return v; };
    const cc = (a, b, p, q, g) => { if (a >= 0) { if (p >= 0) G[a * W + p] += g; if (q >= 0) G[a * W + q] -= g; } if (b >= 0) { if (p >= 0) G[b * W + p] -= g; if (q >= 0) G[b * W + q] += g; } };
    for (const e of els) if (e.k === 'O') { e.lo = -60; e.hi = 60; }
    for (; it < 160 && !ok; it++) {
      G.fill(0); I.fill(0); let lims = false;
      for (let n = 0; n < N; n++) { G[n * W + n] += 1e-9; I[n] += 1e-9 * gref; }
      for (const d of drive) { G[d.n * W + d.n] += d.g; I[d.n] += d.g * d.v; }
      for (const e of els) switch (e.k) {
        case 'R': sg(e.a, e.b, e.g); break;
        case 'V': sg(e.a, e.b, e.g); si(e.a, e.b, -e.v * e.g); break;
        case 'X': sg(e.a, e.b, e.g); si(e.a, e.b, -e.f(V) * e.g); break;
        case 'W': sg(e.a, e.b, e.g); si(e.a, e.b, -e.f(this.time) * e.g); break;
        case 'I': si(e.a, e.b, e.i); break;
        case 'S': sg(e.a, e.b, e.S.out[e.i] ? e.g : 1e-12); break;
        case 'L': { const o = e.S.out[e.i]; if (o === 1 || o === true) { sg(e.a, e.vcc, e.g); si(e.a, e.vcc, e.dh * e.g); } else if (o === 0 || o === false) { sg(e.a, e.gnd, e.g); si(e.a, e.gnd, -e.dl * e.g); } break; }
        case 'C': if (dt > 0) { const g = e.C / dt; sg(e.a, e.b, g); si(e.a, e.b, -g * e.S.v); } else { sg(e.a, e.b, 1e3); si(e.a, e.b, -1e3 * e.S.v); } break;
        case 'H': sg(e.a, e.b, (dt || 0) / e.L + 1e-9); si(e.a, e.b, e.S.il); break;
        case 'D': { const v0 = V(e.a) - V(e.b) - e.off, v = lim(v0, e.vd, e.n, e.is); if (Math.abs(v - v0) > 1e-6) lims = true; e.vd = v; const ex = Math.exp(Math.min(v / e.n, 200)), i = e.is * (ex - 1), g = e.is / e.n * ex + 1e-12; sg(e.a, e.b, g); si(e.a, e.b, i - g * (v + e.off)); break; }
        case 'M': { const vg = e.pol * (V(e.g) - V(e.s)), w = Math.max(1e-10, vg > 2 ? Math.min(20, (vg - 2) * 8) : 1e-10), q = Math.sqrt(w * e.gg); const n = it < 4 ? w : q; if (Math.abs(Math.log(n / e.gg)) > .01) lims = true; e.gg = n; sg(e.d, e.s, n); break; }
        case 'O': { const vp = V(e.vp), vn = V(e.vn), h = Math.max(.01, (vp - vn) / 2 - 1), m = (vp + vn) / 2, A = 5e4, r = V(e.p) - V(e.n); let v = r; if (it) { if (r > e.vd) e.lo = Math.max(e.lo, e.vd); else e.hi = Math.min(e.hi, e.vd); if (e.lo > e.hi || it % 40 === 39) { e.lo = -60; e.hi = 60; } if (!(v > e.lo && v < e.hi)) v = Math.abs(e.lo - e.hi) > 1 && Math.abs(e.vd) < 1 ? e.vd + Math.max(-1, Math.min(1, r - e.vd)) * .3 : (e.lo + e.hi) / 2; } if (Math.abs(v - r) > 2e-5) lims = true; e.vd = v; const u = Math.max(-300, Math.min(300, A * v / h)), T = Math.tanh(u), dT = A * (1 - T * T); if (e.o >= 0) { G[e.o * W + e.o] += e.g; if (e.p >= 0) G[e.o * W + e.p] -= e.g * dT; if (e.n >= 0) G[e.o * W + e.n] += e.g * dT; I[e.o] += e.g * (m + h * T - dT * v); } break; }
        case 'Q': {
          const vt = .02585, is = 1e-14, bf = 150, br = 2, s = e.pol, u = s * (V(e.b) - V(e.e)), w = s * (V(e.b) - V(e.c)), p = lim(u, e.x, vt, is), q = lim(w, e.y, vt, is); if (Math.abs(p - u) + Math.abs(q - w) > 1e-6) lims = true; e.x = p; e.y = q;
          const ep = Math.exp(Math.min(p / vt, 200)), eq = Math.exp(Math.min(q / vt, 200)), gf = is / vt * ep, gr = is / vt * eq, i1 = is / bf * (ep - 1), i2 = is / br * (eq - 1), ic = is * (ep - eq);
          sg(e.b, e.e, gf / bf + 1e-12); si(e.b, e.e, s * (i1 - gf / bf * p)); sg(e.b, e.c, gr / br + 1e-12); si(e.b, e.c, s * (i2 - gr / br * q));
          cc(e.c, e.e, e.b, e.e, gf); cc(e.c, e.e, e.b, e.c, -gr); si(e.c, e.e, s * (ic - gf * p + gr * q));
        }
      }
      for (let k = 0; k < N; k++) {
        let m = k, mv = Math.abs(G[k * W + k]); for (let r = k + 1; r < N; r++) { const a = Math.abs(G[r * W + k]); if (a > mv) { mv = a; m = r; } }
        if (mv < 1e-18) continue; if (m !== k) { for (let j = k; j < N; j++) { const t = G[k * W + j]; G[k * W + j] = G[m * W + j]; G[m * W + j] = t; } const t = I[k]; I[k] = I[m]; I[m] = t; }
        const pv = G[k * W + k]; for (let r = k + 1; r < N; r++) { const f = G[r * W + k] / pv; if (f) { for (let j = k; j < N; j++) G[r * W + j] -= f * G[k * W + j]; I[r] -= f * I[k]; } }
      }
      let dm = 0; for (let k = N - 1; k >= 0; k--) { let s = I[k]; for (let j = k + 1; j < N; j++) s -= G[k * W + j] * I[j]; I[k] = G[k * W + k] ? s / G[k * W + k] : 0; }
      for (let k = 0; k < N; k++) { dm = Math.max(dm, Math.abs(I[k] - x[k])); x[k] = I[k]; } ok = dm < 1e-5 && !lims && it > 0;
    }
    this.x = x; this.converged = ok; this.solveMs += (performance.now() - t0 - this.solveMs) * .1; return x;
  }
  measure(x) { const V = n => n < 0 ? 0 : x[n]; return this.meas.map(m => { if (m.v) return V(m.a) - V(m.b); const e = this.els[m.el], v = V(e.a) - V(e.b); return e.k === 'D' ? e.is * (Math.exp(Math.min((v - e.off) / e.n, 60)) - 1) : (v - (e.k === 'V' ? e.v : e.k === 'W' ? e.f(this.time) : 0)) * e.g; }); }
  settleStore(x, dt) { const V = n => n < 0 ? 0 : x[n]; for (const e of this.els) { if (e.k === 'C') e.S.v = V(e.a) - V(e.b); else if (e.k === 'H') e.S.il += (V(e.a) - V(e.b)) * dt / e.L; } }
}

class Runner {
  constructor(doc, code, hooks = {}, bps = null) {
    const C = this.C = new Circuit(doc), B = this.B = C.B, n = this.np = B ? B.keys.length : 0;
    this.h = hooks; this.t = this.target = this.last = this.ops = 0; this.deadline = Infinity; this.mode = Array(n).fill(0); this.val = Array(n).fill(0); this.duty = Array(n).fill(null); this.freq = Array(n).fill(0); this.lastD = [];
    this.rx = ''; this.txT = 0; this.baud = 9600; this.ee = {}; this.servos = []; this.lcds = []; this.isr = {}; this.trig = {}; this.edge = {}; this.dirty = true; this.notes = new Map(); this.scope = {}; this.irq = []; this.wrx = []; this.wtx = []; this.wad = 0; this.t0 = Date.now(); this.ird = { $command: 0, $address: 0, $decodedRawData: 0, $protocol: 8 };
    this.vcc = 5; this.off = false; this.acc = null; F_.warn = m => this.note(m); this.live = {}; for (const c of doc.parts) this.live[c.id] = {}; this.serOn = false; this.toneOff = 0; this.tonePin = -1; this.bps = bps; this.stepping = false; this.paused = null; this.irx = this.make('IRrecv', [-1]);
    this.gen = code !== null && B ? compileSketch(code, B, !!bps).make(this)() : null; this.wire(); if (B && B.ext) this.power();
  }
  wire() { const C = this.C; this.pn = C.pinNet.map(k => k === C.gnd ? -1 : C.idx.has(k) ? C.idx.get(k) : -2); if (C.uno) { this.n5 = C.idx.get(C.net(C.uno.id, '5V')) ?? -1; this.n3 = C.idx.get(C.net(C.uno.id, '3V3')) ?? -1; } this.dirty = true; }
  /* A bare chip has no USB: it runs on whatever feeds its VCC pin */
  power() {
    const C = this.C, D = PARTS[C.uno.t], n = C.idx.get(C.net(C.uno.id, 'VCC')), x = this.R_ && this.R_.x, w = n === undefined ? 0 : x && n < x.length ? x[n] : C.solve([], 0, 1e-3)[n], v = Math.max(0, Math.min(5.5, w)); if (Math.abs(v - this.vcc) > .1) { this.vcc = v; C.cache.clear(); this.dirty = true; }
    const off = v < 2.5; if (off !== this.off) { this.off = off; this.dirty = true; C.cache.clear(); } if (off) this.note(`The ${D.n} has no power. Connect VCC to a battery's + and GND to its −, 3 to 5 V.`); if (w > 6) this.note(`${w.toFixed(1)} V would destroy a real ${D.n}. Use 5.5 V or less.`);
  }
  pname(p) { return this.B.keys[p]; }
  note(m) { if (!this.notes.has(m) && this.notes.size < 40) { this.notes.set(m, 1); this.h.note && this.h.note(m); } }
  drive(hi) {
    const o = [], V = this.vcc; if (!this.B || this.off) return o; if (this.n5 >= 0) o.push({ n: this.n5, v: 5, g: 5 }); if (this.n3 >= 0) o.push({ n: this.n3, v: 3.3, g: 1 });
    for (let p = 0; p < this.np; p++) { const n = this.pn[p]; if (n < 0) continue; if (this.mode[p] === 1) o.push({ n, v: hi[p] * V, g: 1 / 40 }); else if (this.mode[p] === 2 || this.val[p]) o.push({ n, v: V, g: 1 / 35000 }); } return o;
  }
  key() { if (this.dirty) { let s = '', ds = []; for (let p = 0; p < this.np; p++) if (this.pn[p] >= 0) { const d = this.duty[p]; s += this.mode[p] + (d !== null ? 'd' + d : this.val[p] ? 'h' : 'l'); if (d !== null && this.mode[p] === 1 && !ds.includes(d)) ds.push(d); } this.k = s; this.ds = ds.sort((a, b) => a - b); this.dirty = false; } return this.k; }
  levels(d) { return this.duty.map((q, p) => q !== null ? (d === null ? q : d < q ? 1 : 0) : this.val[p]); }
  settle(tag, d, dt) {
    const C = this.C; let r; const hi = this.levels(d);
    for (let it = 0; it < 30; it++) {
      const k = C.dyn ? null : tag + this.k + (C.logic.length ? '|' + C.logKey() : ''); r = k !== null ? C.cache.get(k) : null;
      if (!r) { const x = C.solve(this.drive(hi), 0, dt), m = C.measure(x); r = { x: C.dyn ? x : x.slice(), m, lo: m, hi: m }; if (!C.dyn) for (let p = 0; p < this.np; p++) if (this.mode[p] === 1 && this.pn[p] >= 0) { const i = Math.abs(hi[p] * this.vcc - x[this.pn[p]]) / 40; if (i > .042) this.note(`Pin ${this.pname(p)} is passing ${Math.round(i * 1000)} mA. Its limit is 40 mA. Use a resistor, or a transistor for motors.`); } if (!C.converged) this.note('Part of this circuit is hard to solve, so readings may be off.'); if (k !== null) { if (C.cache.size > 4000) C.cache.clear(); C.cache.set(k, r); } }
      if (!C.logic.length || !C.step(r.x)) break;
    } return r;
  }
  sol(dt = 0) {
    const C = this.C; this.key(); const ds = this.ds;
    if (C.dyn) { const r = this.settle('', null, dt); if (dt > 0) C.settleStore(r.x, dt); if (ds.length && C.meas.some(m => m.key === 'bz')) { const x = C.x.slice(), a = C.measure(C.solve(this.drive(this.levels(0)), 0, 1e-9)), b = C.measure(C.solve(this.drive(this.levels(.9999)), 0, 1e-9)); C.x = x; return { ...r, x, lo: b, hi: a }; } return r; }
    if (!ds.length) return this.settle('', null, 0);
    const ck = 'P' + this.k; if (!C.logic.length && C.cache.has(ck)) return C.cache.get(ck); let a = 0, r = null;
    for (const d of [...ds, 1]) { const w = d - a, q = this.settle('s' + a, a, 0); if (!r) r = { x: q.x, m: q.m.map(z => z * w), lo: q.m.slice(), hi: q.m.slice(), seg: [[a, q.m]] }; else { q.m.forEach((z, i) => { r.m[i] += z * w; if (z < r.lo[i]) r.lo[i] = z; if (z > r.hi[i]) r.hi[i] = z; }); r.seg.push([a, q.m]); } a = d; }
    if (!C.logic.length) C.cache.set(ck, r); return r;
  }
  /* Voltage at a pin or hole against ground, averaged over fading. Null where nothing is joined on */
  volt(id, k) {
    const C = this.C, w = C.net(id, k); if (w === C.gnd) return 0; const n = C.idx.get(w), at = x => x && n < x.length ? x[n] : null; if (n === undefined) return null; if (C.dyn || C.logic.length || !this.ds || !this.ds.length) return at(C.dyn ? C.x : this.R_ && this.R_.x);
    this.key(); let a = 0, s = 0; for (const d of [...this.ds, 1]) { const v = at(this.settle('s' + a, a, 0).x); if (v === null) return null; s += v * (d - a); a = d; } return s;
  }
  floating(p) { const C = this.C, n = this.pn[p]; if (n === -1) return false; if (n === -2) return true; this.key(); const k = 'f' + p + this.k + (C.logic.length ? C.logKey() : ''); if (C.cache.has(k)) return C.cache.get(k); const s = C.x && C.x.slice(), dr = this.drive(this.levels(null)), a = C.solve(dr, 0, 1e-3)[n], b = C.solve(dr, 5, 1e-3)[n]; if (s) C.x = s; const f = Math.abs(a - b) > .5; C.cache.set(k, f); return f; }
  sync(T) {
    let dt = T - this.last; if (dt <= 0) return; const C = this.C, n = C.meas.length; if (!this.acc || this.acc.length !== n) this.acc = new Float64Array(n);
    const steps = C.dyn ? Math.max(1, Math.min(Math.ceil(dt / 250), Math.max(4, Math.min(90, Math.floor(7 / C.solveMs))))) : 1, h = dt / steps;
    for (let s = 0; s < steps; s++) {
      C.time = (this.last + s * h) / 1e6; const r = this.sol(h / 1e6), at = this.last + s * h, pv = this.prev;
      for (let i = 0; i < n; i++) { this.acc[i] += r.m[i] * h; const M = C.meas[i]; if (M.key === 'bz' && pv && pv.length === n && Math.abs(r.m[i] - pv[i]) > 1) { const e = this.edge[M.id] ??= { n: 0, a: at, t: at }; if (at - e.t > 30000) { e.n = 0; e.a = at; } e.n++; e.t = at; } if (M.key === 'sc') { const q = this.scope[M.id] ??= []; q.push([at, r.m[i], r.seg && r.hi[i] - r.lo[i] > .05 ? r.seg.map(z => [z[0], z[1][i]]) : null, Math.max(...this.freq, 1)]); if (q.length > 6000) q.splice(0, 2000); } }
      this.prev = r.m; this.R_ = r;
    } this.accT = (this.accT || 0) + dt; this.last = T;
  }
  set(p, f) { if (!(p >= 0 && p < this.np) || p !== Math.floor(p)) { this.note(`There's no pin ${p} on this board.`); return; } this.sync(this.t); f(); this.dirty = true; }
  tk() { this.t += 2; if ((++this.ops & 255) === 0 && performance.now() > this.deadline) return true; return this.t >= this.target; }
  *delay(us) { this.t += us; while (this.t > this.target) yield; }
  db(l) { return this.stepping || this.bps.has(l); }
  *hit(line, f) { this.stepping = false; this.paused = { line, vars: f() }; this.h.pause && this.h.pause(this.paused); while (this.paused) yield; }
  resume(step) { this.stepping = !!step; this.paused = null; }
  ms() { return Math.floor(this.t / 1000) >>> 0; } us() { return (Math.floor(this.t / 4) * 4) >>> 0; }
  pinMode(p, m) { this.t += 3; if (this.mode[p] !== m) this.set(p, () => { this.mode[p] = m; if (m !== 1) this.duty[p] = null; if (m === 0) this.val[p] = 0; }); }
  dw(p, v) { this.t += 4; v = v ? 1 : 0; if (this.val[p] === v && this.duty[p] === null) return; const rise = v && !this.val[p]; this.set(p, () => { this.val[p] = v; this.duty[p] = null; this.freq[p] = 0; }); if (v && this.mode[p] === 0) this.note(`Pin ${this.pname(p)} is written HIGH but isn't set to OUTPUT. Add pinMode(${this.pname(p)}, OUTPUT) in setup().`); if (rise) { const C = this.C; for (const c of C.doc.parts) { const s = PARTS[c.t].sonar; if (s && C.net(c.id, s[0]) === C.pinNet[p]) this.trig[c.id] = this.t; } } }
  aw(p, v) { this.t += 6; if (!(p >= 0 && p < this.np)) return this.set(p); const ok = this.B.pwm.has(p); if (!ok) this.note(`Pin ${this.pname(p)} can't do analogWrite() on this board. Use ${[...this.B.pwm].join(', ')}.`); const d = ok ? Math.max(0, Math.min(255, v)) / 255 : v > 127 ? 1 : 0, q = d > 0 && d < 1 ? d : null, w = d > 0 ? 1 : 0; if (this.duty[p] === q && this.val[p] === w && this.mode[p] === 1) return; this.set(p, () => { this.mode[p] = 1; this.duty[p] = q; this.val[p] = w; this.freq[p] = p === 5 || p === 6 ? 980 : 490; }); }
  tone(p, f, d) { this.t += 6; if (this.tonePin >= 0 && this.tonePin !== p) return; this.toneOff = d ? this.t + d * 1000 : 0; this.tonePin = p; if (this.duty[p] !== .5 || this.freq[p] !== f || this.mode[p] !== 1) this.set(p, () => { this.mode[p] = 1; this.duty[p] = .5; this.val[p] = 1; this.freq[p] = f; }); }
  noTone(p) { if (this.tonePin === p) { this.set(p, () => { this.duty[p] = null; this.val[p] = 0; this.freq[p] = 0; }); this.tonePin = -1; this.toneOff = 0; } }
  level(p) { const n = this.pn[p]; if (this.floating(p)) return null; return n < 0 ? 0 : this.sol(0).x[n]; }
  dr(p) { this.t += 4; if (!(p >= 0 && p < this.np)) { this.note(`There's no pin ${p} on this board.`); return 0; } if (this.mode[p] === 1) return this.duty[p] !== null ? +(Math.random() < this.duty[p]) : this.val[p]; this.sync(this.t); if (this.mode[p] === 2 && this.pn[p] === -2) return 1; const v = this.level(p); if (v === null) { this.note(`Pin ${this.pname(p)} isn't connected to anything firm, so it reads randomly. Use INPUT_PULLUP or a pull-down resistor.`); return Math.random() < .5 ? 1 : 0; } return this.lastD[p] = v > .6 * this.vcc ? 1 : v < .3 * this.vcc ? 0 : this.lastD[p] || 0; }
  ar(p) { this.t += 112; const B = this.B; if (p < B.na) p += B.a0; if (p < B.a0 || p >= B.a0 + B.na) return 0; this.sync(this.t); const v = this.level(p); if (v === null) { this.note(`Pin ${this.pname(p)} isn't connected to anything, so it reads random values.`); return 250 + Math.floor(Math.random() * 200); } return Math.max(0, Math.min(1023, Math.floor(v / this.vcc * 1024))); }
  *pulseIn(p, v, to) {
    const C = this.C; for (const c of C.doc.parts) { const s = PARTS[c.t].sonar; if (!s || C.net(c.id, s[1]) !== C.pinNet[p]) continue; const pw = (this.live[c.id].pw ?? 5) > 4 || this.t < 2e4, w = pw && this.t - (this.trig[c.id] ?? -1e9) < 1e5 ? c.p.dist * 58.31 : 0; if (!w || w > 23500) { yield* this.delay(Math.min(to, 38000)); return 0; } yield* this.delay(460 + w); return Math.round(w); }
    const t0 = this.t, lv = () => { const q = this.level(p); return q !== null && q > R.vcc / 2 ? 1 : 0; }, wait = function* (R, w) { while (lv() !== w) { if (R.t - t0 > to) return false; yield* R.delay(50); R.sync(Math.min(R.t, R.target)); } return true; }; v = v ? 1 : 0; if (!(yield* wait(this, v ^ 1)) || !(yield* wait(this, v))) return 0; const a = this.t; if (!(yield* wait(this, v ^ 1))) return 0; return this.t - a;
  }
  shiftOut(d, c, o, v) { for (let i = 0; i < 8; i++) { this.dw(d, (v >> (o ? 7 - i : i)) & 1); this.dw(c, 1); this.dw(c, 0); } }
  attach(p, f, m) { if (this.B.ints && !this.B.ints.includes(p)) this.note(`Pin ${this.pname(p)} can't use attachInterrupt() on this board. Use ${this.B.ints.join(' or ')}.`); else this.isr[p] = { f, m, v: null }; } detach(p) { delete this.isr[p]; }
  serBegin(b) { this.baud = b; this.serOn = true; }
  ser(s) { if (!this.serOn) { this.note('Add Serial.begin(9600) in setup() to use the serial monitor.'); return; } const ct = 1e7 / this.baud; this.txT = Math.max(this.t, this.txT) + s.length * ct; this.t = Math.max(this.t, this.txT - 64 * ct); this.h.ser && this.h.ser(s); }
  serRead() { if (!this.rx.length) return -1; const c = this.rx.charCodeAt(0); this.rx = this.rx.slice(1); return c; }
  *serStr(c) { const n = c === null ? -1 : this.rx.indexOf(String.fromCharCode(c)); if (n < 0) { yield* this.delay(1e6); const s = this.rx; this.rx = ''; return s; } const s = this.rx.slice(0, n); this.rx = this.rx.slice(n + 1); return s; }
  *serNum(fl) { const re = fl ? /[-+]?\d*\.?\d+/ : /[-+]?\d+/; let m = re.exec(this.rx); if (!m) { yield* this.delay(1e6); m = re.exec(this.rx); if (!m) { this.rx = ''; return 0; } } this.rx = this.rx.slice(m.index + m[0].length); return fl ? Math.fround(+m[0]) : +m[0] | 0; }
  make(kind, a) {
    const R = this;
    if (kind === 'Servo') { const s = { pin: -1, a: 90, attach(p) { s.pin = p; if (p < R.np) { R.mode[p] = 1; R.dirty = true; } }, write(v) { v > 200 ? s.us(v) : s.a = Math.max(0, Math.min(180, v)); }, us(v) { s.a = Math.max(0, Math.min(180, (v - 544) / 10.3111)); }, read: () => Math.round(s.a), detach() { s.pin = -1; }, attached: () => +(s.pin >= 0) }; this.servos.push(s); return s; }
    if (kind === 'Keypad') { const [keys, rows, cols, nr, nc] = a, K = { last: 0, nop() { }, scan() { for (let r = 0; r < nr; r++) R.pinMode(rows[r], 2); let k = 0; for (let c = 0; c < nc; c++) { R.pinMode(cols[c], 1); R.dw(cols[c], 0); for (let r = 0; r < nr; r++) if (!R.dr(rows[r])) k = keys[0] && keys[0].length !== undefined ? keys[r][c] : keys[r * nc + c]; R.pinMode(cols[c], 0); } return k; }, getKey() { const k = K.scan(); if (k === K.last) return 0; K.last = k; return k; }, *wait() { for (; ;) { const k = K.getKey(); if (k) return k; yield* R.delay(2000); } } }; return K; }
    if (kind === 'NeoPixel') {
      const P = { n: a[0], pin: a[1], br: 255, px: new Array(a[0]).fill(0), nop() { }, setPin(p) { P.pin = p; }, bright(b) { P.br = b; }, color: I_.rgb, set(i, c) { if (i < P.n) P.px[i] = c >>> 0; }, get: i => P.px[i] || 0, clear() { P.px.fill(0); }, fill(c, s, k) { for (let i = s; i < (k ? s + k : P.n); i++) P.set(i, c); }, gamma: c => { const g = v => Math.round(255 * Math.pow(v / 255, 2.6)); return c < 256 ? g(c) : I_.rgb(g(c >> 16 & 255), g(c >> 8 & 255), g(c & 255)); }, hsv(h, s, v) { h = h / 65536 * 6; const i = Math.floor(h), f = h - i, q = [[1, f, 0], [1 - f, 1, 0], [0, 1, f], [0, 1 - f, 1], [f, 0, 1], [1, 0, 1 - f]][i % 6]; return I_.rgb(...q.map(z => Math.round((z * s / 255 + 1 - s / 255) * v))); }, show() { R.t += P.n * 30; const C = R.C; let net = C.pinNet[P.pin], o = 0; const seen = new Set(), sc = P.br / 255; let any = false; for (let g = 0; g < 40; g++) { const c = C.doc.parts.find(c => PARTS[c.t].neo && !seen.has(c.id) && C.net(c.id, 'DIN') === net); if (!c) break; any = true; seen.add(c.id); const k = PARTS[c.t].neo; R.live[c.id].px = Array.from({ length: k }, (_, i) => { const q = P.px[o + i] || 0; return [q >> 16 & 255, q >> 8 & 255, q & 255].map(z => z * sc); }); o += k; net = C.net(c.id, 'DOUT'); } if (!any) R.note(`No NeoPixel is wired to pin ${P.pin}. Connect that pin to DIN.`); } }; return P;
    }
    if (kind === 'IRrecv') { const X = { pin: a[0], held: false, nop() { }, begin(p) { X.pin = p; }, resume() { X.held = false; }, decode(res) { R.t += 10; if (X.held) return 0; const i = R.irq.findIndex(q => q.nets.includes(R.C.pinNet[X.pin])); if (i < 0) return 0; const c = R.irq.splice(i, 1)[0].cmd, rv = b => parseInt((b & 255).toString(2).padStart(8, '0').split('').reverse().join(''), 2); X.held = true; if (res) res.$value = (0xFF0000 | rv(c) << 8 | rv(~c)) >>> 0; R.ird = { $command: c, $address: 0, $decodedRawData: (((~c & 255) << 24) | (c << 16) | 0xFF00) >>> 0, $protocol: 8 }; return 1; } }; return X; }
    if (kind === 'Stepper') { const [n, ...p] = a, seq = [[1, 0, 1, 0], [0, 1, 1, 0], [0, 1, 0, 1], [1, 0, 0, 1]], S = { i: 0, d: 0, speed(v) { S.d = 6e7 / n / Math.max(1, v); }, *step(k) { for (const q of p) R.pinMode(q, 1); if (!S.d) R.note('Call setSpeed() in setup() before step().'); for (let j = Math.abs(k); j > 0; j--) { S.i = (S.i + (k > 0 ? 1 : 3)) % 4; seq[S.i].forEach((v, h) => R.dw(p[h], v)); yield* R.delay(S.d || 1000); } } }; return S; }
    if (kind === 'DHT') { const find = () => { const c = R.C.doc.parts.find(c => c.t === 'dht' && R.C.net(c.id, 'S') === R.C.pinNet[a[0]]); R.t += 20000; if (!c) { R.note(`No DHT11 signal pin is wired to pin ${a[0]}.`); return null; } if ((R.live[c.id].pw ?? 5) < 3) { R.note('The DHT11 has no power. Connect + to 5V and − to GND.'); return null; } return c; }, D = { nop() { }, c2f: t => Math.fround(t * 1.8 + 32), f2c: t => Math.fround((t - 32) / 1.8), temp(f) { const c = find(); return c ? f ? D.c2f(c.p.t) : c.p.t : NaN; }, hum() { const c = find(); return c ? c.p.h : NaN; }, heat(t, h, f) { const T = f ? t : t * 1.8 + 32; let i = .5 * (T + 61 + (T - 68) * 1.2 + h * .094); if (i > 79) i = -42.379 + 2.04901523 * T + 10.14333127 * h - .22475541 * T * h - .00683783 * T * T - .05481717 * h * h + .00122874 * T * T * h + .00085282 * T * h * h - .00000199 * T * T * h * h; return Math.fround(f ? i : (i - 32) / 1.8); } }; return D; }
    if (kind === 'LedControl') { const [d, k, c, n] = a, rows = Array(8).fill(0), L = { n, send(op, v) { if (!L.up) { L.up = 1; [d, k, c].forEach(p => R.pinMode(p, 1)); R.dw(c, 1); if (n > 1) R.note('Only one LED matrix per LedControl is simulated.'); L.send(15, 0); L.send(11, 7); L.send(9, 0); L.clear(); L.send(12, 0); } R.dw(c, 0); R.shiftOut(d, k, 1, op); R.shiftOut(d, k, 1, v & 255); R.dw(c, 1); }, clear() { for (let i = 0; i < 8; i++) L.row(i, 0); }, row(i, v) { if (i >= 0 && i < 8) { rows[i] = v; L.send(i + 1, v); } }, led(r, q, v) { if (r >= 0 && r < 8 && q >= 0 && q < 8) L.row(r, v ? rows[r] | 128 >> q : rows[r] & ~(128 >> q)); }, col(q, v) { for (let i = 0; i < 8; i++) L.led(i, q, v >> (7 - i) & 1); } }; return L; }
    if (kind === 'MFRC522') { const F = { uid: { $size: 0, $uidByte: Array(10).fill(0), $sak: 8 }, nop() { }, dev(q) { const C = R.C, c = C.doc.parts.find(c => c.t === 'rfid'), sp = R.B.spi; if (!c) return null; const w = !q && ([['SDA', a[0]], ['SCK', sp[0]], ['MISO', sp[1]], ['MOSI', sp[2]], ['RST', a[1]]].find(([k, p]) => C.net(c.id, k) !== C.pinNet[p])); if (w) { R.note(`The RFID reader's ${w[0]} should go to pin ${w[1]}.`); return null; } const v = R.live[c.id].pw ?? 3.3; if (v < 2.8) { R.note('The RFID reader has no power. Connect 3.3V and GND.'); return null; } if (v > 3.8) R.note('The RC522 runs on 3.3V. 5V can damage a real one.'); return C.state[c.id]; }, present() { R.t += 800; const s = F.dev(); return +!!(s && s.card && !s.seen); }, read() { const s = F.dev(); if (!s || !s.card) return 0; const u = s.card === 'Card' ? [0xA3, 0x5F, 0x1C, 0x92] : [0x4B, 0x07, 0xE8, 0x21]; F.uid.$size = 4; u.forEach((b, i) => F.uid.$uidByte[i] = b); return 1; }, halt() { const s = F.dev(); if (s) s.seen = 1; }, ver() { R.ser(F.dev() ? 'Firmware Version: 0x92 = v2.0\n' : 'WARNING: Communication failure\n'); } }; return F; }
    if (kind === 'DateTime') { const d = !a.length ? new Date(2000, 0, 1) : typeof a[0] === 'string' ? new Date(`${a[0]} ${a[1]}`) : a.length === 1 ? new Date(a[0] * 1000 + new Date(a[0] * 1000).getTimezoneOffset() * 6e4) : new Date(a[0], a[1] - 1, a[2], a[3] || 0, a[4] || 0, a[5] || 0); return { d, year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds(), dayOfTheWeek: d.getDay(), unixtime: Math.floor(d.getTime() / 1000 - d.getTimezoneOffset() * 60) >>> 0 }; }
    if (kind === 'RTC') { const K = { ok: () => { const c = R.i2c(0x68, 'rtc'); if (!c) R.note(`The clock module isn't answering. It needs SDA on ${R.pname(R.B.sda)}, SCL on ${R.pname(R.B.scl)}, 5V and GND.`); return +!!c; }, lost: () => 0, now() { return R.make('DateTime', K.ok() ? (d => [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()])(R.clock()) : []); }, adjust(v) { if (K.ok()) R.coff = v.d.getTime() - (R.t0 + R.t / 1000); }, temp: () => 24.25 }; return K; }
    const par = kind === 'LCDP', L = { par: null, addr: par ? 0 : a[0], w: par ? 16 : a[1] || 16, h: par ? 2 : a[2] || 2, x: 0, y: 0, bl: par ? 1 : 0, vis: 1, off: 0, b: null, ini: 0, gl: {}, init() { L.ini = 1; L.clear(); }, begin(w, h) { if (w) { L.w = w; L.h = h || 1; } L.init(); }, clear() { L.b = Array.from({ length: 4 }, () => Array(40).fill(' ')); L.x = L.y = L.off = 0; }, light(v) { L.bl = v ? 1 : 0; }, on(v) { L.vis = v; }, cur(x, y) { L.x = x; L.y = y; }, nop() { }, scroll(d) { L.off -= d; }, glyph(i, m) { L.gl[i & 7] = m.slice(0, 8); L.glv = (L.glv || 0) + 1; }, put(s) { R.t += s.length * 100; if (!L.b) return R.note(`Call lcd.${par ? 'begin(16, 2)' : 'init()'} in setup() before printing to the LCD.`); for (const c of s) { if (L.b[L.y] && L.x < 40 && c !== '\n') L.b[L.y][L.x] = c; L.x++; } } };
    if (par) { const q = a.length === 6 ? [a[0], a[1], ...a.slice(2)] : a.length === 7 ? [a[0], a[2], ...a.slice(3)] : a.length === 10 ? [a[0], a[1], ...a.slice(6)] : [a[0], a[2], ...a.slice(7)]; L.par = q; } this.lcds.push(L); return L;
  }
  clock() { return new Date(this.t0 + this.t / 1000 + (this.coff || 0)); }
  i2c(ad, kind) { const C = this.C, B = this.B; return C.doc.parts.find(c => PARTS[c.t].i2c && PARTS[c.t].i2c(c) === ad && (!kind || c.t === kind) && C.net(c.id, 'SDA') === C.pinNet[B.sda] && C.net(c.id, 'SCL') === C.pinNet[B.scl] && (this.live[c.id].pw ?? 5) > 2.8); }
  wbegin(a) { this.wad = a; this.wtx = []; } wr(v) { if (typeof v === 'string') for (const c of v) this.wtx.push(c.charCodeAt(0)); else this.wtx.push(v & 255); return 1; }
  wend() { this.t += 100 + this.wtx.length * 90; const c = this.i2c(this.wad); if (!c) return 2; const S = this.C.state[c.id], [p, ...d] = this.wtx; S.rg ??= {}; if (p !== undefined) { S.ptr = p; d.forEach((b, i) => S.rg[p + i] = b); S.ptr = p + d.length; if (c.t === 'rtc' && p === 0 && d.length >= 7) { const u = b => (b >> 4) * 10 + (b & 15), t = new Date(2000 + u(d[6]), u(d[5] & 31) - 1, u(d[4]), u(d[2] & 63), u(d[1]), u(d[0] & 127)); this.coff = t.getTime() - (this.t0 + this.t / 1000); } } return 0; }
  wreq(a, n) { this.t += 100 + n * 90; this.wrx = []; const c = this.i2c(a); if (!c) return 0; const S = this.C.state[c.id], rg = S.rg ??= {}, b = c.p; let f = () => 0; if (c.t === 'mpu') { const w = v => { v = Math.max(-32768, Math.min(32767, Math.round(v))) & 65535; return [v >> 8, v & 255]; }, slp = ((rg[0x6B] ?? 0x40) & 0x40), q = Math.PI / 180, sc = 16384 >> ((rg[0x1C] || 0) >> 3 & 3), j = () => (Math.random() - .5) * 60, m = slp ? Array(14).fill(0) : [...w(-Math.sin(b.y * q) * sc + j()), ...w(Math.sin(b.x * q) * Math.cos(b.y * q) * sc + j()), ...w(Math.cos(b.x * q) * Math.cos(b.y * q) * sc + j()), ...w((b.t - 36.53) * 340), ...w(j() - 40), ...w(j() + 25), ...w(j())]; if (slp && S.ptr >= 0x3B) this.note('The GY-521 starts asleep. Write 0 to register 0x6B to wake it.'); f = r => r === 0x75 ? 0x68 : r >= 0x3B && r < 0x49 ? m[r - 0x3B] : rg[r] ?? (r === 0x6B ? 0x40 : 0); } else if (c.t === 'rtc') { const d = this.clock(), h = v => (Math.floor(v / 10) << 4) | v % 10, m = [h(d.getSeconds()), h(d.getMinutes()), h(d.getHours()), d.getDay() + 1, h(d.getDate()), h(d.getMonth() + 1), h(d.getFullYear() % 100)]; f = r => m[r] ?? rg[r] ?? 0; } for (let i = 0; i < n; i++) this.wrx.push(f((S.ptr || 0) + i)); S.ptr = (S.ptr || 0) + n; return n; }
  irSend(cmd) { const C = this.C, nets = C.doc.parts.filter(c => c.t === 'irrx' && (this.live[c.id].pw ?? 0) > 2.5).map(c => C.net(c.id, 'OUT')); if (nets.length) { this.irq.push({ cmd, nets }); if (this.irq.length > 4) this.irq.shift(); for (const c of C.doc.parts) if (c.t === 'irrx') this.live[c.id].fl = 6; } else this.note('No powered IR receiver is in range. Add one and wire it to 5V and GND.'); }
  frame(us, wall = 12) {
    if (this.paused) return; this.target += us; this.deadline = performance.now() + wall;
    if (this.toneOff && this.last >= this.toneOff && this.tonePin >= 0) { const t = this.t; this.t = this.last; this.noTone(this.tonePin); this.t = t; }
    if (this.B && this.B.ext) this.power();
    if (this.gen && !this.off) {
      for (const p in this.isr) { const I = this.isr[p], v = this.level(+p); if (v === null) continue; const d = v > this.vcc / 2 ? 1 : 0; if (I.v !== null && d !== I.v && (I.m === 1 || (I.m === 3 && d) || (I.m === 2 && !d))) { const g = I.f(); for (let n = 0; n < 1e5 && !g.next().done; n++); } I.v = d; }
      while (this.t < this.target || this.paused === undefined) { this.gen.next(); if (this.paused) { this.target = Math.max(this.last, Math.min(this.target, this.t)); break; } if (performance.now() > this.deadline) { if (this.t < this.target) this.target = this.t; break; } }
    } else this.t = this.target;
    this.sync(this.target); this.publish(us);
  }
  publish(us) {
    const C = this.C, T = this.accT || 1, P = C.doc.parts;
    C.meas.forEach((m, i) => { const L = this.live[m.id]; L[m.key] = this.acc ? this.acc[i] / T : 0; if (m.key === 'bz') { const sw = this.R_ ? this.R_.hi[i] - this.R_.lo[i] : 0, e = this.edge[m.id]; let f = 0; if (sw > 1) { const nn = [C.net(m.id, '+'), C.net(m.id, '-')]; for (let p = 0; p < this.np; p++) if (this.duty[p] !== null && this.mode[p] === 1 && nn.includes(C.pinNet[p])) f = this.freq[p]; if (!f) f = Math.max(...this.freq); } else if (e && this.last - e.t < 30000 && e.n > 3) f = 5e5 * (e.n - 1) / Math.max(1, e.t - e.a); L.hz = f > 20 && f < 15000 ? f : 0; } });
    if (this.acc) this.acc.fill(0); this.accT = 0;
    if (this.B && !this.B.ext && this.R_ && !C.dyn) { const x = this.R_.x; if (this.n5 >= 0 && x[this.n5] < 4.4 || this.n5 === -1) this.note('5V is shorted to GND, or something is drawing far too much from it.');  }
    const warn = (L, m) => { if (!L.w && (L.tries = (L.tries || 0) + 1) > 8) { L.w = 1; this.note(m); } };
    for (const c of P) {
      const L = this.live[c.id], D = PARTS[c.t];
      if (c.t === 'servo') { L.a ??= 90; const s = this.servos.find(s => s.pin >= 0 && C.pinNet[s.pin] === C.net(c.id, 'SIG')); if (s && L.pw > 3.5) { const mx = us / 1e6 * 400; L.a += Math.max(-mx, Math.min(mx, s.a - L.a)); } else if (s) warn(L, 'The servo has a signal but no power. Connect its + to 5V and its − to GND.'); }
      if (D.lcd) {
        const l = this.lcds.find(l => !!l.par === (D.lcd === 'par')); let ok, why; if (D.lcd === 'par') { ok = l && ['RS', 'E', 'D4', 'D5', 'D6', 'D7'].every((k, i) => C.net(c.id, k) === C.pinNet[l.par[i]]); why = 'The LCD pins RS, E and D4 to D7 don\'t match the numbers in the sketch.'; if (ok && !(this.live[c.id].rw < 1)) warn(L, 'Connect the LCD\'s RW pin to GND.'); } else { ok = C.net(c.id, 'SDA') === C.pinNet[this.B?.sda] && C.net(c.id, 'SCL') === C.pinNet[this.B?.scl]; why = this.B && `The LCD needs SDA on ${this.pname(this.B.sda)} and SCL on ${this.pname(this.B.scl)}.`; if (ok && l && l.addr !== c.p.addr) { ok = false; why = `The LCD address is 0x${c.p.addr.toString(16).toUpperCase()}, but the sketch uses 0x${l.addr.toString(16).toUpperCase()}.`; } }
        L.on = L.pw > 4; L.l = ok && L.on && l ? l : null; if (l && l.ini && !L.l) warn(L, L.on ? why : 'The LCD has no power. Connect VCC to 5V and GND to GND.');
      }
      if (D.neo && L.px && !(L.pw > 3.5)) warn(L, 'The NeoPixel has data but no power. Connect 5V and GND.'); if (L.fl) L.fl--; if (D.pub) D.pub(c, L, this);
      for (const k of ['i', 'ir', 'ig', 'ib']) if (D.led && L[k] > .031) { if (L[k] > .1) { L.burnt = 1; this.note(`${D.n} burned out at ${Math.round(L[k] * 1000)} mA. Add a 220 Ω resistor in series.`); } else this.note(`${D.n} is drawing ${Math.round(L[k] * 1000)} mA. Add a 220 Ω resistor to protect it.`); }
    }
  }
  poke(f) { this.sync(Math.min(this.target, this.t)); f(); this.C.rebuild(); this.prev = null; this.wire(); if (this.acc && this.acc.length !== this.C.meas.length) this.acc = null; }
}
if (typeof module !== 'undefined') Object.assign(globalThis, { rot, pinXY, holeMap, makeNets, Circuit, Runner });
