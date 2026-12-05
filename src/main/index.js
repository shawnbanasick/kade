import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron';
import { join } from 'path';
import fs from 'fs';
import { electronApp, optimizer, is } from '@electron-toolkit/utils';
import settings from 'electron-settings';
import { setupTitlebarAndAttachToWindow } from 'custom-electron-titlebar/main';

import i18nextMainBackend from '../../app/localization/i18n.mainconfig';
import { windowStateKeeper } from './windowStateKeeper';

import icon from '../../resources/icon.png?asset';
import iconWin from '../../resources/icon2.ico?asset';
import iconMac from '../../resources/icon.icns?asset';
import MenuFactory from './menu';

import openStaFile from './openFileLogic/openStaFile';
import openDatFile from './openFileLogic/openDatFile';
import openExcelFile from './openFileLogic/openExcelFile';
import openZipFile from './openFileLogic/openZipFile';
import openCsvFile from './openFileLogic/openCsvFile';
import openTxtFile from './openFileLogic/openTxtFile';
import openXmlFile from './openFileLogic/openXmlFile';
import openXmlFileConfig from './openFileLogic/openXmlFileConfig';
import openXmlFileStatements from './openFileLogic/openXmlFileStatements';
import openQuinceSortFile from './openFileLogic/openQuinceSortFile';
import openJsonFile from './openFileLogic/openJsonFile';

import saveSvgFile from './openFileLogic/saveSvgFile';
import exportDocx from './docxLogic/exportDocx';

import createXlsxFile from './excelLogic/createXlsxFile';
import createCsvFile from './csvLogic/createCsvFile';
import createConExcelFile from './excelLogic/createConExcelFile';
import createDistExcelFile from './excelLogic/createDistExcelFile';
import createXlsxFileT1 from './excelLogic/createXlsxFileT1';
import createXlsxFileT2 from './excelLogic/createXlsxFileT2';
import createResultsXlsxFile from './excelLogic/createResultsXlsxFile';
import createQuinceOtherResultsFile from './quinceLogic/createQuinceOtherResultsFile';
import createResultsZipFile from './zipLogic/createResultsZipFile';
import createKadeZipManualFile from './zipLogic/createKadeZipManualFile';
import createKadeJsonManualFile from './jsonLogic/createKadeJsonManualFile';
import createStaFile from './pqMethodLogic/createStaFile';
import createDatFile from './pqMethodLogic/createDatFile';
import createZipDownloadFile from './zipLogic/createZipDownloadFile';

// Keep a global reference of the window object so it isn't garbage collected.
let win = null;
let menuBuilder;

function getIcon() {
  switch (process.platform) {
    case 'win32':
      return iconWin;
    case 'darwin':
      return iconMac;
    default:
      return icon; // Linux PNG file
  }
}

async function createWindow() {
  const mainWindowStateKeeper = await windowStateKeeper('main');

  let splash = new BrowserWindow({
    width: 400,
    height: 300,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
  });
  splash.loadFile('splash.html');

  const mainWindow = new BrowserWindow({
    x: mainWindowStateKeeper.x,
    y: mainWindowStateKeeper.y,
    width: mainWindowStateKeeper.width,
    height: mainWindowStateKeeper.height,
    show: false,
    backgroundColor: '#ffffff',
    autoHideMenuBar: false,
    // Hide the native titlebar so custom-electron-titlebar can draw its own.
    // Do NOT set titleBarOverlay here, or you'll get duplicate window buttons.
    titleBarStyle: 'hidden',
    icon: getIcon(),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false, // required so the preload can import the titlebar library
      nodeIntegration: false,
      nodeIntegrationInWorker: false,
      nodeIntegrationInSubFrames: false,
      contextIsolation: true,
    },
  });

  win = mainWindow;
  mainWindow.on('closed', () => {
    win = null;
  });

  // Sets up the titlebar IPC handlers and attaches them to this window.
  // Theming is passed inline from the preload, so no theme file is needed.
  setupTitlebarAndAttachToWindow(mainWindow);

  // Let Escape reach the renderer
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'Escape') {
      event.preventDefault();
      mainWindow.webContents.send('escape-pressed');
    }
  });

  mainWindow.webContents.on('did-finish-load', () => {
    mainWindow.webContents.executeJavaScript('document.body.style.opacity = "1"');
  });

  if (mainWindowStateKeeper.isMaximized === true) {
    mainWindow.maximize();
  }

  mainWindowStateKeeper.track(mainWindow);

  // Delay showing the main window to give the splash time to display
  mainWindow.on('ready-to-show', () => {
    setTimeout(() => {
      if (splash && !splash.isDestroyed()) {
        splash.close();
      }
      mainWindow.show();
      splash = null;
    }, 500);
  });

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url);
    return { action: 'deny' };
  });

  // Wait for the splash to finish loading before loading the main window
  splash.webContents.on('did-finish-load', () => {
    if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
      mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL']);
    } else {
      mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
    }
  });

  menuBuilder = MenuFactory(mainWindow, app.name);
  rebuildMenu();

  // i18nextMainBackend.on('initialized', () => {
  //   i18nextMainBackend.changeLanguage('en');
  //   i18nextMainBackend.off('initialized');
  // });

  // // Only act after i18n has finished initializing to avoid a spurious error
  // i18nextMainBackend.on('languageChanged', (lng) => {
  //   if (i18nextMainBackend.isInitialized) {
  //     console.log('Language changed to', lng);
  //     settings.set('currentLanguage', lng);
  //     menuBuilder.buildMenu(i18nextMainBackend);
  //     mainWindow.webContents.send('languageSignal', lng);
  //   }
  // });
}

function rebuildMenu() {
  if (!menuBuilder) return;
  // buildMenu must call Menu.setApplicationMenu(...) internally
  menuBuilder.buildMenu(i18nextMainBackend);
}

function setupI18nListeners() {
  i18nextMainBackend.on('languageChanged', (lng) => {
    if (!i18nextMainBackend.isInitialized) return;
    settings.set('currentLanguage', lng);
    rebuildMenu();
    if (win && !win.isDestroyed()) {
      win.webContents.send('languageSignal', lng);
    }
  });
}

async function applyInitialLanguage() {
  const saved = (await settings.get('currentLanguage')) || 'en';
  const apply = () => i18nextMainBackend.changeLanguage(saved);

  if (i18nextMainBackend.isInitialized) {
    apply();
  } else {
    i18nextMainBackend.once('initialized', apply);
  }
}

app.commandLine.appendSwitch('disable-features', 'NetworkServiceSandbox');
app.commandLine.appendSwitch('disable-gpu-shader-disk-cache');

const gotTheLock = app.requestSingleInstanceLock();

function showSavedDialog(filePath) {
  dialog.showMessageBoxSync({
    title: 'KADE',
    type: 'info',
    message: 'File saved to:',
    detail: `${filePath}`,
    buttons: ['OK'],
  });
}

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    // If a second instance is launched, focus the existing window
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  app.whenReady().then(() => {
    electronApp.setAppUserModelId('com.electron');

    // Default open or close DevTools by F12 in development
    // and ignore CommandOrControl + R in production.
    app.on('browser-window-created', (_, window) => {
      optimizer.watchWindowShortcuts(window);
    });

    // Open Files
    ipcMain.on('dialog:openStaFile', openStaFile);
    ipcMain.on('dialog:openDatFile', openDatFile);
    ipcMain.on('dialog:openZipFile', openZipFile);
    ipcMain.on('dialog:openTxtFile', openTxtFile);
    ipcMain.on('dialog:openXmlFile', openXmlFile);
    ipcMain.on('dialog:openJsonFile', openJsonFile);
    ipcMain.on('dialog:openXmlFileConfig', openXmlFileConfig);
    ipcMain.on('dialog:openXmlFileStatements', openXmlFileStatements);
    ipcMain.on('dialog:openQuinceSortFile', openQuinceSortFile);
    ipcMain.on('dialog:openCsvFile', openCsvFile);

    // Open Excel Files
    ipcMain.handle('dialog:openExcelFile', async () => {
      return await openExcelFile();
    });

    // Path (fixed: now actually returns the value)
    ipcMain.handle('getPath', () => {
      return app.getPath('documents');
    });

    // Save Files
    ipcMain.handle('save-svg', async (event, arrayBuffer, filePath) => {
      const imgContent = Buffer.from(arrayBuffer).toString('utf-8');
      return new Promise((resolve, reject) => {
        fs.writeFile(filePath, imgContent, (err) => {
          if (err) {
            reject(err);
          } else {
            resolve('File saved successfully');
            showSavedDialog(filePath);
          }
        });
      });
    });

    ipcMain.handle('save-png', async (event, imgContent, filePath) => {
      return new Promise((resolve, reject) => {
        fs.writeFile(filePath, imgContent, 'base64', (err) => {
          if (err) {
            reject(err);
          } else {
            resolve('File saved successfully');
            showSavedDialog(filePath);
          }
        });
      });
    });

    ipcMain.handle('large-data', async (event, arrayBuffer) => {
      try {
        const dataContent = JSON.parse(Buffer.from(arrayBuffer).toString('utf-8'));

        switch (dataContent.type) {
          case 'docx':
            await exportDocx(dataContent);
            break;
          case 'xlsx':
            await createXlsxFile(dataContent);
            break;
          case 'csv':
            await createCsvFile(dataContent);
            break;
          case 'ConExcel':
            await createConExcelFile(dataContent);
            break;
          case 'distExcel':
            await createDistExcelFile(dataContent);
            break;
          case 'ExampleExcelT1':
            await createXlsxFileT1(dataContent);
            break;
          case 'ExampleExcelT2':
            await createXlsxFileT2(dataContent);
            break;
          case 'ExcelResults':
            await createResultsXlsxFile(dataContent);
            break;
          case 'ZipResults':
            await createResultsZipFile(dataContent);
            break;
          case 'QuinceResults':
            await createQuinceOtherResultsFile(dataContent);
            break;
          case 'kade-zip-manual':
            await createKadeZipManualFile(dataContent);
            break;
          case 'kade-json-manual':
            await createKadeJsonManualFile(dataContent);
            break;
          case 'staDownload':
            await createStaFile(dataContent);
            break;
          case 'datDownload':
            await createDatFile(dataContent);
            break;
          case 'zipDownload':
            await createZipDownloadFile(dataContent);
            break;
          default:
            console.warn('Unknown large-data type:', dataContent.type);
        }
      } catch (err) {
        console.error('Error in large-data handler:', err);
        // Rethrow so the renderer's invoke() promise rejects and the UI can show an error
        throw err;
      }
    });

    ipcMain.handle('show-saveSvg-dialog', async (event, defaultPath) => {
      const result = await dialog.showSaveDialog({
        title: 'Save SVG',
        defaultPath: defaultPath || 'untitled.svg',
        filters: [{ name: 'SVG Files', extensions: ['svg'] }],
      });
      return result.filePath;
    });

    ipcMain.handle('show-savePng-dialog', async (event, defaultPath) => {
      const result = await dialog.showSaveDialog({
        title: 'Save PNG',
        defaultPath: defaultPath || 'untitled.png',
        filters: [{ name: 'PNG Files', extensions: ['png'] }],
      });
      return result.filePath;
    });

    ipcMain.handle('show-saveDocx-dialog', async (event, defaultPath) => {
      const result = await dialog.showSaveDialog({
        title: 'Save DOCX',
        defaultPath: defaultPath || 'untitled.docx',
        filters: [{ name: 'DOCX Files', extensions: ['docx'] }],
      });
      return result.filePath;
    });

    ipcMain.handle('show-save-drawio-dialog', async (_, defaultPath) => {
      const { filePath } = await dialog.showSaveDialog({
        defaultPath,
        filters: [{ name: 'diagrams.net', extensions: ['drawio'] }],
      });
      return filePath;
    });

    ipcMain.on('showSaveDialogSync', saveSvgFile);

    // Fixed: writeFileSync takes no callback, so use try/catch
    ipcMain.handle('writeFile', (event, filepath, buffer) => {
      try {
        fs.writeFileSync(filepath, buffer);
        return { title: 'File saved to', text: filepath };
      } catch (err) {
        return { title: 'Error Saving File', text: err.message };
      }
    });

    setupI18nListeners();
    applyInitialLanguage();

    // Lets the renderer trigger a language change too
    ipcMain.handle('change-language', (_, lng) => i18nextMainBackend.changeLanguage(lng));

    createWindow();

    app.on('activate', function () {
      // On macOS, re-create a window when the dock icon is clicked
      // and there are no other windows open.
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
}

// Quit when all windows are closed, except on macOS.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
