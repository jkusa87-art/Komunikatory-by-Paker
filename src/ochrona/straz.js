'use strict';
// Ochrona przed oszustwami: rozmowy, linki, pliki i powiadomienia. Wszystko oceniane na komputerze, treść rozmów nigdzie nie wychodzi.
const fs = require('fs'); const path = require('path');
const G = require('./adresy'); const S = require('./oszustwa');
// Listy ostrzeżeń: CERT Polska i HaGeZi. Pobieramy całe listy, więc nikt nie wie, jakie adresy sprawdzasz.
// HaGeZi: 31.12.2026 konto autora zniknęło z GitHuba, bierzemy z jego kopii na GitLabie, a w razie kłopotów z następnych adresów.
const FROM = ['https://gitlab.com/hagezi/mirror/-/raw/main/dns-blocklists/wildcard/', 'https://cdn.jsdelivr.net/gh/hagezi/dns-blocklists@latest/wildcard/', 'https://raw.githubusercontent.com/hagezi/dns-blocklists/main/wildcard/'];
const mirrors = (u) => (u.startsWith(FROM[0]) ? FROM.map((x) => x + u.slice(FROM[0].length)) : [u]);
const LISTS = [['cert', 'https://hole.cert.pl/domains/v2/domains.txt', 100, 1], ['t0', FROM[0] + 'tif.mini-onlydomains.txt', 1000, 12], ['t1', FROM[0] + 'fake-onlydomains.txt', 1000, 12]];
const RISKY = /\.(exe|msi|msix|appx|bat|cmd|com|scr|pif|ps1|vbs|vbe|js|jse|wsf|hta|lnk|reg|jar|apk|iso|img|vhdx?|dll|cpl|one|xll|docm|xlsm|pptm)$/i;
const GOOD = [...new Set(G.BRANDS.flatMap((b) => b.ok).filter((d) => d.includes('.')).concat('gov.pl', 'google.com', 'youtube.com', 'youtu.be', 'pakersoft.com', 'wikipedia.org', 'zoom.us', 'linkedin.com', 'github.com', 'apple.com', 'amazon.com', 'amazon.pl'))];
const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8').trim();
const CODE = read('oszustwa.js') + '\n;' + read('rozmowy.js').replace(/;$/, '');
const FEED = /(^|\.)(facebook|instagram|x|twitter|linkedin)\.com$/;

// Komunikatory podmieniają linki na własne przekierowania; sprawdzamy i otwieramy adres docelowy.
function unwrap(url) {
  try {
    const u = new URL(url); const h = u.hostname;
    const t = /^(l|lm)\.(facebook|instagram|messenger)\.com$/.test(h) ? u.searchParams.get('u') : /(^|\.)slack-redir\.net$/.test(h) ? u.searchParams.get('url') : /(^|\.)vk\.(com|ru)$/.test(h) && u.pathname === '/away.php' ? u.searchParams.get('to') : /(^|\.)linkedin\.com$/.test(h) && /^\/safety\/go/.test(u.pathname) ? u.searchParams.get('url') : '';
    if (t && /^https?:$/.test(new URL(t).protocol)) return t;
  } catch { /* zostaje adres z linku */ }
  return url;
}
function inList(set, host) { for (let x = host; x.includes('.'); x = x.slice(x.indexOf('.') + 1)) if (set.has(x)) return true; return false; }

module.exports = function (dir, fetchText) {
  let bad = new Set();
  const file = (n) => path.join(dir, 'ochrona', n + '.txt');
  const load = () => { const s = new Set(); for (const [n] of LISTS) { try { for (const x of fs.readFileSync(file(n), 'utf8').split(/\r?\n/)) { const d = x.trim().toLowerCase(); if (d && d[0] !== '#' && /^[a-z0-9.-]+$/.test(d)) s.add(d); } } catch { /* jeszcze nie pobrana */ } } bad = s; };
  async function refresh() {
    fs.mkdirSync(path.join(dir, 'ochrona'), { recursive: true }); let got = 0;
    for (const [n, u, min, hours] of LISTS) {
      try { if (Date.now() - fs.statSync(file(n)).mtimeMs < hours * 3600e3) continue; } catch { /* brak pliku */ }
      for (const a of mirrors(u)) try { const s = await fetchText(a); if (s.split('\n').length < min) throw new Error('za krótka'); fs.writeFileSync(file(n), s); got++; break; } catch (e) { console.warn('lista', n, e.message); }
    }
    if (got || !bad.size) load();
  }
  return {
    refresh, load, unwrap, size: () => bad.size,
    // true = nie otwieraj bez pytania
    danger(url) {
      let h; try { const u = new URL(url); if (!/^https?:$/.test(u.protocol)) return false; h = u.hostname.toLowerCase().replace(/^www\./, ''); } catch { return false; }
      const a = G.address(url); if (a && a.official) return false;
      return inList(bad, h) || !!(a && (a.kind === 'fake' || (a.kind === 'like' && !a.common)));
    },
    file: (name) => RISKY.test(name) || G.disguised(name),
    note(text) { const k = S.check(text, { trusted: (h) => GOOD.some((d) => h === d || h.endsWith('.' + d)) }); return k ? k.kind : ''; },
    // skrypt dla strony komunikatora (świat odizolowany: strona go nie widzi)
    code(url, lang, test) {
      let host; try { host = new URL(url).hostname; } catch { return ''; }
      const k = S.pack(lang); const T = require('../i18n').tr;
      return CODE + '(' + JSON.stringify({ host, chat: true, wide: true, ads: FEED.test(host), good: GOOD, kinds: k, test: !!test, text: { ad: T(lang, 'gAd'), scam: k.invest + ' ' + k.show, ask: k.money, code: k.blik, send: T(lang, 'gSend'), shop: k.shop, ok: T(lang, 'gOk') }, ...G.social }) + ')';
    },
    say: S.say,
  };
};
