// Render the very same canvas that is uploaded to all 108 in-game tiles.
import {mkdtempSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'mahjong-faces-'));
const source=readFileSync(new URL('../src/tearoom.js',import.meta.url),'utf8');
const code=source.slice(source.indexOf(' function paint('),source.indexOf(' function solid('));
function view(){
 const atlas=tileSheet().image,g=document.querySelector('canvas').getContext('2d');
 for(let row=0;row<3;row++)for(let column=0;column<9;column++){
    const id=(row+1)%3*9+column;
    g.drawImage(atlas,id%8*128,Math.floor(id/8)*192,128,192,4+column*100,4+row*148,96,144)
 }
 const tags=[];
 const ctx=atlas.getContext('2d');
 for(let id=10;id<18;id++){
   const data=ctx.getImageData(id%8*128,Math.floor(id/8)*192,128,192).data;
   const cells=[];
   for(let at=0;at<data.length;at+=4){
     if(data[at+3]!==255||data[at]>215)continue;
     let darkest=1e3,kind;
     let lo=128,hi=0,top=192,bot=0;
     const stack=[at];data[at+3]=0;
     while(stack.length){
       const i=stack.pop(),x=i/4%128,y=Math.floor(i/512);
       const light=data[i]+data[i+1]+data[i+2];
       if(light<darkest){darkest=light;kind=data[i]>140?'R':data[i+1]>70?'G':'B'}
       lo=Math.min(lo,x);hi=Math.max(hi,x);top=Math.min(top,y);bot=Math.max(bot,y);
       for(const j of [i+4,i-4,i+512,i-512])if(data[j+3]===255&&data[j]<215){stack.push(j);data[j+3]=0}
     }
     const x=Math.round((lo+hi)/2),y=Math.round((top+bot)/2);
     if(hi-lo>=26&&!cells.some(c=>Math.hypot(c[1]-x,c[2]-y)<3))cells.push([kind,x,y])
   }
   tags.push(cells)
 }
 return tags
}
const html='<!doctype html><style>body{margin:0;overflow:hidden;background:#203c46}canvas{display:block}</style><canvas width=904 height=448></canvas><script>window.faults=[];const {floor,sin,cos,PI}=Math,TAU=2*Math.PI,T={CanvasTexture:class{constructor(a){this.image=a}}};'+code+';window.faces=('+view+')();</script>';
writeFileSync(join(dir,'test.html'),html);
writeFileSync(join(dir,'steps.txt'),'faces\n:grab suits.png');
const r=spawnSync(resolve(process.argv[2]),['test.html','steps.txt','904','448','profile'],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:30000});
console.log('FACES',dir);
writeFileSync(join(dir,'log.txt'),r.stdout+'\n'+r.stderr);
assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/Check \[\[\],/);
const groups=JSON.parse(r.stdout.split(/\r?\n/).find(x=>x.startsWith('[[[')));
const order=['BG','BRG','BGGB','BGRGB','GGRRRR','GGGRRRR','BBBBBBBB','BBBRRRGGG'];
for(const [i,row] of groups.entries()){
 assert.equal(row.length,i+2,JSON.stringify(row));
 assert.equal(row.map(c=>c[0]).join(''),order[i])
}
const seven=groups[5],eight=groups[6];
for(let i=1;i<3;i++)assert.ok(seven[i-1][1]<seven[i][1]&&seven[i-1][2]<seven[i][2]);
assert.equal(new Set(seven.slice(3).map(c=>c[1])).size,2);
assert.equal(new Set(seven.slice(3).map(c=>c[2])).size,2);
assert.equal(new Set(eight.map(c=>c[1])).size,2);
assert.equal(new Set(eight.map(c=>c[2])).size,4);
console.log('FACES PASS',groups.map(r=>r.length).join(','))
