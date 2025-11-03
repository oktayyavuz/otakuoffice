import { contextBridge, ipcRenderer } from 'electron';


contextBridge.exposeInMainWorld('process', {
  env: process.env,
  platform: process.platform,
  version: process.version,
  versions: process.versions,
});

contextBridge.exposeInMainWorld('electronAPI', {
  
  minimize: () => ipcRenderer.invoke('app-minimize'),
  maximize: () => ipcRenderer.invoke('app-maximize'),
  close: () => ipcRenderer.invoke('app-close'),

  
  showOpenDialog: (options: Electron.OpenDialogOptions) =>
    ipcRenderer.invoke('show-open-dialog', options),
  showSaveDialog: (options: Electron.SaveDialogOptions) =>
    ipcRenderer.invoke('show-save-dialog', options),

  
  openExternal: (url: string) => ipcRenderer.invoke('open-external', url),

  
  notes: {
    getAll: () => ipcRenderer.invoke('db-notes-get-all'),
    create: (data: any) => ipcRenderer.invoke('db-notes-create', data),
    update: (id: string, data: any) =>
      ipcRenderer.invoke('db-notes-update', { id, data }),
    delete: (id: string) => ipcRenderer.invoke('db-notes-delete', id),
  },

  
  todos: {
    getAll: () => ipcRenderer.invoke('db-todos-get-all'),
    create: (data: any) => ipcRenderer.invoke('db-todos-create', data),
    update: (id: string, data: any) =>
      ipcRenderer.invoke('db-todos-update', { id, data }),
    delete: (id: string) => ipcRenderer.invoke('db-todos-delete', id),
  },

  
  preferences: {
    get: () => ipcRenderer.invoke('db-preferences-get'),
    set: (key: string, value: string) =>
      ipcRenderer.invoke('db-preferences-set', { key, value }),
  },

  
  emailTemplates: {
    getAll: () => ipcRenderer.invoke('db-email-templates-get-all'),
    create: (data: any) => ipcRenderer.invoke('db-email-templates-create', data),
    update: (id: string, data: any) =>
      ipcRenderer.invoke('db-email-templates-update', { id, data }),
    delete: (id: string) => ipcRenderer.invoke('db-email-templates-delete', id),
    createExamples: () => ipcRenderer.invoke('db-email-templates-create-examples'),
  },

  
  stats: {
    get: () => ipcRenderer.invoke('db-stats-get'),
  },
});


