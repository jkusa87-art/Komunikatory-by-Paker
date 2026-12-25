'use strict';
// Powiadomienia: opcjonalnie bez treści, a kliknięcie otwiera właściwy komunikator.
// Strona nie dostaje żadnego dostępu do programu.
const { contextBridge, ipcRenderer, webFrame } = require('electron');
// Ochrona przed oszustwami działa w odizolowanym świecie: strona jej nie widzi i nie dostaje dostępu do programu.
const guard = ipcRenderer.sendSync('straz');
if (guard) webFrame.executeJavaScriptInIsolatedWorld(1207, [{ code: guard }]).catch(() => {});
const info = (text) => ipcRenderer.sendSync('notif-info', text);
const clicked = () => ipcRenderer.send('notif-click');
contextBridge.executeInMainWorld({
  func: (getInfo, onClick) => {
    const Native = window.Notification;
    if (!Native) return;
    const clean = (title, options) => {
      const i = getInfo(String((options && options.body) || ''));
      return i.hide ? [i.name, { body: i.text, tag: options && options.tag, silent: options && options.silent }] : [i.scam + title, options];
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

// Klucze dostępu: strony pytają o nie w tle zaraz po otwarciu. Przeglądarka pokazuje wtedy tylko podpowiedź w polu,
// a Electron od razu otwiera okno Windows „Włóż klucz zabezpieczeń”. Pytania w tle zatrzymujemy, a kliknięte przez użytkownika działają.
contextBridge.executeInMainWorld({
  func: () => {
    const store = window.CredentialsContainer && CredentialsContainer.prototype;
    if (!store || !window.PublicKeyCredential) return;
    let last = -1e9;
    const mark = (e) => { if (e.isTrusted) last = performance.now(); };
    window.addEventListener('pointerdown', mark, true);
    window.addEventListener('keydown', mark, true);
    const native = store.get;
    store.get = function get(options) {
      if (!options || !options.publicKey) return native.apply(this, arguments);
      const signal = options.signal;
      if (options.mediation === 'conditional') {
        return new Promise((_ok, fail) => {
          if (!signal) return;
          if (signal.aborted) fail(signal.reason); else signal.addEventListener('abort', () => fail(signal.reason), { once: true });
        });
      }
      if (performance.now() - last > 15000) return Promise.reject(new DOMException('Passkey request without user action', 'NotAllowedError'));
      return native.apply(this, arguments);
    };
    PublicKeyCredential.isConditionalMediationAvailable = () => Promise.resolve(false);
  },
});
