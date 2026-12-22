'use strict';
const test = require('node:test'); const a = require('node:assert');
const L = require('../src/logic'); const S = require('../src/services');
test('licznik z tytułu', () => {
  a.equal(L.parseUnread('(3) WhatsApp'), 3); a.equal(L.parseUnread('(99+) Messenger'), 99);
  a.equal(L.parseUnread('WhatsApp'), 0); a.equal(L.parseUnread('Jan (3)'), 0); a.equal(L.parseUnread(undefined), 0);
});
test('linki: w środku tylko własna domena', () => {
  a.ok(L.isInternal(S.messenger, 'https://www.facebook.com/messages/t/1'));
  a.ok(!L.isInternal(S.messenger, 'https://l.facebook.com/l.php?u=x'));
  a.ok(!L.isInternal(S.messenger, 'https://facebook.com.evil.pl/'));
  a.ok(!L.isInternal(S.messenger, 'https://evilfacebook.com/'));
  a.ok(!L.isInternal(S.whatsapp, 'http://web.whatsapp.com/'));
  a.ok(!L.isInternal(S.whatsapp, 'javascript:alert(1)'));
});
test('do systemu tylko bezpieczne protokoły', () => {
  a.ok(L.safeExternal('https://a.pl')); a.ok(!L.safeExternal('file:///c:/x.exe')); a.ok(!L.safeExternal('ms-msdt:/x')); a.ok(!L.safeExternal('x'));
});
test('PIN', () => {
  const r = L.hashPin('1234'); a.ok(L.checkPin('1234', r)); a.ok(!L.checkPin('1235', r)); a.ok(!L.checkPin('1234', null));
  a.ok(!JSON.stringify(r).includes('"1234"')); a.ok(!L.validPin('12')); a.ok(!L.validPin('12a4')); a.ok(L.validPin('12345678'));
  a.equal(L.lockDelay(4), 0); a.equal(L.lockDelay(5), 30000); a.equal(L.lockDelay(50), 900000);
});
test('panele', () => {
  a.deepEqual(L.place(['a', 'b'], 'a', 1), [null, 'a']);
  a.deepEqual(L.resizePanes(['a', 'b', 'c'], 1, 2), ['c']);
  a.deepEqual(L.resizePanes(['a'], 3, 0), ['a', null, null]);
  a.deepEqual(L.resizePanes(['a', 'b', 'c'], 2, 2), ['a', 'c']);
});
test('każdy komunikator ma ikonę', () => {
  const fs = require('fs'); for (const k of Object.keys(S)) { const x = fs.readFileSync(require('path').join(__dirname, '../renderer/ikony', k + '.svg'), 'utf8'); a.ok(x.includes('<svg') && !/<script|\son\w+=/i.test(x), k); }
});
const I = require('../src/i18n');
test('komplet 14 tłumaczeń', () => {
  for (const [k, v] of Object.entries(I.D)) { a.equal(v.length, 14, k); a.ok(v.every((x) => x.trim()), k); a.equal(new Set(v.map((x) => x.includes('{n}'))).size, 1, k); }
  const used = ['../main.js', '../renderer/app.js'].map((f) => require('fs').readFileSync(require('path').join(__dirname, f), 'utf8')).join('\n');
  for (const m of used.matchAll(/\b[tT]\('(\w+)'/g)) a.ok(I.D[m[1]], 'brak klucza ' + m[1]);
  a.equal(I.pick('pl-PL'), 'pl'); a.equal(I.pick('pt-BR'), 'pt'); a.equal(I.pick('ja'), 'en');
});
test('godziny ciszy i własna strona', () => {
  a.ok(L.inQuiet('22:00', '07:00', 23 * 60)); a.ok(L.inQuiet('22:00', '07:00', 60)); a.ok(!L.inQuiet('22:00', '07:00', 7 * 60)); a.ok(L.inQuiet('12:00', '13:00', 750)); a.ok(!L.inQuiet('12:00', '12:00', 720)); a.ok(!L.inQuiet('x', '07:00', 1));
  a.equal(L.customSite('https://www.a.pl/x').host, 'a.pl'); for (const x of ['http://a.pl', 'file:///x', 'https://u:p@a.pl', 'https://localhost', 'x']) a.equal(L.customSite(x), null);
});
