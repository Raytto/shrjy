'use strict';
const {app,BrowserWindow,Menu,protocol,ipcMain,screen,dialog,shell,session}=require('electron');
const {join}=require('node:path');
const {readFile}=require('node:fs/promises');
const os=require('node:os');
const {createStore,settings,slotIDs}=require('./store.cjs');

const url='park://chengdu/index.html';
const files=new Map([['index.html','text/html; charset=utf-8'],['vista.webp','image/webp'],
  ['shell.css','text/css'],...['boot','city','shell'].map(name=>[name+'.js','text/javascript'])]);
const csp="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; worker-src 'self' blob:; connect-src 'none'; form-action 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'";
protocol.registerSchemesAsPrivileged([{scheme:'park',privileges:{standard:true,secure:true,supportFetchAPI:true,codeCache:true}}]);
app.setName('守护软件园');
app.setAppUserModelId('Raytto.ChengduPark');
const custom=app.commandLine.getSwitchValue('user-data-dir');
if(!custom)app.setPath('userData',join(app.getPath('appData'),'ChengduPark'));
const saves=join(app.getPath('userData'),'saves');
let win,store,prefs,active=null,backupRead=false,closing=false,timer,quitting=false;
function show(){
  if(!win||win.isDestroyed())return;
  if(win.isMinimized())win.restore();
  win.show();win.focus()
}
function requestClose(){
  if(closing||!win)return;
  closing=true;
  win.webContents.send('park:close');
  timer=setTimeout(async()=>{
    if(!closing||!win)return;
    const {response}=await dialog.showMessageBox(win,{type:'warning',title:app.name,
      message:prefs.language==='en'?'The game has not finished saving. Quit anyway?':'游戏尚未完成存档，仍要退出吗？',
      buttons:prefs.language==='en'?['Wait','Quit without saving']:['继续等待','不保存退出'],cancelId:0,defaultId:0});
    if(!closing||!win)return;
    closing=false;
    if(response===1){quitting=true;win.destroy()}else requestClose()
  },10000)
}
function fit(s){
  const [w,h]=s.size.split('x').map(Number),area=screen.getDisplayMatching(win.getBounds()).workArea;
  const scale=Math.min(1,(area.width-26)/w,(area.height-54)/h);
  // On Windows a restored or disconnected display can leave stale frame
  // insets until the window is on a live monitor again.
  win.center();
  win.setContentSize(Math.max(800,Math.round(w*scale)),Math.max(450,Math.round(h*scale)));
  win.center()
}
function apply(s,initial=false){
  const old=prefs;
  const next=settings(s);
  if(!initial)store.savePreferences(next);
  prefs=next;
  if(win.isFullScreen()!==prefs.fullscreen)win.setFullScreen(prefs.fullscreen);
  if(!prefs.fullscreen&&(initial||old.size!==prefs.size||old.fullscreen)){
    if(win.isMaximized())win.unmaximize();
    fit(prefs)
  }
  return prefs
}
function bind(){
  const on=(name,fn)=>ipcMain.handle('park:'+name,(event,...args)=>{
    if(!win||event.sender!==win.webContents||event.senderFrame!==win.webContents.mainFrame||
       event.senderFrame.url!==url)throw Error('Invalid client');
    return fn(...args)
  });
  on('home',()=>({version:app.getVersion(),prefs,slots:store.list(),memory:Math.round(os.totalmem()/1048576)}));
  on('options',s=>apply(s));
  on('open',async id=>{
    if(!slotIDs.includes(id))throw Error('Invalid slot');
    return shell.openPath(saves)
  });
  on('begin',(id,mode)=>{
    if(active!==null||!slotIDs.includes(id)||!['new','resume','backup'].includes(mode))throw Error('Invalid session');
    const s=store.read(id,mode==='backup');
    if(mode!=='new'&&!s.data)throw Error('Cannot load slot');
    if(s.state==='incompatible')throw Error('Newer save format');
    backupRead=mode==='backup'||s.state==='recovered';
    active=id;
    return mode==='new'?null:s.data
  });
  on('save',data=>{
    if(active===null)throw Error('No session');
    const when=store.write(active,data,backupRead);
    backupRead=false;
    return when
  });
  on('finish',target=>{
    clearTimeout(timer);closing=false;
    if(target==='cancel')return;
    if(target==='quit'){quitting=true;win.destroy();return}
    if(target!=='home')throw Error('Unknown target');
    active=null;
    win.loadURL(url)
  })
}
async function launch(){
  store=createStore(saves,app.getVersion());
  prefs=store.preferences();
  Menu.setApplicationMenu(null);
  protocol.handle('park',async request=>{
    const file=request.url.slice('park://chengdu/'.length);
    if(!files.has(file)||request.url!=='park://chengdu/'+file)return new Response(null,{status:404});
    return new Response(await readFile(join(__dirname,file)),{headers:{
      'Content-Type':files.get(file),'Content-Security-Policy':csp,'X-Content-Type-Options':'nosniff'
    }})
  });
  session.defaultSession.setPermissionRequestHandler((web,permission,reply)=>reply(permission==='pointerLock'&&web===win?.webContents));
  session.defaultSession.setPermissionCheckHandler((web,permission)=>permission==='pointerLock'&&web===win?.webContents);
  session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(_details,done)=>done({cancel:true}));
  win=new BrowserWindow({title:app.name,show:false,minWidth:800,minHeight:450,backgroundColor:'#101d2c',
    autoHideMenuBar:true,webPreferences:{preload:join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,
      nodeIntegration:false,webSecurity:true,webviewTag:false,devTools:false,spellcheck:false,autoplayPolicy:'no-user-gesture-required'}});
  const web=win.webContents;
  web.setWindowOpenHandler(()=>({action:'deny'}));
  web.on('will-navigate',e=>e.preventDefault());
  web.on('page-title-updated',e=>e.preventDefault());
  web.on('did-start-navigation',(_e,target,sameDocument,main)=>{
    if(main&&!sameDocument&&target===url){active=null;backupRead=false}
  });
  web.on('render-process-gone',async(_e,details)=>{
    if(!win||quitting||details.reason==='clean-exit')return;
    clearTimeout(timer);closing=false;
    const answer=await dialog.showMessageBox(win,{type:'warning',message:prefs.language==='en'?
      'The game stopped. Return to the menu to load the last checkpoint?':'游戏意外中断，返回标题画面读取最近的存档吗？',
      buttons:prefs.language==='en'?['Return','Exit']:['返回标题','退出']});
    if(!win)return;
    if(!answer.response)win.loadURL(url);else{quitting=true;win.destroy()}
  });
  win.on('close',e=>{
    if(!quitting&&active!==null&&!web.isCrashed()){e.preventDefault();requestClose()}
  });
  win.on('closed',()=>{clearTimeout(timer);win=null;app.quit()});
  bind();
  apply(prefs,true);
  await win.loadURL(url);
  if(app.commandLine.hasSwitch('start-minimized'))win.minimize();else show();
  setInterval(()=>{
    if(!win||web.isDestroyed()||web.isLoading())return;
    const totalMiB=Math.floor(os.totalmem()/1048576),availableMiB=Math.min(totalMiB,Math.floor(os.freemem()/1048576));
    web.send('park:memory',{type:'local-memory',totalMiB,availableMiB,load:Math.round(100*(1-availableMiB/totalMiB))})
  },5000).unref()
}
if(!app.requestSingleInstanceLock())app.quit();
else{
  app.on('second-instance',show);
  app.whenReady().then(launch).catch(error=>{
    dialog.showErrorBox('守护软件园','无法启动游戏，请检查文件完整性和存档目录的写入权限。\nGame startup failed.\n'+error.message);
    app.exit(1)
  })
}
