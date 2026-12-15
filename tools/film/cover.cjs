'use strict';
// This isolated camera is for stills only. Never inject it in the shipped game.
const {readFileSync,writeFileSync,existsSync}=require('node:fs');
const {spawnSync}=require('node:child_process');
const {join,resolve}=require('node:path');
const {Script}=require('node:vm');
const [input,key='mounted',exe=join(__dirname,'previewHost.exe')]=process.argv.slice(2);
if(!input||!/^[a-z0-9_-]+$/i.test(key))throw Error('Expected an offline game and a new output prefix');
const paths=['html','steps','png'].map(x=>key+'.'+x);
if(paths.some(p=>existsSync(p)))throw Error('Choose a fresh output prefix');
const [html,steps,png]=paths;
let code=readFileSync(input,'utf8');
const lens='function viewCamera(t){';
if(!code.includes(lens)||!code.includes('function entryMenu()'))throw Error('Expected the 1.4.2 or later game');
code=code.replace(lens,lens+[
 'if(window.posterCamera){const {cam,tar,fov}=window.posterCamera;',
 'camera.position.copy(cam);camera.lookAt(tar);camera.fov=fov;',
 'camera.updateProjectionMatrix();camera.updateMatrixWorld(true);return}'
].join(''));
const marker=code.lastIndexOf('})();</script>');
if(marker<0)throw Error('Missing game wrapper');
const still=readFileSync(join(__dirname,'banner.js'),'utf8');
code=code.slice(0,marker)+'\n;'+still+'\n'+code.slice(marker);
new Script(code.slice(code.lastIndexOf('<script>')+8,code.lastIndexOf('</script>')));
writeFileSync(html,code,{flag:'wx'});
writeFileSync(steps,['poster.portrait()',':wait 100',':grab '+png,''].join('\n'),{flag:'wx'});
const proc=spawnSync(resolve(exe),[html,steps,'2560','1440',key+'-profile'],{windowsHide:true,encoding:'utf8',timeout:165000});
if(proc.error||proc.status||!proc.stdout.includes('Check [[],0]')||!existsSync(png))throw proc.error||Error((proc.stderr+proc.stdout).slice(-400));
const state=JSON.parse(proc.stdout.split(/\r?\n/).find(line=>line.startsWith('{"cast":')));
if(state.cast!==4||state.gl||state.rider.some(u=>Math.abs(u)>.9)||state.head.some(u=>Math.abs(u)>.9))throw Error('Staging failed');
console.log(png,JSON.stringify(state));
