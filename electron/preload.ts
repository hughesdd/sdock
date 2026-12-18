import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('sdock', {
  listBoards: () => ipcRenderer.invoke('boards:list'),
  loadBoard: (id: string) => ipcRenderer.invoke('boards:load', id),
  saveBoard: (board: any) => ipcRenderer.invoke('boards:save', board),
  deleteBoard: (id: string) => ipcRenderer.invoke('boards:delete', id),
  openFile: (filters: any[]) => ipcRenderer.invoke('dialog:openFile', filters),
  saveFile: (defaultName: string, dataUrl: string) =>
    ipcRenderer.invoke('dialog:saveFile', defaultName, dataUrl),
});