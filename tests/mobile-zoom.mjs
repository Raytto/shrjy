// iOS gesture regression in the WebView2 harness. This verifies the document's
// gesture handling, not the system's gesture recognizer on a physical iPhone.
import {build,unpack,pack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
function device(platform){
 const apple=platform!=='windows';
 const ua=platform==='iphone'?'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1':
    apple?'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15':'Mozilla/5.0 (Windows NT 10.0; Win64; x64)';
 Object.defineProperties(navigator,{userAgent:{value:ua},maxTouchPoints:{value:5},platform:{value:platform==='ipad'?'MacIntel':apple?'iPhone':'Win32'}});
 window.nativeZoom=function(value){
   Object.defineProperty(visualViewport,'scale',{value,configurable:true});
   visualViewport.dispatchEvent(new Event('resize'))
 }
}
function check(){
 capturing=true;soundOn=false;
 const fire=(el,type,opt={})=>{
   const ev=Object.assign(new Event(type,{bubbles:true,cancelable:true}),opt);
   return !el.dispatchEvent(ev)
 };
 const tick=(el,x=45,drag=false)=>{
   const t={identifier:1,clientX:x,clientY:34};
   fire(el,'touchstart',{touches:[t]});
   if(drag)fire(el,'touchmove',{touches:[{...t,clientX:x+54}]});
   return fire(el,'touchend',{touches:[],changedTouches:[t]})
 };
 window.testGuard=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);openAtlas();
   const c=$('atlasCanvas'),b=$('mapPlus'),viewport=document.querySelector('meta[name=viewport]').content;
   const taps=[tick(c),tick(c,48),tick(c,230),tick(c,235,true),tick(c,229),tick(b),tick(b)];
   const gesture=fire(c,'gesturestart'),dbl=fire(c,'dblclick',{clientX:150,clientY:150,pointerType:'touch'});
   const input=document.createElement('input');document.body.appendChild(input);const typing=fire(input,'dblclick');input.remove();
   const css=[document.documentElement,document.body,c].map(e=>getComputedStyle(e).touchAction);
   const levels=[atlasView.view.s];b.click();levels.push(atlasView.view.s);b.click();levels.push(atlasView.view.s);
   const r=c.getBoundingClientRect(),ox=r.x+r.width/2,oy=r.y+r.height/2;
   const pointer=(id,type,dx)=>c.dispatchEvent(new PointerEvent('pointer'+type,{pointerType:'touch',pointerId:id,button:0,clientX:ox+dx,clientY:oy,cancelable:true,bubbles:true}));
   pointer(4,'down',-30);pointer(5,'down',30);pointer(5,'move',60);
   pointer(4,'up',-30);pointer(5,'up',60);levels.push(atlasView.view.s);
   window.nativeZoom(2);
   const escape=[fire(c,'gesturestart'),getComputedStyle(c).touchAction,document.documentElement.classList.contains('native-magnified')];
   window.nativeZoom(1);escape.push(getComputedStyle(c).touchAction);
   return {css,viewport,taps,gesture,dbl,typing,levels,escape}
 }
}
const host=resolve(process.argv[2]),html=unpack(build()),end=html.lastIndexOf('})();</script>');
assert.ok(end>0);
for(const kind of ['iphone','ipad','windows']){
 const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'pinch-'+kind+'-'));
 const source=(html.slice(0,end)+'('+check+')();\n'+html.slice(end)).replace('<head>','<head><script>('+device+')("'+kind+'");</script>');
 writeFileSync(join(dir,'test.html'),pack(source));writeFileSync(join(dir,'steps.txt'),'testGuard()\n:wait 140');
 const r=spawnSync(host,['test.html','steps.txt',kind==='iphone'?'812':'1024',kind==='iphone'?'375':'768','profile'],{encoding:'utf8',cwd:dir,windowsHide:true,timeout:140000});
 writeFileSync(join(dir,'log.txt'),r.stdout+'\n'+r.stderr);
 console.log('ZOOM',kind,dir);
 assert.equal(r.status,0,r.error||r.stderr);assert.match(r.stdout,/Check \[\[\],/);
 const row=JSON.parse(r.stdout.split(/\r?\n/).find(s=>s.startsWith('{"css":')));
 console.log(row);
 const apple=kind!=='windows';
 assert.match(row.viewport,/maximum-scale=1,/);
 assert.deepEqual(row.css,['manipulation','manipulation','none']);
 assert.deepEqual(row.taps,[false,apple,false,false,false,false,false]);
 assert.equal(row.gesture,apple);assert.equal(row.dbl,apple);assert.equal(row.typing,false);
 assert.deepEqual(row.escape,[false,apple?'manipulation':'none',apple,'none']);
 assert.ok(row.levels.every((s,i,a)=>!i||s>a[i-1]));
 console.log('ZOOM PASS',kind)
}
