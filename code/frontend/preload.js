const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    requestCameraPermission: () => ipcRenderer.invoke('request-camera-permission')
});
