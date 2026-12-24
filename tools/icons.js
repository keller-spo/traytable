// Turns the CC BY-SA drawings in icons/ into src/icons.js: node tools/icons.js
// "drop" and "keep" are element numbers in document order, starting at 0. See icons/CREDITS.txt.
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'icons');
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const EDIT = {
  'resistor': { drop: [0, 13, 14], sub: [['#8A3D06', '{{c}}'], ['#AD9F4E', '{{d}}'], ['<path fill="#C40808" d="M17.32 1.15h2.57v7.69h-2.57zM14.76', '<path fill="{{b}}" d="M17.32 1.15h2.57v7.69h-2.57z"/><path fill="{{a}}" d="M14.76']] },
  'led-red': { drop: [0, 1], sub: [['#E60000', '{{c}}']] },
  'led-rgb': { drop: [0, 1] },
  'diode': { drop: [0], sub: [['fill="#1A1A1A"', 'fill="{{b}}"'], ['fill="#FFF" d="M9.78 0', 'fill="{{s}}" d="M9.78 0']] },
  'inductor': { drop: [0] },
  'transistor-npn': { drop: [0, 1] }, 'transistor-pnp': { drop: [0, 1] }, 'temperature-sensor-tmp36': { drop: [0, 1, 9, 10] },
  'mosfet-n': { drop: [0] }, 'mosfet-p': { drop: [0] }, 'voltage-regulator-5v': { drop: [0, 1, 17] },
  'capacitor-ceramic': { drop: [0, 1] }, 'capacitor-electrolytic': { drop: [0, 1] },
  'pushbutton': { drop: [0, 1, 10, 13], sub: [['<circle cx="12.28"', '<circle class="cap" cx="12.28"'], ['#735348', '#3a3f45']] },
  'slide-switch': { drop: [0, 1, 8, 9] },
  'servo': { drop: [0, 1, 2, 3, 11, 12, 13, 17], sub: [['fill="#333"', 'fill="#2f73bd"'], ['fill="#999"', 'fill="#68a0da"'], ['fill="#666"', 'fill="#215a99"'], ['<path d="M11.21', '<path fill="#17406f" d="M11.21'], ['<path d="m11.21', '<path fill="#17406f" d="m11.21']] },
  'relay': { drop: [3] },
  'photodiode': { drop: [0] }, 'photoresistor': { drop: [0, 1] }, 'piezo': { drop: [0, 1, 2, 3, 4] },
  'pir-sensor': { keep: [9, 10, ...range(14, 19)] },
  'tilt-sensor': { keep: [...range(2, 7), ...range(9, 12)] },
  'dc-motor': { drop: [0, 21, 22, 23] },
  'force-sensor': { sub: [['v1475.27H214.83', 'v475.27H214.83'], ['v1562.02h60', 'v562.02h60'], ['V2185h60V623', 'V1185h60V623'], ['M270.19 2045', 'M270.19 1045'], ['zm99.61 0h60v140', 'zm99.61 0h60v140'], ['M270.19 2133.38h60V2185', 'M270.19 1133.38h60V1185'], ['M283.5 2153.52', 'M283.5 1153.52'], ['M383.52 2153.52', 'M383.52 1153.52']] },
  'fuse': { drop: [0, 6] },
  'solar-panel': { drop: [0, 1, 8, 9, 10, 11] },
  'gas-sensor': { drop: [0] },
  'battery-9v': { drop: [0, 1, 2, 25, 34, 35, 52] }, 'battery-aa': { drop: [0, 1, 2, 32, 33] },
  'lcd-16x2': { drop: [6, 7, 14, 16] }, 'lcd-glass': { from: 'lcd-16x2', keep: [0, 5, 7, 14, 16] },
  'potentiometer': { drop: [33, 46, 47, 66] },
  'multimeter': { drop: [7] }, 'oscilloscope': { drop: range(10, 19) }, 'function-generator': {},
  'ultrasonic-sensor': {},
  'soil-moisture-sensor': { keep: [0, 1, 6, 7, ...range(9, 17), ...range(19, 34)] }
};
function parse(s) { const re = /<(\/?)([\w:-]+)([^>]*?)(\/?)>|([^<]+)/g; let m, root = { kids: [] }, st = [root]; while (m = re.exec(s)) { const top = st[st.length - 1]; if (m[5] !== undefined) { if (m[5].trim()) top.kids.push({ text: m[5] }); continue; } if (m[1]) { st.pop(); continue; } const e = { tag: m[2], at: m[3], kids: [] }; top.kids.push(e); if (!m[4]) st.push(e); } return root.kids.find(k => k.tag === 'svg'); }
const out = {};
for (const [name, o] of Object.entries(EDIT)) {
  const svg = parse(fs.readFileSync(path.join(dir, (o.from || name) + '.svg'), 'utf8').replace(/<\?xml.*?\?>|<!--.*?-->|<!DOCTYPE.*?>/gs, '')); let n = 0;
  const walk = e => { if (e.text) return e.text; const i = n++, body = e.kids.map(walk).join(''); if (e.tag === 'g' && !e.at.trim() && body) return !o.keep || body ? `<g>${body}</g>` : ''; if (o.keep ? !o.keep.includes(i) && !(e.tag === 'g' && body) : (o.drop || []).includes(i)) return ''; if (e.tag === 'path' && /fill="none"/.test(e.at) && !/stroke=/.test(e.at) && !o.stroked) return ''; return `<${e.tag}${e.at}${body ? `>${body}</${e.tag}>` : '/>'}`; };
  let s = svg.kids.map(walk).join('').replace(/<g><\/g>/g, '');
  for (const [a, b] of o.sub || []) { if (!s.includes(a)) throw Error(`${name}: "${a}" not found`); s = s.split(a).join(b); }
  const keep = (svg.at.match(/\b(fill|fill-rule|clip-rule)="[^"]*"/g) || []).join(' '); if (keep) s = `<g ${keep}>${s}</g>`;
  out[name] = s;
}
const js = `/* Component drawings from the Fritzing parts library (https://github.com/fritzing/fritzing-parts), CC BY-SA 3.0:
   https://creativecommons.org/licenses/by-sa/3.0/ Adapted for TrayTable: split up, recoloured and animated.
   Built by tools/icons.js from icons/. These drawings stay under CC BY-SA 3.0; the rest of the app is MIT. */
const ICONS = {\n${Object.entries(out).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v).replace(/\\"/g, '"').replace(/^"|"$/g, "'")}`).join(',\n')}\n};\nif (typeof module !== 'undefined') globalThis.ICONS = ICONS;\n`;
fs.writeFileSync(path.join(__dirname, '..', 'src', 'icons.js'), js); console.log('src/icons.js', Math.round(js.length / 1024), 'KB');
