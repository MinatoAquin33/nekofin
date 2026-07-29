const childProcess = require('child_process');
const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const projectPackage = require(path.join(projectRoot, 'package.json'));
const electronPackageRoot = path.join(projectRoot, 'node_modules', 'electron');
const electronDist = path.join(electronPackageRoot, 'dist');
const electronExecutable = path.join(electronDist, 'electron.exe');

if (!fs.existsSync(electronExecutable)) {
  childProcess.execFileSync(process.execPath, [path.join(electronPackageRoot, 'install.js')], {
    cwd: projectRoot,
    stdio: 'inherit',
  });
}

const artifactsRoot = path.join(projectRoot, 'artifacts', 'windows');
const folderName = 'Nekofin-win32-x64';
const appRoot = path.join(artifactsRoot, folderName);
const zipPath = path.join(artifactsRoot, `nekofin-windows-${projectPackage.version}-x64.zip`);

if (!appRoot.startsWith(`${artifactsRoot}${path.sep}`)) {
  throw new Error(`Refusing to replace unexpected output path: ${appRoot}`);
}

fs.rmSync(appRoot, { recursive: true, force: true });
fs.mkdirSync(artifactsRoot, { recursive: true });
fs.cpSync(electronDist, appRoot, { recursive: true });

const packagedExe = path.join(appRoot, 'Nekofin.exe');
fs.renameSync(path.join(appRoot, 'electron.exe'), packagedExe);
fs.rmSync(path.join(appRoot, 'resources', 'default_app.asar'), { force: true });

const resourceApp = path.join(appRoot, 'resources', 'app');
fs.mkdirSync(path.join(resourceApp, 'desktop'), { recursive: true });
fs.cpSync(path.join(projectRoot, 'dist-web'), path.join(resourceApp, 'dist-web'), {
  recursive: true,
});
fs.copyFileSync(
  path.join(projectRoot, 'desktop', 'main.cjs'),
  path.join(resourceApp, 'desktop', 'main.cjs'),
);
fs.writeFileSync(
  path.join(resourceApp, 'package.json'),
  `${JSON.stringify({ name: 'nekofin-desktop', version: projectPackage.version, main: 'desktop/main.cjs' }, null, 2)}\n`,
);

fs.rmSync(zipPath, { force: true });
childProcess.execFileSync('tar.exe', ['-a', '-c', '-f', zipPath, '-C', artifactsRoot, folderName], {
  cwd: projectRoot,
  stdio: 'inherit',
});

console.log(`Windows executable: ${packagedExe}`);
console.log(`Windows archive: ${zipPath}`);
