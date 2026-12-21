'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  call: (name, ...args) => ipcRenderer.invoke(name, ...args),
  onState: (cb) => ipcRenderer.on('state', (_e, s) => cb(s)),
  onNotice: (cb) => ipcRenderer.on('notice', (_e, n) => cb(n)),
});
