'use strict';
// hosts: domeny, które zostają w oknie programu. Reszta linków idzie do przeglądarki.
module.exports = {
  whatsapp: { name: 'WhatsApp', url: 'https://web.whatsapp.com/', hosts: ['web.whatsapp.com'], color: '#1fa855', letter: 'W' },
  messenger: { name: 'Messenger', url: 'https://www.facebook.com/messages/', hosts: ['facebook.com', 'messenger.com'], external: ['l.facebook.com', 'lm.facebook.com', 'l.messenger.com'], popups: true, hint: 'fb', color: '#7a4dff', letter: 'M' },
  gg: { name: 'Gadu-Gadu (GG)', url: 'https://www.gg.pl/', hosts: ['gg.pl'], popups: true, hint: 'account', color: '#c98a00', letter: 'GG' },
  telegram: { name: 'Telegram', url: 'https://web.telegram.org/', hosts: ['web.telegram.org'], color: '#1c93d8', letter: 'T' },
  discord: { name: 'Discord', url: 'https://discord.com/app', hosts: ['discord.com'], hint: 'login', color: '#5865d8', letter: 'D' },
  instagram: { name: 'Instagram', url: 'https://www.instagram.com/direct/inbox/', hosts: ['instagram.com', 'facebook.com'], external: ['l.instagram.com', 'l.facebook.com'], popups: true, hint: 'account', color: '#c1357e', letter: 'I' },
  slack: { name: 'Slack', url: 'https://app.slack.com/client', hosts: ['slack.com'], external: ['slack-redir.net'], popups: true, hint: 'account', color: '#7d3a7a', letter: 'S' },
  teams: { name: 'Microsoft Teams', url: 'https://teams.microsoft.com/v2/', hosts: ['teams.microsoft.com', 'teams.live.com', 'teams.cloud.microsoft', 'login.microsoftonline.com', 'login.live.com', 'login.microsoft.com'], popups: true, hint: 'account', color: '#5558af', letter: 'T' },
  snapchat: { name: 'Snapchat', url: 'https://www.snapchat.com/web/', hosts: ['snapchat.com'], popups: true, hint: 'account', color: '#8f8400', letter: 'S' },
  x: { name: 'X', url: 'https://x.com/messages', hosts: ['x.com', 'twitter.com'], hint: 'account', color: '#3c4454', letter: 'X' },
  linkedin: { name: 'LinkedIn', url: 'https://www.linkedin.com/messaging/', hosts: ['linkedin.com'], hint: 'account', color: '#1f69b3', letter: 'L' },
  threema: { name: 'Threema', url: 'https://web.threema.com/', hosts: ['web.threema.com', 'web.threema.ch'], color: '#2f7d4f', letter: 'T' },
  element: { name: 'Element (Matrix)', url: 'https://app.element.io/', hosts: ['app.element.io'], hint: 'account', color: '#0b8a6b', letter: 'E' },
  vk: { name: 'VK', url: 'https://vk.com/im', hosts: ['vk.com', 'vk.ru', 'vk.me'], popups: true, hint: 'account', color: '#2a6fc4', letter: 'VK' },
  ok: { name: 'OK (Odnoklassniki)', url: 'https://ok.ru/messages', hosts: ['ok.ru', 'id.vk.com', 'id.vk.ru'], popups: true, hint: 'account', color: '#c8650f', letter: 'OK' },
  // Google nie pozwala logować się kontem w oknie innego programu, dlatego otwieramy Chrome.
  gmessages: { nameKey: 'gmessages', name: 'Google Messages', app: true, url: 'https://messages.google.com/web/', hint: 'inChrome', color: '#2f7cf6', letter: 'G' },
  gchat: { name: 'Google Chat', app: true, url: 'https://chat.google.com/', hint: 'inChrome', color: '#188a4a', letter: 'C' },
  viber: { name: 'Viber', app: true, hint: 'signal', color: '#6f5bd0', letter: 'V' },
  signal: { name: 'Signal', app: true, hint: 'signal', color: '#5b6b8c', letter: 'S' },
};
