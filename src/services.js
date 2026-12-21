'use strict';
// hosts: domeny, które zostają w oknie programu. Reszta linków idzie do przeglądarki.
module.exports = {
  whatsapp: { name: 'WhatsApp', url: 'https://web.whatsapp.com/', hosts: ['web.whatsapp.com'], color: '#1fa855', letter: 'W' },
  messenger: { name: 'Messenger', url: 'https://www.facebook.com/messages/', hosts: ['facebook.com', 'messenger.com'], external: ['l.facebook.com', 'lm.facebook.com', 'l.messenger.com'], popups: true, hint: 'fb', color: '#7a4dff', letter: 'M' },
  telegram: { name: 'Telegram', url: 'https://web.telegram.org/', hosts: ['web.telegram.org'], color: '#1c93d8', letter: 'T' },
  discord: { name: 'Discord', url: 'https://discord.com/app', hosts: ['discord.com'], hint: 'login', color: '#5865d8', letter: 'D' },
  instagram: { name: 'Instagram', url: 'https://www.instagram.com/direct/inbox/', hosts: ['instagram.com', 'facebook.com'], external: ['l.instagram.com', 'l.facebook.com'], popups: true, hint: 'account', color: '#c1357e', letter: 'I' },
  slack: { name: 'Slack', url: 'https://app.slack.com/client', hosts: ['slack.com'], external: ['slack-redir.net'], popups: true, hint: 'account', color: '#7d3a7a', letter: 'S' },
  teams: { name: 'Microsoft Teams', url: 'https://teams.microsoft.com/v2/', hosts: ['teams.microsoft.com', 'teams.live.com', 'teams.cloud.microsoft', 'login.microsoftonline.com', 'login.live.com', 'login.microsoft.com'], popups: true, hint: 'account', color: '#5558af', letter: 'T' },
  // Google nie pozwala logować się kontem w oknie innego programu, dlatego otwieramy Chrome.
  gmessages: { nameKey: 'gmessages', name: 'Google Messages', app: true, url: 'https://messages.google.com/web/', hint: 'inChrome', color: '#2f7cf6', letter: 'G' },
  signal: { name: 'Signal', app: true, hint: 'signal', color: '#5b6b8c', letter: 'S' },
};
