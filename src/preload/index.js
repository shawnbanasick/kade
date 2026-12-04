import { electronAPI } from '@electron-toolkit/preload';
import { contextBridge, ipcRenderer } from 'electron';
import { createTitlebarOnDOMContentLoaded } from 'custom-electron-titlebar';

if (process.contextIsolated) {
  try {
    console.log('contextIsolated');

    // Theme configuration is automatically loaded from main process
    createTitlebarOnDOMContentLoaded();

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
