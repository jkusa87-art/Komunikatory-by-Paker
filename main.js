'use strict';
const { app, BrowserWindow, WebContentsView, ipcMain, shell, dialog, session, nativeImage, Menu, Tray, powerMonitor, nativeTheme, net } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { spawn } = require('child_process');
const SERVICES = require('./src/services');
const L = require('./src/logic');
const I18N = require('./src/i18n');
const STRAZ = require('./src/ochrona/straz');

const AUMID = 'pl.paker.komunikatory';
if (app.isPackaged) app.setAppUserModelId(AUMID);
// Instalator prosi o dopisanie identyfikatora do skrótu: bez niego Windows nie pokazuje powiadomień ani właściwej ikony.
const lnk = (process.argv.find((a) => a.startsWith('--skrot=')) || '').slice(8);
if (lnk) {
  setTimeout(() => app.exit(3), 20000);
  app.whenReady().then(() => app.exit(process.platform === 'win32' && shell.writeShortcutLink(lnk, 'update', { ...shell.readShortcutLink(lnk), appUserModelId: AUMID }) ? 0 : 2)).catch(() => app.exit(2));
} else if (!app.requestSingleInstanceLock()) app.exit(0);

// Strony dostają zwykły identyfikator Chromium, bo część z nich odrzuca nieznane programy jako „stary Chrome”.
const OWN_UA = app.userAgentFallback;
app.userAgentFallback = app.userAgentFallback.replace(/ (Electron|komunikatory-by-paker|KomunikatorybyPaker|Komunikatory by Paker)\/\S+/gi, '');

const file = path.join(app.getPath('userData'), 'ustawienia.json');
const DEFAULTS = { accounts: [], count: 1, panes: [null], active: 0, split: 0.5, dnd: false, tray: false, sleep: 0, lockIdle: 0, pin: null, fails: 0, until: 0, bounds: null, lang: 'auto', theme: 'system', priv: false, quiet: false, from: '22:00', to: '07:00', autostart: false, guard: true };
let cfg = { ...DEFAULTS };
try { cfg = { ...DEFAULTS, ...JSON.parse(fs.readFileSync(file, 'utf8')) }; } catch { /* pierwszy start */ }
cfg.accounts = cfg.accounts.filter((a) => a && ((SERVICES[a.service] && !SERVICES[a.service].app) || (a.service === 'custom' && L.customSite(a.url))));
cfg.panes = L.resizePanes(cfg.panes.map((p) => (cfg.accounts.some((a) => a.id === p) ? p : null)), cfg.count, cfg.active);
function save() {
  const tmp = file + '.tmp';
  try { fs.writeFileSync(tmp, JSON.stringify(cfg, null, 2)); fs.renameSync(tmp, file); } catch (e) { console.error('zapis ustawień', e.message); }
}

const straz = STRAZ(app.getPath('userData'), async (u) => { const r = await net.fetch(u, { signal: AbortSignal.timeout(60000), credentials: 'omit', cache: 'no-store' }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); });
const lang = () => (I18N.CODES.includes(cfg.lang) ? cfg.lang : I18N.pick(app.getLocale()));
const T = (key, n) => I18N.tr(lang(), key, n);
const svcName = (s) => (s.nameKey ? T(s.nameKey) : s.name);
let win; let tray; let quitting = false; let locked = !!cfg.pin; let covered = false; let rects = [];
const live = new Map(); // id konta -> { view, unread, status, hiddenSince }
const acc = (id) => cfg.accounts.find((a) => a.id === id);
const partition = (id) => 'persist:' + id;

const svc = (a) => {
  if (a.service !== 'custom') return SERVICES[a.service];
  const c = L.customSite(a.url);
  return { name: c.host, url: c.url, hosts: [c.host], anyLogin: true, color: '#4b7f86', letter: c.host[0].toUpperCase() };
};
const silent = () => { const d = new Date(); return cfg.dnd || locked || (cfg.quiet && L.inQuiet(cfg.from, cfg.to, d.getHours() * 60 + d.getMinutes())); };
function publicState() {
  return {
    lang: lang(), langSet: cfg.lang, version: app.getVersion(), locked, hasPin: !!cfg.pin, until: cfg.until,
    // Zablokowany ekran nie zdradza nazw kont ani liczników.
    accounts: locked ? [] : cfg.accounts.map((a) => { const r = live.get(a.id); return { id: a.id, service: a.service, color: svc(a).color, letter: svc(a).letter, name: a.name, zoom: a.zoom || 1, unread: r ? r.unread : 0, status: r ? r.status : 'asleep' }; }),
    services: Object.fromEntries(Object.entries(SERVICES).map(([k, s]) => [k, { name: svcName(s), hint: s.hint || 'qr', color: s.color, letter: s.letter, icon: `ikony/${k}.svg`, app: !!s.app }])),
    count: cfg.count, panes: locked ? [] : cfg.panes, active: cfg.active, split: cfg.split,
    theme: cfg.theme, priv: cfg.priv, quiet: cfg.quiet, from: cfg.from, to: cfg.to, autostart: cfg.autostart, guard: cfg.guard, windows: process.platform === 'win32', dnd: cfg.dnd, tray: cfg.tray, sleep: cfg.sleep, lockIdle: cfg.lockIdle,
  };
}
let pushTimer;
function push() {
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => { if (win && !win.isDestroyed()) win.webContents.send('state', publicState()); }, 15);
}
const notice = (text) => { if (win && !win.isDestroyed()) win.webContents.send('notice', text); };
function openOutside(url) { if (L.safeExternal(url)) shell.openExternal(url).catch(() => {}); }
// Link z rozmowy: adres oszustów otwieramy dopiero po ostrzeżeniu.
async function openLink(raw) {
  if (!L.safeExternal(raw)) return;
  const url = straz.unwrap(raw);
  if (cfg.guard && straz.danger(url)) {
    const { response } = await dialog.showMessageBox(win, { type: 'warning', buttons: [T('gOpen'), T('cancel')], defaultId: 1, cancelId: 1, title: straz.say(lang(), 'notice'), message: new URL(url).hostname.slice(-80), detail: straz.say(lang(), 'link') });
    if (response !== 0) return;
  }
  openOutside(url);
}

function layout() {
  const now = Date.now();
  for (const [id, r] of live) {
    const i = cfg.panes.indexOf(id);
    const rect = rects[i];
    const show = !locked && !covered && i >= 0 && rect && r.status !== 'error' && r.status !== 'crashed';
    if (show) {
      r.view.setBounds({ x: Math.round(rect.x), y: Math.round(rect.y), width: Math.max(1, Math.round(rect.width)), height: Math.max(1, Math.round(rect.height)) });
      r.hiddenSince = 0;
    } else if (i >= 0) r.hiddenSince = 0; else if (!r.hiddenSince) r.hiddenSince = now;
    r.view.setVisible(!!show);
  }
}

const prepared = new Set();
function prepareSession(a) {
  const ses = session.fromPartition(partition(a.id));
  if (prepared.has(a.id)) return;
  prepared.add(a.id);
  const service = svc(a);
  const own = (url) => L.isInternal(service, url);
  const quiet = silent;
  ses.setPermissionCheckHandler((_wc, perm, origin) => {
    if (!own(origin)) return false;
    if (perm === 'notifications') return !quiet();
    if (perm === 'media') return !!(acc(a.id) || {}).media;
    return ['clipboard-sanitized-write', 'fullscreen', 'persistent-storage', 'background-sync'].includes(perm);
  });
  ses.setPermissionRequestHandler(async (_wc, perm, cb, details) => {
    if (!own(details.requestingUrl || '')) return cb(false);
    if (perm === 'notifications') return cb(!quiet());
    if (['clipboard-sanitized-write', 'fullscreen', 'persistent-storage'].includes(perm)) return cb(true);
    if (perm === 'media') {
      const me = acc(a.id);
      if (!me || locked) return cb(false);
      if (me.media) return cb(true);
      const { response } = await dialog.showMessageBox(win, { type: 'question', buttons: [T('allow'), T('deny')], defaultId: 1, cancelId: 1, title: me.name, message: T('media', me.name) });
      if (response === 0) { me.media = true; save(); }
      return cb(response === 0);
    }
    cb(false);
  });
  // Program przebrany za dokument albo zwykły plik .exe z rozmowy: pytamy przed zapisem.
  ses.on('will-download', (e, item) => {
    if (!cfg.guard || !straz.file(item.getFilename())) return;
    if (dialog.showMessageBoxSync(win, { type: 'warning', buttons: [T('gSave'), T('cancel')], defaultId: 1, cancelId: 1, title: straz.say(lang(), 'notice'), message: item.getFilename().slice(-120), detail: T('gFile') }) !== 0) e.preventDefault();
  });
  try { const have = ses.availableSpellCheckerLanguages; const mine = have.find((x) => x === lang() || x.startsWith(lang() + '-')); ses.setSpellCheckerLanguages([...new Set([mine, 'en-US'].filter((x) => have.includes(x)))]); } catch { /* niedostępne */ }
}

function guard(wc, a) {
  const service = svc(a);
  const nav = (e) => {
    const url = e.url;
    if (e.isMainFrame === false || L.isInternal(service, url)) return;
    // Własna strona może logować przez inny adres (np. firmowe konto).
    if (service.anyLogin && !L.isGoogleLogin(url) && url.startsWith('https://')) return;
    e.preventDefault();
    if (L.isGoogleLogin(url)) notice(T('noGoogle'));
    else openLink(url);
  };
  wc.on('will-navigate', nav);
  wc.on('will-redirect', nav);
  wc.setWindowOpenHandler(({ url }) => {
    // Rozmowy głosowe i wideo Messengera otwierają się w osobnym oknie.
    if (service.popups && L.isInternal(service, url)) {
      return { action: 'allow', overrideBrowserWindowOptions: { autoHideMenuBar: true, width: 1000, height: 700, icon: iconPath, webPreferences: { partition: partition(a.id), sandbox: true, contextIsolation: true, nodeIntegration: false } } };
    }
    if (L.isInternal(service, url)) wc.loadURL(url); else openLink(url);
    return { action: 'deny' };
  });
  wc.on('did-create-window', (w) => { w.removeMenu(); guard(w.webContents, a); });
  wc.on('context-menu', (_e, p) => {
    const items = [];
    for (const s of p.dictionarySuggestions.slice(0, 5)) items.push({ label: s, click: () => wc.replaceMisspelling(s) });
    if (items.length) items.push({ type: 'separator' });
    if (p.linkURL && L.safeExternal(p.linkURL)) items.push({ label: T('openLink'), click: () => openLink(p.linkURL) });
    if (p.mediaType === 'image') items.push({ label: T('copyImg'), click: () => wc.copyImageAt(p.x, p.y) });
    if (p.isEditable) items.push({ label: T('cut'), role: 'cut', enabled: p.editFlags.canCut });
    if (p.selectionText || p.isEditable) items.push({ label: T('copy'), role: 'copy', enabled: p.editFlags.canCopy });
    if (p.isEditable) items.push({ label: T('paste'), role: 'paste', enabled: p.editFlags.canPaste });
    if (items.length) Menu.buildFromTemplate(items).popup();
  });
}

function wake(id) {
  const a = acc(id);
  if (!a || live.has(id)) return;
  const service = svc(a);
  prepareSession(a);
  const view = new WebContentsView({ webPreferences: { partition: partition(id), sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: true, preload: path.join(__dirname, 'view-preload.js') } });
  const wc = view.webContents;
  const r = { view, unread: 0, status: 'loading', hiddenSince: Date.now() };
  live.set(id, r);
  view.setVisible(false);
  win.contentView.addChildView(view);
  wc.setAudioMuted(silent());
  wc.on('before-input-event', keys);
  guard(wc, a);
  const set = (status) => { if (live.get(id) === r) { r.status = status; layout(); push(); } };
  wc.on('did-start-navigation', (e) => { if (e.isMainFrame && !e.isSameDocument) set('loading'); });
  wc.on('dom-ready', () => { wc.setZoomFactor((acc(id) || {}).zoom || 1); if (r.status === 'loading') set('ready'); });
  wc.on('did-fail-load', (_e, code, _d, _u, main) => { if (main && code !== -3) set('error'); });
  wc.on('render-process-gone', () => set('crashed'));
  wc.on('page-title-updated', (_e, title) => { const n = L.parseUnread(title); if (n !== r.unread) { r.unread = n; push(); } });
  wc.on('focus', () => { const i = cfg.panes.indexOf(id); if (i >= 0 && i !== cfg.active) { cfg.active = i; save(); push(); } });
  wc.on('did-navigate', async (_e, url) => {
    // Po zalogowaniu Facebook otwiera stronę główną, a nam chodzi o rozmowy.
    if (a.service !== 'messenger' || new URL(url).pathname !== '/') return;
    const c = await wc.session.cookies.get({ url: 'https://www.facebook.com', name: 'c_user' }).catch(() => []);
    if (c.length && !wc.isDestroyed()) wc.loadURL(service.url).catch(() => {});
  });
  wc.loadURL(service.url).catch(() => {});
}
function sleep(id) {
  const r = live.get(id); if (!r) return;
  live.delete(id);
  try { win.contentView.removeChildView(r.view); } catch { /* już usunięty */ }
  if (!r.view.webContents.isDestroyed()) r.view.webContents.close();
}
function refreshQuiet() { for (const r of live.values()) if (!r.view.webContents.isDestroyed()) r.view.webContents.setAudioMuted(silent()); }
function keys(e, i) {
  if (i.type !== 'keyDown' || !(i.control || i.meta) || i.alt || locked) return;
  const list = cfg.accounts.map((a) => a.id);
  if (i.shift && i.code === 'KeyL') { e.preventDefault(); lock(); } else if (!i.shift && /^Digit[1-9]$/.test(i.code)) {
    const id = list[+i.code[5] - 1]; if (id) { e.preventDefault(); handlers.show(id); }
  } else if (i.key === 'Tab' && list.length > 1) {
    e.preventDefault(); const at = list.indexOf(cfg.panes[cfg.active]); handlers.show(list[(at + (i.shift ? -1 : 1) + list.length) % list.length]);
  }
}
const ownerOf = (wc) => { for (const [id, r] of live) if (r.view.webContents === wc) return acc(id); return null; };
ipcMain.on('straz', (e) => { const a = ownerOf(e.sender); e.returnValue = a && cfg.guard && e.senderFrame === e.sender.mainFrame ? straz.code(e.senderFrame.url, lang(), process.env.STRAZ_TEST) : ''; });
ipcMain.on('notif-info', (e, body) => { const a = ownerOf(e.sender); const scam = a && cfg.guard && straz.note(String(body || '').slice(0, 1500)) ? '⚠ ' + straz.say(lang(), 'notice') + ' · ' : ''; e.returnValue = a ? { hide: cfg.priv, name: scam + a.name, scam, text: T('newMsg') } : { hide: true, scam: '', name: '', text: '' }; });
ipcMain.on('notif-click', (e) => { const a = ownerOf(e.sender); if (!a) return; reveal(); if (!locked) handlers.show(a.id); });
function syncAutostart() {
  if (process.platform === 'win32' && app.isPackaged) app.setLoginItemSettings({ openAtLogin: cfg.autostart, args: ['--hidden'] });
}
function lock() {
  if (!cfg.pin || locked) return;
  locked = true; layout(); refreshQuiet(); push(); win.webContents.focus();
  for (const w of BrowserWindow.getAllWindows()) if (w !== win) w.close();
}
async function wipe(a) {
  sleep(a.id);
  const ses = session.fromPartition(partition(a.id));
  await ses.clearStorageData(); await ses.clearCache();
}

function chromePath() {
  const tail = 'Google\\Chrome\\Application\\chrome.exe';
  return [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean).map((d) => path.join(d, tail)).find((f) => fs.existsSync(f));
}
const browserApp = () => (process.platform === 'win32' ? chromePath() : ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable'].find((f) => fs.existsSync(f)));
// Komunikatory bez wersji przeglądarkowej: uruchamiamy ich własny program albo otwieramy stronę pobierania.
function startApp(name, win32, linux, page) {
  const list = process.platform === 'win32' ? (process.env.LOCALAPPDATA ? win32.map((x) => path.join(process.env.LOCALAPPDATA, x)) : []) : linux;
  const exe = list.find((f) => fs.existsSync(f));
  if (exe) launch(exe, []); else { notice(T('noSignal', name)); openOutside(page); }
}
function inChrome(k) { const { url } = SERVICES[k]; const c = browserApp(); if (c) launch(c, ['--app=' + url]); else openOutside(url); }
function launch(exe, args) {
  const p = spawn(exe, args, { detached: true, stdio: 'ignore' });
  p.on('error', () => notice(T('noStart')));
  p.unref();
}

const open = { // działają także na zablokowanym ekranie
  state: () => publicState(),
  unlock: (pin) => {
    if (!cfg.pin || Date.now() < cfg.until) return false;
    if (!L.checkPin(pin, cfg.pin)) { cfg.fails += 1; cfg.until = Date.now() + L.lockDelay(cfg.fails); save(); push(); return false; }
    cfg.fails = 0; cfg.until = 0; locked = false; save(); refreshQuiet(); layout(); push(); return true;
  },
  forgotPin: async () => {
    const { response } = await dialog.showMessageBox(win, { type: 'warning', buttons: [T('remove'), T('cancel')], defaultId: 1, cancelId: 1, message: T('wipeQ'), detail: T('wipeD') });
    if (response !== 0) return;
    for (const a of cfg.accounts) await wipe(a);
    Object.assign(cfg, { accounts: [], panes: Array(cfg.count).fill(null), pin: null, fails: 0, until: 0 });
    locked = false; save(); push();
  },
};
const handlers = {
  rects: (list, cover) => { rects = Array.isArray(list) ? list.slice(0, 4) : []; covered = !!cover; layout(); },
  add: (service) => {
    const s = SERVICES[service]; if (!s || s.app) return;
    const same = cfg.accounts.filter((a) => a.service === service).length;
    const a = { id: crypto.randomUUID(), service, name: svcName(s) + (same ? ` ${same + 1}` : ''), zoom: 1 };
    cfg.accounts.push(a);
    const empty = cfg.panes.indexOf(null);
    if (empty >= 0) cfg.active = empty;
    cfg.panes = L.place(cfg.panes, a.id, cfg.active);
    wake(a.id); save(); layout(); push();
  },
  addCustom: (url) => {
    const c = L.customSite(url); if (!c || L.isGoogleLogin(c.url)) return false;
    const a = { id: crypto.randomUUID(), service: 'custom', url: c.url, name: c.host.slice(0, 40), zoom: 1 };
    cfg.accounts.push(a);
    const empty = cfg.panes.indexOf(null); if (empty >= 0) cfg.active = empty;
    cfg.panes = L.place(cfg.panes, a.id, cfg.active); wake(a.id); save(); layout(); push(); return true;
  },
  up: (id) => { const i = cfg.accounts.findIndex((a) => a.id === id); if (i > 0) { cfg.accounts.splice(i - 1, 0, cfg.accounts.splice(i, 1)[0]); save(); push(); } },
  site: () => openOutside('https://pakersoft.com/?app=messengers'),
  show: (id) => {
    if (!acc(id)) return;
    const i = cfg.panes.indexOf(id);
    if (i >= 0) cfg.active = i; else cfg.panes = L.place(cfg.panes, id, cfg.active);
    wake(id); save(); layout(); push(); live.get(id).view.webContents.focus();
  },
  activate: (i) => { if (Number.isInteger(i) && i >= 0 && i < cfg.count) { cfg.active = i; save(); push(); } },
  hide: (id) => { cfg.panes = cfg.panes.map((p) => (p === id ? null : p)); save(); layout(); push(); },
  rename: (id, name) => { const a = acc(id); const n = String(name || '').trim().slice(0, 40); if (a && n) { a.name = n; save(); push(); } },
  menu: (id) => {
    if (!acc(id)) return;
    const items = [{ label: T('remove'), click: () => { if (!locked) handlers.remove(id); } }];
    if (cfg.panes.includes(id)) items.unshift({ label: T('hide'), click: () => { if (!locked) handlers.hide(id); } }, { type: 'separator' });
    Menu.buildFromTemplate(items).popup({ window: win });
  },
  remove: async (id) => {
    const a = acc(id); if (!a) return;
    const { response } = await dialog.showMessageBox(win, { type: 'question', buttons: [T('remove'), T('cancel')], defaultId: 1, cancelId: 1, message: T('removeQ', a.name), detail: T('removeD') });
    if (response !== 0) return;
    await wipe(a);
    cfg.accounts = cfg.accounts.filter((x) => x.id !== id); cfg.panes = cfg.panes.map((p) => (p === id ? null : p)); save(); layout(); push();
  },
  count: (n) => { if (![1, 2, 3, 4].includes(n)) return; const act = cfg.panes[cfg.active]; cfg.panes = L.resizePanes(cfg.panes, n, cfg.active); cfg.count = n; cfg.active = Math.max(0, cfg.panes.indexOf(act)); save(); layout(); push(); },
  split: (v) => { cfg.split = Math.min(0.75, Math.max(0.25, Number(v) || 0.5)); save(); push(); },
  reload: (id) => { const r = live.get(id); if (!r) return wake(id); r.status = 'loading'; r.view.webContents.loadURL(svc(acc(id)).url).catch(() => {}); push(); },
  zoom: (id, d) => { const a = acc(id); if (!a) return; a.zoom = Math.min(1.5, Math.max(0.5, Math.round(((a.zoom || 1) + (d > 0 ? 0.1 : -0.1)) * 10) / 10)); const r = live.get(id); if (r) r.view.webContents.setZoomFactor(a.zoom); save(); push(); },
  chrome: (id) => { const a = acc(id); if (!a) return; const url = svc(a).url; const c = browserApp(); if (c) launch(c, ['--app=' + url]); else openOutside(url); },
  gmessages: () => inChrome('gmessages'),
  gchat: () => inChrome('gchat'),
  signal: () => startApp('Signal', ['Programs\\signal-desktop\\Signal.exe'], ['/usr/bin/signal-desktop'], 'https://signal.org/download/'),
  viber: () => startApp('Viber', ['Viber\\Viber.exe'], ['/usr/bin/viber', '/opt/viber/Viber'], 'https://www.viber.com/download/'),
  setting: (k, v) => {
    if (['dnd', 'tray', 'priv', 'quiet', 'autostart', 'guard'].includes(k)) { cfg[k] = !!v; if (k === 'guard') for (const r of live.values()) if (!r.view.webContents.isDestroyed()) r.view.webContents.reload(); if (k === 'autostart') { if (cfg.autostart) cfg.tray = true; syncAutostart(); } } else if ((k === 'from' || k === 'to') && L.toMin(v) !== null) cfg[k] = v;
    else if (k === 'theme' && ['system', 'light', 'dark'].includes(v)) { cfg.theme = v; nativeTheme.themeSource = v; }
    else if ((k === 'sleep' && [0, 15, 30, 60].includes(v)) || (k === 'lockIdle' && [0, 1, 5, 15, 30].includes(v))) cfg[k] = v;
    else if (k === 'lang' && (v === 'auto' || I18N.CODES.includes(v))) { cfg.lang = v; if (tray) { tray.destroy(); tray = null; } } else return;
    refreshQuiet(); syncTray(); save(); push();
  },
  setPin: (pin, old) => {
    if (cfg.pin && !L.checkPin(old, cfg.pin)) return 'old';
    if (pin === '') { cfg.pin = null; save(); push(); return 'ok'; }
    if (!L.validPin(pin)) return 'format';
    cfg.pin = L.hashPin(pin); cfg.fails = 0; save(); push(); return 'ok';
  },
  lock,
  badge: (dataUrl, n) => {
    if (process.platform !== 'win32') return;
    const ok = typeof dataUrl === 'string' && dataUrl.startsWith('data:image/png;base64,') && !locked;
    win.setOverlayIcon(ok ? nativeImage.createFromDataURL(dataUrl) : null, ok ? String(n) : '');
  },
};
for (const [name, fn] of Object.entries({ ...open, ...handlers })) {
  ipcMain.handle(name, (e, ...args) => {
    if (!win || e.sender !== win.webContents) throw new Error('niedozwolone');
    if (locked && !open[name] && name !== 'rects' && name !== 'badge') return undefined;
    return fn(...args);
  });
}

const iconPath = path.join(__dirname, 'build', 'icon.png');
function reveal() { if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
function syncTray() {
  if (cfg.tray && !tray) {
    tray = new Tray(nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 }));
    tray.setToolTip(T('app'));
    tray.setContextMenu(Menu.buildFromTemplate([{ label: T('show'), click: reveal }, { label: T('quit'), click: () => { quitting = true; app.quit(); } }]));
    tray.on('click', reveal);
  } else if (!cfg.tray && tray) { tray.destroy(); tray = null; }
}
function createWindow() {
  win = new BrowserWindow({
    width: 1360, height: 820, ...(cfg.bounds || {}), minWidth: 860, minHeight: 560, show: !(cfg.tray && process.argv.includes('--hidden')), backgroundColor: nativeTheme.shouldUseDarkColors ? '#0f1420' : '#f3f5fa', title: T('app'), icon: iconPath, autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.removeMenu();
  win.webContents.setUserAgent(OWN_UA);
  win.webContents.on('before-input-event', keys);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  // Banery innych programów Paker otwierają się w przeglądarce.
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\/(pakersoft\.com|jkusa87-art\.github\.io|github\.com\/jkusa87-art)\//.test(url)) openOutside(url); return { action: 'deny' }; });
  win.on('close', (e) => {
    if (!win.isMaximized() && !win.isMinimized()) { cfg.bounds = win.getBounds(); save(); }
    if (cfg.tray && !quitting) { e.preventDefault(); win.hide(); }
  });
  win.on('closed', () => app.quit());
  for (const a of cfg.accounts) wake(a.id);
}
if (!lnk) {
app.on('second-instance', () => win && reveal());
app.on('before-quit', () => { quitting = true; });
// Logowanie ma przetrwać zamknięcie: zapisujemy ciasteczka, zanim program zniknie.
let flushed = false;
app.on('will-quit', (e) => {
  if (flushed) return;
  e.preventDefault(); flushed = true;
  const all = cfg.accounts.map((a) => { const ses = session.fromPartition(partition(a.id)); ses.flushStorageData(); return ses.cookies.flushStore().catch(() => {}); });
  Promise.race([Promise.all(all), new Promise((r) => setTimeout(r, 3000))]).then(() => app.exit(0)); // okna są już zamknięte
});
app.on('window-all-closed', () => app.quit());
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  nativeTheme.themeSource = cfg.theme;
  straz.load(); createWindow(); syncTray();
  if (!process.env.STRAZ_TEST) { const lists = () => cfg.guard && straz.refresh().catch(() => {}); setTimeout(lists, 4000); setInterval(lists, 3600e3); }
  powerMonitor.on('lock-screen', lock);
  setInterval(() => {
    refreshQuiet();
    if (cfg.lockIdle && powerMonitor.getSystemIdleTime() >= cfg.lockIdle * 60) lock();
    if (cfg.sleep) for (const [id, r] of [...live]) if (r.hiddenSince && Date.now() - r.hiddenSince > cfg.sleep * 60000) { sleep(id); push(); }
  }, 10000);
});
}
module.exports = { SERVICES, live, cfg, getWin: () => win, sleep };
