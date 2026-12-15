'use strict';
const fs=require('fs'),cp=require('child_process');
const [name,prefix,columns,w,h,chosen='*',times='']=process.argv.slice(2);
const table=require('./reel9.json'),c=+columns;
const ids=chosen==='*'?table.map((v,i)=>i):chosen.split(',').map(Number);
const labels=[],files=[];
for(const i of ids){
 const entry=prefix+'_'+String(i).padStart(2,'0');
 if(fs.existsSync(entry)&&fs.statSync(entry).isDirectory()){
  const len=table[i][2],keys=times?times.split(',').map(Number):[.15,.39,.63,.89].map(t=>Math.floor(len*t));
  for(const k of keys)if(k<len){const n=entry+'/'+String(k).padStart(4,'0')+'.jpg';if(fs.existsSync(n)){files.push(n);labels.push([i,k])}}
 }else{
   const base=prefix+'_'+i+'_';
   for(const f of fs.readdirSync('.').filter(k=>k.startsWith(base)&&k.endsWith('.jpg.png')).sort((a,b)=>parseInt(a.slice(base.length))-parseInt(b.slice(base.length)))){
      files.push(f);labels.push([i,parseInt(f.slice(base.length))])
   }
 }
}
if(!files.length)throw Error('no frames found');
fs.writeFileSync(name+'.ffconcat','ffconcat version 1.0\n'+files.map(f=>"file '"+f+"'").join('\n')+'\n');
let rows=Math.ceil(files.length/c);
let p=cp.spawnSync('ffmpeg',['-loglevel','error','-hide_banner','-y','-f','concat','-safe','0','-i',name+'.ffconcat','-vf','scale='+w+':'+h+':flags=lanczos,tile='+c+'x'+rows+':nb_frames='+files.length+':padding=2:margin=2:color=0x162334','-frames:v','1','-q:v','2',name+'.jpg'],{windowsHide:true,encoding:'utf8'});
if(p.status!==0)throw Error(p.stderr);
console.log(files.length,labels.map(a=>a.join('.')).join(' '));
