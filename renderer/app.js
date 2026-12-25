'use strict';
let lang = 'en';
const t = (k, n) => I18N.tr(lang, k, n);
const $ = (id) => document.getElementById(id);
const I = {
  plus: 'M12 5v14M5 12h14', bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', belloff: 'M6 16V11a6 6 0 0 1 9-5M18 11v5l2 2H8M10 21h4M4 4l16 16', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
  gear: 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z', reload: 'M20 11a8 8 0 1 0-2 6M20 5v6h-6', minus: 'M5 12h14', up: 'M12 19V5M6 11l6-6 6 6', close: 'M6 6l12 12M18 6L6 18', out: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
};
const svg = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[k]}"/></svg>`;
function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) { if (k === 'html') e.innerHTML = v; else if (k in e) e[k] = v; else e.setAttribute(k, v); }
  e.append(...kids.filter((x) => x !== null && x !== undefined)); return e;
}
const call = (...a) => window.api.call(...a);
let S = null; let modal = null; let drag = null; let paneKey = '';

const dot = (x) => { const s = typeof x === 'string' ? S.services[x] : x; const icon = s.icon || S.services[s.service]?.icon;
  if (icon) return el('img', { className: 'dot ikona', src: icon, alt: '', draggable: false }); // własne strony nie mają ikony, zostaje litera
  const d = el('span', { className: 'dot', textContent: s.letter }); d.style.background = s.color; return d; };
function ib(icon, title, fn) { return el('button', { className: 'ib', title, ariaLabel: title, html: svg(icon), onclick: fn }); }

function sendRects() {
  if (!S) return;
  const list = [...document.querySelectorAll('.body')].map((b) => { const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  call('rects', list, !!modal || !!drag || !!$('paker-set'));
}
function template() {
  const m = $('main'); const n = S.count; const a = drag ?? S.split;
  m.style.gridTemplateColumns = n === 1 ? '1fr' : n === 3 ? 'repeat(3,minmax(0,1fr))' : `minmax(0,${a}fr) minmax(0,${1 - a}fr)`;
  m.style.gridTemplateRows = n === 4 ? '1fr 1fr' : '1fr';
  const h = m.querySelector('.split'); if (h) h.style.left = a * 100 + '%';
}
function renderPanes() {
  const key = JSON.stringify([lang, S.count, S.panes, S.active, S.accounts.map((a) => [a.id, a.name, a.zoom, a.status])]);
  if (key === paneKey) return template();
  paneKey = key;
  const m = $('main'); m.className = S.count > 1 ? 'many' : ''; m.replaceChildren();
  S.panes.forEach((id, i) => {
    const a = S.accounts.find((x) => x.id === id);
    const body = el('div', { className: 'body' });
    const head = el('div', { className: 'head' });
    if (a) {
      head.append(el('b', { textContent: a.name }), ib('minus', t('minus'), () => call('zoom', a.id, -1)), el('small', { textContent: Math.round(a.zoom * 100) + '%' }), ib('plus', t('plus'), () => call('zoom', a.id, 1)),
        ib('reload', t('back'), () => call('reload', a.id)), ib('out', t('chrome'), () => call('chrome', a.id)), ib('close', t('hide'), () => call('hide', a.id)));
      if (a.status === 'error' || a.status === 'crashed') body.append(el('div', { className: 'msg' }, el('p', { textContent: t(a.status) }), el('button', { className: 'btn pri', textContent: t('retry'), onclick: () => call('reload', a.id) })));
      else body.append(el('div', { className: 'msg', textContent: t('loading') }));
    } else {
      head.append(el('b', { textContent: t('empty') }));
      body.append(S.accounts.length
        ? el('div', { className: 'msg' }, el('p', { textContent: t('emptyP') }))
        : el('div', { className: 'msg' }, el('img', { className: 'hero', src: '../build/anim.webp', alt: '' }), el('h2', { textContent: t('app') }), el('p', { textContent: t('tag') }), el('button', { className: 'btn pri', textContent: t('addT'), onclick: openAdd })));
    }
    m.append(el('section', { className: 'pane' + (i === S.active ? ' on' : ''), onmousedown: (e) => { if (i !== S.active && !e.target.closest('button')) call('activate', i); } }, head, body));
  });
  if (S.count === 2 || S.count === 4) {
    const h = el('div', { className: 'split' });
    h.onpointerdown = (e) => { h.setPointerCapture(e.pointerId); h.classList.add('drag'); drag = S.split; sendRects(); };
    h.onpointermove = (e) => { if (drag === null) return; const r = m.getBoundingClientRect(); drag = Math.min(0.75, Math.max(0.25, (e.clientX - r.x) / r.width)); template(); };
    h.onpointerup = h.onpointercancel = async () => { if (drag === null) return; const v = drag; S.split = v; drag = null; h.classList.remove('drag'); await call('split', v); sendRects(); };
    m.append(h);
  }
  template();
}
function rail(id, icon, label, title, act) { const b = $(id); b.innerHTML = svg(icon); b.append(el('span', { className: 'nm', textContent: label })); b.title = title; b.classList.toggle('act', !!act); }
function renderRail() {
  $('nav').replaceChildren(...S.accounts.map((a) => {
    const i = S.panes.indexOf(a.id);
    const b = el('button', { className: `rail ${i >= 0 ? 'open' : ''} ${i === S.active ? 'on' : ''} ${a.status}`, title: a.name + (a.status === 'asleep' ? ` (${t('asleep')})` : ''), onclick: () => call('show', a.id), onkeydown: (e) => { if (e.key === 'Delete') call('remove', a.id); } }, dot(a), el('span', { className: 'nm', textContent: a.name }));
    if (a.unread) b.append(el('span', { className: 'badge', textContent: a.unread > 99 ? '99+' : a.unread }));
    const del = `${t('remove')}: ${a.name}`;
    return el('div', { className: 'item', oncontextmenu: (e) => { e.preventDefault(); call('menu', a.id); } }, b, el('button', { className: 'del', title: del, ariaLabel: del, html: svg('close'), onclick: () => call('remove', a.id) }));
  }));
  rail('add', 'plus', t('add'), t('addT')); rail('dnd', S.dnd ? 'belloff' : 'bell', t('dnd'), t('dndT'), S.dnd); rail('lock', 'lock', t('lock'), t('lock')); rail('settings', 'gear', t('settings'), t('settingsT'));
  const lines = { 1: '', 2: 'M12 4v16', 3: 'M9 4v16M15 4v16', 4: 'M12 4v16M3 12h18' };
  $('counts').replaceChildren(...[1, 2, 3, 4].map((n) => el('button', { className: n === S.count ? 'on' : '', title: `${t('view')}: ${n}`, ariaLabel: `${t('view')}: ${n}`, html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 4h18v16H3z${lines[n]}"/></svg>`, onclick: () => call('count', n) })));
}
let badgeN = -1;
function renderBadge() {
  const n = S.accounts.reduce((s, a) => s + a.unread, 0); document.title = (n ? `(${n}) ` : '') + t('app'); if (n === badgeN) return; badgeN = n;
  
  if (!n) return call('badge', null, 0);
  const c = el('canvas', { width: 32, height: 32 }); const x = c.getContext('2d');
  x.fillStyle = '#e5383b'; x.beginPath(); x.arc(16, 16, 16, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = `bold ${n > 9 ? 17 : 22}px Segoe UI, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n > 99 ? '99' : n, 16, 17);
  call('badge', c.toDataURL(), n);
}

function show(name) { modal = name; $('modal').classList.toggle('hidden', !name); sendRects(); if (name) { const f = $('box').querySelector('button,input'); if (f) f.focus(); } }
const closeModal = () => show(null);
function openAdd() {
  const err = el('div', { className: 'err', role: 'status' });
  const url = el('input', { type: 'url', placeholder: 'https://', ariaLabel: t('custom') });
  const own = el('form', { className: 'custom', onsubmit: async (e) => { e.preventDefault(); if (await call('addCustom', url.value)) closeModal(); else err.textContent = t('customBad'); } }, url, el('button', { className: 'btn', textContent: t('add') }));
  $('box').replaceChildren(el('h1', { textContent: t('addT') }), el('p', { textContent: t('addP') }), el('div', { className: 'grid2' }, ...Object.entries(S.services).map(([k, s]) => el('button', { className: 'svc', onclick: () => { closeModal(); if (s.app) call(k); else call('add', k); } }, dot(k), el('div', {}, el('b', { textContent: s.name }), el('span', { textContent: t(s.hint, s.name) }))))),
    el('h3', { textContent: t('custom') }), el('p', { textContent: t('customP') }), own, err,
    el('div', { className: 'end' }, el('button', { className: 'btn', textContent: t('close'), onclick: closeModal })));
  show('add');
}
/* Wspólne okno ustawień Paker: „Ustawienia” (tryb i język) oraz „Ustawienia programu” (konta, blokada, powiadomienia). */
let setHost = null;
window.PakerProgramSettings = { mount(host) { setHost = host; host.classList.add('own'); drawSettings(); return () => { setHost = null; }; } };
function openSettings(msg) {
  if (modal) closeModal();
  if (!$('paker-set')) $('paker-settings').click();
  if (!setHost || setHost.style.display === 'none') { document.querySelectorAll('#paker-set .ps-t')[1].click(); }
  drawSettings(msg);
}
function drawSettings(msg) {
  if (!setHost) return;
  const id = (x) => 'f-' + x;
  const check = (k) => el('div', { className: 'line' }, el('label', { htmlFor: id(k), textContent: t(k) }), el('input', { type: 'checkbox', id: id(k), checked: S[k], onchange: async (e) => { await call('setting', k, e.target.checked); if (k === 'autostart') { S = await call('state'); $('f-tray').checked = S.tray; } } }));
  const pick = (k, label, opts) => { const s = el('select', { id: id(k), onchange: (e) => { if (k === 'lockIdle' && !S.hasPin && e.target.value !== '0') { e.target.value = '0'; err.textContent = t('needPin'); return; } call('setting', k, Number(e.target.value)); } }, ...opts.map((o) => el('option', { value: o, textContent: o ? t('min', o) : t('never') }))); s.value = String(S[k]); return el('div', { className: 'line' }, el('label', { htmlFor: id(k), textContent: label }), s); };
  const err = el('div', { className: 'err', role: 'status', textContent: msg || '' });
  const pin = (ph) => el('input', { type: 'password', inputMode: 'numeric', maxLength: 8, placeholder: ph, ariaLabel: ph, autocomplete: 'off' });
  const old = pin(t('pinOld')); const nw = pin(t('pinNew'));
  const setPin = async (v) => { const r = await call('setPin', v, old.value); if (r !== 'ok') { err.textContent = t(r === 'old' ? 'pinOldBad' : 'pinBad'); return; } S = await call('state'); drawSettings(t(v ? 'pinOk' : 'pinGone')); };
  const quietLine = () => { const tm = (k) => el('input', { type: 'time', value: S[k], ariaLabel: t(k), onchange: (e) => call('setting', k, e.target.value) }); const l = check('quiet'); l.lastChild.before(el('span', { textContent: t('from') }), tm('from'), el('span', { textContent: t('to') }), tm('to')); return l; };
  setHost.replaceChildren(...[el('h3', { textContent: t('accounts') }),
    ...(S.accounts.length ? S.accounts.map((a) => el('div', { className: 'line' }, dot(a), el('input', { className: 'nm', value: a.name, maxLength: 40, ariaLabel: t('name'), onchange: (e) => call('rename', a.id, e.target.value) }), Object.assign(ib('up', t('up'), async () => { await call('up', a.id); S = await call('state'); drawSettings(); }), { disabled: S.accounts[0].id === a.id }), el('button', { className: 'btn', textContent: t('remove'), onclick: async () => { await call('remove', a.id); S = await call('state'); drawSettings(); } }))) : [el('p', { textContent: t('none') })]),
    el('h3', { textContent: t('settings') }), check('guard'), el('p', { textContent: t('guardP') }), S.windows ? check('autostart') : null, check('tray'), check('priv'), quietLine(), pick('sleep', t('sleep'), [0, 15, 30, 60]), el('p', { textContent: t('sleepP') }),
    el('h3', { textContent: t('pin') }), el('p', { textContent: t('pinP') }),
    el('div', { className: 'pinrow' }, S.hasPin ? old : null, nw, el('button', { className: 'btn', textContent: t('pinSet'), onclick: () => (nw.value ? setPin(nw.value) : (err.textContent = t('pinBad'))) }), S.hasPin ? el('button', { className: 'btn', textContent: t('pinOff'), onclick: () => setPin('') }) : null),
    err, pick('lockIdle', t('idle'), [0, 1, 5, 15, 30]),
    el('p', { textContent: t('keys') }), el('h3', { textContent: t('about') }), el('p', { textContent: `${t('app')} ${S.version} · pakersoft.com. ${t('aboutP')}` }), el('button', { className: 'btn', textContent: t('site'), onclick: () => call('site') })].filter(Boolean));
}
function renderLock() {
  const L = $('lockscreen'); const was = !L.classList.contains('hidden');
  L.classList.toggle('hidden', !S.locked); if (!S.locked) { L.replaceChildren(); return; } if (was) return;
  if (modal) closeModal(); $('paker-set')?.remove(); setHost = null;
  const inp = el('input', { type: 'password', inputMode: 'numeric', maxLength: 8, ariaLabel: 'PIN', autocomplete: 'off' }); const err = el('div', { className: 'err', role: 'alert' });
  const form = el('form', { onsubmit: async (e) => { e.preventDefault(); const ok = await call('unlock', inp.value); inp.value = ''; if (ok) return; const s = await call('state'); const w = Math.ceil((s.until - Date.now()) / 1000); err.textContent = w > 0 ? t('wait', w) : t('wrong'); inp.focus(); } }, inp, el('button', { className: 'btn pri', textContent: t('unlock') }));
  L.replaceChildren(el('div', {}, el('img', { src: '../build/icon.png', alt: '' }), el('h1', { textContent: t('locked') }), form, err, el('button', { className: 'link', textContent: t('forgot'), onclick: () => call('forgotPin') })));
  inp.focus();
}
function update(s) { S = s; lang = s.lang; document.documentElement.lang = lang; $('theme').value = S.theme; $('lang').value = S.langSet; renderRail(); renderPanes(); renderBadge(); renderLock(); sendRects(); }

$('add').onclick = () => openAdd();
$('settings').onclick = () => { if (!$('paker-set')) $('paker-settings').click(); };
$('lang').append(el('option', { value: 'auto' }), ...I18N.CODES.map((c) => el('option', { value: c })));
$('lang').onchange = async (e) => { await call('setting', 'lang', e.target.value); update(await call('state')); };
$('theme').onchange = (e) => call('setting', 'theme', e.target.value);
new MutationObserver(sendRects).observe(document.body, { childList: true }); // okno ustawień chowa strony komunikatorów
$('dnd').onclick = () => call('setting', 'dnd', !S.dnd);
$('lock').onclick = () => (S.hasPin ? call('lock') : openSettings(t('needPin')));
$('modal').onmousedown = (e) => { if (e.target === $('modal')) closeModal(); };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal) closeModal(); });
addEventListener('resize', sendRects);
new ResizeObserver(sendRects).observe($('main'));
let nt; window.api.onNotice((x) => { const n = $('notice'); n.textContent = x; n.classList.remove('hidden'); sendRects(); clearTimeout(nt); nt = setTimeout(() => { n.classList.add('hidden'); sendRects(); }, 9000); });
window.api.onState(update);
call('state').then(update);
