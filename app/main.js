// TrayTable desktop app: one window around the same offline page, with real Open and Save boxes.
const { app, BrowserWindow, Menu, dialog, ipcMain, shell } = require('electron'), fs = require('fs'), path = require('path');
const PAGE = path.join(__dirname, 'TrayTable.html'), OK = new Set(), KIND = /\.(fzz|fz|json|ino|pde|txt)$/i; let win = null, waiting = null, up = false;
if (process.env.TRAYTABLE_DATA) app.setPath('userData', process.env.TRAYTABLE_DATA);
for (const f of ['disable-component-update', 'disable-background-networking', 'disable-domain-reliability', 'no-pings']) app.commandLine.appendSwitch(f);
app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND'); app.commandLine.appendSwitch('proxy-server', 'direct://'); // the app itself can't go online at all
if (!app.requestSingleInstanceLock()) app.quit();

const cfg = () => path.join(app.getPath('userData'), 'window.json');
const pick = argv => argv.slice(1).find(a => KIND.test(a) && fs.existsSync(a));
const read = p => { const f = path.resolve(p); if (/\.fzz$/i.test(f)) OK.add(f); return { name: path.basename(f), path: /\.fzz$/i.test(f) ? f : null, data: new Uint8Array(fs.readFileSync(f)) }; };
const give = p => { if (!p) return; if (!up) { waiting = p; return; } try { win.webContents.send('open', read(p)); } catch (e) { dialog.showErrorBox('TrayTable', "That file couldn't be opened."); } };

function open() {
  let b = {}; try { b = JSON.parse(fs.readFileSync(cfg(), 'utf8')); } catch (e) {}
  win = new BrowserWindow({ width: b.width || 1360, height: b.height || 840, x: b.x, y: b.y, minWidth: 380, minHeight: 480, title: 'TrayTable', show: false, backgroundColor: '#f3f4f6', autoHideMenuBar: true, icon: path.join(__dirname, 'icon.png'), webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, backgroundThrottling: false } });
  if (b.max) win.maximize();
  win.once('ready-to-show', () => win.show());
  win.on('close', () => { try { fs.writeFileSync(cfg(), JSON.stringify({ ...win.getNormalBounds(), max: win.isMaximized() })); } catch (e) {} });
  win.on('closed', () => { win = null; up = false; });
  // the page never leaves the app: web links open in the normal browser
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { e.preventDefault(); if (/^https:\/\//.test(url)) shell.openExternal(url); });
  win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') win.setFullScreen(!win.isFullScreen()); if (k.type === 'keyDown' && k.key === 'F12' && k.control) win.webContents.toggleDevTools(); });
  win.loadFile(PAGE);
}

ipcMain.handle('save', async (e, p, name, data) => {
  if (!p || !OK.has(p)) { const q = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath('documents'), String(name).replace(/[\\/:*?"<>|]/g, '-')), filters: [{ name: 'Circuit (TrayTable and Fritzing)', extensions: ['fzz'] }] }); if (q.canceled || !q.filePath) return null; p = /\.fzz$/i.test(q.filePath) ? q.filePath : q.filePath + '.fzz'; }
  fs.writeFileSync(p + '.part', Buffer.from(data)); fs.renameSync(p + '.part', p); OK.add(p); return p; // never leaves a half-written circuit behind
});
ipcMain.handle('open', async () => { const q = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'Circuits and sketches', extensions: ['fzz', 'fz', 'json', 'ino', 'pde', 'txt'] }] }); return q.canceled || !q.filePaths[0] ? null : read(q.filePaths[0]); });
ipcMain.on('ready', () => { up = true; const p = waiting; waiting = null; give(p); });

app.on('second-instance', (e, argv) => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } give(pick(argv)); });
app.on('open-file', (e, p) => { e.preventDefault(); if (!win && app.isReady()) open(); give(p); });
app.on('window-all-closed', () => app.quit());
app.whenReady().then(() => { const { session } = require('electron'); session.defaultSession.setSpellCheckerEnabled(false); session.defaultSession.webRequest.onBeforeRequest((d, cb) => cb({ cancel: /^(https?|wss?|ftp):/.test(d.url) })); Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }]) : null); waiting = pick(process.argv); open(); });
