import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import path from 'node:path';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';

app.commandLine.appendSwitch('enable-features', 'PDFViewer');

let mainWindow: BrowserWindow | null = null;

function boardsDir() {
  return path.join(app.getPath('userData'), 'boards');
}

async function ensureBoardsDir() {
  const dir = boardsDir();
  if (!existsSync(dir)) await fs.mkdir(dir, { recursive: true });
  return dir;
}

function createWindow() {
  const preloadPath = path.join(__dirname, 'preload.js');

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    backgroundColor: '#0E0F12',
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      plugins: true,
    },
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.once('ready-to-show', () => mainWindow?.show());

  const isDev = !app.isPackaged && process.env.ELECTRON_IS_DEV === 'true';

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    const indexHtml = path.join(app.getAppPath(), 'dist', 'index.html');
    mainWindow.loadFile(indexHtml).catch((err) => {
      console.error('Failed to load index.html:', indexHtml, err);
    });
  }

  mainWindow.webContents.on('did-fail-load', (_e, errorCode, errorDescription, validatedURL) => {
    console.error('did-fail-load:', errorCode, errorDescription, validatedURL);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.handle('boards:list', async () => {
  const dir = await ensureBoardsDir();
  const files = await fs.readdir(dir);
  const metas: { id: string; name: string; updatedAt: number }[] = [];
  for (const f of files) {
    if (!f.endsWith('.json')) continue;
    try {
      const raw = await fs.readFile(path.join(dir, f), 'utf-8');
      const b = JSON.parse(raw);
      metas.push({ id: b.id, name: b.name, updatedAt: b.updatedAt ?? 0 });
    } catch {}
  }
  metas.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
  return metas;
});

ipcMain.handle('boards:load', async (_e, id: string) => {
  const dir = await ensureBoardsDir();
  const p = path.join(dir, `${id}.json`);
  try {
    const raw = await fs.readFile(p, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
});

ipcMain.handle('boards:save', async (_e, board: any) => {
  const dir = await ensureBoardsDir();
  const p = path.join(dir, `${board.id}.json`);
  await fs.writeFile(p, JSON.stringify(board, null, 2), 'utf-8');
});

ipcMain.handle('boards:delete', async (_e, id: string) => {
  const dir = await ensureBoardsDir();
  const p = path.join(dir, `${id}.json`);
  try {
    await fs.unlink(p);
  } catch {}
});

ipcMain.handle(
  'dialog:openFile',
  async (_e, filters: { name: string; extensions: string[] }[]) => {
    if (!mainWindow) return null;
    const res = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile'],
      filters,
    });
    if (res.canceled || !res.filePaths.length) return null;
    const filePath = res.filePaths[0];
    const name = path.basename(filePath);
    const ext = path.extname(filePath).toLowerCase();
    let dataUrl: string | undefined;
    try {
      const buf = await fs.readFile(filePath);
      if (ext === '.png') dataUrl = `data:image/png;base64,${buf.toString('base64')}`;
      else if (ext === '.jpg' || ext === '.jpeg')
        dataUrl = `data:image/jpeg;base64,${buf.toString('base64')}`;
      else if (ext === '.gif') dataUrl = `data:image/gif;base64,${buf.toString('base64')}`;
      else if (ext === '.webp') dataUrl = `data:image/webp;base64,${buf.toString('base64')}`;
      else if (ext === '.pdf') dataUrl = `data:application/pdf;base64,${buf.toString('base64')}`;
    } catch {}
    return { path: filePath, name, dataUrl };
  }
);

ipcMain.handle('dialog:saveFile', async (_e, defaultName: string, dataUrl: string) => {
  if (!mainWindow) return false;
  const res = await dialog.showSaveDialog(mainWindow, { defaultPath: defaultName });
  if (res.canceled || !res.filePath) return false;
  const base64 = dataUrl.split(',')[1] ?? '';
  await fs.writeFile(res.filePath, Buffer.from(base64, 'base64'));
  return true;
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});