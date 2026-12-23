// The player and the site are assembled by the same function. No game script
// replacements or alternate single-player entry points belong in this build.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {existsSync,mkdirSync,mkdtempSync,readFileSync,writeFileSync,copyFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {Script} from 'node:vm';
import {version} from '../build.mjs';
import {hosted} from '../tools/web-client.mjs';

const root=fileURLToPath(new URL('../', import.meta.url));
const sdk='1.0.2903.40',digest='ef128016dd1e51c59178c827ed5b8aa3322c57afa8675d930f8109505542ad74';
const sha=value=>createHash('sha256').update(value).digest('hex');
const {values:v}=parseArgs({options:{sdk:{type:'string'},out:{type:'string'},test:{type:'boolean'}}});
if(process.platform!=='win32'||process.arch!=='x64')throw Error('Use Windows x64');
const output=resolve(v.out||join(root,'dist',v.test?'PC-test':'PC'));
if(existsSync(output))throw Error('Select a fresh --out directory');
const work=mkdtempSync(join(tmpdir(),'chengdu-pc-'));
const binary='天府GTA.exe',source=name=>join(root,'desktop',name);
function emit(file,value){writeFileSync(join(work,file),value)}
try{
  const pkg='microsoft.web.webview2.'+sdk+'.nupkg',archive=v.sdk?resolve(v.sdk):join(work,pkg);
  if(!v.sdk)execFileSync('curl.exe',['-fsSL','--retry','2','--max-time','150',
    'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/'+sdk+'/'+pkg,'-o',archive],{stdio:'inherit'});
  if(sha(readFileSync(archive))!==digest)throw Error('Check WebView2 SDK version and SHA-256');
  const libs=['Microsoft.Web.WebView2.Core.dll','WebView2Loader.dll'];
  execFileSync('tar.exe',['-xf',archive,'-C',work,'lib/net462/'+libs[0],
    'runtimes/win-x64/native/'+libs[1],'LICENSE.txt','NOTICE.txt']);
  for(const [i,dir] of ['lib/net462','runtimes/win-x64/native'].entries())
    copyFileSync(join(work,dir,libs[i]),join(work,libs[i]));
  const p=hosted();
  const seed=p.index.replace('__VISIT_PROOF__','');
  if(!seed.includes('id="loadVersion">V'+version()+'<')||!p.asset.includes('joinOnline')||
     !p.asset.includes('单人爽打')||sha(p.asset)!==p.digest)throw Error('Unexpected website client');
  const bridge=readFileSync(source('window.js'),'utf8');
  new Script(bridge);
  emit('page',seed);emit('city',p.asset);emit('poster',p.poster);emit('window',bridge);
  emit('Version.cs','using System.Reflection;\n[assembly:AssemblyTitle("天府 GTA")]\n'+
    '[assembly:AssemblyProduct("天府 GTA")]\n[assembly:AssemblyCompany("Raytto")]\n'+
    '[assembly:AssemblyVersion("'+version()+'.0")]\n[assembly:AssemblyFileVersion("'+version()+'.0")]\n');
  const system=execFileSync('powershell.exe',['-NoProfile','-Command','$env:WINDIR'],{encoding:'utf8'}).trim();
  const compiler=join(system,'Microsoft.NET','Framework64','v4.0.30319','csc.exe');
  const flags=['/nologo','/target:winexe','/platform:x64','/codepage:65001','/optimize+','/warnaserror+',
    '/out:'+binary,'/win32manifest:'+source('game.manifest'),'/win32icon:'+join(root,'hosting/icons/favicon.ico'),
    '/r:System.Net.Http.dll','/r:System.Windows.Forms.dll','/r:System.Drawing.dll','/r:'+libs[0]];
  if(v.test)flags.push('/define:TEST_HOST');
  execFileSync(compiler,[...flags,...['page','city','poster','window'].map(k=>'/resource:'+k+','+k),
    'Version.cs',source('Game.cs'),source('Packages.cs')],{cwd:work,stdio:'inherit'});
  mkdirSync(output,{recursive:true});
  for(const f of [binary,...libs])copyFileSync(join(work,f),join(output,f));
  const notices=join(output,'licenses');
  mkdirSync(notices);
  for(const f of ['LICENSE.txt','NOTICE.txt'])copyFileSync(join(work,f),join(notices,'WebView2-'+f));
  for(const [from,to] of [['LICENSE','game.txt'],['vendor/three.LICENSE','three.txt']])
    copyFileSync(join(root,from),join(notices,to));
  const credits=readFileSync(join(root,'AUDIO.md'),'utf8').split('\n').filter(l=>l.startsWith('- ')&&/kenney\.nl|sample\.cloud|freesound\.org/.test(l));
  if(credits.length<3)throw Error('Check audio credits');
  writeFileSync(join(notices,'audio.txt'),'\uFEFFCC0\n'+credits.join('\n'));
  writeFileSync(join(output,'游玩说明.txt'),'\uFEFF'+readFileSync(join(root,'docs/windows.md'),'utf8'));
  console.log(JSON.stringify({release:'V'+version()+'-'+p.fingerprint,city:p.digest,bytes:Buffer.byteLength(p.asset),
    test:!!v.test,exe:join(output,binary),sha256:sha(readFileSync(join(output,binary)))}))
}finally{rmSync(work,{recursive:true,force:true})}
