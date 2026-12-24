// copies the latest single-file build into the app folder
const fs = require('fs'), path = require('path'); require('child_process').execFileSync(process.execPath, [path.join(__dirname, '..', 'build.js')], { stdio: 'inherit' });
fs.copyFileSync(path.join(__dirname, '..', 'TrayTable.html'), path.join(__dirname, 'TrayTable.html'));
