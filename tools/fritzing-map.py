"""Builds src/fzmap.js: how TrayTable parts match Fritzing's own parts, with pin positions measured from Fritzing's drawings.
Needs Fritzing's part library installed and Playwright: python3 tools/fritzing-map.py [/usr/share/fritzing/parts]"""
import sys, os, re, json, glob, xml.etree.ElementTree as E
from playwright.sync_api import sync_playwright
LIB = sys.argv[1] if len(sys.argv) > 1 else '/usr/share/fritzing/parts'
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = lambda *n: ['connector%d' % i for i in n]
arduino = lambda **x: ('names', x)
# our part type: (Fritzing module id, {our pin: connector}), or names to match by label
N = lambda s: s.split()
def dip(pins, n): return dict(zip(pins, C(*range(n))))
MAP = {
 'uno': ('arduino_Uno_Rev3(fix)', {**{f'A{i}': f'connector{i}' for i in range(6)}, **{str(8 + i): f'connector{51 + i}' for i in range(6)}, 'GND1': 'connector57', 'AREF': 'connector58', 'SDA': 'connector59', 'SCL': 'connector60', **{str(i): f'connector{61 + i}' for i in range(8)}, **dict(zip(N('IOREF RESET 3V3 5V GND GND2 VIN'), C(*range(84, 91))))}),
 'leo': ('Arduino_Leonardo_Rev3(fix)', {**{str(i): f'connector{76 + i}' for i in range(8)}, **dict(zip(N('IOREF RESET 3V3 5V GND GND2 VIN'), C(*range(85, 92)))), **{f'A{i}': f'connector{92 + i}' for i in range(6)}, **{str(8 + i): f'connector{98 + i}' for i in range(6)}, **dict(zip(N('GND1 AREF SDA SCL'), C(104, 105, 106, 107)))}),
 'mega': ('Arduino_MEGA_2560-Rev3(fix)', {**{f'A{8 + i}': f'connector{i}' for i in range(8)}, **{f'A{i}': f'connector{8 + i}' for i in range(8)}, **{str(21 - i): f'connector{46 + i}' for i in range(8)}, **dict(zip(N('SCL SDA AREF GND1'), C(234, 235, 236, 237))), **{str(13 - i): f'connector{238 + i}' for i in range(6)}, **dict(zip(N('IOREF RESET 3V3 5V GND GND2 VIN'), C(*range(255, 262)))), **{str(i): f'connector{262 + i}' for i in range(8)}, '5V1': 'connector343', '5V2': 'connector344', **{str(22 + i): f'connector{345 + i}' for i in range(32)}, 'GND3': 'connector377', 'GND4': 'connector378'}),
 'nano': ('Arduino Nano3(fix)', {**dict(zip(N('1 0 RESET1 GND1 2 3 4 5 6 7 8 9 10 11 12 VIN GND RESET 5V A7 A6 A5 A4 A3 A2 A1 A0 AREF 3V3 13'), C(*range(16, 46))))}),
 'micro': ('Arduino_Micro_Rev03(fix)', {**dict(zip(N('16 17 1 0 RESET1 GND1 2 3 4 5 6 7 8 9 10 11 12 15 14 VIN GND RESET 5V'), C(*range(47, 70)))), **dict(zip(N('A5 A4 A3 A2 A1 A0 AREF 3V3 13'), C(*range(72, 81))))}),
 't85': ('91c6fc103d5e4575e7164fa1230d1621', dip(N('5 3 4 GND 0 1 2 VCC'), 8)),
 'r': ('ResistorModuleID', dip('12', 2)), 'cap': ('SmallElectrolyticCapacitorModuleID', {'-': 'connector0', '+': 'connector1'}),
 'ccap': ('100milCeramicCapacitorModuleID', dip('12', 2)), 'ind': ('56bed03878064b8286b71d5240035138InductorModuleID', dip('12', 2)),
 'dio': ('3254CBFC44diode', {'-': 'connector0', '+': 'connector1'}), 'zen': ('xc307sadf951b6bdd0d67c0d2ad67eabZenerDiodeModuleID', {'-': 'connector0', '+': 'connector1'}),
 'npn': ('NPN-to92-ebc', dip('EBC', 3)), 'pnp': ('2244EBEC21e', dip('EBC', 3)), 'nmos': ('1001ABDC04', dip('GDS', 3)), 'pmos': ('1001ABDC27', dip('GDS', 3)),
 'reg': ('1238DBDC00-voltage-reg_7805', dip(N('IN GND OUT'), 3)), 'led': ('5mmColorLEDModuleID', dip('-+', 2)), 'rgb': ('d4d5af9700923b8a114f57961f29a8a0', dip('R-GB', 4)),
 'btn': ('20A9BBEE34_ST', None), 'sw': ('1238DBDC00-toggle-switch', dip('LCR', 3)), 'pot': ('alps-starter-pot9mm', dip('1W2', 3)),
 'bat': ('77c36646df552e9fe72f360837f556ccleg', dip('-+', 2)), 'aa': ('1000AFDF10011leg', dip('-+', 2)),
 'lcdp': ('LCD-GDM1602K', dip(N('VSS VDD V0 RS RW E D0 D1 D2 D3 D4 D5 D6 D7 A K'), 16)), 'servo': ('3234DBDC80leg', {'-': 'connector0', '+': 'connector1', 'SIG': 'connector2'}),
 'mot': ('1000FADF10011leg', dip('+-', 2)), 'sonar': ('hc-sr0489a24442a28f4051a3a8757dd4825d87', dip(N('VCC TRIG ECHO GND'), 4)),
 'tmp': ('TMP36_THT', dip('+O-', 3)), 'ldr': ('2010BBCD20113', dip('12', 2)), 'thr': ('2012BCEC1FBThermistorModuleID', dip('12', 2)), 'tilt': ('d206ca0d70364191f0b3fd30d5e53c5d', dip('12', 2)),
 'buz': ('8abf6496b5d466c7a1893c17a296a676', dip('+-', 2)), 'fsr': ('fa3e296736059e8c25d88ac262af999a', dip('12', 2)), 'fuse': ('fuse_with_handler_cff5', dip('12', 2)),
 'opto': ('1001AAACOptocoupler_fix', dip(N('A K NC E C B'), 6)), 'c555': ('1001AAAB555Timer', dip(N('GND TRIG OUT RESET CTRL THR DIS VCC'), 8)),
 'c595': ('1a7828b6466fac9fd042221e931124c4', dip(["QB", "QC", "QD", "QE", "QF", "QG", "QH", "GND", "QH'", "SRCLR", "SRCLK", "RCLK", "OE", "SER", "QA", "VCC"], 16)),
 'l293': ('RevEd_L293D', dip(N('EN12 1A 1Y GND GND_2 2Y 2A VCC2 EN34 3A 3Y GND_3 GND_4 4Y 4A VCC1'), 16)),
 'dips8': ('SparkFun-Electromechanical-SW_DIP-8-', {**{f'{i + 1}a': f'connector{15 - i}' for i in range(8)}, **{f'{i + 1}b': f'connector{i}' for i in range(8)}}),
}
mods = {}
rep = {}
for f in glob.glob(LIB + '/core/*.fzp') + glob.glob(LIB + '/obsolete/*.fzp'):
    try: r = E.parse(f).getroot()
    except Exception: continue
    mods.setdefault(r.get('moduleId'), (f, r))
    if r.get('replacedby'): rep[r.get('moduleId')] = r.get('replacedby')
    for v in r.iter('version'):
        if v.get('replacedby'): rep[r.get('moduleId')] = v.get('replacedby')
pr = lambda r: {p.get('name').lower(): (p.text or '') for p in r.iter('property')}
def inch(s, ill):
    m = re.match(r'\s*([\d.]+)\s*([a-z%]*)', s or ''); v = float(m.group(1)); u = m.group(2)
    return v if u == 'in' else v / 25.4 if u == 'mm' else v / 2.54 if u == 'cm' else v / 72 if u == 'pt' or ill else v / 90
def measure(pg, mid):
    f, r = mods[mid]; lay = r.find('.//views/breadboardView/layers'); img = lay.get('image'); layer = lay.find('layer').get('layerId')
    path = next(p for p in (f'{LIB}/svg/core/{img}', f'{LIB}/svg/contrib/{img}', f'{LIB}/svg/obsolete/{img}') if os.path.exists(p)); s = open(path, encoding='utf8', errors='replace').read()
    ill = 'Illustrator' in s[:2000]; a = re.search(r'<svg[^>]*>', s, re.S).group(0); at = lambda k: (re.search(r'[\s]' + k + r'\s*=\s*["\']([^"\']*)', a) or [None, None])[1]
    vb = at('viewBox'); wi, hi = inch(at('width'), ill), inch(at('height'), ill)
    pins = []
    for c in r.iter('connector'):
        p = c.find('.//breadboardView/p')
        if p is not None: pins.append((c.get('id'), c.get('name') or '', p.get('svgId'), p.get('terminalId'), p.get('legId')))
    body = re.sub(r'<\?xml.*?\?>|<!DOCTYPE.*?(\[.*?\]\s*)?>', '', s, flags=re.S)
    res = pg.evaluate("""([svg,pins])=>{document.body.innerHTML='<div id=q>'+svg+'</div>';const v=document.querySelector('#q svg');v.style.cssText='';v.setAttribute('width','1000');v.removeAttribute('height');const vb=v.viewBox.baseVal,has=v.hasAttribute('viewBox');const M=v.getScreenCTM().inverse();
      const at=(e,x,y)=>{const m=M.multiply(e.getScreenCTM());return [m.a*x+m.c*y+m.e-(has?vb.x:0),m.b*x+m.d*y+m.f-(has?vb.y:0)]};const o={vb:has?[vb.width,vb.height]:null,p:{}};
      const find=i=>i&&v.querySelector('[id="'+CSS.escape(i).replace(/\\\\/g,'\\\\\\\\')+'"]')||(i&&[...v.querySelectorAll('[id]')].find(e=>e.id===i));
      for(const [id,n,s,t,l] of pins){const e=find(t)||find(s);if(!e)continue;const b=e.getBBox();const c=at(e,b.x+b.width/2,b.y+b.height/2);let g=null;const L=find(l);if(L&&L.getTotalLength){const n=L.getTotalLength(),p=L.getPointAtLength(0),q=L.getPointAtLength(n);g=[at(L,p.x,p.y),at(L,q.x,q.y)]}o.p[id]=[c,g]}return o}""", [body, pins])
    W, H = res['vb'] or (wi * 90, hi * 90); k = wi * 90 / W; out = {}
    for i, (c, g) in res['p'].items():
        c = [round(c[0] * k, 2), round(c[1] * k, 2)]
        if g:
            g = [[round(p[0] * k, 2), round(p[1] * k, 2)] for p in g]; d = [abs(p[0] - c[0]) + abs(p[1] - c[1]) for p in g]; base, end = (g[0], g[1]) if d[0] < d[1] else (g[1], g[0]); out[i] = base + end
        else: out[i] = c
    return dict(f=os.path.basename(f), layer=layer, pins=out, names={p[0]: p[1] for p in pins}, size=[round(wi * 90, 1), round(hi * 90, 1)])
ours = json.loads(os.popen(f"""node -e "for(const f of ['icons','parts','art'])require('{HERE}/src/'+f+'.js');const o={{}};for(const k in PARTS)o[k]=PARTS[k].pins.map(p=>[p.k,p.x,p.y]);console.log(JSON.stringify(o))" """).read())
rot = lambda x, y, r: [(x, y), (-y, x), (-x, -y), (y, -x)][r]
FZ, bad = {}, []
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page()
    def fit(t, mid, cm):
        m = measure(pg, mid); P = {k: (x * 9, y * 9) for k, x, y in ours[t]}; ks = [k for k in cm if k in P and cm[k] in m['pins']]; tip = lambda k: m['pins'][cm[k]][-2:]; best = None
        for r in range(4):
            q = {k: rot(*tip(k), r) for k in ks}; dx = sum(P[k][0] - q[k][0] for k in ks) / len(ks); dy = sum(P[k][1] - q[k][1] for k in ks) / len(ks); e = max(max(abs(q[k][0] + dx - P[k][0]), abs(q[k][1] + dy - P[k][1])) for k in ks)
            if best is None or e < best[0] - .5: best = (e, r, round(dx, 2), round(dy, 2))
        return m, ks, best
    for t, (mid, cm) in MAP.items():
        if cm is None:  # push button: find the pin order that lands on ours
            import itertools; got = min((fit(t, mid, dict(zip(['1a', '2a', '1b', '2b'], C(*o)))) + (dict(zip(['1a', '2a', '1b', '2b'], C(*o))),) for o in [(0, 3, 1, 2), (0, 2, 1, 3), (1, 2, 0, 3), (1, 3, 0, 2), (3, 0, 2, 1), (2, 0, 3, 1), (2, 1, 3, 0), (3, 1, 2, 0)]), key=lambda z: z[2][0]); m, ks, best, cm = got
        else: m, ks, best = fit(t, mid, cm)
        miss = [k for k, *_ in ours[t] if k not in ks]
        legs = all(len(m['pins'][cm[k]]) == 4 for k in ks)
        print(f'{t:6} {mid[:40]:40} off by {best[0]:6.1f} turn {best[1]} {"legs" if legs else "    "} missing {miss}')
        FZ[t] = dict(id=mid, f=m['f'], l=m['layer'], r=best[1], o=best[2:4], p={k: [cm[k]] + m['pins'][cm[k]] for k in ks}, z=m['size']); 
        if best[0] > 2 and not legs: FZ[t]['x'] = 1
    # breadboards, matched by position because their rows are lettered the other way up
    BB = {'bb': '13f88e58b86d08d73d112f0fb05e6968', 'bbf': 'Breadboard-RSR03MB102-ModuleID', 'bbm': 'MiniBreadboardModuleID'}
    for t, mid in BB.items():
        m = measure(pg, mid); pins = m['pins']; pid = lambda c, L: f'pin{c}{L}' if 'pin1A' in pins else f'{L}{c}'; g = lambda i: re.match(r'pin(\d+)([A-Z])$', i) or (lambda q: q and {1: q[2], 2: q[1]})(re.match(r'([A-J])(\d+)$', i)); ys = {}
        for i, q in pins.items():
            if g(i): ys.setdefault(g(i)[2], []).append(q[1])
        rows = sorted(ys, key=lambda k: ys[k][0]); mine = (['t-', 't+'] if t != 'bbm' else []) + list('abcdefghij') + (['b-', 'b+'] if t != 'bbm' else []); assert len(rows) == len(mine), (t, rows)
        to = dict(zip(mine, rows)); cols = {}; 
        for i in pins:
            if g(i): cols.setdefault(g(i)[2], []).append(int(g(i)[1]))
        dx = {c: pins[pid(c, to["a"])][0] for c in cols[to['a']]}; first_ = dict(to)
        a1 = pins[pid(1, to["a"])]; o1 = next((x, y) for k, x, y in ours[t] if k == 'a1')
        print(t, m['layer'], m['size'], to, {k: len(v) for k, v in cols.items()}, 'columns run', 'left to right' if dx[2] > dx[1] else 'RIGHT TO LEFT')
        rail = {r: sorted((round(pins[pid(c, to[r])][0], 1), c) for c in cols[to[r]]) for r in mine if len(r) == 2}
        FZ[t] = dict(id=mid, f=m['f'], l=m['layer'], r=0, o=[round(o1[0] * 9 - a1[0], 2), round(o1[1] * 9 - a1[1], 2)], z=m['size'], bb=to, y={r: round(pins[pid(cols[to[r]][0], to[r])][1], 2) for r in mine}, x1=round(a1[0], 2), rail={r: [c for _, c in v] for r, v in rail.items()}, rx={r: [x for x, _ in v] for r, v in rail.items()})
    # other Fritzing parts we can read as one of ours: {module id: [our type, {our pin: [connector, x, y]}, turn, offset]}
    AL = {}
    def alias(mid, t, cm):
        if mid in AL or any(v['id'] == mid for v in FZ.values()): return
        try: m, ks, best = fit(t, mid, cm)
        except Exception: return
        if len(ks) < len(cm): return
        AL[mid] = [t, {k: [cm[k]] + m['pins'][cm[k]][-2:] for k in ks}, best[1], [best[2], best[3]]]
    core = {v['id']: t for t, v in FZ.items() if 'p' in v}; same = {'arduino_Uno_Rev3': 'uno', 'ArduinoUnoR3': 'uno', 'Arduino Nano3': 'nano', 'Arduino_MEGA_2560-Rev3': 'mega', 'Arduino_Micro_Rev03': 'micro', 'Arduino_Leonardo_Rev3': 'leo'}
    def conv(t): return {k: v[0] for k, v in FZ[t]['p'].items()}
    for mid in sorted(mods):  # older versions of parts we already match
        t, k, n = same.get(mid), mid, 0
        while not t and k in rep and n < 9: k = rep[k]; n += 1; t = core.get(k)
        if t and mid not in core: alias(mid, t, conv(t))
    X = [('20A9BBEE34_ST_pressed', 'btn', None), ('20A9BBasdfEEasdf34_ST', 'btn', None), ('74f3591ccbd4ba20730577a93d0aeda9', 'rgb', {'R': 'connector0', '-': 'connector1', 'B': 'connector2', 'G': 'connector3'}), ('LM35_THT', 'tmp', None), ('1000ABDD10011', 'fsr', None), ('a4f38a10-dd92-11dd-a3e2-001f5b3a17a4', 'l293', None), ('1238DBdfgDC00-vofdghfhjaer', 'reg', None), ('1238DBDC00', 'npn', {'B': 'connector0', 'C': 'connector1', 'E': 'connector2'}), ('1237DBDC00', 'pnp', {'B': 'connector0', 'C': 'connector1', 'E': 'connector2'}), ('multimeter_v_dc_1', 'met', {'-': 'connector0', '+': 'connector1'}), ('multimeter_c_dc_1', 'met', {'-': 'connector0', '+': 'connector2'}), ('gear-motor_2', 'gmot', dip('+-', 2)), ('S1133', 'pd', dip('-+', 2)), ('SparkFun-Electromechanical-MOTOR-10MM', 'vib', dip('+-', 2)), ('1238DBDC00-toggle-switch_pressed', 'sw', None), ('3234DBDC00PotentiometerModuleID', 'pot', None), ('423120090505_2', None, None)]
    for mid, t, cm in X:
        if t and mid in mods: alias(mid, t, cm or conv(t))
    for mid in ['20A9BBEE34_ST-2leadbutton-horizon', '20A9BBEE34_ST-2leadbutton-horizon_pressed', '33b94ebdb1ef4e7cf0f8425956cfca60']:
        if mid in mods: alias(mid, 'btn', {'1a': 'connector0', '2a': 'connector1'})
    for mid, (f, r) in sorted(mods.items()):
        p = pr(r); fam = p.get('family', '').lower(); t = (r.findtext('title') or '').lower(); cs = [(c.get('id'), (c.get('name') or '').strip()) for c in r.iter('connector')]; n = len(cs); nm = {b.lower(): a for a, b in cs}
        if fam == 'resistor' and n == 2: alias(mid, 'r', dip('12', 2))
        elif fam == 'led' and n == 2 and 'cathode' in nm and 'anode' in nm: alias(mid, 'led', {'-': nm['cathode'], '+': nm['anode']})
        elif 'capacitor' in fam and n == 2: alias(mid, *(('cap', {'-': nm['-'], '+': nm['+']}) if '-' in nm and '+' in nm else ('ccap', dip('12', 2))))
        elif 'inductor' in fam and n == 2: alias(mid, 'ind', dip('12', 2))
        elif fam == 'diode' and n == 2 and 'cathode' in nm: alias(mid, 'zen' if 'zener' in (t + p.get('type', '').lower()) else 'dio', {'-': nm['cathode'], '+': nm['anode']})
        elif fam == 'bipolar transistor' and n == 3 and all(k in nm for k in 'ebc'): alias(mid, 'pnp' if 'pnp' in t or 'PNP' in p.get('type', '') else 'npn', {k.upper(): nm[k] for k in 'ebc'})
        elif 'potentiometer' in fam and n == 3 and 'wiper' in nm: alias(mid, 'pot', {'1': nm.get('leg1'), 'W': nm['wiper'], '2': nm.get('leg2')})
        elif 'arduino' in (fam + t) and re.search(r'uno|duemilanove|diecimila|nano|mega 2560|mega \(r|leonardo|\bmicro\b', t) and 'shield' not in t and 'pcb' not in t:
            bd = 'nano' if 'nano' in t else 'mega' if 'mega' in t else 'leo' if 'leonardo' in t else 'micro' if 'micro' in t.replace('microc', '') else 'uno'; cm = {}; have = {k for k, *_ in ours[bd]}; cnt = {}
            for a, nmx in cs:
                u = nmx.upper().replace('3.3V', '3V3').replace('+', ''); g = re.match(r'D?(\d{1,2})(?=$|\W)', u) or None; k = g.group(1) if g else None
                if not k: q = re.match(r'(A\d{1,2}|GND|5V|3V3|VIN|AREF|RESET|IOREF)(?=$|\W)', u); k = q.group(1) if q else None
                if k and 'ICSP' not in u:
                    cnt[k] = cnt.get(k, 0) + 1
                    for kk in [k] + [k + str(i) for i in range(1, 5)]:
                        if kk in have and kk not in cm: cm[kk] = a; break
            if len(cm) > 18: alias(mid, bd, cm)
        elif fam == 'battery' and n == 2 and '-' in nm: alias(mid, 'bat' if '9' in p.get('voltage', '') else 'aa', {'-': nm['-'], '+': nm['+']})
    b.close()
js = '/* Built by tools/fritzing-map.py. Pin positions are measured from the Fritzing parts library, CC BY-SA 3.0. Units: 1/90 inch, as Fritzing uses. */\nconst FZM = ' + json.dumps(FZ, separators=(',', ':'), ensure_ascii=False) + ';\nconst FZA = ' + json.dumps(AL, separators=(',', ':'), ensure_ascii=False) + ";\nif (typeof module !== 'undefined') Object.assign(globalThis, { FZM, FZA });\n"
open(HERE + '/src/fzmap.js', 'w').write(js); print(len(AL), 'aliases', len(js) // 1024, 'KB')
