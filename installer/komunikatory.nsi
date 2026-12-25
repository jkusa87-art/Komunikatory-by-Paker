; Instalator „Komunikatory by Paker” – NSIS 3, kodowanie UTF-8
Unicode true
!define LP_FULL
ManifestDPIAware true
!define APPNAME "Komunikatory by Paker"
!define EXE "Komunikatory by Paker.exe"
!ifndef VERSION
  !define VERSION "0.1.0"
!endif
!ifndef SRCDIR
  !define SRCDIR "dist\win-unpacked"
!endif
!define UNINSTKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\PakerKomunikatory"

Name "$(T_WELCOME)"
OutFile "..\dist\Komunikatory-Windows.exe"
InstallDir "$PROGRAMFILES64\Komunikatory by Paker"
InstallDirRegKey HKLM "${UNINSTKEY}" "InstallLocation"
RequestExecutionLevel admin
SetCompressor /SOLID lzma
SetCompressorDictSize 64
BrandingText "$(T_WELCOME) ${VERSION}"
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "${APPNAME}"
VIAddVersionKey "FileDescription" "Instalator ${APPNAME}"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "Copyright © 2026 PakerSoft (pakersoft.com) – licencja GPL v3"
VIAddVersionKey "CompanyName" "PakerSoft"

!include "MUI2.nsh"
!include "x64.nsh"
!include "FileFunc.nsh"
!include "LogicLib.nsh"
!include "nsDialogs.nsh"
!include "skroty.nsh"

!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "welcome.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "welcome.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "header.bmp"
!define MUI_ABORTWARNING
!define MUI_LANGDLL_REGISTRY_ROOT "HKLM"
!define MUI_LANGDLL_REGISTRY_KEY "Software\Paker\Komunikatory"
!define MUI_LANGDLL_REGISTRY_VALUENAME "InstallerLanguage"

!define MUI_WELCOMEPAGE_TITLE "$(T_WELCOME)"
!define MUI_WELCOMEPAGE_TEXT "$(T_WELCOME_TEXT)"

!define MUI_PAGE_CUSTOMFUNCTION_SHOW WelcomeAnimShow
!define MUI_PAGE_CUSTOMFUNCTION_LEAVE WelcomeAnimLeave
!insertmacro MUI_PAGE_WELCOME
Page custom LangPageShow LangPageLeave

; ───── animowany ekran powitalny (4 klatki, kolejność tam i z powrotem) ─────
Var AnimIdx
Var AnimImg
Function WelcomeAnimShow
  InitPluginsDir
  File "/oname=$PLUGINSDIR\wa1.bmp" "welcome-1.bmp"
  File "/oname=$PLUGINSDIR\wa2.bmp" "welcome-2.bmp"
  File "/oname=$PLUGINSDIR\wa3.bmp" "welcome-3.bmp"
  File "/oname=$PLUGINSDIR\wa4.bmp" "welcome-4.bmp"
  StrCpy $AnimIdx 0
  StrCpy $AnimImg ""
  ${NSD_CreateTimer} WelcomeAnimTick 250
FunctionEnd
Function WelcomeAnimTick
  Push $0
  IntOp $AnimIdx $AnimIdx + 1
  ${If} $AnimIdx >= 6
    StrCpy $AnimIdx 0
  ${EndIf}
  ${If} $AnimIdx > 3
    IntOp $0 7 - $AnimIdx
  ${Else}
    IntOp $0 $AnimIdx + 1
  ${EndIf}
  ${If} $AnimImg != ""
    ${NSD_FreeImage} $AnimImg
  ${EndIf}
  ${NSD_SetStretchedImage} $mui.WelcomePage.Image "$PLUGINSDIR\wa$0.bmp" $AnimImg
  Pop $0
FunctionEnd
Function WelcomeAnimLeave
  ${NSD_KillTimer} WelcomeAnimTick
FunctionEnd

!insertmacro MUI_PAGE_LICENSE "license.txt"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES

!define MUI_FINISHPAGE_TITLE "$(T_FINISH)"
!define MUI_FINISHPAGE_TEXT "$(T_FINISH_TEXT)"
!define MUI_FINISHPAGE_RUN ""
!define MUI_FINISHPAGE_RUN_TEXT "$(T_RUN)"
!define MUI_FINISHPAGE_RUN_FUNCTION RunApp
!define MUI_PAGE_CUSTOMFUNCTION_SHOW FinishImgShow
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "Polish"
!insertmacro MUI_LANGUAGE "German"
!insertmacro MUI_LANGUAGE "French"
!insertmacro MUI_LANGUAGE "Spanish"
!insertmacro MUI_LANGUAGE "Italian"
!insertmacro MUI_LANGUAGE "PortugueseBR"
!insertmacro MUI_LANGUAGE "Dutch"
!insertmacro MUI_LANGUAGE "Czech"
!insertmacro MUI_LANGUAGE "Slovak"
!insertmacro MUI_LANGUAGE "Ukrainian"
!insertmacro MUI_LANGUAGE "Russian"
!insertmacro MUI_LANGUAGE "Turkish"
!insertmacro MUI_LANGUAGE "SimpChinese"
!include "langpage.nsh"
!insertmacro MUI_RESERVEFILE_LANGDLL

LangString M_DATA ${LANG_ENGLISH} "Also remove signed-in accounts and settings from this computer?"
LangString M_DATA ${LANG_POLISH} "Usunąć też zalogowane konta i ustawienia z tego komputera?"
LangString M_DATA ${LANG_GERMAN} "Auch angemeldete Konten und Einstellungen von diesem Computer löschen?"
LangString M_DATA ${LANG_FRENCH} "Supprimer aussi les comptes connectés et les réglages de cet ordinateur ?"
LangString M_DATA ${LANG_SPANISH} "¿Borrar también las cuentas conectadas y los ajustes de este ordenador?"
LangString M_DATA ${LANG_ITALIAN} "Rimuovere anche gli account collegati e le impostazioni da questo computer?"
LangString M_DATA ${LANG_PORTUGUESEBR} "Remover também as contas conectadas e as configurações deste computador?"
LangString M_DATA ${LANG_DUTCH} "Ook aangemelde accounts en instellingen van deze computer verwijderen?"
LangString M_DATA ${LANG_CZECH} "Odstranit z počítače i přihlášené účty a nastavení?"
LangString M_DATA ${LANG_SLOVAK} "Odstrániť z počítača aj prihlásené účty a nastavenia?"
LangString M_DATA ${LANG_UKRAINIAN} "Видалити також підключені облікові записи та налаштування з цього комп’ютера?"
LangString M_DATA ${LANG_RUSSIAN} "Удалить также подключённые аккаунты и настройки с этого компьютера?"
LangString M_DATA ${LANG_TURKISH} "Oturum açılmış hesaplar ve ayarlar da bu bilgisayardan silinsin mi?"
LangString M_DATA ${LANG_SIMPCHINESE} "是否同时删除此电脑上已登录的账号和设置？"
LangString T_WELCOME ${LANG_ENGLISH} "Safe Messengers by Paker"
LangString T_WELCOME_TEXT ${LANG_ENGLISH} "all your chats in one window$\r$\n$\r$\nA free program from the Paker family – no account needed. Click Next to continue."
LangString T_FINISH ${LANG_ENGLISH} "Done"
LangString T_FINISH_TEXT ${LANG_ENGLISH} "Safe Messengers by Paker is installed."
LangString T_RUN ${LANG_ENGLISH} "Run Safe Messengers by Paker"
LangString M_X64 ${LANG_ENGLISH} "This program requires 64-bit Windows 10 or 11."
LangString M_SHORTCUT ${LANG_ENGLISH} "all your chats in one window"
LangString T_WELCOME ${LANG_POLISH} "Bezpieczne Komunikatory by Paker"
LangString T_WELCOME_TEXT ${LANG_POLISH} "wszystkie rozmowy w jednym oknie$\r$\n$\r$\nDarmowy program z rodziny Paker – bez konta. Kliknij Dalej, aby kontynuować."
LangString T_FINISH ${LANG_POLISH} "Gotowe"
LangString T_FINISH_TEXT ${LANG_POLISH} "Program Bezpieczne Komunikatory by Paker jest zainstalowany."
LangString T_RUN ${LANG_POLISH} "Uruchom Bezpieczne Komunikatory by Paker"
LangString M_X64 ${LANG_POLISH} "Ten program wymaga 64-bitowego Windows 10 lub 11."
LangString M_SHORTCUT ${LANG_POLISH} "wszystkie rozmowy w jednym oknie"
LangString T_WELCOME ${LANG_GERMAN} "Sichere Messenger by Paker"
LangString T_WELCOME_TEXT ${LANG_GERMAN} "alle Chats in einem Fenster$\r$\n$\r$\nEin kostenloses Programm aus der Paker-Familie – ohne Konto. Klicken Sie auf „Weiter“, um fortzufahren."
LangString T_FINISH ${LANG_GERMAN} "Fertig"
LangString T_FINISH_TEXT ${LANG_GERMAN} "Sichere Messenger by Paker wurde installiert."
LangString T_RUN ${LANG_GERMAN} "Sichere Messenger by Paker starten"
LangString M_X64 ${LANG_GERMAN} "Dieses Programm benötigt Windows 10 oder 11 (64 Bit)."
LangString M_SHORTCUT ${LANG_GERMAN} "alle Chats in einem Fenster"
LangString T_WELCOME ${LANG_FRENCH} "Messageries Sûres by Paker"
LangString T_WELCOME_TEXT ${LANG_FRENCH} "toutes vos discussions dans une fenêtre$\r$\n$\r$\nUn programme gratuit de la famille Paker – sans compte. Cliquez sur Suivant pour continuer."
LangString T_FINISH ${LANG_FRENCH} "Terminé"
LangString T_FINISH_TEXT ${LANG_FRENCH} "Messageries Sûres by Paker est installé."
LangString T_RUN ${LANG_FRENCH} "Lancer Messageries Sûres by Paker"
LangString M_X64 ${LANG_FRENCH} "Ce programme nécessite Windows 10 ou 11 en 64 bits."
LangString M_SHORTCUT ${LANG_FRENCH} "toutes vos discussions dans une fenêtre"
LangString T_WELCOME ${LANG_SPANISH} "Mensajeros Seguros by Paker"
LangString T_WELCOME_TEXT ${LANG_SPANISH} "todos tus chats en una ventana$\r$\n$\r$\nUn programa gratuito de la familia Paker, sin cuenta. Haga clic en Siguiente para continuar."
LangString T_FINISH ${LANG_SPANISH} "Listo"
LangString T_FINISH_TEXT ${LANG_SPANISH} "Mensajeros Seguros by Paker está instalado."
LangString T_RUN ${LANG_SPANISH} "Ejecutar Mensajeros Seguros by Paker"
LangString M_X64 ${LANG_SPANISH} "Este programa requiere Windows 10 u 11 de 64 bits."
LangString M_SHORTCUT ${LANG_SPANISH} "todos tus chats en una ventana"
LangString T_WELCOME ${LANG_ITALIAN} "Messaggistica Sicura by Paker"
LangString T_WELCOME_TEXT ${LANG_ITALIAN} "tutte le chat in una finestra$\r$\n$\r$\nUn programma gratuito della famiglia Paker, senza account. Fai clic su Avanti per continuare."
LangString T_FINISH ${LANG_ITALIAN} "Fine"
LangString T_FINISH_TEXT ${LANG_ITALIAN} "Messaggistica Sicura by Paker è installato."
LangString T_RUN ${LANG_ITALIAN} "Avvia Messaggistica Sicura by Paker"
LangString M_X64 ${LANG_ITALIAN} "Questo programma richiede Windows 10 o 11 a 64 bit."
LangString M_SHORTCUT ${LANG_ITALIAN} "tutte le chat in una finestra"
LangString T_WELCOME ${LANG_PORTUGUESEBR} "Mensageiros Seguros by Paker"
LangString T_WELCOME_TEXT ${LANG_PORTUGUESEBR} "todas as conversas em uma janela$\r$\n$\r$\nUm programa gratuito da família Paker, sem conta. Clique em Seguinte para continuar."
LangString T_FINISH ${LANG_PORTUGUESEBR} "Concluído"
LangString T_FINISH_TEXT ${LANG_PORTUGUESEBR} "Mensageiros Seguros by Paker foi instalado."
LangString T_RUN ${LANG_PORTUGUESEBR} "Executar Mensageiros Seguros by Paker"
LangString M_X64 ${LANG_PORTUGUESEBR} "Este programa requer Windows 10 ou 11 de 64 bits."
LangString M_SHORTCUT ${LANG_PORTUGUESEBR} "todas as conversas em uma janela"
LangString T_WELCOME ${LANG_DUTCH} "Veilige Berichten by Paker"
LangString T_WELCOME_TEXT ${LANG_DUTCH} "al je chats in één venster$\r$\n$\r$\nEen gratis programma uit de Paker-familie – zonder account. Klik op Volgende om door te gaan."
LangString T_FINISH ${LANG_DUTCH} "Klaar"
LangString T_FINISH_TEXT ${LANG_DUTCH} "Veilige Berichten by Paker is geïnstalleerd."
LangString T_RUN ${LANG_DUTCH} "Veilige Berichten by Paker starten"
LangString M_X64 ${LANG_DUTCH} "Dit programma vereist 64-bits Windows 10 of 11."
LangString M_SHORTCUT ${LANG_DUTCH} "al je chats in één venster"
LangString T_WELCOME ${LANG_CZECH} "Bezpečné komunikátory by Paker"
LangString T_WELCOME_TEXT ${LANG_CZECH} "všechny chaty v jednom okně$\r$\n$\r$\nBezplatný program z rodiny Paker – bez účtu. Pokračujte kliknutím na Další."
LangString T_FINISH ${LANG_CZECH} "Hotovo"
LangString T_FINISH_TEXT ${LANG_CZECH} "Bezpečné komunikátory by Paker je nainstalován."
LangString T_RUN ${LANG_CZECH} "Spustit Bezpečné komunikátory by Paker"
LangString M_X64 ${LANG_CZECH} "Tento program vyžaduje 64bitový Windows 10 nebo 11."
LangString M_SHORTCUT ${LANG_CZECH} "všechny chaty v jednom okně"
LangString T_WELCOME ${LANG_SLOVAK} "Bezpečné komunikátory by Paker"
LangString T_WELCOME_TEXT ${LANG_SLOVAK} "všetky chaty v jednom okne$\r$\n$\r$\nBezplatný program z rodiny Paker – bez účtu. Pokračujte kliknutím na Ďalej."
LangString T_FINISH ${LANG_SLOVAK} "Hotovo"
LangString T_FINISH_TEXT ${LANG_SLOVAK} "Bezpečné komunikátory by Paker je nainštalovaný."
LangString T_RUN ${LANG_SLOVAK} "Spustiť Bezpečné komunikátory by Paker"
LangString M_X64 ${LANG_SLOVAK} "Tento program vyžaduje 64-bitový Windows 10 alebo 11."
LangString M_SHORTCUT ${LANG_SLOVAK} "všetky chaty v jednom okne"
LangString T_WELCOME ${LANG_UKRAINIAN} "Безпечні месенджери by Paker"
LangString T_WELCOME_TEXT ${LANG_UKRAINIAN} "усі чати в одному вікні$\r$\n$\r$\nБезкоштовна програма з родини Paker – без облікового запису. Натисніть «Далі», щоб продовжити."
LangString T_FINISH ${LANG_UKRAINIAN} "Готово"
LangString T_FINISH_TEXT ${LANG_UKRAINIAN} "Безпечні месенджери by Paker встановлено."
LangString T_RUN ${LANG_UKRAINIAN} "Запустити Безпечні месенджери by Paker"
LangString M_X64 ${LANG_UKRAINIAN} "Для програми потрібна 64-бітна Windows 10 або 11."
LangString M_SHORTCUT ${LANG_UKRAINIAN} "усі чати в одному вікні"
LangString T_WELCOME ${LANG_RUSSIAN} "Безопасные мессенджеры by Paker"
LangString T_WELCOME_TEXT ${LANG_RUSSIAN} "все чаты в одном окне$\r$\n$\r$\nБесплатная программа из семейства Paker – без учётной записи. Нажмите «Далее», чтобы продолжить."
LangString T_FINISH ${LANG_RUSSIAN} "Готово"
LangString T_FINISH_TEXT ${LANG_RUSSIAN} "Безопасные мессенджеры by Paker установлен."
LangString T_RUN ${LANG_RUSSIAN} "Запустить Безопасные мессенджеры by Paker"
LangString M_X64 ${LANG_RUSSIAN} "Для программы нужна 64-разрядная Windows 10 или 11."
LangString M_SHORTCUT ${LANG_RUSSIAN} "все чаты в одном окне"
LangString T_WELCOME ${LANG_TURKISH} "Güvenli Mesajlaşma by Paker"
LangString T_WELCOME_TEXT ${LANG_TURKISH} "tüm sohbetler tek pencerede$\r$\n$\r$\nPaker ailesinden ücretsiz bir program – hesap gerekmez. Devam etmek için İleri’ye tıklayın."
LangString T_FINISH ${LANG_TURKISH} "Bitti"
LangString T_FINISH_TEXT ${LANG_TURKISH} "Güvenli Mesajlaşma by Paker kuruldu."
LangString T_RUN ${LANG_TURKISH} "Güvenli Mesajlaşma by Paker uygulamasını çalıştır"
LangString M_X64 ${LANG_TURKISH} "Bu program 64 bit Windows 10 veya 11 gerektirir."
LangString M_SHORTCUT ${LANG_TURKISH} "tüm sohbetler tek pencerede"
LangString T_WELCOME ${LANG_SIMPCHINESE} "安全聊天工具 by Paker"
LangString T_WELCOME_TEXT ${LANG_SIMPCHINESE} "所有聊天尽在一个窗口$\r$\n$\r$\nPaker 家族的免费程序，无需账号。 点击“下一步”继续。"
LangString T_FINISH ${LANG_SIMPCHINESE} "完成"
LangString T_FINISH_TEXT ${LANG_SIMPCHINESE} "安全聊天工具 by Paker 已安装。"
LangString T_RUN ${LANG_SIMPCHINESE} "运行 安全聊天工具 by Paker"
LangString M_X64 ${LANG_SIMPCHINESE} "本程序需要 64 位 Windows 10 或 11。"
LangString M_SHORTCUT ${LANG_SIMPCHINESE} "所有聊天尽在一个窗口"

; Uruchamiamy przez Eksploratora, żeby program nie dostał praw administratora.
Function RunApp
  Exec '"$WINDIR\explorer.exe" "$INSTDIR\${EXE}"'
FunctionEnd

Var FinImg
Function FinishImgShow
  InitPluginsDir
  File "/oname=$PLUGINSDIR\fin.bmp" "welcome.bmp"
  ${NSD_SetStretchedImage} $mui.FinishPage.Image "$PLUGINSDIR\fin.bmp" $FinImg
FunctionEnd

Section "Program" SecMain
  SectionIn RO
  SetShellVarContext all
  ; zamknij działającą wersję (aktualizacja)
  nsExec::Exec 'taskkill /im "${EXE}" /f'
  Sleep 400
  ; folder instalacji zawsze kończy się na „Komunikatory by Paker” – odinstalowanie nie usunie cudzych plików
  ${GetFileName} "$INSTDIR" $0
  ${If} $0 != "Komunikatory by Paker"
    StrCpy $INSTDIR "$INSTDIR\Komunikatory by Paker"
  ${EndIf}
  SetOutPath "$INSTDIR"
  ; stary interfejs usuwany, by nie zostały nieużywane pliki po aktualizacji
  Delete "$INSTDIR\Uninstall Komunikatory by Paker.exe"
  Delete "$DESKTOP\Komunikatory by Paker.lnk"
  File /r /x "*.pdb" "${SRCDIR}\*.*"
  File "license.txt"
  WriteUninstaller "$INSTDIR\Odinstaluj.exe"

  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\App Paths\${EXE}" "" "$INSTDIR\${EXE}"
  ; nazwa skrótu zależy od języka: najpierw usuwamy skróty pod dawnymi nazwami
  Delete "$SMPROGRAMS\Komunikatory by Paker.lnk"
  Delete "$SMPROGRAMS\Bezpieczne Komunikatory by Paker.lnk"
  Delete "$SMPROGRAMS\Safe Messengers by Paker.lnk"
  Delete "$SMPROGRAMS\Sichere Messenger by Paker.lnk"
  Delete "$SMPROGRAMS\Messageries Sûres by Paker.lnk"
  Delete "$SMPROGRAMS\Mensajeros Seguros by Paker.lnk"
  Delete "$SMPROGRAMS\Messaggistica Sicura by Paker.lnk"
  Delete "$SMPROGRAMS\Mensageiros Seguros by Paker.lnk"
  Delete "$SMPROGRAMS\Veilige Berichten by Paker.lnk"
  Delete "$SMPROGRAMS\Bezpečné komunikátory by Paker.lnk"
  Delete "$SMPROGRAMS\Безпечні месенджери by Paker.lnk"
  Delete "$SMPROGRAMS\Безопасные мессенджеры by Paker.lnk"
  Delete "$SMPROGRAMS\Güvenli Mesajlaşma by Paker.lnk"
  Delete "$SMPROGRAMS\安全聊天工具 by Paker.lnk"
  CreateShortCut "$SMPROGRAMS\$(T_WELCOME).lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\${EXE}" 0 SW_SHOWNORMAL "" "$(M_SHORTCUT)"
  ; identyfikator w skrócie: powiadomienia i ikona na pasku zadań
  InitPluginsDir
  nsExec::Exec '"$INSTDIR\${EXE}" "--user-data-dir=$PLUGINSDIR\profil" "--skrot=$SMPROGRAMS\$(T_WELCOME).lnk"'
  Pop $0

  WriteRegStr HKLM "${UNINSTKEY}" "DisplayName" "$(T_WELCOME)"
  WriteRegStr HKLM "${UNINSTKEY}" "DisplayIcon" "$INSTDIR\${EXE},0"
  WriteRegStr HKLM "${UNINSTKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKLM "${UNINSTKEY}" "Publisher" "pakersoft.com"
  WriteRegStr HKLM "${UNINSTKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKLM "${UNINSTKEY}" "UninstallString" '"$INSTDIR\Odinstaluj.exe"'
  WriteRegStr HKLM "${UNINSTKEY}" "QuietUninstallString" '"$INSTDIR\Odinstaluj.exe" /S'
  WriteRegDWORD HKLM "${UNINSTKEY}" "NoModify" 1
  WriteRegDWORD HKLM "${UNINSTKEY}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  WriteRegDWORD HKLM "${UNINSTKEY}" "EstimatedSize" "$0"

  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
SectionEnd

; po cichej aktualizacji z programu (/S /RUN) – uruchom nową wersję
Function .onInstSuccess
  ${GetParameters} $R0
  ClearErrors
  ${GetOptions} $R0 "/RUN" $R1
  ${IfNot} ${Errors}
    Exec '"$WINDIR\explorer.exe" "$INSTDIR\${EXE}"'
  ${EndIf}
FunctionEnd

Function .onInit
  Call LangParse
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "$(M_X64)"
    Abort
  ${EndIf}
  SetRegView 64
FunctionEnd

Function un.onInit
  !insertmacro MUI_UNGETLANGUAGE
  SetRegView 64
FunctionEnd

Section "Uninstall"
  SetShellVarContext all
  nsExec::Exec 'taskkill /im "${EXE}" /f'
  Sleep 300
  DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\App Paths\${EXE}"
  DeleteRegKey HKLM "Software\Paker\Komunikatory"
  !insertmacro PakerUsunSkroty "$INSTDIR\${EXE}" all
  Delete "$SMPROGRAMS\Komunikatory by Paker.lnk"
  ${un.GetFileName} "$INSTDIR" $0
  ${If} $0 == "Komunikatory by Paker"
    RMDir /r "$INSTDIR"
  ${Else}
    Delete "$INSTDIR\${EXE}"
    Delete "$INSTDIR\Odinstaluj.exe"
    RMDir "$INSTDIR"
  ${EndIf}
  DeleteRegKey HKLM "${UNINSTKEY}"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "pl.paker.komunikatory"
  ; aktualizacja i ciche odinstalowanie nie ruszają danych
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "$(M_DATA)" /SD IDNO IDNO dane_zostaja
  SetShellVarContext current
  RMDir /r "$APPDATA\Komunikatory by Paker"
  dane_zostaja:
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
SectionEnd
