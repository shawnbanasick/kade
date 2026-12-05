import { electronAPI } from '@electron-toolkit/preload';
import { contextBridge, ipcRenderer } from 'electron';
import { nativeImage } from 'electron';
import { TitlebarColor, Titlebar } from 'custom-electron-titlebar';
import icon from '../../resources/icon.png?asset';

if (process.contextIsolated) {
  try {
    console.log('contextIsolated');

    // Theme configuration is automatically loaded from main process
    // createTitlebarOnDOMContentLoaded();

    window.addEventListener('DOMContentLoaded', () => {
      const titlebar = new Titlebar({
        // Colors
        backgroundColor: TitlebarColor.fromHex('#2b2d31'),
        menuBarBackgroundColor: TitlebarColor.fromHex('#2b2d31'),
        itemBackgroundColor: TitlebarColor.fromHex('#3f4248'), // hover color

        icon: nativeImage.createFromPath(icon),
        iconSize: 20, // 16 | 20 | 24 | 32 | 48 | 64

        // Menu behaviour
        menuPosition: 'left', // 'left' | 'bottom'
        enableMnemonics: true,
        menuTransparency: 0,

        // Window behaviour
        unfocusEffect: true,
        minimizable: true,
        maximizable: true,
        closeable: true,

        tooltips: {
          minimize: 'Minimize',
          maximize: 'Maximize',
          restoreDown: 'Restore',
          close: 'Close',
        },

        // Inline theme (replaces titlebar.theme.json). Icon color is only
        // settable here. If these colors clash with the ones above, drop one set.
        themeConfig: {
          version: 1,
          fontFamily: 'Segoe UI, Arial, sans-serif',
          fontSize: 14,
          colors: {
            titlebarForeground: '#e6e6e6',
            svg: '#e6e6e6',
            menuSeparator: '#4a4d52',
          },
        },
      });
      ipcRenderer.on('languageSignal', (_event, lng) => {
        console.log('[titlebar] languageSignal', lng);
        if (typeof titlebar.refreshMenu === 'function') {
          titlebar.refreshMenu();
        } else {
          console.warn(
            '[titlebar] refreshMenu missing; version:',
            Object.getOwnPropertyNames(Object.getPrototypeOf(titlebar))
          );
        }
      });
    });

    contextBridge.exposeInMainWorld('electron', electronAPI);
    contextBridge.exposeInMainWorld('electronAPI', {
      openStaFile: () => ipcRenderer.send('dialog:openStaFile'),
      openDatFile: () => ipcRenderer.send('dialog:openDatFile'),
      openExcelFile: () => ipcRenderer.invoke('dialog:openExcelFile'),
      openZipFile: () => ipcRenderer.send('dialog:openZipFile'),
      openCsvFile: () => ipcRenderer.send('dialog:openCsvFile'),
      openTxtFile: () => ipcRenderer.send('dialog:openTxtFile'),
      openXmlFile: () => ipcRenderer.send('dialog:openXmlFile'),
      openJsonFile: () => ipcRenderer.send('dialog:openJsonFile'),
      openXmlFileConfig: () => ipcRenderer.send('dialog:openXmlFileConfig'),
      openXmlFileStatements: () => ipcRenderer.send('dialog:openXmlFileStatements'),
      openQuinceSortFile: () => ipcRenderer.send('dialog:openQuinceSortFile'),

      saveImgFile: () => ipcRenderer.send('showSaveDialogSync'),
      saveSVG: (imgContent, filePath) => ipcRenderer.invoke('save-svg', imgContent, filePath),
      savePNG: (imgContent, filePath) => ipcRenderer.invoke('save-png', imgContent, filePath),
      saveDocx: (doc, filePath) => ipcRenderer.invoke('save-docx', doc, filePath),
      showSaveSvgDialog: (defaultPath) => ipcRenderer.invoke('show-saveSvg-dialog', defaultPath),
      showSavePngDialog: (defaultPath) => ipcRenderer.invoke('show-savePng-dialog', defaultPath),
      showSaveDocxDialog: (defaultPath) => ipcRenderer.invoke('show-saveDocx-dialog', defaultPath),
      showSaveDrawioDialog: (defaultPath) =>
        ipcRenderer.invoke('show-save-drawio-dialog', defaultPath),
    });

    contextBridge.exposeInMainWorld('nodeAPI', {
      createBuffer: (data) => Buffer.from(data),
    });

    contextBridge.exposeInMainWorld('languageChange', {
      language: (callback) =>
        ipcRenderer.on('languageSignal', (_event, value) => {
          console.log('Language changed');
          callback(value);
        }),
    });
    contextBridge.exposeInMainWorld('bridge', {
      sendLargeData: (channel, data, path) => {
        ipcRenderer.invoke(channel, data, path);
        // const validChannels = ['large-data'];
        // if (validChannels.includes(channel)) {
        // }
      },
      staData: (content) => {
        ipcRenderer.on('staData', content);
      },
      datData: (content) => {
        ipcRenderer.on('datData', content);
      },
      excelData: (content) => {
        ipcRenderer.on('excelData', content);
      },
      csvData: (content) => {
        ipcRenderer.on('csvData', content);
      },
      zipData: (content) => {
        ipcRenderer.on('zipData', content);
      },
      txtData: (content) => {
        ipcRenderer.on('txtData', content);
      },
      // jsonData: (content) => {
      //   ipcRenderer.on('jsonData', content);
      // },
      jsonData: (callback) => {
        const handler = (event, data) => callback(event, data);
        ipcRenderer.on('jsonData', handler);
        return () => ipcRenderer.removeListener('jsonData', handler);
      },
      quinceData: (callback) => {
        const listener = (_event, content) => callback(content);
        ipcRenderer.on('quinceData', listener);
        return () => ipcRenderer.removeListener('quinceData', listener);
      },
      xmlDataConfig: (callback) => {
        const listener = (_event, content) => {
          if (!content) return;
          callback(content);
        };
        ipcRenderer.on('xmlDataConfig', listener);
        return () => ipcRenderer.removeListener('xmlDataConfig', listener);
      },
      xmlDataStatements: (callback) => {
        const listener = (_event, content) => {
          if (!content) return;
          callback(content);
        };
        ipcRenderer.on('xmlDataStatements', listener);
        return () => ipcRenderer.removeListener('xmlDataStatements', listener);
      },

      openDialog: (method, params) => ipcRenderer.invoke(method, params),
      getPath: () => ipcRenderer.invoke('getPath'),
      writeFile: (filepath, blob) => ipcRenderer.invoke('writeFile', filepath, blob),
    });
  } catch (error) {
    console.error('Error: ', error);
  }
} else {
  window.electron = electronAPI;
}
