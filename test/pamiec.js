'use strict';
// Dwa uruchomienia na tym samym profilu: czy „zalogowanie” przetrwa normalne zamknięcie programu.
const { app, session } = require('electron'); const path = require('path');
const phase = process.env.FAZA; app.setPath('userData', path.resolve(process.env.PROFIL));
app.on('session-created', (ses) => ses.protocol.handle('https', () => new Response('<title>t</title>ok', { headers: { 'content-type': 'text/html' } })));
const M = require('../main.js'); const wait = (ms) => new Promise((r) => setTimeout(r, ms));
app.whenReady().then(async () => {
  await wait(2500); const js = (c) => M.getWin().webContents.executeJavaScript(c, true);
  if (phase === '0') { setTimeout(() => { console.log('BŁĄD program nie kończy pracy'); process.kill(process.pid); }, 8000); return M.getWin().close(); }
  if (phase === '1') { await js('api.call("add","whatsapp")'); await wait(1200); }
  const a = M.cfg.accounts[0]; const wc = a && M.live.get(a.id).view.webContents;
  if (phase === '1') {
    await wc.executeJavaScript('localStorage.sesja="tak"; new Promise((ok,zle)=>{const r=indexedDB.open("d",1);r.onupgradeneeded=()=>r.result.createObjectStore("s").put("tak","k");r.onsuccess=ok;r.onerror=zle}).then(()=>1)');
    await session.fromPartition('persist:' + a.id).cookies.set({ url: 'https://web.whatsapp.com', name: 'sesja', value: 'tak', expirationDate: Date.now() / 1000 + 86400 });
    return M.getWin().close(); // jak kliknięcie X
  }
  await wait(1000); const ck = await session.fromPartition('persist:' + a.id).cookies.get({ name: 'sesja' });
  const st = await wc.executeJavaScript('new Promise(ok=>{const r=indexedDB.open("d",1);r.onsuccess=()=>{const g=r.result.transaction("s").objectStore("s").get("k");g.onsuccess=()=>ok([localStorage.sesja,g.result].join())}})');
  const ok = ck.length === 1 && st === 'tak,tak'; console.log(ok ? 'OK   logowanie przetrwało zamknięcie' : 'BŁĄD pamięć: ' + ck.length + ' ' + st); app.exit(ok ? 0 : 1);
}).catch((e) => { console.error(e); app.exit(1); });
