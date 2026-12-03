// Окно игры: полный экран, F11 — оконный режим, автообновление установленной версии.
const { app, BrowserWindow, Menu, shell, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
let autoUpdater = null;
try { autoUpdater = require('electron-updater').autoUpdater; } catch (e) {}
Menu.setApplicationMenu(null);
app.commandLine.appendSwitch('ignore-gpu-blocklist'); app.commandLine.appendSwitch('enable-gpu-rasterization');
let win;
function create() {
  win = new BrowserWindow({
    width: 1600, height: 900, fullscreen: true, show: false, backgroundColor: '#2f4a3a', title: 'CookingMiron1126',
    icon: path.join(__dirname, 'app', 'icon-512.png'), webPreferences: { contextIsolation: true, backgroundThrottling: false, preload: path.join(__dirname, 'preload.js') }
  });
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.once('ready-to-show', () => win.show());
  setTimeout(() => { if (win && !win.isVisible()) win.show(); }, 4000);
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
}
function setupUpdates() {
  if (!autoUpdater || !app.isPackaged || process.env.PORTABLE_EXECUTABLE_FILE || process.platform === 'darwin') return;
  autoUpdater.autoDownload = true; autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-downloaded', async i => {
    const r = await dialog.showMessageBox(win, { type: 'info', buttons: ['Обновить сейчас / Update now', 'Позже / Later'], defaultId: 0, cancelId: 1, title: 'CookingMiron1126', message: 'Обновление ' + i.version + ' готово', detail: 'Игра перезапустится, прогресс сохранится.\nThe game will restart, progress is kept.' });
    if (r.response === 0) autoUpdater.quitAndInstall(true, true);
  });
  autoUpdater.on('error', () => {});
  setTimeout(() => autoUpdater.checkForUpdates().catch(() => {}), 4000);
}
let hubT = null;
ipcMain.on('hub-report', (_, d) => {
  clearTimeout(hubT);
  hubT = setTimeout(() => { try { const dir = path.join(app.getPath('appData'), 'MironHub', 'games'); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'cooking.json'), JSON.stringify(d)); } catch (e) {} }, 500);
});
app.whenReady().then(() => { create(); setupUpdates(); });
app.on('window-all-closed', () => app.quit());
