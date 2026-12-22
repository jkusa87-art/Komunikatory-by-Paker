'use strict';
// Składa program dla Windows (dist/win-unpacked) z zapisanymi danymi wydawcy i ikoną.
const fs = require('fs'); const path = require('path');
(async () => {
  const { packager } = await import('@electron/packager');
  const name = 'Komunikatory by Paker'; const pkg = require('./package.json');
  fs.rmSync('dist', { recursive: true, force: true });
  const [out] = await packager({ dir: __dirname, name, platform: 'win32', arch: 'x64', out: 'dist', overwrite: true, asar: true, prune: true, icon: 'build/icon.ico', appVersion: pkg.version, appCopyright: 'Copyright © 2026 PakerSoft (pakersoft.com)',
    win32metadata: { CompanyName: 'PakerSoft', ProductName: name, FileDescription: name },
    ignore: [/^\/(node_modules|test|dist|installer|art|win|live|\.github|\.git|build\.sh|pack\.js|README.*|RELEASE\.md|PRIVACY\.md|NOTICE\.md|wpis-do-apps\.json)(\/|$)/] });
  fs.renameSync(out, path.join('dist', 'win-unpacked'));
})().catch((e) => { console.error(e); process.exit(1); });
