/* Sketch compiler: Arduino C++ subset -> JavaScript generators, with 8-bit AVR integer sizes */
const TY = {
  void: { k: 'v' }, bool: { k: 'i', b: 1, u: 1 }, char: { k: 'i', b: 8, u: 0, ch: 1 }, i8: { k: 'i', b: 8, u: 0 }, u8: { k: 'i', b: 8, u: 1 },
  int: { k: 'i', b: 16, u: 0 }, uint: { k: 'i', b: 16, u: 1 }, long: { k: 'i', b: 32, u: 0 }, ulong: { k: 'i', b: 32, u: 1 }, float: { k: 'f' }, str: { k: 's' }
};
const TNAMES = {
  void: TY.void, bool: TY.bool, boolean: TY.bool, char: TY.char, byte: TY.u8, word: TY.uint, int: TY.int, float: TY.float, double: TY.float, String: TY.str,
  uint8_t: TY.u8, int8_t: TY.i8, uint16_t: TY.uint, int16_t: TY.int, uint32_t: TY.ulong, int32_t: TY.long, size_t: TY.uint,
  Servo: { k: 'o', n: 'Servo' }, LiquidCrystal_I2C: { k: 'o', n: 'LCD' }, LiquidCrystal: { k: 'o', n: 'LCDP' }, Keypad: { k: 'o', n: 'Keypad' }, Adafruit_NeoPixel: { k: 'o', n: 'NeoPixel' }, IRrecv: { k: 'o', n: 'IRrecv' }, Stepper: { k: 'o', n: 'Stepper' }, DHT: { k: 'o', n: 'DHT' }, LedControl: { k: 'o', n: 'LedControl' }, MFRC522: { k: 'o', n: 'MFRC522' }, RTC_DS1307: { k: 'o', n: 'RTC' }, RTC_DS3231: { k: 'o', n: 'RTC' }, DateTime: { k: 'o', n: 'DateTime' },
  decode_results: { k: 't', n: 'decode_results', f: [{ name: 'value', t: null, dims: [], init: null, line: 1 }] }
};
TNAMES.decode_results.f[0].t = TY.ulong;
const IRD = { k: 't', n: 'IRData', f: [['command', TY.uint], ['address', TY.uint], ['decodedRawData', TY.ulong], ['protocol', TY.int]].map(([name, t]) => ({ name, t, dims: [], init: null, line: 1 })) };
const UIDT = { k: 't', n: 'Uid', f: [['size', TY.u8, []], ['uidByte', TY.u8, [{ e: 'num', v: 10, t: TY.int }]], ['sak', TY.u8, []]].map(([name, t, dims]) => ({ name, t, dims, init: null, line: 1 })) };
const UNO_INFO = { a0: 14, na: 6, led: 13, sda: 18, scl: 19 };
const QUAL = new Set(['const', 'static', 'volatile', 'constexpr', 'PROGMEM', 'inline', 'register', 'extern']);
const INTW = new Set(['unsigned', 'signed', 'long', 'short', 'int', 'char', 'double']);
const LIBS = new Set(['Servo.h', 'LiquidCrystal_I2C.h', 'LiquidCrystal.h', 'Keypad.h', 'Adafruit_NeoPixel.h', 'IRremote.h', 'IRremote.hpp', 'Adafruit_LiquidCrystal.h', 'avr/power.h', 'Stepper.h', 'DHT.h', 'DHT_U.h', 'Adafruit_Sensor.h', 'LedControl.h', 'SPI.h', 'MFRC522.h', 'RTClib.h', 'time.h', 'Wire.h', 'EEPROM.h', 'Arduino.h', 'math.h', 'stdlib.h', 'string.h', 'stdio.h', 'stdint.h', 'avr/pgmspace.h']);
function cerr(line, msg) { const e = new Error(msg); e.line = line; e.sketch = true; throw e; }

function lexSketch(src) {
  src = src.replace(/\r/g, '').replace(/("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (m, s) => s || (m.replace(/[^\n]/g, '') || ' '));
  const re = /\s+|(0[xX][0-9a-fA-F]+|0[bB][01]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)([uUlLfF]*)|([A-Za-z_]\w*)|"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])+)'|(<<=|>>=|->|\+\+|--|<<|>>|<=|>=|==|!=|&&|\|\||[-+*\/%&|^]=|::|[-+*\/%&|^~!<>=?:;,.(){}\[\]])/y;
  const unesc = s => s.replace(/\\(x[0-9a-fA-F]{1,2}|[0-7]{1,3}|.)/g, (m, c) => c[0] === 'x' ? String.fromCharCode(parseInt(c.slice(1), 16)) : /^[0-7]/.test(c) ? String.fromCharCode(parseInt(c, 8)) : ({ n: '\n', t: '\t', r: '\r' }[c] ?? c));
  const tok = (text, line) => {
    const o = []; re.lastIndex = 0;
    while (re.lastIndex < text.length) {
      const at = re.lastIndex, m = re.exec(text);
      if (!m) { const c = text[at]; cerr(line, /[“”‘’]/.test(c) ? 'Curly quotes found. Retype them as straight quotes' : c === '"' || c === "'" ? 'This text is missing its closing quote' : `Unexpected character '${c}'`); }
      if (m[1] !== undefined) {
        const s = m[1], fl = !/^0[xXbB]/.test(s) && (/[.eE]/.test(s) || /[fF]/.test(m[2]));
        const v = fl ? parseFloat(s) : /^0[bB]/.test(s) ? parseInt(s.slice(2), 2) : /^0[0-7]+$/.test(s) ? parseInt(s, 8) : Number(s);
        const u = /[uU]/.test(m[2]), l = /[lL]/.test(m[2]), hex = /^0/.test(s);
        const t = fl ? TY.float : l || v > (u || hex ? 65535 : 32767) ? (u || v > 2147483647 ? TY.ulong : TY.long) : u || v > 32767 ? TY.uint : TY.int;
        o.push({ k: 'n', v, t, line });
      } else if (m[3] !== undefined) o.push({ k: 'id', v: m[3], line });
      else if (m[4] !== undefined) o.push({ k: 's', v: unesc(m[4]), line });
      else if (m[5] !== undefined) o.push({ k: 'n', v: unesc(m[5]).charCodeAt(0), t: TY.char, line });
      else if (m[6] !== undefined) o.push({ k: 'p', v: m[6], line });
    }
    return o;
  };
  const now = new Date(), macros = new Map([['__DATE__', { args: null, body: [{ k: 's', v: `${now.toDateString().slice(4, 7)} ${String(now.getDate()).padStart(2)} ${now.getFullYear()}` }] }], ['__TIME__', { args: null, body: [{ k: 's', v: now.toTimeString().slice(0, 8) }] }]]), out = [], cond = [];
  const expand = (ts, hide) => {
    const r = [];
    for (let i = 0; i < ts.length; i++) {
      const t = ts[i], m = t.k === 'id' && !hide.has(t.v) && macros.get(t.v);
      if (!m) { r.push(t); continue; }
      const h = new Set(hide).add(t.v); let body = m.body;
      if (m.args) {
        if (!ts[i + 1] || ts[i + 1].v !== '(') { r.push(t); continue; }
        const args = [[]]; let d = 1; i += 2;
        for (; i < ts.length; i++) { const x = ts[i]; if (x.k === 'p') { if (x.v === '(') d++; if (x.v === ')' && !--d) break; if (x.v === ',' && d === 1) { args.push([]); continue; } } args[args.length - 1].push(x); }
        body = body.flatMap(b => { const j = b.k === 'id' ? m.args.indexOf(b.v) : -1; return j < 0 ? [b] : args[j] || []; });
      }
      r.push(...expand(body.map(b => ({ ...b, line: t.line })), h));
    }
    return r;
  };
  const lines = src.split('\n');
  for (let n = 0; n < lines.length; n++) {
    let L = lines[n]; const ln = n + 1;
    if (/^\s*#/.test(L)) {
      while (/\\$/.test(L)) L = L.slice(0, -1) + (lines[++n] || '');
      let m; const on = cond.every(x => x);
      if (m = /^\s*#\s*if(n?)def\s+(\w+)/.exec(L)) cond.push(macros.has(m[2]) !== !!m[1]);
      else if (/^\s*#\s*if\b/.test(L)) cond.push(!/if\s+0\b/.test(L));
      else if (/^\s*#\s*else/.test(L)) cond.push(!cond.pop());
      else if (/^\s*#\s*endif/.test(L)) cond.pop();
      else if (!on) { }
      else if (m = /^\s*#\s*include\s*[<"]([^>"]+)[>"]/.exec(L)) { if (!LIBS.has(m[1])) cerr(ln, `Library ${m[1]} isn't in this simulator. Available: Servo, LiquidCrystal, LiquidCrystal_I2C, Keypad, Adafruit_NeoPixel, IRremote, Stepper, DHT, LedControl, MFRC522, SPI, RTClib, Wire, EEPROM`); }
      else if (m = /^\s*#\s*define\s+(\w+)(\(([^)]*)\))?\s*(.*)$/.exec(L)) macros.set(m[1], { args: m[2] ? m[3].split(',').map(s => s.trim()) : null, body: tok(m[4], ln) });
      continue;
    }
    if (cond.every(x => x)) out.push(...tok(L, ln));
  }
  const r = expand(out, new Set()), j = [];
  for (const t of r) { const p = j[j.length - 1]; if (t.k === 's' && p && p.k === 's') p.v += t.v; else j.push(t.k === 's' ? { ...t } : t); }
  return j;
}

function parseSketch(src) {
  const ts = lexSketch(src); let i = 0;
  const EOF = { k: 'eof', v: 'end of sketch', line: ts.length ? ts[ts.length - 1].line : 1 };
  const types = Object.assign(Object.create(null), TNAMES), structs = {};
  const pk = (n = 0) => ts[i + n] || EOF, is = (v, n = 0) => { const t = pk(n); return t.v === v && (t.k === 'p' || t.k === 'id'); };
  const eat = v => is(v) ? ts[i++] : null;
  const need = v => { if (is(v)) return ts[i++]; const prev = ts[i - 1] || EOF, t = pk(); cerr(v === ';' || v === ')' ? prev.line : t.line, t.k === 'eof' && v === '}' ? "A closing '}' is missing" : `Expected '${v}' ${v === ';' ? 'at the end of this line' : `before '${t.v}'`}`); };
  const ident = () => { const t = pk(); if (t.k !== 'id') cerr(t.line, `Expected a name but found '${t.v}'`); i++; return t.v; };
  const isType = (n = 0) => { const t = pk(n); return t.k === 'id' && (t.v in types || QUAL.has(t.v) || INTW.has(t.v) || t.v === 'auto' || t.v === 'struct'); };
  const ptype = () => {
    const q = { st: false, cn: false }, w = []; let t = null; const line = pk().line;
    for (; ;) {
      const x = pk(); if (x.k !== 'id') break;
      if (QUAL.has(x.v)) { if (x.v === 'static') q.st = true; if (x.v === 'const' || x.v === 'constexpr') q.cn = true; i++; continue; }
      if (!t && x.v === 'struct') { i++; continue; }
      if (!t && INTW.has(x.v)) { w.push(x.v); i++; continue; }
      if (!t && !w.length && (x.v in types || x.v === 'auto')) { t = x.v === 'auto' ? { k: 'auto' } : types[x.v]; i++; continue; }
      break;
    }
    if (w.length) {
      const u = w.includes('unsigned');
      t = w.includes('double') ? TY.float : w.includes('char') ? (u ? TY.u8 : w.includes('signed') ? TY.i8 : TY.char) : w.includes('long') ? (u ? TY.ulong : TY.long) : (u ? TY.uint : TY.int);
    }
    if (!t) cerr(line, `'${pk().v}' is not a known type`);
    while (is('*') || is('&') || is('const')) {
      const p = ts[i++];
      if (p.v === '*') t = t === TY.char ? TY.str : { k: 'a', of: t, n: null };
      else if (p.v === '&' && !q.cn && t.k !== 't' && t.k !== 'o') cerr(p.line, "References (&) to simple variables aren't supported here. Return the value instead");
    }
    return { t, ...q };
  };
  const BP = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
  const expr = () => { let a = asg(); while (is(',')) { const l = ts[i++].line; a = { e: 'comma', a, b: asg(), line: l }; } return a; };
  const asg = () => {
    const a = tern(), t = pk();
    if (t.k === 'p' && /^(=|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|<<=|>>=)$/.test(t.v)) { i++; return { e: 'as', op: t.v.slice(0, -1), l: a, r: is('{') ? ilist() : asg(), line: t.line }; }
    return a;
  };
  const tern = () => { const c = bin(1); if (!is('?')) return c; const l = ts[i++].line, a = asg(); need(':'); return { e: 'tern', c, a, b: asg(), line: l }; };
  const bin = p => { let a = un(); for (; ;) { const t = pk(), b = t.k === 'p' && BP[t.v]; if (!b || b < p) return a; i++; a = { e: 'bin', op: t.v, a, b: bin(b + 1), line: t.line }; } };
  const un = () => {
    const t = pk();
    if (t.k === 'p') {
      if (t.v === '++' || t.v === '--') { i++; return { e: 'inc', op: t.v[0], pre: true, l: un(), line: t.line }; }
      if ('-+!~'.includes(t.v)) { i++; return { e: 'un', op: t.v, a: un(), line: t.line }; }
      if (t.v === '&') { i++; return { e: 'addr', a: un(), line: t.line }; }
      if (t.v === '*') cerr(t.line, "Pointers aren't supported in this simulator");
      if (t.v === '(' && isType(1)) { i++; const ty = ptype().t; need(')'); return { e: 'cast', t: ty, args: [un()], line: t.line }; }
    }
    return post(prim());
  };
  const args = () => { need('('); const a = []; if (!is(')')) do a.push(asg()); while (eat(',')); need(')'); return a; };
  const prim = () => {
    const t = pk();
    if (t.k === 'n') { i++; return { e: 'num', v: t.v, t: t.t, line: t.line }; }
    if (t.k === 's') { i++; return { e: 'str', v: t.v, line: t.line }; }
    if (is('(')) { i++; const e = expr(); need(')'); return e; }
    if (is('sizeof')) { i++; need('('); const n = isType() ? { e: 'sizeof', t: ptype().t, line: t.line } : { e: 'sizeof', a: expr(), line: t.line }; need(')'); return n; }
    if (t.k === 'id' && t.v === 'Adafruit_NeoPixel' && is('::', 1)) { i += 2; return { e: 'id', v: 'NEO_' + ident(), line: t.line }; }
    if (t.k === 'id' && is('::', 1)) cerr(t.line, `'${t.v}::' isn't supported in this simulator`);
    if (t.k === 'id' && isType()) { const ty = ptype().t; return { e: 'cast', t: ty, args: args(), line: t.line }; }
    if (t.k === 'id') { i++; if (is('::') && !(t.v in types)) cerr(t.line, `'${t.v}::' isn't supported in this simulator`); return { e: 'id', v: t.v, line: t.line }; }
    cerr(t.line, `Unexpected '${t.v}'`);
  };
  const post = a => {
    for (; ;) {
      const t = pk();
      if (is('(')) a = { e: 'call', f: a, args: args(), line: t.line };
      else if (is('[')) { i++; const x = expr(); need(']'); a = { e: 'ix', a, x, line: t.line }; }
      else if (is('.') || is('->')) { i++; a = { e: 'mem', a, n: ident(), line: t.line }; }
      else if (is('++') || is('--')) { i++; a = { e: 'inc', op: t.v[0], pre: false, l: a, line: t.line }; }
      else return a;
    }
  };
  const ilist = () => { const line = need('{').line, v = []; while (!is('}')) { v.push(is('{') ? ilist() : asg()); if (!eat(',')) break; } need('}'); return { e: 'list', v, line }; };
  const declr = (q, name, line) => {
    const dims = []; while (eat('[')) { dims.push(is(']') ? null : tern()); need(']'); }
    const d = { s: 'decl', name, t: q.t, dims, st: q.st, cn: q.cn, line, init: null, ctor: null };
    if (eat('=')) d.init = is('{') ? ilist() : asg(); else if (is('{')) d.init = ilist(); else if (is('(')) d.ctor = args();
    return d;
  };
  const decls = () => { const q = ptype(), o = []; do { const line = pk().line; let t = q.t; if (o.length && eat('*')) t = q.t; o.push(declr({ ...q, t }, ident(), line)); } while (eat(',')); need(';'); return { s: 'decls', v: o }; };
  const block = () => { need('{'); const v = []; while (!is('}')) { if (pk().k === 'eof') need('}'); v.push(stmt()); } i++; return { s: 'block', v }; };
  const stmt = () => { const L = pk().line, s = stmt0(); s.L = L; return s; };
  const stmt0 = () => {
    const t = pk();
    if (is('{')) return block();
    if (eat(';')) return { s: 'nop' };
    if (t.k === 'id') switch (t.v) {
      case 'if': { i++; need('('); const c = expr(); need(')'); const a = stmt(); return { s: 'if', c, a, b: eat('else') ? stmt() : null }; }
      case 'while': { i++; need('('); const c = expr(); need(')'); return { s: 'while', c, a: stmt() }; }
      case 'do': { i++; const a = stmt(); need('while'); need('('); const c = expr(); need(')'); need(';'); return { s: 'do', c, a }; }
      case 'for': {
        i++; need('('); let a = null, c = null, n = null;
        if (isType()) a = decls(); else { if (!is(';')) a = { s: 'ex', e: expr() }; need(';'); }
        if (!is(';')) c = expr(); need(';'); if (!is(')')) n = expr(); need(')'); return { s: 'for', a, c, n, b: stmt() };
      }
      case 'switch': {
        i++; need('('); const c = expr(); need(')'); need('{'); const v = [];
        while (!is('}')) { if (pk().k === 'eof') need('}'); if (eat('case')) { const x = tern(); need(':'); v.push({ s: 'case', x }); } else if (is('default')) { i++; need(':'); v.push({ s: 'case', x: null }); } else v.push(stmt()); }
        i++; return { s: 'switch', c, v };
      }
      case 'break': case 'continue': i++; need(';'); return { s: t.v };
      case 'return': { i++; const e = is(';') ? null : expr(); need(';'); return { s: 'return', e, line: t.line }; }
      case 'goto': cerr(t.line, "'goto' isn't supported here");
      case 'else': cerr(t.line, "'else' without a matching 'if'");
    }
    if (isType() && !is('(', 1) && !is('::', 1)) return decls();
    const e = expr(); need(';'); return { s: 'ex', e };
  };
  const prog = { fns: [], globals: [], structs, enums: [] };
  while (pk().k !== 'eof') {
    if (eat(';')) continue;
    const t = pk();
    if (is('class') || is('template') || is('typedef') || is('using') || is('namespace')) cerr(t.line, `'${t.v}' isn't supported in this simulator`);
    if (is('enum')) {
      i++; eat('class'); if (pk().k === 'id') types[ident()] = TY.int; need('{'); let prev = null, off = 0;
      while (!is('}')) { const n = ident(); if (eat('=')) { prev = tern(); off = 0; } prog.enums.push({ n, base: prev, off: off++ }); if (!eat(',')) break; }
      need('}'); need(';'); continue;
    }
    if (is('struct') && is('{', 2)) {
      i++; const n = ident(); i++; const st = { k: 't', n, f: [] }; types[n] = st; structs[n] = st;
      while (!is('}')) st.f.push(...decls().v); i++; need(';'); continue;
    }
    if (!isType()) cerr(t.line, t.v === '}' ? "There is an extra '}' above or on this line" : `'${t.v}' can't be here. Code must go inside setup() or loop()`);
    const save = i, q = ptype(), line = pk().line, name = ident();
    if (is('(') && (is(')', 1) || isType(1))) {
      i++; const ps = [];
      if (is('void') && is(')', 1)) i++;
      if (!is(')')) do { const p = ptype(), l = pk().line, n = ident(); let ty = p.t; const dm = []; while (eat('[')) { dm.push(is(']') ? null : tern()); need(']'); } if (dm.length) ty = { k: 'a', of: ty, n: null, inner: dm.slice(1) }; ps.push({ n, t: ty, d: eat('=') ? tern() : null, line: l }); } while (eat(','));
      need(')'); if (eat(';')) continue;
      prog.fns.push({ n: name, r: q.t, ps, body: block(), line });
    } else { i = save; prog.globals.push(...decls().v); }
  }
  return prog;
}

function compileSketch(src, B0, debug) {
  const BRD = B0 && B0.a0 ? B0 : UNO_INFO;
  const P = parseSketch(src), I32 = TY.long, B = TY.bool, N = TY.int, FL = TY.float, S = TY.str, V = TY.void, U32 = TY.ulong;
  let scopes = [new Map()], temps = 0, uid = 0, curFn = null; const statics = [];
  const temp = () => 'T' + (temps++), isI = t => t.k === 'i', isNum = t => t.k === 'i' || t.k === 'f', isCA = t => t.k === 'a' && t.of.k === 'i' && t.of.b === 8;
  const find = n => { for (let j = scopes.length - 1; j >= 0; j--) if (scopes[j].has(n)) return scopes[j].get(n); return null; };
  const K = (v, t = N) => ({ c: v < 0 ? `(${v})` : String(v), t, v });
  const CONST = { HIGH: K(1), LOW: K(0), INPUT: K(0), OUTPUT: K(1), INPUT_PULLUP: K(2), LED_BUILTIN: K(BRD.led), true: K(1, B), false: K(0, B), PI: K(Math.PI, FL), HALF_PI: K(Math.PI / 2, FL), TWO_PI: K(Math.PI * 2, FL), DEG_TO_RAD: K(Math.PI / 180, FL), RAD_TO_DEG: K(180 / Math.PI, FL), DEC: K(10), HEX: K(16), OCT: K(8), BIN: K(2), LOW_: K(0), CHANGE: K(1), FALLING: K(2), RISING: K(3), LSBFIRST: K(0), MSBFIRST: K(1), NULL: K(0), SDA: K(BRD.sda), SCL: K(BRD.scl), NEO_GRB: K(82), NEO_RGB: K(6), NEO_GRBW: K(210), NEO_KHZ800: K(0), NEO_KHZ400: K(256), NO_KEY: K(0, TY.char), DHT11: K(11), DHT12: K(12), DHT21: K(21), DHT22: K(22), AM2301: K(21), SS: K(10), MOSI: K(BRD.spi ? BRD.spi[1] === 12 ? 11 : BRD.spi[2] : 11), MISO: K(BRD.spi ? BRD.spi[1] : 12), SCK: K(BRD.spi ? BRD.spi[0] : 13), ENABLE_LED_FEEDBACK: K(1), DISABLE_LED_FEEDBACK: K(0) };
  for (let a = 0; a < BRD.na; a++) CONST['A' + a] = K(BRD.a0 + a);
  const OBJ = { Serial: 'Serial', Wire: 'Wire', EEPROM: 'EEPROM', IrReceiver: 'IrReceiver', SPI: 'SPI' };
  const fits = (a, b) => a.b === 1 || (a.u ? b.b > a.b || (b.u && b.b >= a.b) : !b.u && b.b >= a.b);
  const wrap = (c, t) => t.k === 'f' ? `Math.fround(${c})` : t.b === 1 ? `+((${c})!=0)` : t.b === 8 ? (t.u ? `((${c})&255)` : `((${c})<<24>>24)`) : t.b === 16 ? (t.u ? `((${c})&65535)` : `((${c})<<16>>16)`) : t.u ? `((${c})>>>0)` : `((${c})|0)`;
  const tn = t => t.k === 's' ? 'text' : t.k === 'f' ? 'float' : t.k === 'v' ? 'nothing (void)' : t.k === 'a' ? 'an array' : t.k === 'i' ? 'a number' : t.n || t.k;
  const conv = (e, t, line) => {
    const f = e.t;
    if (t.k === 'auto') return e.c;
    if (f.k === 'v') cerr(line, "This function doesn't return a value, so it can't be used here");
    if (t.k === 'i') {
      if (f.k === 'i') return e.v !== undefined && fits(f, t) ? e.c : fits(f, t) ? e.c : wrap(e.c, t);
      if (f.k === 'f') return wrap(e.c, t);
      if (f.k === 's') cerr(line, "Text can't be used as a number. Try .toInt()");
    } else if (t.k === 'f') { if (f.k === 'i') return e.c; if (f.k === 'f') return e.v !== undefined ? String(Math.fround(e.v)) : e.c; }
    else if (t.k === 's') { if (f.k === 's' || isCA(f) || isNum(f)) return str(e); }
    else if (t.k === 'a' && f.k === 'a') return e.c;
    else if (t.k === 't' && f.k === 't' && t.n === f.n) return `({...${e.c}})`;
    else if (t.k === f.k && t.n === f.n) return e.c;
    cerr(line, `Can't use ${tn(f)} as ${tn(t)}`);
  };
  const str = (e, x) => { const t = e.t; return t.k === 's' ? e.c : isCA(t) ? `F.ca(${e.c})` : t.k === 'f' ? `F.f(${e.c},${x ? x.c : 2})` : t.k === 'i' ? (t.ch && !x ? `String.fromCharCode(${e.c}&255)` : x ? `F.i(${e.c},${x.c})` : `String(${e.c})`) : `""`; };
  const truth = (e, line) => { if (e.t.k === 'v') cerr(line, "A condition needs a value, but this function returns nothing"); return e.t.k === 's' ? `(${e.c})!==""` : e.t.k === 'o' ? '1' : e.c; };
  const common = (a, b) => { if (a.k === 'f' || b.k === 'f') return FL; const n = Math.max(16, a.b, b.b), u = (a.u && a.b === n) || (b.u && b.b === n); return n === 16 ? (u ? TY.uint : N) : u ? U32 : I32; };
  const arith = (op, a, b, line) => {
    const fx = a.fx || b.fx;
    if (op === '&&' || op === '||') return { c: `((${truth(a, line)})${op}(${truth(b, line)})?1:0)`, t: B, fx };
    const cmp = /^(==|!=|<|>|<=|>=)$/.test(op);
    if (a.t.k === 's' || b.t.k === 's' || isCA(a.t) || isCA(b.t)) {
      if (op === '+') return { c: `(${str(a)}+${str(b)})`, t: S, fx };
      if (cmp) return { c: `+(${str(a)}${op === '==' ? '===' : op === '!=' ? '!==' : op}${str(b)})`, t: B, fx };
      cerr(line, `Can't use '${op}' on text`);
    }
    if (!isNum(a.t) || !isNum(b.t)) cerr(line, `Can't use '${op}' with ${tn(!isNum(a.t) ? a.t : b.t)}`);
    if (op === '<<' || op === '>>') { if (a.t.k === 'f' || b.t.k === 'f') cerr(line, `'${op}' needs whole numbers`); const t = common(a.t, N); return { c: op === '<<' ? wrap(`${a.c}<<${b.c}`, t) : `(${a.c}${t.u ? '>>>' : '>>'}${b.c})`, t, fx }; }
    const t = common(a.t, b.t), x = conv(a, t, line), y = conv(b, t, line);
    if (cmp) return { c: `+(${x}${op}${y})`, t: B, fx };
    if (t.k === 'f') { if (!'+-*/'.includes(op)) cerr(line, `'${op}' needs whole numbers. Use fmod() for decimals`); return { c: `Math.fround(${x}${op}${y})`, t, fx }; }
    const c = op === '*' && t.b === 32 ? `Math.imul(${x},${y})` : op === '/' ? `I.div(${x},${y})` : op === '%' ? `I.mod(${x},${y})` : `${x}${op === '-' ? '- ' : op === '+' ? '+ ' : op}${y}`;
    return { c: wrap(c, t), t, fx };
  };
  const lval = n => {
    if (n.e === 'id') { const s = find(n.v); if (!s) cerr(n.line, CONST[n.v] ? `'${n.v}' is built in and can't be changed` : `'${n.v}' hasn't been declared. Check the spelling, or add e.g. int ${n.v};`); if (s.cn) cerr(n.line, `'${n.v}' is const, so it can't be changed`); if (s.fn) cerr(n.line, `'${n.v}' is a function`); return { g: s.js, t: s.t, pre: '' }; }
    if (n.e === 'ix') { const a = ex(n.a), x = ex(n.x); if (a.t.k === 's') { const l = lval(n.a); return { g: `F.at(${l.g},${x.c})`, t: TY.char, pre: '', set: v => `(${l.g}=F.sa(${l.g},${x.c},${v}))` }; } if (a.t.k !== 'a') cerr(n.line, "Only arrays can use [ ]"); const c = conv(x, I32, n.line); if (x.fx) { const T = temp(); return { g: `${a.c}[${T}]`, t: a.t.of, pre: `${T}=${c},` }; } return { g: `${a.c}[${c}]`, t: a.t.of, pre: '' }; }
    if (n.e === 'mem' && n.a.e === 'id' && n.a.v === 'IrReceiver' && n.n === 'decodedIRData') return { g: 'R.ird', t: IRD, pre: '' };
    if (n.e === 'mem') { const a = ex(n.a); if (a.t.k === 'o' && a.t.n === 'MFRC522' && n.n === 'uid') return { g: `${a.c}.uid`, t: UIDT, pre: '' }; if (a.t.k !== 't') cerr(n.line, `'.${n.n}' doesn't exist here`); const f = a.t.f.find(f => f.name === n.n); if (!f) cerr(n.line, `struct ${a.t.n} has no field '${n.n}'`); return { g: `${a.c}.$${n.n}`, t: dtype(f), pre: '' }; }
    cerr(n.line, "The left side can't be assigned to");
  };
  const put = (l, v) => l.set ? l.set(v) : `${l.g}=${v}`;
  const cval = n => { const e = ex(n); if (e.v !== undefined) return e.v; const v = Function('I', 'F', 'R', `try{return ${e.c.replace(/\$\w+/g, m => { const s = find(m.slice(1)); return s && s.cv !== undefined ? s.cv : 'NaN'; })}}catch(e){return NaN}`)(I_, F_, {}); if (typeof v !== 'number' || isNaN(v)) cerr(n.line, 'Array sizes and case labels must be constant numbers'); return v; };
  const dtype = d => { let t = d.t; for (let j = d.dims.length - 1; j >= 0; j--) t = { k: 'a', of: t, n: d.dims[j] ? cval(d.dims[j]) : null }; return t; };
  const size = t => t.k === 'i' ? Math.max(1, t.b >> 3) : t.k === 'f' ? 4 : t.k === 's' ? 2 : t.k === 'a' ? (t.n || 0) * size(t.of) : t.k === 't' ? t.f.reduce((s, f) => s + size(dtype(f)), 0) : 1;
  const dflt = t => t.k === 's' ? '""' : t.k === 'a' ? `F.arr(${t.n || 0},()=>${dflt(t.of)})` : t.k === 't' ? `({${t.f.map(f => `$${f.name}:${f.init ? init(dtype(f), f.init, f.line) : dflt(dtype(f))}`).join(',')}})` : t.k === 'o' ? `R.make("${t.n}",[])` : '0';
  const init = (t, n, line) => {
    if (n.e !== 'list') { if (t.k === 'a' && isCA(t) && n.e === 'str') { t.n = t.n ?? n.v.length + 1; return `F.fc(${JSON.stringify(n.v)},${t.n})`; } if (t.k === 'a') cerr(line, "Arrays need a list, like {1, 2, 3}"); return conv(ex(n), t, line); }
    if (t.k === 'a') { t.n = t.n ?? n.v.length; if (n.v.length > t.n) cerr(line, `Too many values: this array holds ${t.n}`); const v = n.v.map(x => init(t.of.k === 'a' ? t.of : t.of, x, line)); while (v.length < t.n && t.n < 64) v.push(dflt(t.of)); return v.length < t.n ? `F.pad([${v}],${t.n},()=>${dflt(t.of)})` : `[${v}]`; }
    if (t.k === 't') return `({${t.f.map((f, j) => `$${f.name}:${n.v[j] ? init(dtype(f), n.v[j], line) : dflt(dtype(f))}`).join(',')}})`;
    return n.v[0] ? init(t, n.v[0], line) : dflt(t);
  };
  const M = (r, a, f, o = {}) => ({ r, a, f, ...o }), pure = (n, k = 1) => M(FL, Array(k).fill(FL), (...x) => `Math.fround(Math.${n}(${x}))`), chr = f => M(B, [N], x => `F.cc(${x},"${f}")`);
  const BI = {
    pinMode: M(V, [N, N], (p, m) => `R.pinMode(${p},${m})`), digitalWrite: M(V, [N, N], (p, v) => `R.dw(${p},${v})`), digitalRead: M(N, [N], p => `R.dr(${p})`),
    analogRead: M(N, [N], p => `R.ar(${p})`), analogWrite: M(V, [N, N], (p, v) => `R.aw(${p},${v})`), analogReference: M(V, [N], () => '0'),
    delay: M(V, [U32], x => `(yield* R.delay(${x}*1000))`), delayMicroseconds: M(V, [TY.uint], x => `(yield* R.delay(${x}))`), millis: M(U32, [], () => 'R.ms()'), micros: M(U32, [], () => 'R.us()'),
    tone: M(V, [N, TY.uint, U32], (p, f, d) => `R.tone(${p},${f},${d || 0})`, { min: 2 }), noTone: M(V, [N], p => `R.noTone(${p})`),
    pulseIn: M(U32, [N, N, U32], (p, v, t) => `(yield* R.pulseIn(${p},${v},${t || 1000000}))`, { min: 2 }), shiftOut: M(V, [N, N, N, TY.u8], (a, b, c, d) => `R.shiftOut(${a},${b},${c},${d})`),
    map: M(I32, [I32, I32, I32, I32, I32], (...a) => `I.map(${a})`), random: M(I32, [I32, I32], (a, b) => b === undefined ? `I.rnd(0,${a})` : `I.rnd(${a},${b})`, { min: 1 }), randomSeed: M(V, [U32], () => '0'),
    sqrt: pure('sqrt'), sin: pure('sin'), cos: pure('cos'), tan: pure('tan'), asin: pure('asin'), acos: pure('acos'), atan: pure('atan'), exp: pure('exp'), log: pure('log'), log10: pure('log10'), floor: pure('floor'), ceil: pure('ceil'), fabs: pure('abs'), atan2: pure('atan2', 2), pow: pure('pow', 2),
    round: M(I32, [FL], x => `(F.rnd(${x})|0)`), fmod: M(FL, [FL, FL], (a, b) => `(${a}%${b})`), isnan: M(B, [FL], x => `+isNaN(${x})`),
    bit: M(I32, [N], b => `(1<<${b})`), bitRead: M(N, [I32, N], (x, b) => `((${x}>>>${b})&1)`), lowByte: M(TY.u8, [I32], x => `(${x}&255)`), highByte: M(TY.u8, [I32], x => `((${x}>>>8)&255)`),
    digitalPinToInterrupt: M(N, [N], x => x), detachInterrupt: M(V, [N], p => `R.detach(${p})`), interrupts: M(V, [], () => '0'), noInterrupts: M(V, [], () => '0'),
    strlen: M(N, [S], s => `(${s}).length`), strcmp: M(N, [S, S], (a, b) => `F.cmp(${a},${b})`), atoi: M(N, [S], s => `F.int(${s})`), atof: M(FL, [S], s => `F.flt(${s})`), F: M(S, [S], s => s),
    isDigit: chr('0-9'), isAlpha: chr('A-Za-z'), isAlphaNumeric: chr('A-Za-z0-9'), isSpace: chr('\\\\s'), isdigit: chr('0-9'), isalpha: chr('A-Za-z'), toupper: M(TY.char, [TY.char], c => `F.up(${c})`), tolower: M(TY.char, [TY.char], c => `F.lo(${c})`)
  };
  BI.toUpperCase = BI.toupper; BI.toLowerCase = BI.tolower;
  const plural = n => `${n} value${n === 1 ? '' : 's'}`;
  const callM = (m, as, name, line) => { const lo = m.min ?? m.a.length; if (as.length < lo || as.length > m.a.length) cerr(line, `${name}() needs ${lo === m.a.length ? plural(lo) : `${lo} to ${m.a.length} values`}, but got ${as.length}`); return { c: m.f(...as.map((a, j) => conv(a, m.a[j], line))), t: m.r, fx: true }; };
  const SER = {
    begin: M(V, [U32], b => `R.serBegin(${b})`), end: M(V, [], () => '0'), available: M(N, [], () => 'R.rx.length'), read: M(N, [], () => 'R.serRead()'), peek: M(N, [], () => '(R.rx.length?R.rx.charCodeAt(0):-1)'), flush: M(V, [], () => '0'), setTimeout: M(V, [U32], () => '0'),
    readString: M(S, [], () => '(yield* R.serStr(null))'), readStringUntil: M(S, [TY.char], c => `(yield* R.serStr(${c}))`), parseInt: M(I32, [], () => '(yield* R.serNum(0))'), parseFloat: M(FL, [], () => '(yield* R.serNum(1))')
  };
  const SRV = { attach: M(V, [N, N, N], (p) => `.attach(${p})`, { min: 1 }), write: M(V, [N], a => `.write(${a})`), writeMicroseconds: M(V, [N], a => `.us(${a})`), read: M(N, [], () => '.read()'), detach: M(V, [], () => '.detach()'), attached: M(B, [], () => '.attached()') };
  const LCD = { init: M(V, [], () => '.init()'), begin: M(V, [N, N], () => '.init()', { min: 0 }), backlight: M(V, [], () => '.light(1)'), noBacklight: M(V, [], () => '.light(0)'), setBacklight: M(V, [N], v => `.light(${v})`), clear: M(V, [], () => '.clear()'), home: M(V, [], () => '.cur(0,0)'), setCursor: M(V, [N, N], (a, b) => `.cur(${a},${b})`), display: M(V, [], () => '.on(1)'), noDisplay: M(V, [], () => '.on(0)'), cursor: M(V, [], () => '.nop()'), noCursor: M(V, [], () => '.nop()'), blink: M(V, [], () => '.nop()'), noBlink: M(V, [], () => '.nop()'), scrollDisplayLeft: M(V, [], () => '.scroll(-1)'), scrollDisplayRight: M(V, [], () => '.scroll(1)'), write: M(V, [TY.u8], c => `.put(String.fromCharCode(${c}))`) };
  const LCDP = { ...LCD, begin: M(V, [N, N, N], (a, b) => `.begin(${a},${b})`, { min: 0 }) };
  const KPD = { getKey: M(TY.char, [], () => '.getKey()'), waitForKey: M(TY.char, [], () => '.wait()', { y: 1 }), setDebounceTime: M(V, [N], () => '.nop()'), setHoldTime: M(V, [N], () => '.nop()') };
  const NEO = { begin: M(V, [], () => '.nop()'), show: M(V, [], () => '.show()'), clear: M(V, [], () => '.clear()'), setBrightness: M(V, [TY.u8], a => `.bright(${a})`), getBrightness: M(TY.u8, [], () => '.br'), numPixels: M(TY.uint, [], () => '.n'), setPin: M(V, [N], a => `.setPin(${a})`), setPixelColor: M(V, [TY.uint, U32, TY.u8, TY.u8, TY.u8], (n, r, g, b) => g === undefined ? `.set(${n},${r})` : `.set(${n},I.rgb(${r},${g},${b}))`, { min: 2 }), getPixelColor: M(U32, [TY.uint], a => `.get(${a})`), fill: M(V, [U32, TY.uint, TY.uint], (c, a, b) => `.fill(${c || 0},${a || 0},${b || 0})`, { min: 0 }), Color: M(U32, [TY.u8, TY.u8, TY.u8, TY.u8], (r, g, b) => `.color(${r},${g},${b})`, { min: 3 }), ColorHSV: M(U32, [TY.uint, TY.u8, TY.u8], (h, s, v) => `.hsv(${h},${s ?? 255},${v ?? 255})`, { min: 1 }), gamma32: M(U32, [U32], c => `.gamma(${c})`), gamma8: M(TY.u8, [TY.u8], c => `.gamma(${c})`) };
  const IRR = { enableIRIn: M(V, [], () => '.nop()'), begin: M(V, [N, N], (p) => `.begin(${p})`, { min: 1 }), resume: M(V, [], () => '.resume()'), start: M(V, [], () => '.nop()') };
  const STP = { setSpeed: M(V, [I32], a => `.speed(${a})`), step: M(V, [N], a => `.step(${a})`, { y: 1 }) };
  const DHTM = { begin: M(V, [], () => '.nop()'), readTemperature: M(FL, [B, B], f => `.temp(${f || 0})`, { min: 0 }), readHumidity: M(FL, [B], () => '.hum()', { min: 0 }), computeHeatIndex: M(FL, [FL, FL, B], (t, h, f) => `.heat(${t},${h},${f ?? 1})`, { min: 2 }), convertCtoF: M(FL, [FL], t => `.c2f(${t})`), convertFtoC: M(FL, [FL], t => `.f2c(${t})`) };
  const LCT = { shutdown: M(V, [N, B], (a, b) => `.send(12,${b}?0:1)`), setIntensity: M(V, [N, N], (a, b) => `.send(10,${b})`), setScanLimit: M(V, [N, N], (a, b) => `.send(11,${b})`), clearDisplay: M(V, [N], () => '.clear()'), setLed: M(V, [N, N, N, B], (a, r, c, v) => `.led(${r},${c},${v})`), setRow: M(V, [N, N, TY.u8], (a, r, v) => `.row(${r},${v})`), setColumn: M(V, [N, N, TY.u8], (a, c, v) => `.col(${c},${v})`), getDeviceCount: M(N, [], () => '.n') };
  const RFD = { PCD_Init: M(V, [], () => '.nop()'), PCD_DumpVersionToSerial: M(V, [], () => '.ver()'), PICC_IsNewCardPresent: M(B, [], () => '.present()'), PICC_ReadCardSerial: M(B, [], () => '.read()'), PICC_HaltA: M(V, [], () => '.halt()'), PCD_StopCrypto1: M(V, [], () => '.nop()') };
  const DTM = TNAMES.DateTime, RTCM = { begin: M(B, [], () => '.ok()'), isrunning: M(B, [], () => '.ok()'), lostPower: M(B, [], () => '.lost()'), adjust: M(V, [DTM], d => `.adjust(${d})`), now: M(DTM, [], () => '.now()'), getTemperature: M(FL, [], () => '.temp()') };
  const DTF = Object.fromEntries([['year', TY.uint], ['month', TY.u8], ['day', TY.u8], ['hour', TY.u8], ['minute', TY.u8], ['second', TY.u8], ['dayOfTheWeek', TY.u8], ['unixtime', U32]].map(([k, t]) => [k, M(t, [], () => `.${k}`)]));
  const LIBM = { Stepper: ['Stepper', STP], DHT: ['DHT', DHTM], LedControl: ['LedControl', LCT], MFRC522: ['MFRC522', RFD], RTC: ['The clock', RTCM], DateTime: ['DateTime', DTF], Servo: ['Servo', SRV], LCD: ['The LCD', LCD], LCDP: ['The LCD', LCDP], Keypad: ['Keypad', KPD], NeoPixel: ['Adafruit_NeoPixel', NEO], IRrecv: ['IRrecv', IRR] };
  const STRM = {
    length: M(N, [], s => `${s}.length`), charAt: M(TY.char, [N], (s, i) => `F.at(${s},${i})`), substring: M(S, [N, N], (s, a, b) => b === undefined ? `${s}.substring(${a})` : `${s}.substring(${a},${b})`, { min: 1 }), indexOf: M(N, [S, N], (s, a, b) => `${s}.indexOf(${a},${b || 0})`, { min: 1 }), lastIndexOf: M(N, [S], (s, a) => `${s}.lastIndexOf(${a})`),
    toInt: M(I32, [], s => `F.int(${s})`), toFloat: M(FL, [], s => `F.flt(${s})`), equals: M(B, [S], (s, a) => `+(${s}===${a})`), equalsIgnoreCase: M(B, [S], (s, a) => `+(${s}.toLowerCase()===${a}.toLowerCase())`), compareTo: M(N, [S], (s, a) => `F.cmp(${s},${a})`), startsWith: M(B, [S], (s, a) => `+${s}.startsWith(${a})`), endsWith: M(B, [S], (s, a) => `+${s}.endsWith(${a})`), c_str: M(S, [], s => s)
  };
  const STRX = { trim: M(V, [], s => `${s}.trim()`), toUpperCase: M(V, [], s => `${s}.toUpperCase()`), toLowerCase: M(V, [], s => `${s}.toLowerCase()`), replace: M(V, [S, S], (s, a, b) => `${s}.split(${a}).join(${b})`), concat: M(V, [S], (s, a) => `(${s}+${a})`), remove: M(V, [N, N], (s, a, b) => `F.rm(${s},${a},${b})`, { min: 1 }), setCharAt: M(V, [N, TY.char], (s, a, b) => `F.sa(${s},${a},${b})`), reserve: M(V, [N], s => s) };
  const prt = (as, line, nm) => { if (as.length > 2) cerr(line, `${nm}() takes one value at a time. Join text with + or use several print() lines`); if (!as.length) return '""'; if (as[0].t.k === 'v') cerr(line, "This function doesn't return anything to print"); if (as[0].t.k === 'a' && !isCA(as[0].t)) cerr(line, "Print array items one at a time, e.g. values[0]"); return str(as[0], as[1]); };
  const method = n => {
    const o = n.f.a, nm = n.f.n, line = n.line, as = n.args.map(ex);
    const bad = w => cerr(line, `${w} has no function called '${nm}'`);
    if (o.e === 'id' && OBJ[o.v] && !find(o.v)) {
      if (o.v === 'Serial') { if (nm === 'print' || nm === 'println') return { c: `R.ser(${prt(as, line, nm)}${nm === 'println' ? '+"\\n"' : ''})`, t: V, fx: true }; if (nm === 'write') return { c: `R.ser(${as[0].t.k === 'i' ? `String.fromCharCode(${as[0].c}&255)` : str(as[0])})`, t: V, fx: true }; return SER[nm] ? callM(SER[nm], as, `Serial.${nm}`, line) : bad('Serial'); }
      if (o.v === 'IrReceiver') { if (nm === 'decode') return { c: 'R.irx.decode(null)', t: B, fx: true }; if (nm === 'printIRResultShort') return { c: 'R.ser("Protocol=NEC Command=0x"+R.ird.$command.toString(16).toUpperCase()+"\\n")', t: V, fx: true }; if (!IRR[nm]) bad('IrReceiver'); const r = callM(IRR[nm], as, nm, line); r.c = 'R.irx' + r.c; return r; }
      if (o.v === 'SPI') return { c: '0', t: V };
      if (o.v === 'Wire') { if (nm === 'write') return { c: `R.wr(${as[0].t.k === 'i' ? as[0].c : str(as[0])})`, t: N, fx: true }; const W = { begin: M(V, [N], () => '0', { min: 0 }), setClock: M(V, [U32], () => '0'), beginTransmission: M(V, [N], a => `R.wbegin(${a})`), endTransmission: M(TY.u8, [B], () => 'R.wend()', { min: 0 }), requestFrom: M(TY.u8, [N, N, B], (a, n) => `R.wreq(${a},${n})`, { min: 2 }), available: M(N, [], () => 'R.wrx.length'), read: M(N, [], () => '(R.wrx.length?R.wrx.shift():-1)') }; return W[nm] ? callM(W[nm], as, `Wire.${nm}`, line) : bad('Wire'); }
      const E = { read: M(TY.u8, [N], a => `(R.ee[${a}]??255)`), write: M(V, [N, TY.u8], (a, v) => `(R.ee[${a}]=${v})`), update: M(V, [N, TY.u8], (a, v) => `(R.ee[${a}]=${v})`), length: M(N, [], () => '1024') }; return E[nm] ? callM(E[nm], as, `EEPROM.${nm}`, line) : bad('EEPROM');
    }
    const b = ex(o);
    if (b.t.k === 'o') { const [who, T] = LIBM[b.t.n], lcd = b.t.n === 'LCD' || b.t.n === 'LCDP'; if (lcd && (nm === 'print' || nm === 'println')) return { c: `${b.c}.put(${prt(as, line, nm)})`, t: V, fx: true }; if (lcd && nm === 'createChar') return { c: `${b.c}.glyph(${as[0].c},${as[1].c})`, t: V, fx: true }; if (b.t.n === 'IRrecv' && nm === 'decode') return { c: `${b.c}.decode(${as[0] ? as[0].c : 'null'})`, t: B, fx: true }; if (!T[nm]) bad(who); const r = callM(T[nm], as, nm, line); r.c = T[nm].y ? `(yield* ${b.c}${r.c})` : b.c + r.c; return r; }
    if (b.t.k === 's' || isCA(b.t)) {
      if (STRM[nm]) { const m = STRM[nm]; return callM({ ...m, f: (...a) => m.f(`(${str(b)})`, ...a) }, as, nm, line); }
      if (STRX[nm]) { const l = lval(o), m = STRX[nm], r = callM({ ...m, f: (...a) => m.f(l.g, ...a) }, as, nm, line); r.c = `(${l.pre}${put(l, r.c)})`; return r; }
      bad('String');
    }
    cerr(line, `'.${nm}()' can't be used here`);
  };
  const call = n => {
    if (n.f.e === 'mem') return method(n);
    if (n.f.e !== 'id') cerr(n.line, "This can't be called as a function");
    const nm = n.f.v, line = n.line, s = find(nm);
    if (s && s.fn) {
      const f = s.fn, lo = f.ps.filter(p => !p.d).length, as = n.args.map(ex);
      if (as.length < lo || as.length > f.ps.length) cerr(line, `${nm}() needs ${plural(f.ps.length)}, but got ${as.length}`);
      return { c: `(yield* $${nm}(${f.ps.map((p, j) => as[j] ? conv(as[j], p.t, line) : init(p.t, p.d, line))}))`, t: f.r, fx: true };
    }
    if (s) cerr(line, `'${nm}' is a variable, not a function`);
    if (nm === 'yield') return { c: '0', t: V };
    if (nm === 'makeKeymap') return ex(n.args[0]);
    if (nm === 'NEO_Color') { const a = n.args.map(ex); return { c: `I.rgb(${a.slice(0, 3).map(x => x.c)})`, t: U32 }; }
    if (nm === 'attachInterrupt') { const p = ex(n.args[0]), f = n.args[1] && ex(n.args[1]), m = n.args[2] ? ex(n.args[2]) : K(1); if (!f || f.t.k !== 'fn') cerr(line, 'attachInterrupt needs a function name as its second value'); return { c: `R.attach(${p.c},${f.c},${m.c})`, t: V, fx: true }; }
    if (nm === 'bitWrite' || nm === 'bitSet' || nm === 'bitClear') { const l = lval(n.args[0]), b = ex(n.args[1]).c, v = nm === 'bitWrite' ? truth(ex(n.args[2])) : nm === 'bitSet' ? '1' : '0'; return { c: `(${l.pre}${put(l, wrap(`${v}?${l.g}|(1<<${b}):${l.g}&~(1<<${b})`, l.t))})`, t: l.t, fx: true }; }
    if (nm === 'sprintf' || nm === 'snprintf') { const as = n.args.map(ex), k = nm === 'sprintf' ? 1 : 2; if (!isCA(as[0].t)) cerr(line, `${nm}() needs a char array first, e.g. char buf[20];`); return { c: `F.spf(${as[0].c},${str(as[k])},[${as.slice(k + 1).map(a => a.t.k === 'f' ? 'null' : a.t.k === 'i' ? a.c : str(a))}])`, t: N, fx: true }; }
    if (nm === 'dtostrf') { const as = n.args.map(ex); return { c: `F.put(${as[3].c},F.f(${as[0].c},${as[2].c}).padStart(${as[1].c}))`, t: V, fx: true }; }
    if (nm === 'strcpy' || nm === 'strcat') { const as = n.args.map(ex); return { c: `F.put(${as[0].c},${nm === 'strcat' ? `F.ca(${as[0].c})+` : ''}${str(as[1])})`, t: V, fx: true }; }
    if (nm === 'min' || nm === 'max' || nm === 'constrain' || nm === 'abs' || nm === 'sq') {
      const as = n.args.map(ex), k = { min: 2, max: 2, constrain: 3, abs: 1, sq: 1 }[nm]; if (as.length !== k) cerr(line, `${nm}() needs ${plural(k)}, but got ${as.length}`);
      const t = as.reduce((t, a) => { if (!isNum(a.t)) cerr(line, `${nm}() needs numbers`); return common(t, a.t); }, as[0].t), c = as.map(a => conv(a, t, line)), fx = as.some(a => a.fx);
      return { c: nm === 'constrain' ? `I.con(${c})` : nm === 'sq' ? wrap(`I.sq(${c})`, t) : `Math.${nm}(${c})`, t, fx };
    }
    if (BI[nm]) return callM(BI[nm], n.args.map(ex), nm, line);
    const near = Object.keys(BI).concat(P.fns.map(f => f.n)).find(k => k.toLowerCase() === nm.toLowerCase());
    cerr(line, near ? `'${nm}' should be '${near}' (capital letters matter)` : `There's no function called '${nm}'`);
  };
  function ex(n) {
    switch (n.e) {
      case 'num': return { c: String(n.v), t: n.t, v: n.v };
      case 'str': return { c: JSON.stringify(n.v), t: S };
      case 'id': {
        const s = find(n.v); if (s) return s.fn ? { c: '$' + n.v, t: { k: 'fn' } } : { c: s.js, t: s.t };
        if (CONST[n.v]) return { ...CONST[n.v] }; if (OBJ[n.v]) return { c: '1', t: { k: 'o', n: n.v } };
        let m; if (m = /^B([01]{1,8})$/.exec(n.v)) return K(parseInt(m[1], 2), TY.u8);
        const near = Object.keys(CONST).find(k => k.toLowerCase() === n.v.toLowerCase()) || [...scopes.flatMap(s => [...s.keys()])].find(k => k.toLowerCase() === n.v.toLowerCase());
        cerr(n.line, near ? `'${n.v}' should be '${near}' (capital letters matter)` : `'${n.v}' hasn't been declared. Check the spelling`);
      }
      case 'addr': { const a = ex(n.a); if (a.t.k !== 't') cerr(n.line, "Pointers aren't supported in this simulator"); return a; }
      case 'comma': { const a = ex(n.a), b = ex(n.b); return { c: `(${a.c},${b.c})`, t: b.t, fx: true }; }
      case 'tern': { const c = truth(ex(n.c), n.line), a = ex(n.a), b = ex(n.b), t = a.t.k === 's' || b.t.k === 's' ? S : isNum(a.t) && isNum(b.t) ? (a.t === b.t ? a.t : common(a.t, b.t)) : a.t; return { c: `(${c}?${conv(a, t, n.line)}:${conv(b, t, n.line)})`, t, fx: true }; }
      case 'bin': return arith(n.op, ex(n.a), ex(n.b), n.line);
      case 'un': {
        const a = ex(n.a); if (n.op === '!') return { c: `+!(${truth(a, n.line)})`, t: B, fx: a.fx }; if (!isNum(a.t)) cerr(n.line, `'${n.op}' needs a number`);
        const t = a.t.k === 'f' ? FL : common(a.t, N); if (n.op === '+') return { ...a, t }; if (n.op === '-' && a.v !== undefined) return K(-a.v, t); return { c: n.op === '-' && t.k === 'f' ? `(-${a.c})` : wrap(`${n.op}${a.c}`, t), t, fx: a.fx };
      }
      case 'cast': { if (n.t.k === 'o') return { c: `R.make("${n.t.n}",[${n.args.map(a => ex(a)).map(a => a.t.k === 's' ? str(a) : a.c)}])`, t: n.t, fx: true }; if (n.t.k === 's') { const a = n.args.map(ex); return { c: a.length ? str(a[0], a[1]) : '""', t: S, fx: a.some(x => x.fx) }; } if (n.args.length !== 1) cerr(n.line, 'A conversion takes one value'); const a = ex(n.args[0]); return { c: conv(a, n.t, n.line), t: n.t, fx: a.fx }; }
      case 'sizeof': { const t = n.t || ex(n.a).t; return K(size(t), TY.uint); }
      case 'ix': { const a = ex(n.a), x = ex(n.x); if (a.t.k === 's') return { c: `F.at(${a.c},${x.c})`, t: TY.char, fx: x.fx }; if (a.t.k !== 'a') cerr(n.line, 'Only arrays can use [ ]'); return { c: isNum(a.t.of) ? `F.g(${a.c},${conv(x, I32, n.line)},${n.line})` : `${a.c}[${x.c}]`, t: a.t.of, fx: a.fx || x.fx }; }
      case 'mem': { const l = lval(n); return { c: l.g, t: l.t }; }
      case 'as': {
        const l = lval(n.l); if (l.t.k === 'a') cerr(n.line, "Arrays can't be copied with =. Copy the items one by one");
        if (!n.op) return { c: `(${l.pre}${put(l, n.r.e === 'list' ? init(l.t, n.r, n.line) : conv(ex(n.r), l.t, n.line))})`, t: l.t, fx: true };
        return { c: `(${l.pre}${put(l, conv(arith(n.op, { c: l.g, t: l.t }, ex(n.r), n.line), l.t, n.line))})`, t: l.t, fx: true };
      }
      case 'inc': { const l = lval(n.l); if (!isNum(l.t)) cerr(n.line, `'${n.op}${n.op}' needs a number`); if (n.pre) return { c: `(${l.pre}${put(l, wrap(`${l.g}${n.op} 1`, l.t))})`, t: l.t, fx: true }; const T = temp(); return { c: `(${l.pre}${T}=${l.g},${put(l, wrap(`${T}${n.op} 1`, l.t))},${T})`, t: l.t, fx: true }; }
      case 'call': return call(n);
      case 'list': cerr(n.line, "A { } list can't be used here");
    }
  }
  const declare = (d, glob) => {
    const sc = scopes[scopes.length - 1]; if (sc.has(d.name)) cerr(d.line, `'${d.name}' is declared twice`);
    let t = dtype(d); if (t.k === 'v') cerr(d.line, "A variable can't be void");
    if (t.k === 'a' && t.n === null && !d.init) cerr(d.line, `Give '${d.name}' a size, e.g. ${d.name}[10]`);
    if (t.k === 'a' && t.of.k === 'a') t = { ...t, of: { ...t.of } };
    let c, cv; if (t.k === 'auto') { const e = ex(d.init); t = e.t; c = e.c; } else if (t.k === 'o' && d.init && d.init.e !== 'cast' && d.init.e !== 'list') c = conv(ex(d.init), t, d.line); else if (t.k === 'o') { const a = d.ctor || (d.init && d.init.e === 'cast' && d.init.t.n === t.n ? d.init.args : d.init && d.init.e === 'list' ? d.init.v : []); const lo = { LCD: 3, LCDP: 6, Keypad: 5, NeoPixel: 2, IRrecv: 1, Stepper: 5, DHT: 2, LedControl: 4, MFRC522: 2 }[t.n] || 0; if (a.length < lo) cerr(d.line, `'${d.name}' needs ${lo} setup values, but got ${a.length}`); c = `R.make("${t.n}",[${a.map(a => ex(a).c)}])`; } else if (d.ctor) c = conv(ex(d.ctor[0]), t, d.line); else c = d.init ? init(t, d.init, d.line) : dflt(t);
    if (d.cn && isNum(t) && d.init) { try { cv = cval(d.init); if (t.k === 'i') cv = Function(`return ${wrap(cv, t)}`)(); } catch (e) { } }
    const js = d.st && !glob ? `$${d.name}_s${uid++}` : '$' + d.name;
    sc.set(d.name, { t, js, cn: d.cn && t.k !== 'a', cv });
    if (d.st && !glob) { statics.push(`let ${js}=${c.replace(/yield\*/g, '')};`); return ''; }
    return `let ${js}=${c};`;
  };
  const scoped = f => { scopes.push(new Map()); try { return f(); } finally { scopes.pop(); } };
  const body = s => `{${s.s === 'block' ? st(s, true) : scoped(() => st(s))}}`;
  const watch = () => { const m = new Map(); for (const sc of scopes) for (const [k, v] of sc) if (!v.fn && !(v.cn && !v.js.startsWith('$')) && v.t.k !== 'o') m.set(k, v); return `()=>[${[...m].map(([k, v]) => `[${JSON.stringify(k)},${v.t.k === 't' ? `JSON.stringify(${v.js})` : isCA(v.t) ? `F.ca(${v.js})` : v.t.ch ? `String.fromCharCode(${v.js})` : v.js}]`)}]`; };
  const st = (s, bare) => { const pre = debug && s.L && !/^(block|nop|case)$/.test(s.s) ? `if(R.db(${s.L}))yield* R.hit(${s.L},${watch()});` : ''; return pre + st0(s, bare); };
  function st0(s, bare) {
    switch (s.s) {
      case 'nop': return ';';
      case 'block': { const c = scoped(() => s.v.map(x => st(x)).join('\n')); return bare ? c : `{${c}}`; }
      case 'decls': return s.v.map(d => declare(d)).join('');
      case 'ex': return ex(s.e).c + ';';
      case 'if': return `if(${truth(ex(s.c))})${body(s.a)}${s.b ? `else ${body(s.b)}` : ''}`;
      case 'while': return `while(${truth(ex(s.c))}){if(R.tk())yield;${body(s.a)}}`;
      case 'do': return `do{if(R.tk())yield;${body(s.a)}}while(${truth(ex(s.c))});`;
      case 'for': return scoped(() => { const a = s.a ? st0(s.a) : ''; return `{${a}for(;${s.c ? truth(ex(s.c)) : ''};${s.n ? ex(s.n).c : ''}){if(R.tk())yield;${body(s.b)}}}`; });
      case 'switch': return scoped(() => `switch(${ex(s.c).c}){${s.v.map(x => x.s === 'case' ? (x.x ? `case ${cval(x.x)}:` : 'default:') : st(x)).join('\n')}}`);
      case 'break': return 'break;'; case 'continue': return 'continue;';
      case 'return': { if (!s.e) return 'return;'; const e = ex(s.e); if (curFn.r.k === 'v') { return `${e.c};return;`; } return `return ${conv(e, curFn.r, s.line)};`; }
    }
  }
  const G = scopes[0];
  for (const e of P.enums) { const v = (e.base ? cval(e.base) : 0) + e.off; G.set(e.n, { t: N, js: String(v), cn: true, cv: v }); }
  for (const f of P.fns) { if (G.has(f.n)) cerr(f.line, `'${f.n}' is defined twice`); if (BI[f.n]) delete BI[f.n]; G.set(f.n, { fn: f, t: { k: 'fn' }, js: '$' + f.n }); }
  for (const need of ['setup', 'loop']) if (!P.fns.some(f => f.n === need)) cerr(1, `Your sketch needs a void ${need}() function`);
  const gl = P.globals.map(d => declare(d, true)).join('\n');
  const fns = P.fns.map(f => { curFn = f; return scoped(() => { for (const p of f.ps) { let t = p.t; if (t.inner && t.inner.length) t = { k: 'a', n: null, of: t.inner.reduceRight((o, d) => ({ k: 'a', of: o, n: cval(d) }), t.of) }; p.t = t; scopes[scopes.length - 1].set(p.n, { t, js: '$' + p.n }); } const t0 = temps, b = st(f.body, true), ts = []; for (let j = t0; j < temps; j++) ts.push('T' + j); return `function* $${f.n}(${f.ps.map(p => '$' + p.n)}){${ts.length ? `let ${ts};` : ''}if(R.tk())yield;\n${b}\n${f.r.k === 'i' || f.r.k === 'f' ? 'return 0;' : ''}}`; }); }).join('\n');
  const all = []; for (let j = 0; j < temps; j++) all.push('T' + j);
  const js = `return function*(){${all.length ? `let ${all};` : ''}${gl}\n${statics.join('')}\n${fns}\nyield* $setup();for(;;){yield* $loop();if(R.tk())yield;}}`;
  return { js, make: R => new Function('R', 'F', 'I', js)(R, F_, I_) };
}

const I_ = {
  rgb: (r, g, b) => ((r & 255) << 16 | (g & 255) << 8 | (b & 255)) >>> 0,
  div: (a, b) => b === 0 ? -1 : Math.trunc(a / b), mod: (a, b) => b === 0 ? a : a % b, sq: x => x * x, con: (x, a, b) => x < a ? a : x > b ? b : x,
  map: (x, a, b, c, d) => b === a ? -1 : (Math.trunc(Math.imul(x - a, d - c) / (b - a)) + c) | 0, rnd: (a, b) => b <= a ? a : a + Math.floor(Math.random() * (b - a))
};
const F_ = {
  warn: null, f: (x, d) => isNaN(x) ? 'nan' : !isFinite(x) ? 'inf' : Math.abs(x) > 4294967040 ? 'ovf' : x.toFixed(d), i: (x, b) => b === 10 ? String(x) : (x < 0 ? x >>> 0 : x).toString(b).toUpperCase(), ca: a => { let s = ''; for (const c of a) { if (!c) break; s += String.fromCharCode(c & 255); } return s; },
  fc: (s, n) => Array.from({ length: n }, (_, i) => i < s.length ? s.charCodeAt(i) : 0), arr: (n, f) => Array.from({ length: n }, f), pad: (a, n, f) => { while (a.length < n) a.push(f()); return a; },
  at: (s, i) => i >= 0 && i < s.length ? s.charCodeAt(i) : 0, sa: (s, i, c) => i >= 0 && i < s.length ? s.slice(0, i) + String.fromCharCode(c) + s.slice(i + 1) : s, rm: (s, a, b) => s.slice(0, a) + (b === undefined ? '' : s.slice(a + b)),
  g: (a, i, line) => { const v = a[i]; if (v === undefined) { F_.warn && F_.warn(`Line ${line}: item ${i} is outside the array, which has items 0 to ${a.length - 1}.`); return 0; } return v; },
  int: s => { const m = /^\s*[-+]?\d+/.exec(s); return m ? parseInt(m[0], 10) | 0 : 0; }, flt: s => { const v = parseFloat(s); return isNaN(v) ? 0 : Math.fround(v); }, cmp: (a, b) => a < b ? -1 : a > b ? 1 : 0, cc: (c, r) => +new RegExp(`[${r}]`).test(String.fromCharCode(c)), up: c => c >= 97 && c <= 122 ? c - 32 : c, lo: c => c >= 65 && c <= 90 ? c + 32 : c, rnd: x => x < 0 ? -Math.round(-x) : Math.round(x),
  put: (a, s) => { for (let i = 0; i < a.length; i++) a[i] = i < s.length ? s.charCodeAt(i) : 0; return s.length; },
  spf: (buf, f, as) => { let k = 0; const s = f.replace(/%([-0+ ]*)(\d*)(?:\.(\d+))?(?:l|h)*([diuxXcsfeg%])/g, (m, fl, w, p, c) => { if (c === '%') return '%'; const a = as[k++]; let r = c === 'c' ? String.fromCharCode(a) : c === 's' ? String(a).slice(0, p ? +p : undefined) : c === 'x' ? (a >>> 0).toString(16) : c === 'X' ? (a >>> 0).toString(16).toUpperCase() : 'feg'.includes(c) ? '?' : String(a); if (fl.includes('+') && a >= 0 && c === 'd') r = '+' + r; w = +w || 0; return fl.includes('-') ? r.padEnd(w) : fl.includes('0') ? (r[0] === '-' ? '-' + r.slice(1).padStart(w - 1, '0') : r.padStart(w, '0')) : r.padStart(w); }); return F_.put(buf, s); }
};
if (typeof module !== 'undefined') Object.assign(globalThis, { compileSketch, F_, I_ });
