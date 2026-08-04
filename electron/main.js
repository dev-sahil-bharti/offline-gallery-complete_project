const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

// Determine if we are in development mode
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1000,
    minHeight: 700,
    title: "StudioGallery - Professional Proofing",
    titleBarStyle: "default",
    backgroundColor: "#05070c",
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  // Load the app
  if (isDev) {
    // In dev, load the Vite dev server port
    mainWindow.loadURL('http://localhost:5173');
    // Open the DevTools.
    mainWindow.webContents.openDevTools();
  } else {
    // In production, load the built index.html with local packaging fallbacks
    const localBuildPath = path.join(__dirname, 'client-dist', 'index.html');
    const relativeBuildPath = path.join(__dirname, '../client/dist/index.html');
    
    if (require('fs').existsSync(localBuildPath)) {
      mainWindow.loadFile(localBuildPath);
    } else {
      mainWindow.loadFile(relativeBuildPath);
    }
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Electron Application Lifecycle
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC communication boilerplate
ipcMain.handle('app:get-info', async () => {
  return {
    name: app.getName(),
    version: app.getVersion(),
    isDev
  };
});
