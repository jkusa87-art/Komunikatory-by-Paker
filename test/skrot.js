'use strict';
// Po instalacji: czy skrót ma identyfikator i czy Windows przyjmuje powiadomienie.
const { app, shell, Notification } = require('electron');
app.setAppUserModelId('pl.paker.komunikatory');
app.whenReady().then(async () => {
  const l = shell.readShortcutLink(process.env.ProgramData + '\\Microsoft\\Windows\\Start Menu\\Programs\\Safe Messengers by Paker.lnk');
  console.log(JSON.stringify(l)); if (l.appUserModelId !== 'pl.paker.komunikatory') return app.exit(1);
  const r = await new Promise((done) => { const n = new Notification({ title: 'Test', body: 'Powiadomienie testowe' }); n.on('show', () => done('pokazane')); n.on('failed', (_e, x) => done('błąd: ' + x)); setTimeout(() => done('brak odpowiedzi'), 8000); n.show(); });
  console.log('powiadomienie:', r); app.exit(r === 'pokazane' ? 0 : 1);
}).catch((e) => { console.error(e); app.exit(1); });
