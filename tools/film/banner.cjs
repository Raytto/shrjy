'use strict';
// Build the separate one-frame art studio from a compiled horizontal cut.
// It does not overwrite any game source, cut or existing media.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),cp=require('node:child_process');
const [build,slug,idList='0',width='1920',height='1080',profile='stillhost']=process.argv.slice(2);
if(!build||!slug||!/^[a-z0-9_-]+$/.test(slug)||!/^\d+(,\d+)*$/.test(idList)||![width,height].every(k=>/^\d+$/.test(k)&&+k>=128&&+k<=8192)||!/^[a-z0-9_-]+$/i.test(profile))throw Error('Expected source-cut.html slug ids width height');
const ids=idList.split(',').map(Number);
if(ids.some(id=>!Number.isInteger(id)||id<0||id>17))throw Error('Use presets 0 through 17');
if(path.resolve(build).toLowerCase()===path.resolve(slug+'.html').toLowerCase())throw Error('Pick a new recording prefix');
if(fs.existsSync(slug+'.html')||ids.some(i=>fs.existsSync(slug+'_'+i+'.png')))throw Error('Choose another prefix to keep the previous recording');
let source=fs.readFileSync(build,'utf8');
const end=source.lastIndexOf('})();</script>');if(end<0)throw Error('Game wrapper missing');
const html=source.includes("window.poster=(()=>{")?source:source.slice(0,end)+'\n;\n'+fs.readFileSync('banner.js','utf8')+'\n;\n'+source.slice(end);
new vm.Script(html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>')));
let ops=['poster.start()',':wait 220'];
for(const id of ids)ops.push('poster.pose('+id+')',':wait 112',':grab '+slug+'_'+id+'.png');
fs.writeFileSync(slug+'.html',html);
fs.writeFileSync(slug+'.steps',ops.join('\n'));
const log=fs.openSync(slug+'.log','w');
let ret=cp.spawnSync(path.join(__dirname,'previewHost.exe'),[slug+'.html',slug+'.steps',width,height,profile],{windowsHide:true,timeout:350000,stdio:['ignore',log,log]});
fs.closeSync(log);
const lines=fs.readFileSync(slug+'.log','utf8').trim().split(/\r?\n/);
for(const m of lines)console.log(m.slice(0,165));
if(ret.error||ret.status||lines.at(-1)!=='Check [[],0]'||lines.some(l=>l.includes('ERROR')))throw Error('Capture failed; see '+slug+'.log');
