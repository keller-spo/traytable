/* Wire colours, and working out which part each wire belongs to */
const WCOL = [['Black', '#3a3f45'], ['Grey', '#929aa3'], ['White', '#f1f3f5'], ['Brown', '#9a6a42'], ['Red', '#e03c34'], ['Maroon', '#8f2c38'], ['Coral', '#ff7d68'], ['Orange', '#f28a2a'], ['Amber', '#f4ae1c'], ['Yellow', '#f8da3f'], ['Lime', '#a5d236'], ['Green', '#4bb052'], ['Forest', '#24784a'], ['Mint', '#7ed4a7'], ['Teal', '#1c9890'], ['Turquoise', '#46c5d4'], ['Sky', '#6cb4f0'], ['Blue', '#3a7ce0'], ['Navy', '#2d4a88'], ['Indigo', '#5b60d8'], ['Purple', '#8547b9'], ['Lavender', '#b59ae4'], ['Magenta', '#c33799'], ['Pink', '#f081b2']];
const COL = Object.fromEntries(WCOL), COLN = Object.fromEntries(WCOL.map(([n, c]) => [c, n]));
const OLDC = { '#d8443a': 'Red', '#22282a': 'Black', '#efc22f': 'Yellow', '#3fae5a': 'Green', '#3f7fe0': 'Blue', '#ee8a2c': 'Orange', '#e9ecea': 'White', '#9a5fd0': 'Purple', '#2bb5b0': 'Teal', '#96653a': 'Brown' };
const _ec = {}; // the same colour, a step darker, for the wire's edge
const edgeOf = c => _ec[c] ??= (() => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), l = (v[0] * .3 + v[1] * .59 + v[2] * .11) / 255; return l < .28 ? 'var(--wdk)' : `rgb(${v.map(q => Math.round(q * (l > .85 ? .74 : .7))).join()})`; })();
const Groups = (() => {
  const PASS = new Set(['r', 'cap', 'ccap', 'ind', 'dio', 'zen', 'fuse']), TOP = new Set(['lcd', 'lcdp', 'mat', 'seg', 'seg4', 'neo', 'ring', 'servo', 'stp', 'kp', 'joy', 'enc', 'sonar', 'ping', 'pir', 'dht', 'snd', 'wat', 'soil', 'gas', 'gasb', 'irrx', 'mpu', 'rfid', 'rtc', 'rly']);
  const rank = t => PARTS[t].bb || PARTS[t].board ? 0 : PASS.has(t) ? 1 : TOP.has(t) ? 4 : PARTS[t].step ? 3 : 2;
  const LEDN = { red: 'Coral', orange: 'Amber', yellow: 'Yellow', green: 'Green', blue: 'Blue', white: 'White' };
  const CYC = ['Yellow', 'Green', 'Blue', 'Purple', 'Turquoise', 'Pink', 'Lime', 'Indigo', 'Amber', 'Teal', 'Sky', 'Magenta', 'Coral', 'Mint', 'Brown', 'Lavender', 'Forest', 'Navy', 'Maroon', 'Grey'];
  function analyse(doc) {
    const net = makeNets(doc), byId = new Map(doc.parts.map(c => [c.id, c])), on = new Map(), kind = new Map();
    for (const c of doc.parts) { const D = PARTS[c.t]; if (D.bb) continue; for (const p of D.pins) { const n = net(c.id, p.k); if (!on.has(n)) on.set(n, []); on.get(n).push([c, p.k]); const g = D.board ? (/^GND/.test(p.k) ? '-' : /^(5V|3V3|VIN|VCC)/.test(p.k) ? '+' : '') : D.src ? (p.k[0] === '-' ? '-' : p.k[0] === '+' ? '+' : '') : ''; if (g && kind.get(n) !== '-') kind.set(n, g); } }
    const best = L => L.filter(([c]) => rank(c.t)).sort((a, b) => rank(b[0].t) - rank(a[0].t))[0];
    const owner = w => {
      const n = net(...w.a), ends = [w.a, w.b].map(e => [byId.get(e[0]), e[1]]).filter(([c]) => c && rank(c.t) > 1), d = best(ends); if (d) return d[0]; const seen = new Set([n]); let q = [n];
      for (let k = 0; k < 4 && q.length; k++) { const L = q.flatMap(m => on.get(m) || []), b = best(L); if (b && rank(b[0].t) > 1) return b[0]; const nx = []; for (const [c] of L) if (rank(c.t) === 1) for (const p of PARTS[c.t].pins) { const m = net(c.id, p.k); if (!seen.has(m) && !kind.get(m)) { seen.add(m); nx.push(m); } } if (!nx.length) return b ? b[0] : null; q = nx; } return null;
    };
    return { kind: w => kind.get(net(...w.a)) || '', owner };
  }
  // pick a colour per part once, then keep it
  function colourFor(doc, c) { if (c.wc) return c.wc; const used = new Set(doc.parts.map(p => p.wc || (p.t === 'led' ? COL[LEDN[p.p.color]] : '')).filter(Boolean)); let n = /^lcd/.test(c.t) ? 'Orange' : c.t === 'led' ? LEDN[c.p.color] : null; if (!n || (c.t !== 'led' && used.has(COL[n]))) n = CYC.find(k => !used.has(COL[k])) || CYC[doc.parts.indexOf(c) % CYC.length]; return c.wc = COL[n]; }
  function apply(doc, power) { const ws = doc.wires.filter(w => w.k); if (!ws.length) return false; const A = analyse(doc); let ch = false; for (const w of ws) { const k = A.kind(w), o = !k || !power ? A.owner(w) : null, c = k && (power || !o) ? COL[k === '-' ? 'Black' : 'Red'] : o ? colourFor(doc, o) : COL.Green; if (w.c !== c) { w.c = c; ch = true; } } return ch; }
  function mates(doc, w, power) { const A = analyse(doc); if (power && A.kind(w)) return { part: null, ws: [] }; const o = A.owner(w); return { part: o, ws: o ? doc.wires.filter(q => (!power || !A.kind(q)) && A.owner(q) === o) : [] }; }
  return { apply, mates };
})();
if (typeof module !== 'undefined') Object.assign(globalThis, { WCOL, COL, Groups });
