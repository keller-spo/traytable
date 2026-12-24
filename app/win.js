// Builds the Windows installer and the no-install version. On Linux without a working Wine it uses
// electron-builder's own Wine-free way of making the uninstaller (the one it uses on a Mac).
if (process.platform === 'linux') require('app-builder-lib/out/util/macosVersion').isMacOsCatalina = () => true;
const { build, Platform, Arch } = require('electron-builder'), t = process.argv.slice(2);
build({ targets: Platform.WINDOWS.createTarget(t.length ? t : ['nsis', 'portable'], Arch.x64), publish: 'never' }).then(f => console.log(f.join('\n')), e => { console.error(e); process.exit(1); });
