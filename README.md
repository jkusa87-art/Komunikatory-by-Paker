# Komunikatory by Paker

Wszystkie rozmowy w jednym oknie: WhatsApp, Messenger, Telegram, Discord, Gadu-Gadu, Instagram, Slack, Microsoft Teams, Snapchat, X, LinkedIn, Threema, Element, VK, OK i własne strony. Darmowy program na Windows i Linux, bez konta Paker i bez naszego serwera.

[English](README.en.md) · [Pobierz](https://github.com/jkusa87-art/Komunikatory-by-Paker/releases/latest) · [pakersoft.com](https://pakersoft.com/?app=messengers)

> **Wersja testowa – zapraszamy do testów!** Logowania nie sprawdziliśmy jeszcze na prawdziwych kontach we wszystkich komunikatorach. Napisz, co działa, a co nie: pakersoft@gmail.com (podaj nazwę komunikatora i system, bez haseł i kodów QR).

## Co potrafi

- od 1 do 4 rozmów obok siebie, z zapamiętanym układem
- kilka kont tego samego komunikatora, każde w osobnej sesji
- liczniki nieprzeczytanych, także na ikonie na pasku zadań Windows
- powiadomienia, które po kliknięciu otwierają właściwą rozmowę; treść można ukryć
- tryb ciszy na żądanie i w wybranych godzinach
- blokada PIN-em, także po bezczynności
- jasny i ciemny wygląd, 14 języków, skróty Ctrl+1–9 i Ctrl+Tab
- usypianie nieużywanych okien, start z Windowsem, praca przy zegarze

## Warto wiedzieć

- **Signal i Viber** nie mają wersji przeglądarkowej, dlatego program uruchamia ich osobne aplikacje.
- **Wiadomości Google i Google Chat** otwierają się w osobnym oknie Chrome, bo Google nie pozwala logować się kontem w oknie innego programu. Z tego samego powodu do pozostałych komunikatorów loguj się hasłem lub kodem QR, a nie przyciskiem Google. Przycisk „Otwórz w Chrome” otwiera stronę tam, gdzie działają hasła zapisane w Google.
- **PIN** zasłania program, ale nie szyfruje danych na dysku.
- Instalator nie ma podpisu cyfrowego, więc Windows może ostrzec przed nieznanym wydawcą.
- Program jest niezależny. Nazwy i ikony komunikatorów należą do ich właścicieli i służą tylko do wskazania usługi.

## Budowanie

`npm ci`, `npm test`, `npm run e2e`, `npm run pack:win`, a potem NSIS z pliku `installer/komunikatory.nsi`.

Licencja: [GPL v3](LICENSE.txt) · [Prywatność](PRIVACY.md) · [Składniki](NOTICE.md)
