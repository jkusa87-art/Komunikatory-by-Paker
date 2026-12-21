'use strict';
// Sprawdza, czy prawdziwe strony komunikatorów otwierają się w programie (bez logowania).
const { app, shell } = require('electron'); const fs = require('fs'); const os = require('os'); const path = require('path');
const out = path.resolve(process.env.OUT || 'live'); fs.mkdirSync(out, { recursive: true });
app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'kom-live-'))); app.commandLine.appendSwitch('lang', 'pl');
const outside = []; shell.openExternal = async (u) => { outside.push(u); };
const M = require('../main.js'); const wait = (ms) => new Promise((r) => setTimeout(r, ms));
app.whenReady().then(async () => {
  await wait(3000); const js = (c) => M.getWin().webContents.executeJavaScript(c, true); const lines = [];
  for (const k of Object.keys(M.SERVICES).filter((x) => !M.SERVICES[x].app)) {
    await js(`api.call("add","${k}")`); await wait(+process.env.WAIT || 25000); if (k === 'discord') await wait(30000);
    const a = M.cfg.accounts.at(-1); const r = M.live.get(a.id); const wc = r.view.webContents;
    const text = await wc.executeJavaScript('document.body.innerText.slice(0,400)').catch((e) => 'BŁĄD ' + e.message);
    lines.push(`## ${k}\nstan: ${r.status}\nadres: ${wc.getURL().split('?')[0]}\ntytuł: ${wc.getTitle()}\ntekst: ${text.replace(/\s+/g, ' ')}\n`);
    const img = await wc.capturePage().catch(() => null); if (img) fs.writeFileSync(path.join(out, k + '.png'), img.toPNG());
  }
  lines.push('otwarte na zewnątrz: ' + outside.map((u) => u.split('?')[0]).join(', '));
  fs.writeFileSync(path.join(out, 'raport.md'), lines.join('\n')); console.log(lines.join('\n')); app.exit(0);
}).catch((e) => { console.error(e); app.exit(1); });
