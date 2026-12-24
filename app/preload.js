// the only things the page may ask the desktop app for
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('trayApp', {
  save: (path, name, data) => ipcRenderer.invoke('save', path, name, data),
  open: () => ipcRenderer.invoke('open'),
  onOpen: f => ipcRenderer.on('open', (e, q) => f(q)),
  ready: () => ipcRenderer.send('ready'),
});
