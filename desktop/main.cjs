const { app, BrowserWindow, shell } = require('electron');
const fs = require('fs');
const http = require('http');
const path = require('path');

const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function startStaticServer() {
  const root = path.join(app.getAppPath(), 'dist-web');
  const server = http.createServer((request, response) => {
    const requestPath = decodeURIComponent(
      new URL(request.url || '/', 'http://127.0.0.1').pathname,
    );
    const relativePath = requestPath === '/' ? 'index.html' : requestPath.replace(/^\/+/, '');
    const candidate = path.resolve(root, relativePath);
    const safeCandidate = candidate.startsWith(`${path.resolve(root)}${path.sep}`) ? candidate : '';
    const filePath =
      safeCandidate && fs.existsSync(safeCandidate) && fs.statSync(safeCandidate).isFile()
        ? safeCandidate
        : path.join(root, 'index.html');

    response.setHeader(
      'Content-Type',
      mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
    );
    response.setHeader(
      'Cache-Control',
      filePath.endsWith('index.html') ? 'no-cache' : 'public, max-age=31536000, immutable',
    );
    fs.createReadStream(filePath).pipe(response);
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (!address || typeof address === 'string') {
        reject(new Error('Unable to allocate the local app server port.'));
        return;
      }
      resolve({ server, url: `http://127.0.0.1:${address.port}` });
    });
  });
}

let staticServer;

app.whenReady().then(async () => {
  const started = await startStaticServer();
  staticServer = started.server;

  const window = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#000000',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  window.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url);
    return { action: 'deny' };
  });

  await window.loadURL(started.url);
});

app.on('window-all-closed', () => {
  staticServer?.close();
  if (process.platform !== 'darwin') app.quit();
});
