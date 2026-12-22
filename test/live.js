'use strict';
// Sprawdza, czy prawdziwe strony komunikatorów otwierają się w programie (bez logowania).
const { app, shell } = require('electron'); const fs = require('fs'); const os = require('os'); const path = require('path');
const out = path.resolve(process.env.OUT || 'live'); fs.mkdirSync(out, { recursive: true });
app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'kom-live-'))); app.commandLine.appendSwitch('lang', 'pl');
const outside = []; shell.openExternal = async (u) => { outside.push(u); };
const M = require('../main.js'); const wait = (ms) => new Promise((r) => setTimeout(r, ms));
app.whenReady().then(async () => {
  await wait(3000); const js = (c) => M.getWin().webContents.executeJavaScript(c, true); const lines = [];
  for (const k of Object.keys(M.SERVICES).filter((x) => !M.SERVICES[x].app && (!process.env.ONLY || process.env.ONLY.split(',').includes(x)))) {
    await js(`api.call("add","${k}")`); await wait(+process.env.WAIT || 18000); if (k === 'discord') await wait(30000);
    const a = M.cfg.accounts.at(-1); const r = M.live.get(a.id); const wc = r.view.webContents;
    const text = await Promise.race([wc.executeJavaScript('document.body.innerText.slice(0,400)').catch((e) => 'BŁĄD ' + e.message), wait(10000).then(() => 'BŁĄD brak odpowiedzi')]);
    lines.push(`## ${k}\nstan: ${r.status}\nadres: ${wc.getURL().split('?')[0]}\ntytuł: ${wc.getTitle()}\ntekst: ${text.replace(/\s+/g, ' ')}\n`);
    if (k === 'gg') {
      console.log('GG elementy:', await wc.executeJavaScript('JSON.stringify([...document.querySelectorAll("a,button,input,iframe")].map(e=>[e.tagName,(e.innerText||e.placeholder||"").trim().slice(0,40),(e.href||e.src||e.type||"").slice(0,90)]).slice(0,60))'));
      await wc.executeJavaScript('(()=>{const b=[...document.querySelectorAll("button")].find(e=>/zgadzam|akceptuj|odrzu/i.test(e.innerText));const l=[...document.querySelectorAll("a,button")].filter(e=>/zaloguj/i.test(e.innerText));(l[0]||{click(){}}).click();return l.length})()', true); await wait(8000);
      fs.writeFileSync(path.join(out, 'gg-logowanie.png'), (await wc.capturePage()).toPNG()); console.log('GG po kliknięciu:', wc.getURL(), (await wc.executeJavaScript('document.body.innerText.slice(0,600)')).replace(/\s+/g, ' '), 'okna:', require('electron').BrowserWindow.getAllWindows().map((w) => w.webContents.getURL()).join(' '), 'na zewnątrz:', outside.join(' '));
    }
    const img = await Promise.race([wc.capturePage().catch(() => null), wait(10000).then(() => null)]); if (img) fs.writeFileSync(path.join(out, k + '.png'), img.toPNG());
  }
  lines.push('otwarte na zewnątrz: ' + outside.map((u) => u.split('?')[0]).join(', '));
  fs.writeFileSync(path.join(out, 'raport.md'), lines.join('\n')); console.log(lines.join('\n')); app.exit(0);
}).catch((e) => { console.error(e); app.exit(1); });
