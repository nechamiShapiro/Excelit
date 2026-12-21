// Excel it - קליפת שולחן עבודה (Electron). הממשק נטען מקבצים מקומיים בתוך התוכנה,
// והנתונים נשמרים ב-Supabase (ענן) ולכן משותפים לכל המשתמשות.
const { app, BrowserWindow, protocol, net, shell, Menu } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } },
]);

const root = path.join(__dirname, 'app');

if (!app.requestSingleInstanceLock()) { app.quit(); }

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1360, height: 880, minWidth: 900, minHeight: 600,
    title: 'ExcelIt – אקסלית',
    icon: path.join(__dirname, 'build', 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  Menu.setApplicationMenu(null);
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); } });
  /* תפריט לחצן ימני: העתקה / גזירה / הדבקה / בחירת הכל */
  win.webContents.on('context-menu', (e, p) => {
    const t = [];
    if (p.isEditable) {
      t.push({ label: 'גזירה', role: 'cut', enabled: p.editFlags.canCut }, { label: 'העתקה', role: 'copy', enabled: p.editFlags.canCopy }, { label: 'הדבקה', role: 'paste', enabled: p.editFlags.canPaste }, { type: 'separator' }, { label: 'בחירת הכל', role: 'selectAll' });
    } else if (p.selectionText && p.selectionText.trim()) {
      t.push({ label: 'העתקה', role: 'copy' }, { type: 'separator' }, { label: 'בחירת הכל', role: 'selectAll' });
    }
    if (t.length) Menu.buildFromTemplate(t).popup({ window: win });
  });
  win.loadURL('app://local/index.html');
  win.on('closed', () => { win = null; });
}

app.whenReady().then(() => {
  protocol.handle('app', (req) => {
    const u = new URL(req.url);
    let p = decodeURIComponent(u.pathname);
    if (p === '/' || p === '') p = '/index.html';
    const full = path.normalize(path.join(root, p));
    if (!full.startsWith(root)) return new Response('forbidden', { status: 403 });
    return net.fetch(pathToFileURL(full).toString());
  });
  createWindow();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => { app.quit(); });
