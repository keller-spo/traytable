/* Wire router: shortest tidy path on a half-hole grid. It pays extra to cross parts, printed labels, pins and other wires. */
const Router = (() => {
  const S = 2; let G = null, stamp = 0, dist, seen, from, done;
  const box = (c, b = PARTS[c.t].box) => { const p = rot(b[0], b[1], c.r), q = rot(b[2], b[3], c.r); return [c.x + Math.min(p[0], q[0]), c.y + Math.min(p[1], q[1]), c.x + Math.max(p[0], q[0]), c.y + Math.max(p[1], q[1])]; };
  function grid(doc, labelsOf) { // static costs from parts; wires are added with addWire
    const bs = doc.parts.map(c => box(c)); let x0 = 0, y0 = 0, x1 = 10, y1 = 10; if (bs.length) { x0 = Math.min(...bs.map(b => b[0])); y0 = Math.min(...bs.map(b => b[1])); x1 = Math.max(...bs.map(b => b[2])); y1 = Math.max(...bs.map(b => b[3])); }
    x0 = Math.floor(x0) - 9; y0 = Math.floor(y0) - 9; x1 = Math.ceil(x1) + 9; y1 = Math.ceil(y1) + 9; const w = (x1 - x0) * S + 1, h = (y1 - y0) * S + 1, n = w * h, g = { x0, y0, w, h, near: new Float32Array(n), far: new Float32Array(n), H: new Uint8Array(n), V: new Uint8Array(n), E: new Uint8Array(n) };
    const fill = (b, a, f, m = 0) => { const i0 = Math.max(0, Math.ceil((b[0] + m - x0) * S)), i1 = Math.min(w - 1, Math.floor((b[2] - m - x0) * S)), j0 = Math.max(0, Math.ceil((b[1] + m - y0) * S)), j1 = Math.min(h - 1, Math.floor((b[3] - m - y0) * S)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { g.near[j * w + i] += a; g.far[j * w + i] += f; } };
    doc.parts.forEach((c, i) => {
      const D = PARTS[c.t]; if (D.bb) fill(bs[i], .04, .5); else if (D.board && !D.board.plug) fill(bs[i], .45, 3); else fill(bs[i], 1.5, 5, .1);
      for (const p of D.pins) { const [x, y] = pinXY(c, p), k = ((y - y0) * S) * w + (x - x0) * S; if (D.bb) { g.near[k] += .05; g.far[k] += .05; } else for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const q = k + a * w + b; if (q >= 0 && q < n) { const v = a || b ? 1 : 3; g.near[q] += v; g.far[q] += v; } } }
      if (labelsOf) for (const l of labelsOf(c)) fill([l[0] - .15, l[1] - .15, l[2] + .15, l[3] + .15], l[4] ? .5 : 1.4, l[4] ? .5 : 1.4);
    }); return G = g;
  }
  function addWire(pts) { const g = G; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], hz = a[1] === b[1], vt = a[0] === b[0]; if (!hz && !vt) continue; const L = Math.round((hz ? Math.abs(a[0] - b[0]) : Math.abs(a[1] - b[1])) * S), dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]); for (let s = 0; s <= L; s++) { const x = Math.round((a[0] - g.x0) * S) + dx * s, y = Math.round((a[1] - g.y0) * S) + dy * s; if (x < 0 || y < 0 || x >= g.w || y >= g.h) continue; (hz ? g.H : g.V)[y * g.w + x] = 1; } } for (const e of [pts[0], pts[pts.length - 1]]) { const x = Math.round((e[0] - g.x0) * S), y = Math.round((e[1] - g.y0) * S); if (x >= 0 && y >= 0 && x < g.w && y < g.h) g.E[y * g.w + x] = 1; } }
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
  function find(a, b, style) {
    const g = G, { w, h, H, V, E } = g, N = w * h * 4, C = style === 'around' ? g.far : g.near, turn = style === 'around' ? .9 : 1.1; if (!dist || dist.length < N) { dist = new Float32Array(N); seen = new Uint32Array(N); done = new Uint32Array(N); from = new Int32Array(N); } stamp++;
    const ax = Math.round((a[0] - g.x0) * S), ay = Math.round((a[1] - g.y0) * S), bx = Math.round((b[0] - g.x0) * S), by = Math.round((b[1] - g.y0) * S); if ([ax, bx].some(v => v < 0 || v >= w) || [ay, by].some(v => v < 0 || v >= h)) return null;
    const hk = [], hv = []; const push = (k, v) => { let i = hk.length; hk.push(k); hv.push(v); while (i) { const p = (i - 1) >> 1; if (hv[p] <= v) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; }, pop = () => { const r = hk[0], k = hk.pop(), v = hv.pop(), n = hk.length; if (n) { let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && hv[c + 1] < hv[c]) c++; if (hv[c] >= v) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = v; } return r; };
    const est = (x, y) => (Math.abs(x - bx) + Math.abs(y - by)) / S, A = ay * w + ax, Bn = by * w + bx; for (let d = 0; d < 4; d++) { const k = A * 4 + d; dist[k] = 0; seen[k] = stamp; from[k] = -1; push(k, est(ax, ay)); }
    let end = -1;
    while (hk.length) {
      const k = pop(); if (done[k] === stamp) continue; done[k] = stamp; const n = k >> 2, d = k & 3; if (n === Bn) { end = k; break; } const x = n % w, y = (n / w) | 0;
      for (let q = 0; q < 4; q++) { if (q === (d + 2) % 4) continue; const X = x + DX[q], Y = y + DY[q]; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const m = Y * w + X, hz = !(q & 1); let c = dist[k] + (1 + (m === Bn ? 0 : C[m])) / S + (q !== d ? turn : 0); if (m !== Bn) { if ((hz ? H : V)[m]) c += 2.6; if (hz ? H[m - w] || H[m + w] : V[m - 1] || V[m + 1]) c += .1; if ((hz ? V : H)[m]) c += .3; if (E[m]) c += 3; } const z = m * 4 + q; if (seen[z] !== stamp || c < dist[z] - 1e-6) { dist[z] = c; seen[z] = stamp; from[z] = k; push(z, c + est(X, Y)); } }
    }
    if (end < 0) return null; const p = []; for (let k = end; k >= 0; k = from[k]) { const n = k >> 2; p.push([n % w / S + g.x0, ((n / w) | 0) / S + g.y0]); } p.reverse(); return clean(p).slice(1, -1);
  }
  function clean(p) { const o = []; for (const q of p) { if (o.length && Math.abs(o[o.length - 1][0] - q[0]) + Math.abs(o[o.length - 1][1] - q[1]) < 1e-6) continue; while (o.length > 1) { const [a, b] = [o[o.length - 2], o[o.length - 1]], cr = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]); if (Math.abs(cr) < 1e-6) o.pop(); else break; } o.push(q); } return o; }
  function score(pts) { const g = G; let s = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L * S)); s += L; for (let k = 1; k < n; k++) { const x = Math.round((a[0] + (b[0] - a[0]) * k / n - g.x0) * S), y = Math.round((a[1] + (b[1] - a[1]) * k / n - g.y0) * S); if (x >= 0 && y >= 0 && x < g.w && y < g.h) { const m = y * g.w + x; s += (g.near[m] + (a[1] === b[1] ? g.H[m] : a[0] === b[0] ? g.V[m] : 0) * 5) / S; } } } return s; }
  const L = (a, b, h) => a[0] === b[0] || a[1] === b[1] ? [] : [h ? [b[0], a[1]] : [a[0], b[1]]];
  function route(a, b, style) { if (style === 'line') return []; if (style === 'h' || style === 'v') return L(a, b, style === 'h'); if (style === 'corner') { const p = L(a, b, true), q = L(a, b, false); return score([a, ...p, b]) <= score([a, ...q, b]) ? p : q; } return find(a, b, style) || L(a, b, true); }
  function options(a, b) { const o = [], k = new Set(); for (const s of ['short', 'around', 'h', 'v', 'line']) { const m = route(a, b, s), key = JSON.stringify(m); if (!k.has(key)) { k.add(key); o.push({ s, m }); } } return o; }
  const addEnd = e => { const g = G, x = Math.round((e[0] - g.x0) * S), y = Math.round((e[1] - g.y0) * S); if (x >= 0 && y >= 0 && x < g.w && y < g.h) g.E[y * g.w + x] = 1; };
  const clear = () => { G.H.fill(0); G.V.fill(0); G.E.fill(0); };
  return { grid, clear, addWire, addEnd, route, options, clean, box };
})();
if (typeof module !== 'undefined') Object.assign(globalThis, { Router });
