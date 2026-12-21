'use strict';
// Powiadomienia: opcjonalnie bez treści, a kliknięcie otwiera właściwy komunikator.
// Strona nie dostaje żadnego dostępu do programu.
const { contextBridge, ipcRenderer } = require('electron');
const info = () => ipcRenderer.sendSync('notif-info');
const clicked = () => ipcRenderer.send('notif-click');
contextBridge.executeInMainWorld({
  func: (getInfo, onClick) => {
    const Native = window.Notification;
    if (!Native) return;
    const clean = (title, options) => {
      const i = getInfo();
      return i.hide ? [i.name, { body: i.text, tag: options && options.tag, silent: options && options.silent }] : [title, options];
    };
    window.Notification = new Proxy(Native, {
      construct(target, [title, options], self) {
        const n = Reflect.construct(target, clean(title, options), self === window.Notification ? target : self);
        n.addEventListener('click', () => onClick());
        return n;
      },
    });
    const sw = window.ServiceWorkerRegistration && ServiceWorkerRegistration.prototype;
    if (sw && sw.showNotification) {
      const show = sw.showNotification;
      sw.showNotification = function (title, options) { return show.apply(this, clean(title, options)); };
    }
  },
  args: [info, clicked],
});
