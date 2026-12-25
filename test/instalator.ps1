# Instaluje, uruchamia, aktualizuje i odinstalowuje program na prawdziwym Windowsie.
param([string]$Setup, [string]$Out = 'win')
$ErrorActionPreference = 'Stop'; New-Item -ItemType Directory -Force $Out | Out-Null
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
function Shot($n) { $b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $i = New-Object System.Drawing.Bitmap $b.Width, $b.Height; $g = [System.Drawing.Graphics]::FromImage($i); $g.CopyFromScreen(0, 0, 0, 0, $i.Size); $i.Save("$PWD\$Out\$n.png"); $g.Dispose(); $i.Dispose() }
function Check($n, $ok) { if (-not $ok) { throw "BLAD: $n" }; Write-Host "OK $n" }
$dir = "$env:ProgramFiles\Komunikatory by Paker"; $exe = "$dir\Komunikatory by Paker.exe"; $key = 'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\PakerKomunikatory'; $data = "$env:APPDATA\Komunikatory by Paker"
$v = (Get-Content package.json -Raw | ConvertFrom-Json).version
$p = Start-Process $Setup '/LANG=1045' -PassThru; Start-Sleep 12; Shot 'instalator'; Stop-Process $p -Force; Start-Sleep 2
Start-Process $Setup '/S' -Wait; Check 'pliki' (Test-Path $exe); Check 'rejestr' ((Get-ItemProperty $key).DisplayVersion -eq $v); Check 'menu Start' (Test-Path "$env:ProgramData\Microsoft\Windows\Start Menu\Programs\Safe Messengers by Paker.lnk")
& npx electron test/skrot.js | Out-Host; Check 'skrot i powiadomienia' ($LASTEXITCODE -eq 0)
Start-Process $exe; Start-Sleep 20; Shot 'program'
$w = Get-Process 'Komunikatory by Paker' | Where-Object MainWindowTitle; Check "okno: $($w.MainWindowTitle)" ($null -ne $w)
$w.CloseMainWindow() | Out-Null; Start-Sleep 5; Check 'zamyka sie do konca' (-not (Get-Process 'Komunikatory by Paker' -ErrorAction SilentlyContinue)); Check 'ustawienia zapisane' (Test-Path "$data\ustawienia.json")
Start-Process $exe; Start-Sleep 8; Start-Process $Setup '/S' -Wait; Check 'aktualizacja zachowuje dane' ((Test-Path $exe) -and (Test-Path "$data\ustawienia.json"))
$ws = New-Object -ComObject WScript.Shell; $desk = [Environment]::GetFolderPath('DesktopDirectory'); $k = $ws.CreateShortcut("$desk\Komunikatory test.lnk"); $k.TargetPath = $exe; $k.Save()
Start-Process "$dir\Odinstaluj.exe" '/S' -Wait; for ($i = 0; $i -lt 30 -and (Test-Path $dir); $i++) { Start-Sleep 1 }
Check 'skrot z pulpitu usuniety' (-not (Test-Path "$desk\Komunikatory test.lnk")); Check 'folder usuniety' (-not (Test-Path $dir)); Check 'rejestr usuniety' (-not (Test-Path $key)); Check 'dane zostaja przy cichym usuwaniu' (Test-Path "$data\ustawienia.json")
