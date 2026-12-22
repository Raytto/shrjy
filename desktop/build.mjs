// Build on Windows x64 with Node 22.13+. No Node installation is needed to play.
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, mkdtempSync, rmSync, existsSync, unlinkSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { Script } from 'node:vm';
import { createPackage } from '@electron/asar';
import { FuseVersion, FuseV1Options as Fuse, flipFuses } from '@electron/fuses';
import { NtExecutable, NtExecutableResource, Resource, Data } from 'resedit';
import { Resvg } from '@resvg/resvg-js';
import { build, unpack, version } from '../build.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>readFileSync(join(root,name),'utf8');
const sha=b=>createHash('sha256').update(b).digest('hex');
const runtime='45.8.2', digest='995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3';
const {values}=parseArgs({options:{
  runtime:{type:'string'}, out:{type:'string'}, probe:{type:'string'}, 'reuse-engine':{type:'boolean'}
}});
if(process.platform!=='win32'||process.arch!=='x64')throw Error('Build on Windows x64');
const out=resolve(values.out || join(root,'dist',values.probe?'Windows-test':'Windows'));
const exe=join(out,'守护软件园.exe');
const target=join(out,'resources','app.asar');
const work=mkdtempSync(join(tmpdir(),'chengdu-pc-'));
const stage=join(work,'app');
function put(file,data){writeFileSync(join(stage,file),data)}
function once(body,marker,value){
  if(body.split(marker).length!==2)throw Error('Expected one desktop hook: '+marker);
  return body.replace(marker,()=>value);
}
function client(){
  // Keep the offline validator intact. Separate the scripts after its round trip
  // so the runtime can parse the city only once, and cache V8 code locally.
  let html=unpack(build());
  const scripts=[];
  html=html.replace(/<script>([\s\S]*?)<\/script>/g,(_,script)=>{scripts.push(script);return ''});
  if(scripts.length!==2)throw Error('Game script order changed');
  const [boot,source]=scripts;
  const module=read('desktop/street.js');
  let game=once(source,'const pcGame = null;',module+'\nconst pcGame = createPCGame(window.parkDesktop);');
  if(values.probe)game=once(game,'requestAnimationFrame(loop);\ncanvas.addEventListener',readFileSync(values.probe,'utf8')+'\nrequestAnimationFrame(loop);\ncanvas.addEventListener');
  new Script(game,{filename:'city.js'});
  const shell=read('desktop/shell.html');
  const vista=readFileSync(join(root,'src/loading.webp'));
  html=once(html,'</body>',shell+'\n<script src="boot.js"></script><script src="shell.js"></script></body>');
  html=once(html,'</head>','<link rel="stylesheet" href="shell.css"></head>');
  html=html.replaceAll('data:image/webp;base64,'+vista.toString('base64'),'vista.webp');
  put('index.html',html);put('vista.webp',vista);put('city.js',game);put('boot.js',boot);
  put('package.json',JSON.stringify({name:'chengdu-park',productName:'守护软件园',version:version(),main:'main.cjs'}));
  for(const file of ['main.cjs','store.cjs','preload.cjs','shell.js','shell.css']){
    const body=read('desktop/'+file);
    if(file.endsWith('js'))new Script(body,{filename:file});
    put(file,body)
  }
  return sha(game)
}
async function engine(){
  if(values['reuse-engine']){
    if(!existsSync(exe)||readFileSync(join(out,'version'),'utf8').trim()!==runtime)throw Error('Engine mismatch');
    return
  }
  if(existsSync(out))throw Error('Choose a fresh --out directory, or --reuse-engine to update a local development build');
  const name='electron-v'+runtime+'-win32-x64.zip';
  let archive=values.runtime?resolve(values.runtime):join(work,name);
  if(!values.runtime){
    execFileSync('curl.exe',['-fSL','--retry','2','https://github.com/electron/electron/releases/download/v'+runtime+'/'+name,'-o',archive],{stdio:'inherit'});
  }
  if(sha(readFileSync(archive))!==digest)throw Error('Unexpected Electron archive SHA-256');
  mkdirSync(out,{recursive:true});
  execFileSync('tar.exe',['-xf',archive,'-C',out]);
  const original=join(out,'electron.exe');
  const binary=NtExecutable.from(readFileSync(original),{ignoreCert:true});
  const resources=NtExecutableResource.from(binary);
  const icons=[16,24,32,48,64,128,256].map(n=>{
    const png=new Resvg(read('hosting/icons/dragon.svg'),{fitTo:{mode:'width',value:n}}).render().asPng();
    return new Data.RawIconItem(png,n,n,32)
  });
  for(const group of Resource.IconGroupEntry.fromEntries(resources.entries))
    Resource.IconGroupEntry.replaceIconsForResource(resources.entries,group.id,group.lang,icons);
  for(const info of Resource.VersionInfo.fromEntries(resources.entries)){
    for(const lang of info.getAllLanguagesForStringValues()){
      info.setStringValues(lang,{ProductName:'守护软件园',FileDescription:'守护软件园 · 成都街区',
        CompanyName:'Raytto',InternalName:'chengdu-park',OriginalFilename:'守护软件园.exe',LegalCopyright:'© Raytto. Includes Electron and Chromium.'});
    }
    info.setFileVersion(version()+'.0');info.setProductVersion(version()+'.0');info.outputToResourceEntries(resources.entries)
  }
  resources.outputResource(binary);
  writeFileSync(exe,Buffer.from(binary.generate()));
  await flipFuses(exe,{version:FuseVersion.V1,[Fuse.RunAsNode]:false,[Fuse.EnableNodeOptionsEnvironmentVariable]:false,
    [Fuse.EnableNodeCliInspectArguments]:false,[Fuse.OnlyLoadAppFromAsar]:true,[Fuse.GrantFileProtocolExtraPrivileges]:false});
  unlinkSync(original);unlinkSync(join(out,'resources','default_app.asar'))
}
try{
  mkdirSync(stage);
  const city=client();
  await engine();
  await createPackage(stage,join(work,'app.asar'));
  copyFileSync(join(work,'app.asar'),target);
  copyFileSync(join(root,'LICENSE'),join(out,'LICENSE-game.txt'));
  copyFileSync(join(root,'vendor/three.LICENSE'),join(out,'LICENSE-three.txt'));
  writeFileSync(join(out,'游玩说明.txt'),'\uFEFF'+read('docs/windows.md'));
  const sources=read('AUDIO.md').split('\n').filter(l=>l.startsWith('- ')&&/kenney\.nl|sample\.cloud|freesound\.org/.test(l));
  if(sources.length<3)throw Error('Check audio attribution');
  writeFileSync(join(out,'音效来源.txt'),'\uFEFFCC0 · 现场音效采样及混音\n\n'+sources.join('\n\n'));
  console.log(JSON.stringify({version:version(),runtime,exe,city,asar:sha(readFileSync(target)),test:!!values.probe}))
}finally{rmSync(work,{recursive:true,force:true})}
