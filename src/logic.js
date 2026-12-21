'use strict';
const crypto = require('crypto');

// "(3) WhatsApp" -> 3, "(99+) Messenger" -> 99
function parseUnread(title) {
  const m = /^\s*\((\d+)\+?\)/.exec(title || '');
  return m ? Number(m[1]) : 0;
}
const under = (host, d) => host === d || host.endsWith('.' + d);

function isInternal(service, url) {
  let u; try { u = new URL(url); } catch { return false; }
  if (u.protocol !== 'https:') return false;
  if ((service.external || []).some((d) => under(u.hostname, d))) return false;
  return service.hosts.some((d) => under(u.hostname, d));
}
function safeExternal(url) {
  try { return ['https:', 'http:', 'mailto:', 'tel:'].includes(new URL(url).protocol); } catch { return false; }
}
function isGoogleLogin(url) {
  try { return new URL(url).hostname === 'accounts.google.com'; } catch { return false; }
}
function hashPin(pin, salt = crypto.randomBytes(16).toString('hex')) {
  return { salt, hash: crypto.scryptSync(String(pin), salt, 32).toString('hex') };
}
function checkPin(pin, rec) {
  if (!rec || !rec.hash) return false;
  return crypto.timingSafeEqual(Buffer.from(hashPin(pin, rec.salt).hash, 'hex'), Buffer.from(rec.hash, 'hex'));
}
const validPin = (p) => /^\d{4,8}$/.test(String(p));
// Po 5 błędach czekamy: 30 s, 60 s, 120 s... (maks. 15 min)
const lockDelay = (fails) => (fails < 5 ? 0 : Math.min(30000 * 2 ** (fails - 5), 900000));

// Wstawia konto do panelu; konto może być widoczne tylko w jednym miejscu.
function place(panes, id, index) {
  const out = panes.map((p) => (p === id ? null : p));
  out[index] = id;
  return out;
}
function resizePanes(panes, count, active) {
  const shown = panes.filter(Boolean);
  const act = panes[active];
  const order = act ? [act, ...shown.filter((x) => x !== act)] : shown;
  const keep = new Set(order.slice(0, count));
  const out = panes.filter((x) => x && keep.has(x));
  while (out.length < count) out.push(null);
  return out;
}
// Godziny ciszy, także przez północ (22:00–7:00). Czas w minutach od północy.
const toMin = (t) => { const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(t || ''); return m ? m[1] * 60 + +m[2] : null; };
function inQuiet(from, to, now) {
  const a = toMin(from); const b = toMin(to);
  if (a === null || b === null || a === b) return false;
  return a < b ? now >= a && now < b : now >= a || now < b;
}
// Własna strona: tylko https, bez hasła w adresie i bez adresów Google do logowania.
function customSite(url) {
  let u; try { u = new URL(String(url).trim()); } catch { return null; }
  if (u.protocol !== 'https:' || u.username || u.password || !u.hostname.includes('.')) return null;
  return { url: u.href, host: u.hostname.replace(/^www\./, '') };
}
module.exports = { toMin, inQuiet, customSite, parseUnread, isInternal, safeExternal, isGoogleLogin, hashPin, checkPin, validPin, lockDelay, place, resizePanes };
