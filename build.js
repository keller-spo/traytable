// Bundles src/ into one file that works by itself. No dependencies: node build.js
const fs = require('fs'), path = require('path'), read = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const js = ['lang.js', 'icons.js', 'parts.js', 'art.js', 'fzmap.js', 'help.js', 'examples.js', 'sim.js', 'route.js', 'fritz.js', 'wires.js', 'ui.js'].map(read).join('\n').replace(/<\/script/g, '<\\/script');
const page = read('app.html').replace('/*CSS*/', () => read('style.css')).replace('/*JS*/', () => js);
fs.writeFileSync(path.join(__dirname, 'TrayTable.html'), page.replace('<!--PWA-->\n', ''));
// index.html is for hosting it as a web page: installable, and described for search engines
const NAME = 'TrayTable: free offline alternative to Tinkercad Circuits', ABOUT = 'Build Arduino circuits on a breadboard, write the code and simulate it in your browser, with no internet and no account. Free and open source.';
const PWA = `<link rel="manifest" href="manifest.webmanifest">
<meta property="og:type" content="website"><meta property="og:title" content="${NAME}"><meta property="og:description" content="${ABOUT}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'TrayTable', description: ABOUT, applicationCategory: 'EducationalApplication', operatingSystem: 'Windows, macOS, Linux, Android', isAccessibleForFree: true, license: 'https://opensource.org/license/mit', keywords: 'Tinkercad offline, Tinkercad alternative, Arduino simulator, circuit simulator' })}</script>`;
fs.writeFileSync(path.join(__dirname, 'index.html'), page.replace('<!--PWA-->', () => PWA).replace(/<title>.*?<\/title>/, `<title>${NAME}</title>`).replace(/(<meta name="description" content=")[^"]*/, `$1${ABOUT}`));
const v = require('crypto').createHash('sha1').update(page).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(__dirname, 'sw.js'), `const C = 'traytable-${v}', F = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('traytable-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
`);
console.log('Built TrayTable.html and index.html,', Math.round(page.length / 1024), 'KB');
