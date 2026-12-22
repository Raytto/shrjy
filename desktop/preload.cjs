'use strict';
const {contextBridge,ipcRenderer}=require('electron');
const call=name=>(...args)=>ipcRenderer.invoke('park:'+name,...args);
contextBridge.exposeInMainWorld('parkHost',{
  home:call('home'),options:call('options'),begin:call('begin'),save:call('save'),finish:call('finish'),open:call('open'),
  onClose:fn=>ipcRenderer.on('park:close',()=>fn()),
  onMemory:fn=>ipcRenderer.on('park:memory',(_event,info)=>fn(info))
});
