/* Editor, wiring, and run loop */
(() => {
  const $ = s => document.querySelector(s), NS = 'http://www.w3.org/2000/svg', U = 10;
  const cv = $('#cv'), W = $('#w'), lU = $('#lU'), lP = $('#lP'), lW = $('#lW'), lL = $('#lL'), lO = $('#lO'), code = $('#code');
  const WIRE = WCOL;
  const IC = { menu: 'M4 6h16M4 12h16M4 18h16', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', file: 'M6 3h8l4 4v14H6zM14 3v4h4M12 11v6M9 14h6', open: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', save: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M4 19h16', list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z', sound: 'M4 9.5v5h3.5L12 18.5v-13L7.500 9.5zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11', mute: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5', undo: 'M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3', redo: 'M16 5l4 4-4 4M20 9H10a5.500 5.500 0 0 0 0 11h3', rotate: 'M19.500 12a7.500 7.500 0 1 1-2.500-5.600M19.500 3.500v4h-4', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', minus: 'M5 12h14', plus: 'M5 12h14M12 5v14', fit: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', send: 'M4 12h15M13 6l6 6-6 6', circuit: 'M5 17V10a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v7M5 20a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3M19 20a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3', code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16', serial: 'M4 5h16v14H4zM7.500 9.500l3 2.500-3 2.500M13 15h4', x: 'M6 6l12 12M18 6L6 18', spark: 'M12 3l1.900 5.100L19 10l-5.100 1.900L12 17l-1.900-5.100L5 10l5.100-1.900zM19 16v4M17 18h4', saveas: 'M12 3v9M8 8.500l4 4 4-4M4 15v5h16v-5', pic: 'M4 5h16v14H4zM4 16l4.500-4.500 4 4L15 13l5 4M15.500 9.500h.01', paste: 'M9 4h6v3H9zM9 5.500H6V20h12V5.500h-3M9 12h6M9 16h4', look: 'M12 3a9 9 0 1 0 0 18c1.500 0 2-1 1.500-2.200-.6-1.500.3-2.800 2-2.800H18a3 3 0 0 0 3-3.300C20.700 7 16.800 3 12 3zM7.500 11.500h.01M10.500 7.500h.01M15 7.800h.01', route: 'M5 19V10a3 3 0 0 1 3-3h8M16 4l3.500 3-3.500 3M5 21.500a1 1 0 1 0 0-2 1 1 0 0 0 0 2', tidy: 'M4 6h6a3 3 0 0 1 3 3v6a3 3 0 0 0 3 3h4M4 18h4M16 6h4M17 3.500L20 6l-3 2.500', bg: 'M4 4h16v16H4zM4 12h16M12 4v16', play: 'M7 4.500v15l12-7.500z', stop: 'M6 6h12v12H6z' };
  const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`; document.querySelectorAll('[data-i]').forEach(b => b.insertAdjacentHTML('afterbegin', icon(b.dataset.i)));
  const CH = '<svg class="ch" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5"/></svg>';
  const mob = () => innerWidth <= 880, bps = new Set();
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  let doc, sel = null, view = { x: 0, y: 0, z: 1 }, undo = [], redo = [], wiring = null, R = null, raf = 0, sound = true, uid = 1, clip = null, pen = null, power = true, errLine = 0, atLine = 0, last = '';
  const el = (n, a = {}, h) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (h !== undefined) e.innerHTML = h; return e; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const isBB = c => !!PARTS[c.t].bb, isB = c => !!PARTS[c.t].board;
  const part = id => doc.parts.find(c => c.id === id), nid = p => { let i; do i = p + (uid++); while (part(i) || doc.wires.some(w => w.id === i)); return i; };
  const pos = t => { const c = part(t[0]); return c && PARTS[c.t].pin[t[1]] && pinXY(c, PARTS[c.t].pin[t[1]]); };
  const boxOf = (c, b = PARTS[c.t].box) => { const p = rot(b[0], b[1], c.r), q = rot(b[2], b[3], c.r); return [c.x + Math.min(p[0], q[0]), c.y + Math.min(p[1], q[1]), c.x + Math.max(p[0], q[0]), c.y + Math.max(p[1], q[1])]; };
  // ---------- history
  const snap = () => JSON.stringify({ name: doc.name, parts: doc.parts, wires: doc.wires.map(({ id, a, b, m, s, c, k }) => ({ id, a, b, m, s, c, k })), code: doc.code });
  function commit() { if (smart()) { wires(); overlay(); } const s = snap(); if (s === last) return; undo.push(last); if (undo.length > 120) undo.shift(); redo = []; last = s; store.set('traytable', s); btns(); check(); dirty(); }
  function restore(s) { doc = JSON.parse(s); last = s; sel = null; code.value = doc.code; $('#name').value = doc.name; store.set('traytable', s); render(); paint(); btns(); check(); }
  function btns() { $('#bUndo').disabled = !undo.length; $('#bRedo').disabled = !redo.length; const c = sel && sel.k === 'p'; $('#bRot').disabled = $('#bCopy').disabled = !c; $('#bPaste').disabled = !clip; $('#bDel').disabled = !sel; if (typeof penUi === 'function') penUi(); }
  function load(d, fit = true) { stop(); if (doc) undo.push(snap()); redo = []; doc = d; doc.parts.forEach(c => { const D = PARTS[c.t]; c.p ||= {}; for (const k in D.props || {}) c.p[k] ??= D.props[k].d; c.r ||= 0; }); doc.wires.forEach(w => { w.m ||= []; if (w.s === undefined) w.s = w.m.length ? null : 'short'; if (OLDC[w.c]) w.c = COL[OLDC[w.c]]; }); smart(); reroute(doc.wires.filter(w => w.s && w.s !== 'line' && !w.m.length)); sel = null; wiring = null; hov = null; last = snap(); store.set('traytable', last); code.value = doc.code; code.scrollTop = 0; $('#name').value = doc.name; $('#notes').textContent = ''; render(); paint(); btns(); check(); if (fit) fitView(); }
  const RT = [['short', 'Shortest', 'Fewest turns, avoids parts', 'M4 18V9a3 3 0 0 1 3-3h13'], ['around', 'Around parts', 'Goes round the outside', 'M4 18v-4a2 2 0 0 0-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v13'], ['corner', 'One corner', 'A single right angle', 'M4 5v13h16'], ['line', 'Direct', 'Straight from pin to pin', 'M4 19L20 5']];
  // ---------- view
  const applyView = () => { W.setAttribute('transform', `translate(${view.x} ${view.y}) scale(${view.z})`); if (doc && sel && sel.k === 'w') overlay(); };
  const toW = (x, y) => { const r = cv.getBoundingClientRect(); return [(x - r.left - view.x) / view.z / U, (y - r.top - view.y) / view.z / U]; };
  function area() { const r = cv.getBoundingClientRect(); if (mob()) return [10, 12, r.width - 10, r.height - (R || !$('#tray').offsetHeight ? 16 : 136)]; return [18, 62, r.width - 18, r.height - 18]; }
  function fitView() {
    const r = cv.getBoundingClientRect(); if (!r.width) return; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const ex = (x, y) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); };
    for (const p of doc.parts) { const q = boxOf(p, PARTS[p.t].fit); ex(q[0], q[1]); ex(q[2], q[3]); } for (const w of doc.wires) for (const q of route(w)) ex(q[0], q[1]); if (a > c) { a = b = 0; c = 60; d = 24; }
    const [x0, y0, x1, y1] = area(), z = Math.min((x1 - x0) / ((c - a + 1.5) * U), (y1 - y0) / ((d - b + 1.5) * U), 2.4); view.z = Math.max(.1, z); view.x = (x0 + x1 - (c + a) * U * view.z) / 2; view.y = (y0 + y1 - (d + b) * U * view.z) / 2; applyView(); fitV = JSON.stringify(view);
  }
  let fitV = '';
  // Panels dock beside the canvas, so check nothing slid out of sight when one opens
  function seen() { const r = cv.getBoundingClientRect(); if (!doc || !r.width) return true; return doc.parts.every(c => { const b = boxOf(c), x = (b[0] + b[2]) / 2 * U * view.z + view.x; return x > 0 && x < r.width; }); }
  function zoomAt(x, y, f) { const r = cv.getBoundingClientRect(), z = Math.max(.1, Math.min(8, view.z * f)); f = z / view.z; x -= r.left; y -= r.top; view.x = x - (x - view.x) * f; view.y = y - (y - view.y) * f; view.z = z; applyView(); }
  // ---------- wires: every wire stores its bends in m. s names the route style, or is null once edited by hand
  let pref = store.get('tt-route') || 'short', gridKey = '';
  const wpts = w => { const a = w._a || pos(w.a), b = w._b || pos(w.b); return a && b ? [a, ...(w.m || []), b] : []; };
  const route = wpts;
  function useGrid(skip) { const k = doc.parts.map(c => [c.t, c.x, c.y, c.r].join()).join(';'); if (k !== gridKey) { gridKey = k; Router.grid(doc, worldLabels); } else Router.clear(); for (const w of doc.wires) if (!skip.has(w)) { const p = wpts(w); if (p.length) Router.addWire(p); } }
  function reroute(ws) { ws = ws.filter(w => w.s); if (!ws.length) return; useGrid(new Set(ws)); const L = ws.map(w => { const a = pos(w.a), b = pos(w.b); return { w, a, b, d: Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) }; }).sort((p, q) => p.d - q.d); for (const l of L) { Router.addEnd(l.a); Router.addEnd(l.b); } for (const { w, a, b } of L) { w.m = Router.route(a, b, w.s); Router.addWire([a, ...w.m, b]); } }
  const attached = id => doc.wires.filter(w => w.a[0] === id || w.b[0] === id);
  function follow(w, old, end) { const m = w.m || [], n = end ? m[m.length - 1] : m[0], p = pos(end ? w.b : w.a); if (!n) { if (w.s !== 'line' && !wpts(w).some((q, i, A) => i && (q[0] === A[i - 1][0] || q[1] === A[i - 1][1]))) { w.s = w.s || 'short'; } return; } const vx = n[0] === old[0], vy = n[1] === old[1]; if (vx && !vy) n[0] = p[0]; else if (vy && !vx) n[1] = p[1]; }
  function settle(ws, olds) { ws.forEach((w, i) => { if (!w.s && olds[i]) { follow(w, olds[i][0], false); follow(w, olds[i][1], true); } }); reroute(ws); }
  const slim = w => { const p = Router.clean(wpts(w)); w.m = p.slice(1, -1); };
  function pathOf(ps, rad = .6) {
    const P = ps.filter((p, i) => !i || Math.abs(p[0] - ps[i - 1][0]) + Math.abs(p[1] - ps[i - 1][1]) > .01); if (P.length < 2) return ''; let s = `M${P[0][0] * U} ${P[0][1] * U}`;
    for (let i = 1; i < P.length - 1; i++) { const [p, c, n] = [P[i - 1], P[i], P[i + 1]], l1 = Math.hypot(c[0] - p[0], c[1] - p[1]), l2 = Math.hypot(n[0] - c[0], n[1] - c[1]), r = Math.min(rad, l1 / 2, l2 / 2); s += `L${(c[0] - (c[0] - p[0]) / l1 * r) * U} ${(c[1] - (c[1] - p[1]) / l1 * r) * U}Q${c[0] * U} ${c[1] * U} ${(c[0] + (n[0] - c[0]) / l2 * r) * U} ${(c[1] + (n[1] - c[1]) / l2 * r) * U}`; }
    const e = P[P.length - 1]; return s + `L${e[0] * U} ${e[1] * U}`;
  }
  // ---------- printed labels: found once per part type, then redrawn on top wherever a wire covers them
  const labC = new Map();
  function localLabels(c) { const k = c.t; if (labC.has(k)) return labC.get(k); const h = el('svg', { style: 'position:absolute;left:-9999px;top:0;width:10px;height:10px;overflow:visible' }, `<g>${PARTS[k].draw(newPart(k, 'x', 0, 0))}</g>`); document.body.append(h); const g = h.firstChild, M0 = g.getScreenCTM().inverse(), o = []; g.querySelectorAll('text').forEach(t => { if (t.classList.contains('lc') || t.closest('[class~=arm],[class~=ro],[class~=cd],[class~=fb]') || t.dataset.nolab !== undefined) return; const b = t.getBBox(), m = M0.multiply(t.getScreenCTM()); if (!b.width) return; const cs = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]), X = cs.map(q => q[0] / U), Y = cs.map(q => q[1] / U); o.push({ b: [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)], light: t.classList.contains('bbl'), svg: `<g transform="matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map(v => +v.toFixed(4)).join()})"><rect x="${b.x - 1.4}" y="${b.y - .2}" width="${b.width + 2.8}" height="${b.height + .4}" rx="1.8" class="lbk"/><text x="${t.getAttribute('x') || 0}" y="${t.getAttribute('y') || 0}" ${t.getAttribute('text-anchor') ? `text-anchor="${t.getAttribute('text-anchor')}"` : ''} style="${t.getAttribute('style') || ''}" class="${t.getAttribute('class')} up">${t.innerHTML}</text></g>` }); }); h.remove(); labC.set(k, o); return o; }
  const worldLabels = c => localLabels(c).map(l => [...Router.box(c, l.b), l.light]);
  const segHit = (a, b, r) => { let t0 = 0, t1 = 1; const d = [b[0] - a[0], b[1] - a[1]]; for (let k = 0; k < 2; k++) { if (Math.abs(d[k]) < 1e-9) { if (a[k] < r[k] || a[k] > r[k + 2]) return false; } else { let u = (r[k] - a[k]) / d[k], v = (r[k + 2] - a[k]) / d[k]; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return false; } } return true; };
  function labels() { const segs = []; for (const w of doc.wires) { const p = wpts(w); for (let i = 1; i < p.length; i++) segs.push([p[i - 1], p[i]]); } let s = ''; const e = .2; for (const c of doc.parts) { const L = localLabels(c), B = boxOf(c); if (!L.length || !segs.length) continue; const near = segs.filter(([a, b]) => segHit(a, b, [B[0] - 1, B[1] - 1, B[2] + 1, B[3] + 1])); if (!near.length) continue; let q = ''; for (const l of L) { const b = Router.box(c, l.b); if (near.some(([p, n]) => segHit(p, n, [b[0] - e, b[1] - e, b[2] + e, b[3] + e]))) q += `<g class="${l.light ? 'll' : 'ld'}">${l.svg}</g>`; } if (q) s += `<g transform="${tf(c)}">${q}</g>`; } lL.innerHTML = s; }
  const smart = () => Groups.apply(doc, power);
  // ---------- render
  const G = new Map(), tf = c => `translate(${c.x * U} ${c.y * U}) rotate(${c.r * 90})`;
  const drawPart = c => { const D = PARTS[c.t], b = D.box; return `<g transform="${tf(c)}">${D.usb || ''}${D.draw(c)}<rect class="sb" x="${b[0] * U - 2}" y="${b[1] * U - 2}" width="${(b[2] - b[0]) * U + 4}" height="${(b[3] - b[1]) * U + 4}" rx="4"/></g>`; };
  const under = c => isBB(c) || (isB(c) && !PARTS[c.t].board.plug);
  function render() {
    lU.textContent = lP.textContent = ''; G.clear();
    for (const c of doc.parts) { const D = PARTS[c.t], g = el('g', { class: 'pt' + (D.tap || D.tog || D.keys || Object.values(D.props || {}).some(p => p.run) ? ' live' : ''), 'data-id': c.id }, drawPart(c)); (under(c) ? lU : lP).append(g); G.set(c.id, g); if (D.live) D.live(g, {}, c, null); }
    mark(); wires(); overlay(); inspect(); btns(); const b = doc.parts.find(isB); $('#bname').textContent = b ? PARTS[b.t].n : 'No board placed';
  }
  const wsvg = (w, on) => { const p = wpts(w); if (!p.length) return ''; const d = pathOf(p), e = edgeOf(w.c), E = [p[0], p[p.length - 1]]; return `${on ? `<path d="${d}" class="wire wsel"/>` : ''}<path d="${d}" class="wire we" style="stroke:${e}"/>${E.map(q => `<circle cx="${q[0] * U}" cy="${q[1] * U}" r="2.9" style="fill:${e}"/>`).join('')}<path d="${d}" class="wire" stroke="${w.c}"/>`; };
  function wires() { const on = sel && sel.k === 'w' && !R ? sel.id : null; lW.innerHTML = doc.wires.filter(w => w.id !== on).map(w => wsvg(w)).join('') + doc.wires.filter(w => w.id === on).map(w => wsvg(w, true)).join(''); labels(); }
  const hr = px => Math.max(px / view.z, 2.6), coarse = matchMedia('(pointer:coarse)').matches;
  let guide = null, ghost = null, hov = null;
  function overlay() {
    let s = ''; const dot = (q, c, r) => `<circle class="${c}" cx="${q[0] * U}" cy="${q[1] * U}" r="${r}"/>`;
    if (sel && sel.k === 'p' && !R) { const c = part(sel.id), h = c && !under(c) && holeMap(doc); if (h) for (const p of PARTS[c.t].pins) { const q = pinXY(c, p); s += dot(q, h.has(q[0] + ',' + q[1]) ? 'plug' : 'unpl', 2.6); } }
    if (hov && !act && !wiring) { const w = doc.wires.find(w => w.id === hov); if (w) s += `<path d="${pathOf(wpts(w))}" class="whov"/>`; }
    if (guide) s += `<path class="gd" d="M${guide[0][0] * U} ${guide[0][1] * U}L${guide[1][0] * U} ${guide[1][1] * U}"/>`;
    if (sel && sel.k === 'w' && !R) { const w = doc.wires.find(w => w.id === sel.id); if (w) { if (ghost) s += `<path d="${pathOf(ghost)}" class="gh" stroke="${w.c}"/>`; const p = wpts(w), b = hr(coarse ? 7 : 5); p.slice(1, -1).forEach(q => s += dot(q, 'bend', b)); if (sel.pt) s += dot(sel.pt.p, 'bend add', b); [0, p.length - 1].forEach((i, e) => s += dot(p[i], 'hend' + ((e ? w._bBad : w._aBad) ? ' bad' : ''), hr(coarse ? 9 : 6.5))); } }
    if (wiring) { const a = pos(wiring.a), P = wiring.t && !wiring.m.length ? [a, ...wiring.r, pos(wiring.t)] : [a, ...wiring.m, wiring.p || a]; s += `<path d="${pathOf(P)}" class="wire" stroke="${wiring.c}" opacity=".9"/>${dot(a, 'ring', 5)}${wiring.m.map(q => dot(q, 'bend', hr(4))).join('')}`; if (wiring.t) s += dot(pos(wiring.t), 'ring', 5); }
    lO.innerHTML = s; cv.classList.toggle('wiring', !!wiring); wbar();
  }
  let hintT = 0; function hint(s, ms) { const h = $('#hint'); clearTimeout(hintT); if (s) h.textContent = s; h.classList.toggle('on', !!s); if (s && ms) hintT = setTimeout(() => h.classList.remove('on'), ms); }
  function note(m, e) { const d = document.createElement('div'); d.className = 'nt' + (e ? ' e' : ''); d.textContent = m; const n = $('#notes'); n.append(d); while (n.children.length > 4) n.firstChild.remove(); if (!R) setTimeout(() => d.remove(), 7000); }
  // ---------- hit testing
  function pinNear(x, y, rad, any) {
    let best = null, bd = rad; const holes = holeMap(doc);
    for (const c of doc.parts) {
      const D = PARTS[c.t], [lx, ly] = rot(x - c.x, y - c.y, (4 - c.r) % 4), b = D.box; if (lx < b[0] - 2 || ly < b[1] - 2 || lx > b[2] + 2 || ly > b[3] + 2) continue;
      for (const p of D.pins) { const d0 = Math.hypot(p.x - lx, p.y - ly); if (d0 >= rad) continue; if (!D.bb) { const [a, q] = pinXY(c, p); if (holes.has(a + ',' + q)) continue; } const d = d0 - (D.bb ? 0 : .15); if (d < bd) { bd = d; best = [c.id, p.k]; } }
    }
    return best;
  }
  function bodyAt(x, y, un) { for (let i = doc.parts.length - 1; i >= 0; i--) { const c = doc.parts[i]; if (under(c) !== un) continue; const b = boxOf(c), s = un ? 0 : .15; if (x >= b[0] - s && x <= b[2] + s && y >= b[1] - s && y <= b[3] + s) return c; } return null; }
  function wireAt(x, y, r) { let best = null, bd = r; doc.wires.forEach(w => { const p = wpts(w), mine = sel && sel.id === w.id; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)) : 0, q = [a[0] + t * dx, a[1] + t * dy], d = Math.hypot(q[0] - x, q[1] - y) - (mine ? .12 : 0); if (d <= bd) { bd = d; best = { w, i: i - 1, q, d: Math.max(0, d) }; } } }); return best; }
  const pinName = t => { const c = part(t[0]), D = PARTS[c.t]; return (D.bb ? '' : D.n + ': ') + D.pin[t[1]].l; };
  // ---------- pointer
  // What you touch is what is on top: handles, then wires, then parts, then holes.
  const ptr = new Map(); let act = null, pinch = null;
  const same = (a, b) => a[0] === b[0] && a[1] === b[1], select = s => { sel = s; ghost = null; render(); };
  const selWire = (w, pt) => { sel = { k: 'w', id: w.id, pt: pt || null }; ghost = null; mark(); wires(); overlay(); inspect(); btns(); };
  const styleFor = () => pref;
  function finishWire(t) {
    if (same(t, wiring.a)) return; const dup = doc.wires.find(w => (same(w.a, t) && same(w.b, wiring.a)) || (same(w.b, t) && same(w.a, wiring.a)));
    if (dup) sel = { k: 'w', id: dup.id }; else { const w = { id: nid('w'), a: wiring.a, b: t, m: wiring.m, s: wiring.m.length ? null : styleFor(), c: pen || COL.Green, k: pen ? 0 : 1 }; if (w.s) w.m = wiring.r && wiring.t && same(wiring.t, t) ? wiring.r : quick(w.a, t); doc.wires.push(w); if (!w.s) slim(w); sel = { k: 'w', id: w.id }; }
    wiring = null; hint(); smart(); render(); commit();
  }
  function quick(a, b, skip) { useGrid(new Set(skip ? [skip] : [])); return Router.route(Array.isArray(a) && typeof a[0] === 'string' ? pos(a) : a, typeof b[0] === 'string' ? pos(b) : b, styleFor()); }
  function startWire(t, base) { wiring = { a: t, m: [], r: [], c: '#2563eb', p: pos(t) }; sel = null; act = { ...base, k: 'wstart' }; hint(`${pinName(t)}. Now pick where it goes`); render(); }
  function dragPart(c, base) {
    if (!sel || sel.id !== c.id) select({ k: 'p', id: c.id }); let grp = [c]; if (isBB(c)) { const mine = new Set(PARTS[c.t].pins.map(p => pinXY(c, p).join())); grp = grp.concat(doc.parts.filter(q => q !== c && !isBB(q) && PARTS[q.t].pins.some(p => mine.has(pinXY(q, p).join())))); }
    const ids = new Set(grp.map(q => q.id)), ws = doc.wires.filter(w => ids.has(w.a[0]) || ids.has(w.b[0])).map(w => ({ w, both: ids.has(w.a[0]) && ids.has(w.b[0]), m: (w.m || []).map(p => p.slice()), s: w.s, a: pos(w.a), b: pos(w.b) })), o = grp.map(q => [q, q.x, q.y]);
    act = { ...base, k: 'part', o, ws, undo() { o.forEach(([q, a, b]) => { q.x = a; q.y = b; }); ws.forEach(z => { z.w.m = z.m; z.w.s = z.s; }); render(); } };
  }
  const keep = w => ({ m: (w.m || []).map(p => p.slice()), s: w.s, a: w.a, b: w.b });
  const back = (w, k) => { w.m = k.m; w.s = k.s; w.a = k.a; w.b = k.b; delete w._a; delete w._b; delete w._aBad; delete w._bBad; };
  function snapTo(q, nbs, tol = .8) { guide = null; const o = q.slice(); for (const n of nbs) if (n) { if (Math.abs(o[0] - n[0]) < tol && Math.abs(o[1] - n[1]) > .4) { o[0] = n[0]; guide = [n, o]; } else if (Math.abs(o[1] - n[1]) < tol && Math.abs(o[0] - n[0]) > .4) { o[1] = n[1]; guide = [n, o]; } } return o; }
  // Dragging a run slides it sideways. Plugged ends stay plugged and grow a riser to meet it.
  function moveSeg(A, x, y) {
    const { w, i, P } = A, a = P[i], b = P[i + 1], n = P.length - 1, hz = a[1] === b[1], vt = a[0] === b[0], e0 = i === 0, e1 = i + 1 === n; let dx = x - A.x, dy = y - A.y;
    w.s = null; guide = null;
    if (hz) dx = 0; else if (vt) dy = 0; const d = [Math.round(dx * 2) / 2, Math.round(dy * 2) / 2], k = hz ? 1 : 0;
    if (hz || vt) { if ((e0 || e1) && Math.abs(d[k]) < .6) d[k] = 0; for (const q of [e0 ? null : P[i - 1], e1 ? null : P[i + 2]]) if (q && Math.abs(a[k] + d[k] - q[k]) < .6) d[k] = q[k] - a[k]; }
    const mv = q => [q[0] + d[0], q[1] + d[1]], Q = [...P.slice(0, i + (e0 ? 1 : 0)), mv(a), mv(b), ...P.slice(i + 1 + (e1 ? 0 : 1))]; w.m = Q.slice(1, -1).map(q => q.slice()); hint(`${pinName(A.old.a)}  to  ${pinName(A.old.b)}`);
  }
  function moveEnd(A, x, y, rad) {
    const { w, e, old } = A; if (!old.s && !old.m.length) old.s = pref === 'line' ? 'short' : pref; const t = pinNear(x, y, Math.max(rad, .9), true), far = e ? pos(old.a) : pos(old.b); A.t = t && !same(t, e ? old.a : old.b) ? t : null; const q = A.t ? pos(A.t) : snapTo([x, y], [far]); w[e ? '_b' : '_a'] = q; w[e ? '_bBad' : '_aBad'] = !A.t; if (A.t) guide = null;
    if (old.s) { w.s = old.s; if (A.t) { useGrid(new Set([w])); w.m = Router.route(e ? far : q, e ? q : far, old.s); } else w.m = []; } else { w.m = old.m.map(p => p.slice()); const n = e ? w.m[w.m.length - 1] : w.m[0], o = pos(e ? old.b : old.a); if (n) { if (n[0] === o[0]) n[0] = q[0]; else if (n[1] === o[1]) n[1] = q[1]; } } hint(A.t ? pinName(A.t) : 'Drop it on a pin or hole');
  }
  const handleAt = (x, y, touch) => { if (!sel || sel.k !== 'w') return null; const w = doc.wires.find(w => w.id === sel.id); if (!w) return null; const p = wpts(w), z = view.z * U; let best = null, bd = (touch ? 20 : 10) / z; p.forEach((q, i) => { const end = i === 0 || i === p.length - 1, d = Math.hypot(q[0] - x, q[1] - y) - (end ? 0 : .05); if (d < bd) { bd = d; best = end ? { k: 'end', w, e: i ? 1 : 0 } : { k: 'bend', w, i: i - 1 }; } }); if (sel.pt) { const d = Math.hypot(sel.pt.p[0] - x, sel.pt.p[1] - y); if (d < bd) { best = { k: 'add', w, i: sel.pt.i, p: sel.pt.p }; bd = d; } } if (best) { const t = pinNear(x, y, 1), q = t && pos(t); if (q && Math.hypot(q[0] - x, q[1] - y) < bd - .04 && !same(t, w.a) && !same(t, w.b)) return null; } return best; };
  cv.addEventListener('pointerdown', e => {
    cv.focus({ preventScroll: true }); try { cv.setPointerCapture(e.pointerId); } catch (x) { } ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 2) { if (act && act.undo) act.undo(); act = null; guide = null; const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; return; }
    const [x, y] = toW(e.clientX, e.clientY), touch = e.pointerType !== 'mouse', z = view.z * U, rad = Math.min(1.3, (touch ? 17 : 8) / z), base = { sx: e.clientX, sy: e.clientY, x, y, moved: false };
    const pan = o => act = { ...base, k: 'pan', vx: view.x, vy: view.y, ...o }; if (e.button === 1 || e.button === 2) return pan();
    if (R) {
      const c = bodyAt(x, y, false) || bodyAt(x, y, true); if (!c || isBB(c)) { sel = null; mark(); inspect(); return pan(); } const D = PARTS[c.t]; sel = { k: 'p', id: c.id }; mark(); act = { ...base, k: 'none' };
      const [lx, ly] = rot(x - c.x, y - c.y, (4 - c.r) % 4);
      if (D.tap) { const v = D.tap === true ? 1 : D.tap(lx, ly); if (v !== null && v !== undefined) { R.poke(() => R.C.state[c.id].press = v); act = { ...base, k: 'press', c }; if (D.onTap) D.onTap(v, c, R); } }
      else if (D.tog) R.poke(() => D.tog === true ? c.p.on = c.p.on === 'L' ? 'R' : 'L' : D.tog(c, lx, ly));
      else if (isB(c)) { if (D.board.reset && Math.hypot(lx - D.board.reset[0], ly - D.board.reset[1]) < 1.6) { stop(); start(); } else pan(); }
      else if (D.drag2) act = { ...base, k: 'turn2', c, v0: D.drag2.map(k => c.p[k]) };
      else { const rk = Object.keys(D.props || {}).find(k => D.props[k].run && D.props[k].t === 'range'); if (rk) act = { ...base, k: 'turn', c, rk, v0: c.p[rk] }; }
      inspect(); return;
    }
    if (wiring) { const t = pinNear(x, y, rad, true); if (t) { finishWire(t); act = { ...base, k: 'none' }; } else act = { ...base, k: 'wpt' }; return; }
    const H = handleAt(x, y, touch); if (H) { const w = H.w, old = keep(w); act = { ...base, ...H, old, undo() { back(w, old); wires(); overlay(); } }; return; }
    const W1 = wireAt(x, y, (touch ? 11 : 6.5) / z), on = W1 && W1.d * z <= Math.max(1.9 * view.z, touch ? 7 : 3.5), grabWire = () => { const { w, i, q } = W1, P = wpts(w), old = keep(w), len = P.reduce((s, p, j) => j ? s + Math.hypot(p[0] - P[j - 1][0], p[1] - P[j - 1][1]) : 0, 0), er = Math.min(.55, len * .22), e0 = Math.hypot(P[0][0] - x, P[0][1] - y) < er, e1 = Math.hypot(P[P.length - 1][0] - x, P[P.length - 1][1] - y) < er; act = { ...base, w, i, q, P, old, k: e0 || e1 ? 'end' : 'seg', e: e1 ? 1 : 0, tapPin: e0 ? w.a : e1 ? w.b : null, undo() { back(w, old); wires(); overlay(); } }; };
    if (on) return grabWire();
    const body = bodyAt(x, y, false), pf = pinNear(x, y, rad * .8); if (pf && !isBB(part(pf[0]))) return startWire(pf, base);
    if (body) return dragPart(body, base); const h = pinNear(x, y, rad); if (h && Math.hypot(pos(h)[0] - x, pos(h)[1] - y) < (W1 ? .3 : 9)) return startWire(h, base); if (W1) return grabWire();
    const u = bodyAt(x, y, true); if (u) return dragPart(u, base); pan({ desel: true });
  });
  cv.addEventListener('pointermove', e => {
    if (ptr.has(e.pointerId)) ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; view.x += x - pinch.x; view.y += y - pinch.y; zoomAt(x, y, d / pinch.d); pinch = { d, x, y }; return; }
    const [x, y] = toW(e.clientX, e.clientY), mouse = e.pointerType === 'mouse', z = view.z * U, rad = Math.min(1.3, (mouse ? 9 : 17) / z);
    if (wiring) {
      const t = pinNear(x, y, rad, true), n = t && !same(t, wiring.a) ? t : null; if (n && !(wiring.t && same(wiring.t, n)) && !wiring.m.length) wiring.r = quick(wiring.a, n); wiring.t = n; guide = null;
      if (n) { wiring.p = pos(n); hint(pinName(n)); } else wiring.p = snapTo([x, y], [wiring.m[wiring.m.length - 1] || pos(wiring.a)]); overlay();
    }
    if (!act) {
      if (wiring || R || !mouse) return; const H = handleAt(x, y), w1 = !H && wireAt(x, y, 6.5 / z), W2 = w1 && w1.d * z <= Math.max(1.9 * view.z, 3.5) ? w1 : null; let t = null; if (!H && !W2) { t = pinNear(x, y, rad * .8); const bd = bodyAt(x, y, false); if (t && isBB(part(t[0])) && bd) t = null; if (!t && bd) { const [lx, ly] = rot(x - bd.x, y - bd.y, (4 - bd.r) % 4), p = PARTS[bd.t].pins.find(p => Math.hypot(p.x - lx, p.y - ly) < .6); if (p) t = [bd.id, p.k]; } }
      const nh = W2 && !(sel && sel.id === W2.w.id) ? W2.w.id : null; if (nh !== hov) { hov = nh; overlay(); } cv.style.cursor = H ? 'grab' : W2 ? 'move' : ''; W2 ? hint(`${pinName(W2.w.a)}  to  ${pinName(W2.w.b)}`) : t ? hint(pinName(t)) : hint(); return;
    }
    const dx = e.clientX - act.sx, dy = e.clientY - act.sy; if (!act.moved && Math.hypot(dx, dy) < (mouse ? 4 : 9)) return;
    if (!act.moved) { act.moved = true; hov = null; if (act.k === 'seg' || (act.k === 'end' && act.P)) { sel = { k: 'w', id: act.w.id, pt: null }; mark(); inspect(); btns(); } if (act.k === 'add') { act.w.s = null; act.w.m.splice(act.i, 0, act.p.slice()); act.k = 'bend'; sel.pt = null; } }
    if (act.k === 'pan') { view.x = act.vx + dx; view.y = act.vy + dy; applyView(); }
    else if (act.k === 'part') {
      const mx = Math.round(x - act.x), my = Math.round(y - act.y); if (act.mx === mx && act.my === my) return; act.mx = mx; act.my = my; for (const [q, a, b] of act.o) { q.x = a + mx; q.y = b + my; G.get(q.id).firstChild.setAttribute('transform', tf(q)); }
      const au = []; for (const v of act.ws) { v.w.m = v.m.map(p => v.both ? [p[0] + mx, p[1] + my] : p.slice()); v.w.s = v.s; if (!v.both) { if (v.s) au.push(v.w); else { follow(v.w, v.a, false); follow(v.w, v.b, true); if (v.w.s) au.push(v.w); } } } if (au.length) reroute(au); wires(); overlay();
    }
    else if (act.k === 'seg') { moveSeg(act, x, y); wires(); overlay(); }
    else if (act.k === 'end') { moveEnd(act, x, y, rad); wires(); overlay(); }
    else if (act.k === 'bend') { const w = act.w, p = wpts(w), i = act.i + 1; w.s = null; w.m[act.i] = snapTo([Math.round(x * 2) / 2, Math.round(y * 2) / 2], [p[i - 1], p[i + 1]]); wires(); overlay(); }
    else if (act.k === 'turn') { const P = PARTS[act.c.t].props[act.rk], v = Math.max(P.min, Math.min(P.max, act.v0 + (dx - dy) / 160 * (P.max - P.min))); R.poke(() => act.c.p[act.rk] = Math.round(v)); inspect(); }
    else if (act.k === 'turn2') { const q = PARTS[act.c.t].drag2, z = v => Math.max(0, Math.min(100, Math.round(v))); R.poke(() => { act.c.p[q[0]] = z(act.v0[0] + dx * 1.2); act.c.p[q[1]] = z(act.v0[1] + dy * 1.2); }); inspect(); }
  });
  cv.addEventListener('pointerup', e => {
    ptr.delete(e.pointerId); if (pinch) { if (!ptr.size) pinch = null; act = null; return; } if (!act) return; const a = act; act = null; guide = null; const [x, y] = toW(e.clientX, e.clientY);
    if (a.k === 'turn2') { if (R) { const q = PARTS[a.c.t].drag2; if (a.moved) R.poke(() => q.forEach(k => a.c.p[k] = 50)); inspect(); } }
    else if (a.k === 'press') { if (R) R.poke(() => R.C.state[a.c.id].press = 0); }
    else if (a.k === 'wstart' && a.moved && wiring) { const t = pinNear(x, y, 1.1, true); if (t && !same(t, wiring.a)) finishWire(t); else if (Math.hypot(e.clientX - a.sx, e.clientY - a.sy) > 26) { wiring = null; hint(); overlay(); } }
    else if (a.k === 'wpt' && !a.moved) { const l = wiring.m[wiring.m.length - 1] || pos(wiring.a); wiring.m.push(snapTo([Math.round(x * 2) / 2, Math.round(y * 2) / 2], [l])); guide = null; overlay(); }
    else if (a.k === 'part' && a.moved) { render(); commit(); }
    else if (a.k === 'seg' || a.k === 'end' || a.k === 'bend' || a.k === 'add') {
      const w = a.w; if (!a.moved) { if (a.k === 'end' && a.tapPin) return startWire(a.tapPin, { sx: a.sx, sy: a.sy, x, y }), act = null; if (a.k === 'seg') { const v = a.P[a.i], n = a.P[a.i + 1], q = v[0] === n[0] ? [v[0], Math.round(a.q[1] * 2) / 2] : v[1] === n[1] ? [Math.round(a.q[0] * 2) / 2, v[1]] : a.q; selWire(w, { i: a.i, p: q }); hint('Drag the point to bend, or drag the wire to move it', 2600); } return; }
      if (a.k === 'seg') hint();
      if (a.k === 'end') { if (!a.t) { back(w, a.old); hint('No hole there, so the wire went back', 2600); } else { w[a.e ? 'b' : 'a'] = a.t; delete w._a; delete w._b; delete w._aBad; delete w._bBad; hint(); } }
      if (!w.s) slim(w); sel = { k: 'w', id: w.id, pt: null }; render(); commit();
    }
    else if (a.k === 'pan' && !a.moved && a.desel && sel) select(null);
  });
  cv.addEventListener('pointerleave', () => { if (hov) { hov = null; overlay(); } });
  cv.addEventListener('pointercancel', e => { ptr.delete(e.pointerId); if (act && act.k === 'press' && R) { const id = act.c.id; R.poke(() => R.C.state[id].press = 0); } if (act && act.undo) act.undo(); act = null; pinch = null; guide = null; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => { e.preventDefault(); if (e.ctrlKey || (!e.shiftKey && Math.abs(e.deltaX) < 1)) zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016))); else { view.x -= e.deltaX; view.y -= e.deltaY; applyView(); } }, { passive: false });
  // ---------- wire toolbar: route choices, colour, delete
  let optC = { k: '', o: [] };
  const RN = { short: 'Shortest', around: 'Around parts', h: 'Corner', v: 'Other corner', line: 'Direct' };
  function wbar() {
    const B = $('#wbar'), w = sel && sel.k === 'w' && !R && !(act && act.moved) && !wiring ? doc.wires.find(w => w.id === sel.id) : null; if (!w) { B.hidden = true; return; }
    const a = pos(w.a), b = pos(w.b), k = w.id + a + b + gridKey.length + doc.wires.length; if (optC.k !== k) { useGrid(new Set([w])); optC = { k, o: Router.options(a, b) }; }
    const cur = JSON.stringify(w.m || []), mk = o => { const p = [a, ...o.m, b], X = p.map(q => q[0]), Y = p.map(q => q[1]), x0 = Math.min(...X), y0 = Math.min(...Y), W = Math.max(...X) - x0 || .01, H = Math.max(...Y) - y0 || .01, z = Math.min(30 / W, 20 / H), P = p.map(q => [(q[0] - x0 - W / 2) * z / U + 2.2, (q[1] - y0 - H / 2) * z / U + 1.6]); return `<svg viewBox="0 0 44 32"><path d="${pathOf(P, .3)}" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${P[0][0] * U}" cy="${P[0][1] * U}" r="2.8"/><circle cx="${P[P.length - 1][0] * U}" cy="${P[P.length - 1][1] * U}" r="2.8"/></svg>`; };
    const g = Groups.mates(doc, w, power), gn = g.ws.length > 1 && g.part ? (PARTS[g.part.t].short || PARTS[g.part.t].n).replace(/,.*/, '') : '', h = `<div class="wt">${esc(pinName(w.a))} <span>to</span> ${esc(pinName(w.b))}</div><div class="wr">${optC.o.length > 1 ? optC.o.map((o, i) => `<button data-o="${i}" title="${RN[o.s]}" aria-label="Route: ${RN[o.s]}"${JSON.stringify(o.m) === cur ? ' class="on"' : ''}>${mk(o)}</button>`).join('') + '<i></i>' : ''}<button data-col class="cb"><b style="background:${w.c}"></b>${COLN[w.c] || 'Custom'}${CH}</button>${gn ? `<button data-grp title="Give every wire in this group the same colour">Colour all ${g.ws.length} ${esc(gn)} wires</button>` : ''}<i></i><button class="ib" data-del aria-label="Delete wire" title="Delete (Del)">${icon('trash')}</button></div>`;
    if (B.dataset.h !== h) { B.dataset.h = h; B.innerHTML = h; } B.hidden = false;
  }
  const setOpt = (w, o) => { w.s = o.s; w.m = o.m.map(p => p.slice()); pref = o.s === 'h' || o.s === 'v' ? 'corner' : o.s; store.set('tt-route', pref); sel.pt = null; ghost = null; wires(); overlay(); commit(); };
  { const B = $('#wbar'), cur = () => sel && doc.wires.find(w => w.id === sel.id); B.addEventListener('click', e => { const b = e.target.closest('button'), w = cur(); if (!b || !w) return; if (b.dataset.o) setOpt(w, optC.o[+b.dataset.o]); else if (b.dataset.col !== undefined) { e.stopPropagation(); openCol(b); } else if (b.dataset.grp !== undefined) { const g = Groups.mates(doc, w, power); g.part.wc = w.c; g.ws.forEach(q => { q.c = w.c; q.k = 1; }); wires(); overlay(); commit(); } else if (b.dataset.del !== undefined) doDel(); }); B.addEventListener('pointerover', e => { const b = e.target.closest('[data-o]'), w = cur(); if (e.pointerType !== 'mouse' || !w) return; const g = b ? [pos(w.a), ...optC.o[+b.dataset.o].m, pos(w.b)] : null; if (g !== ghost) { ghost = g; overlay(); } }); B.addEventListener('pointerleave', () => { if (ghost) { ghost = null; overlay(); } }); }
  const cycle = () => { const w = sel && sel.k === 'w' && doc.wires.find(w => w.id === sel.id); if (!w || optC.o.length < 2) return; const i = optC.o.findIndex(o => JSON.stringify(o.m) === JSON.stringify(w.m || [])); setOpt(w, optC.o[(i + 1) % optC.o.length]); hint(RN[w.s], 1400); };
  const tidyAll = () => { if (R || !doc.wires.length) return; doc.wires.forEach(w => { w.s = pref === 'line' ? 'short' : pref; }); reroute(doc.wires); sel = null; render(); commit(); hint('Every wire re-routed. Undo brings the old paths back', 3200); };
  // ---------- actions
  const reshape = (id, f) => { const ws = attached(id), olds = ws.map(w => [pos(w.a), pos(w.b)]); f(); settle(ws.filter(w => pos(w.a) && pos(w.b)), olds); };
  const doRot = () => { if (R || !sel || sel.k !== 'p') return; const c = part(sel.id); reshape(c.id, () => c.r = (c.r + 1) % 4); render(); commit(); };
  const doDel = () => { if (R || !sel) return; if (sel.k === 'w') doc.wires = doc.wires.filter(w => w.id !== sel.id); else { doc.parts = doc.parts.filter(c => c.id !== sel.id); doc.wires = doc.wires.filter(w => w.a[0] !== sel.id && w.b[0] !== sel.id); } sel = null; render(); commit(); };
  const doDup = () => { if (R || !sel || sel.k !== 'p') return; const c = part(sel.id); if (isB(c)) return hint('One programmable board at a time', 2500); const d = JSON.parse(JSON.stringify(c)); d.id = nid(c.t); d.x += 2; d.y += 2; doc.parts.push(d); sel = { k: 'p', id: d.id }; render(); commit(); };
  const doCopy = () => { if (!sel || sel.k !== 'p') return; const c = part(sel.id); clip = JSON.stringify(c); btns(); hint(`${PARTS[c.t].n} copied`, 1400); };
  const doPaste = () => { if (R || !clip) return; const d = JSON.parse(clip); if (isB(d)) return hint('One programmable board at a time', 2500); d.id = nid(d.t); delete d.wc; do { d.x += 2; d.y += 2; } while (doc.parts.some(q => q.x === d.x && q.y === d.y)); doc.parts.push(d); sel = { k: 'p', id: d.id }; render(); commit(); };
  const doUndo = () => { if (R || !undo.length) return; redo.push(snap()); restore(undo.pop()); }, doRedo = () => { if (R || !redo.length) return; undo.push(snap()); restore(redo.pop()); };
  function addPart(t, cx, cy) {
    if (R) { hint('Stop the simulation to change the circuit', 2500); return null; }
    if (PARTS[t].board) { const old = doc.parts.find(isB); if (old) { swapBoard(old, t); return null; } }
    const b = PARTS[t].box; let x = cx, y = cy; if (x === undefined) { const r = cv.getBoundingClientRect();[x, y] = (([p, q, u, v]) => toW(r.left + (p + u) / 2, r.top + (q + v) / 2))(area()); x -= (b[0] + b[2]) / 2; y -= (b[1] + b[3]) / 2; while (doc.parts.some(c => c.x === Math.round(x) && c.y === Math.round(y))) { x += 2; y += 1; } }
    const c = newPart(t, nid(t), Math.round(x), Math.round(y)); doc.parts.push(c); sel = { k: 'p', id: c.id }; wiring = null; render(); return c;
  }
  function swapBoard(old, t) { if (old.t === t) return hint(`${PARTS[t].n} is already placed`, 2500); const D = PARTS[t], hit = w => [w.a, w.b].some(q => q[0] === old.id && !D.pin[q[1]]), lost = doc.wires.filter(hit).length; doc.wires = doc.wires.filter(w => !hit(w)); const b0 = boxOf(old); old.t = t; const b1 = boxOf(old); old.x += Math.round(b0[2] - b1[2]); reroute(attached(old.id)); sel = { k: 'p', id: old.id }; render(); commit(); hint(`Board changed to ${D.n}${lost ? `. Removed ${lost} wire${lost > 1 ? 's' : ''} from pins it doesn't have` : ''}`, 4000); }
  // ---------- tray
  let cat = 0; const mini = k => { const D = PARTS[k], b = D.box; return `<svg viewBox="${b[0] * U - 4} ${b[1] * U - 4} ${(b[2] - b[0]) * U + 8} ${(b[3] - b[1]) * U + 8}">${D.draw(newPart(k, 'x', 0, 0))}</svg>`; }, minis = {};
  const T = $('#trayL'), C = $('#cats');
  const BASIC = ['r', 'led', 'btn', 'pot', 'cap', 'sw', 'bat', 'aa', 'coin', 'bb', 'uno', 't85', 'vib', 'mot', 'servo', 'gmot', 'npn', 'rgb', 'dio', 'ldr', 'tmp', 'sonar', 'buz', 'seg', 'lcdp', 'rly', 'kp', 'met'];
  function buildTray(q = '') { q = q.trim().toLowerCase(); T.textContent = ''; const f = mob() || q ? 'all' : $('#catS').value; for (const [h, ks] of f === 'basic' ? [['', BASIC]] : f === 'all' ? TRAY : [TRAY[+f]]) { const m = ks.filter(k => (PARTS[k].n + ' ' + (PARTS[k].short || '') + ' ' + (PARTS[k].tags || '') + ' ' + h).toLowerCase().includes(q)); if (!m.length) continue; const H = document.createElement('h3'); H.textContent = h; if (!h || f !== 'all') H.hidden = true; const g = document.createElement('div'); g.className = 'tg'; for (const k of m) { const D = PARTS[k], i = document.createElement('button'); i.className = 'it'; i.dataset.t = k; i.title = D.n; i.innerHTML = `${minis[k] ??= mini(k)}<span>${esc(D.short || D.n)}</span>`; g.append(i); } T.append(H, g); } if (T.children.length && !q) T.insertAdjacentHTML('beforeend', '<p class="cr">Part drawings adapted from the <a href="https://github.com/fritzing/fritzing-parts" target="_blank" rel="noopener">Fritzing parts library</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a></p>'); if (!T.children.length) T.innerHTML = '<p style="padding:8px;color:var(--soft)">No part matches that. Try a chip number or a word like "light".</p>'; }
  $('#catS').innerHTML = '<option value="basic">Basic parts</option><option value="all">All parts</option>' + TRAY.map(([h], i) => `<option value="${i}">${h}</option>`).join(''); $('#catS').value = store.get('tt-cat') || 'basic'; if (!$('#catS').value) $('#catS').value = 'basic'; $('#catS').onchange = e => { store.set('tt-cat', e.target.value); $('#find').value = ''; buildTray(); T.scrollTop = 0; };
  C.innerHTML = TRAY.map(([h], i) => `<button data-c="${i}"${i ? '' : ' class="on"'}>${h}</button>`).join('');
  C.onclick = e => { const i = e.target.dataset.c; if (i === undefined) return; if ($('#find').value) { $('#find').value = ''; buildTray(); } const h = T.querySelectorAll('h3')[+i]; T.scrollTop = h.offsetTop - T.offsetTop; };
  T.addEventListener('scroll', () => { if (!mob() || !$('#tray').classList.contains('up')) return; let j = 0; T.querySelectorAll('h3').forEach((h, i) => { if (h.offsetTop - T.offsetTop <= T.scrollTop + 30) j = i; }); if (j !== cat) { cat = j; [...C.children].forEach((b, i) => b.classList.toggle('on', i === j)); C.children[j] && (C.scrollLeft = C.children[j].offsetLeft - 60); } });
  const sheet = v => $('#tray').classList.toggle('up', v); { let y0 = null, mv = 0; const g = $('#grab'); g.style.touchAction = 'none'; g.onpointerdown = e => { y0 = e.clientY; mv = 0; g.setPointerCapture(e.pointerId); }; g.onpointermove = e => { if (y0 === null) return; mv = e.clientY - y0; if (Math.abs(mv) > 24) { sheet(mv < 0); } }; g.onpointerup = () => { if (y0 !== null && Math.abs(mv) < 8) sheet(); y0 = null; }; }
  $('#find').addEventListener('input', e => buildTray(e.target.value));
  let td = null, dragged = 0; $('#trayL').addEventListener('pointerdown', e => { const i = e.target.closest('.it'); if (i && e.pointerType === 'mouse') td = { t: i.dataset.t, x: e.clientX, y: e.clientY, c: null }; });
  addEventListener('pointermove', e => { if (!td) return; const s = cv.getBoundingClientRect(), over = e.clientX > s.left && e.clientX < s.right && e.clientY > s.top && e.clientY < s.bottom, [x, y] = toW(e.clientX, e.clientY); if (!td.c && over && Math.hypot(e.clientX - td.x, e.clientY - td.y) > 8) { const b = PARTS[td.t].box; td.ox = (b[0] + b[2]) / 2; td.oy = (b[1] + b[3]) / 2; td.c = addPart(td.t, x - td.ox, y - td.oy); dragged = Date.now(); if (!td.c) { td = null; return; } } if (td.c) { td.c.x = Math.round(x - td.ox); td.c.y = Math.round(y - td.oy); G.get(td.c.id).firstChild.setAttribute('transform', tf(td.c)); overlay(); } });
  addEventListener('pointerup', () => { if (td && td.c) { render(); commit(); dragged = Date.now(); } td = null; });
  $('#trayL').addEventListener('click', e => { const i = e.target.closest('.it'); if (i && Date.now() - dragged > 250) { addPart(i.dataset.t); commit(); if (mob()) sheet(false); } });
  // ---------- inspector
  function mark() { for (const [id, g] of G) g.firstChild.classList.toggle('sel', !!sel && sel.k === 'p' && sel.id === id); }
  function inspect() {
    const I = $('#insp'), hide = () => { I.hidden = true; I.dataset.for = ''; }; if (!sel) return hide();
    if (sel.k === 'w') return hide();
    const c = part(sel.id); if (!c) return hide(); const D = PARTS[c.t], ps = Object.entries(D.props || {}).filter(([k, p]) => p.t !== 'hid' && (!R || p.run)), key = c.id + '|' + !!R + c.t; if (R && !ps.length && !D.info && !D.keys) return hide(); I.hidden = false;
    if (R && I.dataset.for === key) { for (const [k, p] of ps) { const f = I.querySelector(`[data-p="${k}"]`); if (f && f !== document.activeElement) f.value = c.p[k]; const s = I.querySelector(`[data-v="${k}"]`); if (s) s.textContent = c.p[k] + ' ' + (p.u || ''); } return; }
    I.dataset.for = key;
    I.innerHTML = `<h4>${esc(D.n)}</h4>${ps.map(([k, p]) => p.t === 'range' ? `<label>${p.l} <span data-v="${k}">${c.p[k]} ${p.u || ''}</span><input type="range" data-p="${k}" min="${p.min}" max="${p.max}" step="${p.step || 1}" value="${c.p[k]}"></label>` : p.t === 'sel' ? `<label>${p.l}<select data-p="${k}">${p.o.map(([v, l]) => `<option value="${v}"${v === c.p[k] ? ' selected' : ''}>${l}</option>`).join('')}</select></label>` : `<label>${p.l}<span class="un"><input data-p="${k}" inputmode="decimal" autocomplete="off" value="${c.p[k]}" list="dl-${k}"><span>${p.u || ''}</span></span><datalist id="dl-${k}">${(p.o || []).map(v => `<option value="${v}">`).join('')}</datalist></label>`).join('')}${R && D.keys ? `<div class="keys" style="--kc:repeat(${D.keyCols || 4},1fr)">${D.keys.map(k => `<button data-key="${k}">${k}</button>`).join('')}</div>` : ''}${R && D.info ? '<div class="rd2"></div>' : ''}${!R ? `<p>${D.tip || 'Drag to move. Press R to rotate.'}</p>` : ''}`;
  }
  const num = s => { const m = /^\s*([\d.]+)\s*([kKmM]?)/.exec(s); return m ? +m[1] * (/k/i.test(m[2]) ? 1e3 : m[2] === 'M' ? 1e6 : 1) : NaN; };
  $('#insp').addEventListener('input', e => { const k = e.target.dataset.p; if (!k || !sel) return; const c = part(sel.id), P = PARTS[c.t].props[k]; let v = e.target.value; if (P.t === 'range') v = +v; else if (P.t === 'sel') v = P.o.find(o => String(o[0]) === v)[0]; else { v = num(v); if (!(v >= (P.min || 0))) return; } const f = () => c.p[k] = v; if (R) R.poke(f); else { f(); const g = G.get(c.id); g.innerHTML = drawPart(c); if (PARTS[c.t].live) PARTS[c.t].live(g, {}, c, null); mark(); wires(); overlay(); } const s = $(`#insp [data-v="${k}"]`); if (s) s.textContent = v + ' ' + (P.u || ''); });
  $('#insp').addEventListener('change', e => { if (e.target.dataset.p && !R) commit(); });
  let keyId = null; const keyUp = () => { if (R && keyId) { const id = keyId; R.poke(() => R.C.state[id].press = 0); } keyId = null; };
  $('#insp').addEventListener('pointerdown', e => { const k = e.target.dataset.key; if (k && R && sel) { const id = keyId = sel.id, c = part(id); R.poke(() => R.C.state[id].press = k); if (PARTS[c.t].key) PARTS[c.t].key(k, c, R); } }); addEventListener('pointerup', keyUp); addEventListener('pointercancel', keyUp);
  // ---------- code editor
  const KW = /^(void|int|long|unsigned|signed|short|char|byte|word|float|double|bool|boolean|String|const|static|volatile|struct|enum|if|else|for|while|do|switch|case|default|break|continue|return|true|false|sizeof|u?int(8|16|32)_t|size_t|auto)$/;
  function paint() {
    const s = code.value, h = s.replace(/(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(#\s*\w+)|\b(0[xX][\da-fA-F]+|0[bB][01]+|\d+\.?\d*)|([A-Za-z_]\w*)(?=(\s*\()?)|[&<>]/g, (m, c, q, p, d, w, f) => c ? c.split('\n').map(l => `<span class="c">${esc(l)}</span>`).join('\n') : q ? `<span class="s">${esc(q)}</span>` : p ? `<span class="k">${p}</span>` : d ? `<span class="n">${d}</span>` : w ? KW.test(w) ? `<span class="k">${w}</span>` : f || /^(HIGH|LOW|INPUT|OUTPUT|INPUT_PULLUP|LED_BUILTIN|A\d+|Serial\d?|Servo|Wire|EEPROM)$/.test(w) ? `<span class="f">${w}</span>` : w : esc(m));
    const mk = errLine || atLine, cls = errLine ? 'el' : 'al'; $('#hl').innerHTML = (mk ? h.split('\n').map((l, i) => i + 1 === mk ? `<span class="${cls}">${l || ' '}</span>` : l).join('\n') : h) + '\n';
    const c = s.split('\n').length; let g = ''; for (let n = 1; n <= c; n++) { const k = [n === errLine && 'er', bps.has(n) && 'bp', n === atLine && 'at'].filter(Boolean).join(' '); g += `<span data-n="${n}"${k ? ` class="${k}"` : ''}>${n}</span>`; } $('#gut').innerHTML = `<div>${g}</div>`; scr();
  }
  const scr = () => { $('#hl').style.transform = `translate(${-code.scrollLeft}px,${-code.scrollTop}px)`; $('#gut').firstChild.style.transform = `translateY(${-code.scrollTop}px)`; };
  code.addEventListener('scroll', scr);
  $('#gut').addEventListener('click', e => { const n = +e.target.dataset.n; if (!n) return; bps.has(n) ? bps.delete(n) : bps.add(n); if (R && !R.bps) hint('Stop and run again to use this pause point', 3000); paint(); });
  function paused(p) { atLine = p.line; $('#dbg').hidden = false; $('#dbL').textContent = `Paused before line ${p.line}`; $('#dbV').innerHTML = p.vars.map(([k, v]) => `<i>${esc(k)}</i><span>${esc(Array.isArray(v) ? '{' + v.slice(0, 24).join(', ') + (v.length > 24 ? ', …' : '') + '}' : typeof v === 'number' ? +v.toFixed(4) : `"${v}"`)}</span>`).join('') || '<i>No variables yet</i>'; paint(); const y = (p.line - 1) * 21; if (y < code.scrollTop + 20 || y > code.scrollTop + code.clientHeight - 60) code.scrollTop = Math.max(0, y - code.clientHeight / 2); showCode(); }
  function resume(step) { if (!R) return; const was = R.paused; if (was) R.resume(step); else if (!step) R.stepping = false; if (!step) { atLine = 0; $('#dbg').hidden = true; } else if (was) setTimeout(() => { if (R && !R.paused && !$('#dbg').hidden) { atLine = 0; $('#dbL').textContent = 'Waiting for the next line'; paint(); } }, 120); paint(); }
  $('#bStep').onclick = () => resume(true); $('#bCont').onclick = () => resume(false);
  let ct = 0; code.addEventListener('input', () => { doc.code = code.value; errLine = 0; paint(); clearTimeout(ct); ct = setTimeout(() => { if (!R) commit(); }, 500); });
  code.addEventListener('keydown', e => {
    if (code.readOnly) return; const a = code.selectionStart, b = code.selectionEnd, v = code.value, ins = (t, d = 0) => { document.execCommand('insertText', false, t); if (d) code.selectionStart = code.selectionEnd = code.selectionStart + d; };
    if (e.key === 'Tab') { e.preventDefault(); if (v.slice(a, b).includes('\n')) { const s = v.lastIndexOf('\n', a - 1) + 1, t = v.slice(s, b), r = e.shiftKey ? t.replace(/^ {1,2}/gm, '') : t.replace(/^/gm, '  '); code.setSelectionRange(s, b); document.execCommand('insertText', false, r); code.setSelectionRange(s, s + r.length); } else if (!e.shiftKey) ins('  '); }
    if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); const l = v.slice(v.lastIndexOf('\n', a - 1) + 1, a), i = /^\s*/.exec(l)[0]; if (/\{\s*$/.test(l)) v[b] === '}' ? ins('\n' + i + '  \n' + i, -1 - i.length) : ins('\n' + i + '  '); else ins('\n' + i); }
    if (e.key === '}' && a === b && /^\s{2,}$/.test(v.slice(v.lastIndexOf('\n', a - 1) + 1, a))) { e.preventDefault(); code.setSelectionRange(a - 2, a); document.execCommand('insertText', false, '}'); }
  });
  function status(t, e, line) { const s = $('#stat'), was = errLine; s.textContent = t; s.className = e ? 'e' : ''; errLine = e ? line || 0 : 0; if (was !== errLine) paint(); }
  const boardInfo = () => { const b = doc.parts.find(isB); return b && PARTS[b.t].board; };
  function check() { if (R) return true; if (!boardInfo()) { status('No board in this circuit, so there is no code to run'); return true; } try { compileSketch(doc.code, boardInfo()); status('No errors found'); return true; } catch (e) { status(e.sketch ? `Line ${e.line}: ${e.message}` : "This sketch couldn't be read: " + e.message, true, e.line); return false; } }
  $('#stat').addEventListener('click', () => { if (!errLine) return; const L = code.value.split('\n'), s = L.slice(0, errLine - 1).join('\n').length + (errLine > 1 ? 1 : 0); code.focus(); code.setSelectionRange(s, s + L[errLine - 1].length); code.scrollTop = Math.max(0, (errLine - 5) * 21); });
  // ---------- serial
  let buf = '', bufD = false, plotting = false, series = [], lineB = '';
  function serAdd(s) { if (!buf && !mob()) { if (!serUser) serMin(false); if (document.body.dataset.dock !== 'code') $('#bCode').classList.add('new'); } buf += s; if (buf.length > 24000) buf = buf.slice(-18000); bufD = true; lineB += s; let i; while ((i = lineB.indexOf('\n')) >= 0) { const n = lineB.slice(0, i).match(/-?\d+(?:\.\d+)?/g); lineB = lineB.slice(i + 1); if (n) { series.push(n.slice(0, 5).map(Number)); if (series.length > 300) series.shift(); } } if (lineB.length > 500) lineB = ''; }
  function serShow() { if (!bufD) return; bufD = false; if (plotting) return plot(); const s = $('#ser'), at = s.scrollHeight - s.scrollTop - s.clientHeight < 40; s.textContent = buf; if (at) s.scrollTop = s.scrollHeight; }
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v);
  function plot() {
    const c = $('#plot'), r = c.getBoundingClientRect(), d = devicePixelRatio || 1; if (!r.width) return; c.width = r.width * d; c.height = r.height * d; const x = c.getContext('2d'); x.scale(d, d); if (series.length < 2) { x.fillStyle = css('--soft'); x.font = '13px system-ui'; x.fillText('Print numbers with Serial.println() to graph them.', 12, 24); return; }
    const all = series.flat(); let lo = Math.min(...all), hi = Math.max(...all); if (hi === lo) { hi++; lo--; } const px = 46, H = r.height - 16, w = r.width - px - 10, Y = v => 8 + H - (v - lo) / (hi - lo) * H; x.font = '11px ui-monospace,monospace'; x.fillStyle = css('--soft'); x.strokeStyle = css('--line'); x.textAlign = 'right';
    for (let i = 0; i <= 4; i++) { const v = lo + (hi - lo) * i / 4; x.beginPath(); x.moveTo(px, Y(v)); x.lineTo(px + w, Y(v)); x.stroke(); x.fillText(v.toFixed(hi - lo < 10 ? 1 : 0), px - 6, Y(v) + 4); }
    const n = Math.max(...series.map(s => s.length)); x.lineWidth = 2; for (let k = 0; k < n; k++) { x.strokeStyle = ['#f04438', '#3d85ff', '#17b26a', '#a765f0', '#f0a51d'][k]; x.beginPath(); let on = false; series.forEach((s, i) => { if (s[k] === undefined) return; const X = px + i / Math.max(60, series.length - 1) * w; on ? x.lineTo(X, Y(s[k])) : x.moveTo(X, Y(s[k])); on = true; }); x.stroke(); }
  }
  $('#bPlot').onclick = e => { plotting = !plotting; e.target.setAttribute('aria-pressed', plotting); $('#plot').hidden = !plotting; $('#ser').hidden = plotting; bufD = true; serShow(); };
  const clr = () => { buf = ''; series = []; lineB = ''; bufD = true; serShow(); }; $('#bClr').onclick = clr;
  $('#serF').addEventListener('submit', e => { e.preventDefault(); const i = $('#serI'); if (!R) return hint('Press Run first', 2000); R.rx += i.value + '\n'; i.value = ''; });
  // ---------- run
  let ac = null; const osc = new Map();
  function audio() { if (!R) { for (const o of osc.values()) o.o.stop(); osc.clear(); return; } if (!ac) return; for (const c of doc.parts) if (PARTS[c.t].sound) { const hz = sound && !R.paused && R.live[c.id].hz || 0; let o = osc.get(c.id); if (hz && !o) { o = { o: ac.createOscillator(), g: ac.createGain() }; o.o.type = 'square'; o.g.gain.value = 0; o.o.connect(o.g).connect(ac.destination); o.o.start(); osc.set(c.id, o); } if (o) { if (hz) o.o.frequency.setTargetAtTime(hz, ac.currentTime, .002); o.g.gain.setTargetAtTime(hz ? .045 : 0, ac.currentTime, .004); } } }
  function start() {
    if (R) return; wiring = null; hint(); const B = boardInfo(); clearTimeout(ct); commit(); if (B && !check()) { note($('#stat').textContent, true); showCode(); return; }
    $('#notes').textContent = ''; clr(); try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) { }
    try { for (const n of [...bps]) if (n > doc.code.split('\n').length) bps.delete(n); R = new Runner(doc, B ? doc.code : null, { ser: serAdd, note, pause: paused }, bps.size ? bps : null); } catch (e) { R = null; note(e.message, true); return; }
    if (!doc.wires.length && B && doc.parts.length > 2) note('Nothing is wired up yet. Click a pin, then click where the wire should go.');
    document.body.classList.add('locked'); $('#runT').textContent = 'Stop'; $('#runI').innerHTML = icon('stop'); $('#bRun').classList.add('on'); code.readOnly = true; sel = null; sheet(false); render(); let pt = performance.now();
    const loop = now => {
      if (!R) return; const dt = Math.min(50, Math.max(1, now - pt)); pt = now;
      try { for (const c of doc.parts) { const D = PARTS[c.t]; if (D.tick) { const S = R.C.state[c.id]; if (S.q) R.poke(() => D.tick(c, S)); } } R.frame(dt * 1000); } catch (e) { stop(); note(e instanceof RangeError ? 'The sketch ran out of memory. Check for a function that keeps calling itself.' : 'The simulation stopped: ' + e.message, true); return; }
      for (const c of doc.parts) { const D = PARTS[c.t]; if (D.live) D.live(G.get(c.id), R.live[c.id], c, R); } serShow(); audio();
      const rd = $('#insp .rd2'); if (rd && sel) { const c = part(sel.id), s = PARTS[c.t].info(R.live[c.id], c, R); if (rd.textContent !== s) rd.textContent = s; } const st = R.paused ? 'Paused' : `Running, ${(R.target / 1e6).toFixed(1)} s`; if ($('#stat').textContent !== st) $('#stat').textContent = st; raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }
  function stop() { if (!R) return; cancelAnimationFrame(raf); R = null; audio(); code.readOnly = false; document.body.classList.remove('locked'); $('#runT').textContent = 'Run'; $('#runI').innerHTML = icon('play'); atLine = 0; $('#dbg').hidden = true; $('#bRun').classList.remove('on'); last = snap(); store.set('traytable', last); sel = null; render(); check(); }
  $('#bRun').onclick = () => R ? stop() : start();
  $('#bSound').onclick = e => { sound = !sound; const b = $('#bSound'); b.setAttribute('aria-pressed', sound); b.innerHTML = icon(sound ? 'sound' : 'mute') + `<span>Buzzer sound: ${sound ? 'on' : 'off'}</span>`; };
  // ---------- files
  const save = (n, t, m) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: m })); a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, fn = () => (doc.name || '').replace(/[^\w -]+/g, '').trim() || 'circuit';
  /* ---- saving: one .fzz file that opens here and in Fritzing ---- */
  let handle = null, saved = ''; const APP = window.trayApp, FT = [{ description: 'Circuit (TrayTable and Fritzing)', accept: { 'application/x-fritzing': ['.fzz'] } }];
  const dirty = () => { document.title = (saved && saved !== snap() ? '• ' : '') + (doc.name || 'Untitled') + ' · TrayTable'; };
  const bytes = () => Fritz.out(doc, JSON.parse(snap()));
  async function doSave(as) {
    if (R) stop(); commit(); const u = bytes(), n = fn() + '.fzz';
    try {
      if (APP) { const p = await APP.save(as ? null : handle, n, u); if (!p) return; handle = p; }
      else if (window.showSaveFilePicker && window.isSecureContext) { if (as || !handle) handle = await showSaveFilePicker({ suggestedName: n, types: FT }); const w = await handle.createWritable(); await w.write(u); await w.close(); }
      else save(n, u, 'application/zip');
    } catch (e) { if (e.name === 'AbortError') return; if (APP) return note("That file couldn't be saved: " + e.message, true); handle = null; save(n, u, 'application/zip'); }
    saved = snap(); dirty(); remember(); hint(APP || handle ? 'Saved' : 'Saved to your downloads', 2500);
  }
  $('#bSave').onclick = () => doSave(false); $('#bSaveAs').onclick = () => doSave(true); $('#bIno').onclick = () => save(fn().replace(/\s+/g, '_') + '.ino', doc.code, 'text/plain');
  $('#bCopyC').onclick = async () => { try { await navigator.clipboard.writeText(doc.code); } catch (e) { code.select(); document.execCommand('copy'); } hint('Code copied', 1800); };
  $('#bPic').onclick = () => { // a white-background PNG at twice the size
    const P = doc.parts.map(c => boxOf(c)), W2 = doc.wires.flatMap(wpts); if (!P.length) return; const x0 = Math.min(...P.map(b => b[0]), ...W2.map(p => p[0])) * U - 34, y0 = Math.min(...P.map(b => b[1]), ...W2.map(p => p[1])) * U - 20, w = Math.max(...P.map(b => b[2]), ...W2.map(p => p[0])) * U + 34 - x0, h = Math.max(...P.map(b => b[3]), ...W2.map(p => p[1])) * U + 20 - y0;
    sel = null; mark(); wires(); overlay(); const im = new Image(), t = `<svg xmlns="http://www.w3.org/2000/svg" font-family="Arial,Helvetica,sans-serif" width="${w * 2}" height="${h * 2}" viewBox="${x0} ${y0} ${w} ${h}">${Fritz.flat(lU.innerHTML + lP.innerHTML + lW.innerHTML + lL.innerHTML)}</svg>`;
    im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0); c.toBlob(b => { save(fn() + '.png', b, 'image/png'); hint('Picture saved', 2500); }); }; im.onerror = () => note("The picture couldn't be made.", true); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(t);
  };
  async function openBytes(buf, name, h = null) {
    const base = name.replace(/\.[^.]+$/, ''); try {
      if (/\.(ino|pde|txt)$/i.test(name)) { stop(); doc.code = code.value = new TextDecoder().decode(buf); commit(); paint(); showCode(); return hint('Sketch opened', 2500); }
      let d, skip = []; if (/\.fzz?$/i.test(name)) { const q = await Fritz.open(buf, base); d = q.doc; skip = q.skipped; if (!q.exact) h = null; } else d = JSON.parse(new TextDecoder().decode(buf));
      if (!Array.isArray(d.parts)) throw Error('no parts'); const lost = d.parts.filter(c => !PARTS[c.t]).length; d.parts = d.parts.filter(c => PARTS[c.t] && isFinite(c.x) && isFinite(c.y)); const ok = q => { const c = d.parts.find(c => c.id === q[0]); return c && PARTS[c.t].pin[q[1]]; };
      load({ name: String(d.name || base), parts: d.parts, wires: (d.wires || []).filter(w => ok(w.a) && ok(w.b)).map(w => ({ ...w, c: /^#[\da-f]{6}$/i.test(w.c) ? w.c : '#3f7fe0' })), code: String(d.code || '') }); handle = h; saved = snap(); dirty(); remember(); if (mob()) tab('circuit');
      const n = [...new Set(skip)]; if (n.length || lost) note(`Opened, but ${n.length ? n.slice(0, 5).join(', ') + (n.length > 5 ? ` and ${n.length - 5} more` : '') : lost + ' parts'} ${n.length === 1 ? "isn't a part" : "aren't parts"} TrayTable has, so ${n.length === 1 ? 'it was' : 'they were'} left out.`); else hint('Opened', 1800);
    } catch (err) { note(`"${name}" couldn't be opened. Use a .fzz or .fz file from TrayTable or Fritzing, an older TrayTable .json, or an .ino sketch.`, true); }
  }
  $('#bOpen').onclick = async () => { if (APP) { const f = await APP.open(); if (f) openBytes(f.data, f.name, f.path); } else if (window.showOpenFilePicker && window.isSecureContext && !mob()) { try { const [h] = await showOpenFilePicker({ types: [{ description: 'Circuits and sketches', accept: { 'application/x-fritzing': ['.fzz', '.fz'], 'application/json': ['.json'], 'text/plain': ['.ino', '.pde', '.txt'] } }] }), f = await h.getFile(); openBytes(await f.arrayBuffer(), f.name, /\.fzz$/i.test(f.name) ? h : null); } catch (e) { if (e.name !== 'AbortError') $('#file').click(); } } else $('#file').click(); };
  $('#file').onchange = async e => { const f = e.target.files[0]; if (!f) return; const b = await f.arrayBuffer(); e.target.value = ''; openBytes(b, f.name); };
  addEventListener('dragover', e => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); }); addEventListener('drop', async e => { const f = e.dataTransfer && e.dataTransfer.files[0]; if (!f) return; e.preventDefault(); openBytes(await f.arrayBuffer(), f.name); });
  if (APP) APP.onOpen(f => openBytes(f.data, f.name, f.path));
  /* ---- the last few circuits, kept in this browser or app ---- */
  const recents = () => { try { return JSON.parse(store.get('tt-recent')) || []; } catch (e) { return []; } };
  function remember() { if (!doc || !doc.wires.length) return; const s = snap(), L = recents().filter(q => q.n !== doc.name); L.unshift({ n: doc.name, s, t: Date.now() }); while (L.length > 8) L.pop(); store.set('tt-recent', JSON.stringify(L)); }
  function showRec() { const L = recents().filter(q => q.n !== doc.name).slice(0, 6); $('#recW').hidden = !L.length; $('#recL').innerHTML = L.map(q => `<button data-rec="${esc(q.n)}"><span>${esc(q.n)}</span></button>`).join(''); }
  $('#recL').onclick = e => { const b = e.target.closest('button'), q = b && recents().find(q => q.n === b.dataset.rec); if (!q) return; remember(); load(JSON.parse(q.s)); handle = null; saved = ''; dirty(); };
  const blank = () => ({ name: 'Untitled circuit', parts: [newPart('uno', 'u', 0, 0), newPart('bb', 'b', 32, 1)], wires: [], code: 'void setup() {\n  \n}\n\nvoid loop() {\n  \n}\n' });
  $('#bNew').onclick = () => { remember(); load(blank()); handle = null; saved = ''; dirty(); hint('Undo brings the last circuit back', 3000); };
  $('#bEx').onclick = $('#bEx2').onclick = () => { const L = $('#exL'); if (!L.children.length) L.innerHTML = EXAMPLES.map((f, i) => { const d = f(), k = [...new Set(d.parts.map(p => p.t))].filter(t => !PARTS[t].bb && !PARTS[t].board && t !== 'r').slice(0, 3); return `<button class="ex" data-e="${i}"><span class="ic">${k.map(t => minis[t] ??= mini(t)).join('')}</span><b>${esc(d.name)}</b><small>${esc(d.about || '')}</small></button>`; }).join(''); $('#dEx').showModal(); };
  $('#exL').onclick = e => { const b = e.target.closest('.ex'); if (b) { $('#dEx').close(); remember(); load(EXAMPLES[+b.dataset.e]()); handle = null; saved = ''; dirty(); if (mob()) tab('circuit'); } };
  const bom = () => { const m = new Map(); for (const c of doc.parts) { const D = PARTS[c.t], x = c.t === 'r' ? ', ' + ohm(c.p.r) : c.t === 'led' ? ', ' + c.p.color : c.t === 'cap' ? `, ${c.p.c} µF` : c.t === 'ccap' ? `, ${c.p.c} nF` : c.t === 'bat' ? `, ${c.p.v} V` : '', k = D.n + x; m.set(k, (m.get(k) || 0) + 1); } if (doc.wires.length) m.set('Jumper wire', doc.wires.length); return [...m]; };
  const pinText = q => { const c = part(q[0]), D = PARTS[c.t], p = D.pin[q[1]], same = doc.parts.filter(z => z.t === c.t); return D.bb ? (same.length > 1 ? `Breadboard ${same.indexOf(c) + 1}, ` : '') + p.l : `${D.short || D.n}${same.length > 1 ? ' ' + (same.indexOf(c) + 1) : ''}: ${p.l || p.k}`; };
  const wiring2 = () => doc.wires.map(w => [pinText(w.a), pinText(w.b), COLN[w.c] || w.c]);
  $('#bBom').onclick = () => { $('#bomL').innerHTML = bom().map(([k, n]) => `<b>${n}</b><span>${esc(k)}</span>`).join('') || '<span></span><span>Nothing placed yet.</span>'; const hm = holeMap(doc), pl = doc.parts.filter(c => !PARTS[c.t].bb).map(c => [c, PARTS[c.t].pins.map(p => [p, hm.get(pinXY(c, p).join())]).filter(q => q[1])]).filter(q => q[1].length); $('#wirL').innerHTML = pl.map(([c, L]) => `<b class="wp">${esc(pinText([c.id, L[0][0].k]).replace(/:.*/, ''))}</b><span class="wp">${L.length > 6 ? `plugged in from ${esc(L[0][1].split(':')[1])}` : L.map(([p, h]) => `${esc(p.l || p.k)} in ${esc(h.split(':')[1])}`).join(', ')}</span>`).join('') + doc.wires.map((w, i) => { const q = wiring2()[i]; return `<i style="background:${w.c}"></i><span>${esc(q[0])} <em>to</em> ${esc(q[1])}</span>`; }).join(''); $('#dBom').showModal(); };
  $('#bCsv').onclick = () => save(fn() + ' parts.csv', 'Quantity,Part\n' + bom().map(([k, n]) => `${n},"${k}"`).join('\n') + '\n\nFrom,To,Colour\n' + wiring2().map(q => q.map(v => `"${v}"`).join()).join('\n'), 'text/csv');
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));
  const menu = v => { showRec(); const on = $('#menu').classList.toggle('on', v); $('#bMenu').setAttribute('aria-expanded', on); }; $('#bMenu').onclick = e => { e.stopPropagation(); if (!mob()) $('#menu').style.left = $('#bMenu').getBoundingClientRect().left + 'px'; else $('#menu').style.left = ''; menu(); }; addEventListener('click', () => menu(false));
  const pop = $('#pop'), shut = () => { pop.hidden = true; pop.dataset.f = ''; };
  function openAt(b, key, html) { if (!pop.hidden && pop.dataset.f === key) return shut(); pop.innerHTML = html; pop.dataset.f = key; pop.hidden = false; const q = b.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight; pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, q.left)) + 'px'; pop.style.top = (q.bottom + h + 14 < innerHeight ? q.bottom + 8 : Math.max(8, q.top - h - 8)) + 'px'; }
  const curW = () => sel && sel.k === 'w' && doc.wires.find(w => w.id === sel.id);
  function openCol(b) { const w = curW(), a = w ? !!w.k : !pen, c = w ? w.c : pen; openAt(b, 'col' + (w ? w.id : ''), `<h5>${w ? 'This wire' : 'New wires'}</h5><button class="au${a ? ' on' : ''}" data-auto>${icon('spark')}<span>Match the part<small>Each part's wires share a colour</small></span></button><div class="cg">${WCOL.map(([n, h]) => `<button data-c="${h}"${!a && c === h ? ' class="on"' : ''}><b style="background:${h}"></b>${n}</button>`).join('')}</div><label class="cu"><input type="color" value="${c || '#3a7ce0'}"><span>Custom colour</span></label><label class="ck"><input type="checkbox" data-pw${power ? ' checked' : ''}><span>Keep power red and ground black</span></label><button class="wide" data-all>Match every wire to its part</button>`); }
  function setCol(c) { const w = curW(); if (w) { w.k = c ? 0 : 1; if (c) w.c = c; smart(); wires(); overlay(); commit(); } else { pen = c; } penUi(); }
  function penUi() { const w = curW(), a = w ? w.k : !pen, c = w ? w.c : pen; $('#cDot').style.background = a && !w ? 'conic-gradient(#e03c34,#f8da3f,#4bb052,#3a7ce0,#8547b9,#e03c34)' : c; $('#bCol').title = 'Wire colour: ' + (a ? 'matches the part' : COLN[c] || 'custom'); $('#bRoute').title = 'Wire shape: ' + (RT.find(q => q[0] === pref) || RT[0])[1].toLowerCase(); }
  $('#bCol').onclick = e => { e.stopPropagation(); openCol(e.currentTarget); };
  $('#bRoute').onclick = e => { e.stopPropagation(); openAt(e.currentTarget, 'rt', `<h5>Wire shape</h5>${RT.map(([k, n, d, p]) => `<button class="au${pref === k ? ' on' : ''}" data-rt="${k}"><svg viewBox="0 0 24 24"><path d="${p}"/></svg><span>${n}<small>${d}</small></span></button>`).join('')}`); };
  pop.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) { setCol(b.dataset.c); shut(); } else if (b.dataset.auto !== undefined) { setCol(null); shut(); } else if (b.dataset.all !== undefined) { doc.wires.forEach(w => w.k = 1); smart(); wires(); overlay(); commit(); shut(); hint('Wires now match the parts they serve', 2400); } else if (b.dataset.rt) { pref = b.dataset.rt; store.set('tt-route', pref); const w = curW(); if (w) { w.s = pref; w.m = []; sel.pt = null; reroute([w]); wires(); overlay(); commit(); } penUi(); shut(); } });
  pop.addEventListener('input', e => { if (e.target.type === 'color') setCol(e.target.value); }); pop.addEventListener('change', e => { if (e.target.dataset.pw !== undefined) { power = e.target.checked; store.set('tt-power', power ? '1' : '0'); smart(); wires(); overlay(); commit(); } });
  addEventListener('pointerdown', e => { if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('#bCol,#bRoute,[data-col]')) shut(); }); power = store.get('tt-power') !== '0';
  const THEMES = [['', 'Match device', ['#f3f4f6', '#15181d', '#2563eb']], ['light', 'Light', ['#f3f4f6', '#ffffff', '#2563eb']], ['dark', 'Dark', ['#15181d', '#1b2029', '#6b9bff']], ['midnight', 'Midnight', ['#0b1226', '#121b36', '#7aa2ff']], ['sand', 'Sand', ['#efe8dc', '#fbf7ef', '#b4552d']], ['forest', 'Forest', ['#e6ede6', '#f8fbf7', '#23794a']], ['plum', 'Plum', ['#1c1524', '#281e33', '#d18bf0']], ['contrast', 'High contrast', ['#000000', '#0a0a0a', '#ffd400']]];
  const BGS = [['plain', 'Plain'], ['grid', 'Grid'], ['fine', 'Graph paper'], ['dots', 'Dots'], ['cross', 'Crosses'], ['iso', 'Diagonal'], ['blue', 'Blueprint'], ['mat', 'Cutting mat']], root = document.documentElement;
  const setTheme = t => { t ? root.dataset.theme = t : delete root.dataset.theme; store.set('tt-theme2', t); if (plotting) plot(); }, setBg = b => { root.dataset.bg = b; store.set('tt-bg', b); };
  setBg(BGS.some(b => b[0] === store.get('tt-bg')) ? store.get('tt-bg') : 'plain');
  const look = () => { $('#thL').innerHTML = THEMES.map(([k, n, c]) => `<button data-th="${k}" class="${(root.dataset.theme || '') === k ? 'on' : ''}"><span class="tp" style="background:${k ? c[0] : `linear-gradient(105deg,${c[0]} 50%,${c[1]} 50%)`}"><i style="background:${k ? c[1] : '#fff'}"></i><i style="background:${c[2]}"></i></span>${n}</button>`).join(''); $('#bgL').innerHTML = BGS.map(([k, n]) => `<button data-bk="${k}" class="${root.dataset.bg === k ? 'on' : ''}"><span class="bp b-${k}"></span>${n}</button>`).join(''); };
  $('#bLook').onclick = () => { look(); $('#dLook').showModal(); }; $('#dLook').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.th !== undefined) setTheme(b.dataset.th); if (b.dataset.bk) setBg(b.dataset.bk); look(); });

  { const g = $('#rs'), w = +store.get('tt-side'), set = v => document.documentElement.style.setProperty('--side', Math.max(320, Math.min(innerWidth * .7, v)) + 'px'); if (w) set(w); let on = false; g.onpointerdown = e => { on = true; g.setPointerCapture(e.pointerId); }; g.onpointermove = e => { if (on) set(innerWidth - e.clientX); }; g.onpointerup = () => { on = false; store.set('tt-side', $('#side').offsetWidth); }; }
  $('#name').onchange = e => { const o = doc.name; doc.name = e.target.value.trim() || 'Untitled circuit'; e.target.value = doc.name; const L = recents().filter(q => q.n !== o); store.set('tt-recent', JSON.stringify(L)); if (!R) commit(); };
  $('#bUndo').onclick = doUndo; $('#bRedo').onclick = doRedo; $('#bRot').onclick = doRot; $('#bTidy').onclick = tidyAll; $('#bDel').onclick = doDel; $('#bCopy').onclick = doCopy; $('#bPaste').onclick = doPaste; $('#zF').onclick = fitView;
  const zc = f => { const r = cv.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, f); }; $('#zI').onclick = () => zc(1.3); $('#zO').onclick = () => zc(1 / 1.3);
  // ---------- right-hand panel: parts, code, or nothing
  let dockWas = 'parts';
  function dock(v) { const b = document.body, was = fitV === JSON.stringify(view); if (b.dataset.dock === v) return; if (v !== 'none') dockWas = v; b.dataset.dock = v; $('#bCode').setAttribute('aria-pressed', v === 'code'); $('#bCode').classList.remove('new'); if (v === 'code') { scr(); bufD = true; serShow(); } if (!mob() && (was || !seen())) fitView(); shut(); }
  const showCode = () => mob() ? tab('code') : dock('code');
  $('#bCode').onclick = () => dock(document.body.dataset.dock === 'code' ? 'parts' : 'code'); $('#bShut').onclick = () => dock('parts'); $('#pull').onclick = () => dock(document.body.dataset.dock === 'none' ? dockWas : 'none');
  const serMin = v => { $('#serP').classList.toggle('min', v); $('#serT').setAttribute('aria-expanded', !v); bufD = true; serShow(); }; let serUser = false; $('#serT').onclick = () => { if (mob()) return; serUser = true; serMin(!$('#serP').classList.contains('min')); };
  function tab(v) { if (mob() && v === 'serial') serMin(false);  document.body.dataset.v = v; document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); bufD = true; serShow(); if (v === 'code') scr(); }
  $('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) tab(b.dataset.v); }; document.body.dataset.v = 'circuit'; document.body.dataset.dock = 'parts';
  addEventListener('keydown', e => {
    const m = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(); if (m && k === 'enter') { e.preventDefault(); return R ? stop() : start(); } if (m && k === 's') { e.preventDefault(); return doSave(e.shiftKey); } if (m && k === 'o') { e.preventDefault(); return $('#bOpen').onclick(); } if (m && k === 'n' && APP) { e.preventDefault(); return $('#bNew').onclick(); }
    if (k === 'f8' && R) { e.preventDefault(); return resume(false); } if (k === 'f10' && R) { e.preventDefault(); return resume(true); } if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector('dialog[open]')) return;
    if (m) { if (k === 'z') { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); } else if (k === 'y') { e.preventDefault(); doRedo(); } else if (k === 'd') { e.preventDefault(); doDup(); } else if (k === 'c' && sel && sel.k === 'p') { e.preventDefault(); doCopy(); } else if (k === 'v' && clip) { e.preventDefault(); doPaste(); } return; }
    if (k === 'delete' || k === 'backspace') { e.preventDefault(); if (wiring) { wiring = null; hint(); overlay(); } else doDel(); } else if (k === 'r') doRot(); else if (k === 'f') fitView(); else if (k === 'escape') { if (act && act.undo) { act.undo(); act = null; guide = null; hint(); overlay(); } else if (wiring) { wiring = null; hint(); overlay(); } else select(null); }
    else if (k === 'tab' && sel && sel.k === 'w' && !R) { e.preventDefault(); cycle(); }
    else if (/^\d$/.test(k) && sel && sel.k === 'w' && !R) { setCol(COL[['Black', 'Brown', 'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple', 'Grey', 'White'][+k]]); }
    else if (/^arrow/.test(k) && sel && sel.k === 'p' && !R) { e.preventDefault(); const c = part(sel.id); reshape(c.id, () => { c.x += k === 'arrowright' ? 1 : k === 'arrowleft' ? -1 : 0; c.y += k === 'arrowdown' ? 1 : k === 'arrowup' ? -1 : 0; }); render(); commit(); }
  });
  let rz = 0; addEventListener('resize', () => { if (plotting) plot(); clearTimeout(rz); rz = setTimeout(() => { if (Math.abs(innerWidth - lw) > 40) { lw = innerWidth; fitView(); } }, 150); }); let lw = innerWidth; addEventListener('beforeunload', () => { if (doc && !R) store.set('traytable', snap()); });
  // ---------- boot
  if ('serviceWorker' in navigator && location.protocol === 'https:' && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => { });
  $('#runI').innerHTML = icon('play');
  document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${DEFS}</defs></svg>`);
  buildTray(); let d0 = null; try { d0 = JSON.parse(store.get('traytable')); if (!d0 || !d0.parts || d0.parts.some(c => !PARTS[c.t])) d0 = null; } catch (e) { d0 = null; }
  load(d0 || EXAMPLES[0]()); dirty(); if (APP) APP.ready(); undo = []; btns(); window.TT = { get doc() { return doc; }, get R() { return R; }, load, start, stop, fitView, pos, route, get view() { return view; }, get sel() { return sel; } };
})();
