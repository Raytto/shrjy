// node tests/boards-scale.mjs. Synthetic full-density poses for the spatial
// index only; regular tests exercise the road validator on real city points.
import assert from 'node:assert/strict';
import {mkdtempSync,realpathSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname,basename} from 'node:path';
import {performance} from 'node:perf_hooks';
import boards from '../hosting/online/boards.mjs';
import {openAccounts} from '../hosting/online/accounts.mjs';

const root=realpathSync(process.env.CWW_JOB_RUNTIME||tmpdir());
const alphabet=n=>n.toString(16).replace(/./g,c=>String.fromCharCode(97+parseInt(c,16)));
const ms=n=>Math.round(n*1000)/1000;
function bench(width){
 const total=width*width,dir=realpathSync(mkdtempSync(join(root,'boards-scale-')));
 let t=1800000000000,players=new Map(),messages=0,maxRows=0,maxBytes=0,reads=0;
 const db=openAccounts(dir,{async send(){},async verify(){return false}},()=>t);
 try{
   for(let n=0;n<total;n+=128){
     const rows=[];
     for(let j=n;j<Math.min(n+128,total);j++){
       const x=(j%width-width/2)*100,z=(Math.floor(j/width)-width/2)*100;
       rows.push({id:j+1,x,y:0,z,a:0,until:0})
     }
     db.saveWorld('board_sites_'+alphabet(n/128),rows)
   }
   db.saveWorld('boards',{format:1,revision:'fixture',count:total});
   const ctx={clock:()=>t,players,modules:{},loadWorld:key=>{reads++;return db.loadWorld(key)},
     saveWorld:db.saveWorld,
     send(p,m){
       assert.equal(m.t,'boards.local');
       const bytes=Buffer.byteLength(JSON.stringify(m));
       maxBytes=Math.max(maxBytes,bytes);maxRows=Math.max(maxRows,m.rows.length);messages++
     }};
   const api=boards(ctx);
   for(let i=0;i<60;i++)players.set(i,{id:i,ws:{},canBoards:true,started:true,hp:100,
     x:i%10*100-500,z:Math.floor(i/10)*100-300,data:{}});
   const cold=performance.now();api.join(players.get(0));const startup=performance.now()-cold;
   for(let i=1;i<60;i++)api.join(players.get(i));
   assert.equal(reads,1+Math.ceil(total/128));
   const localReads=reads;
   const idle=performance.now();
   for(let i=0;i<1000;i++)api.tick(.26,t+=260);
   const idleMs=(performance.now()-idle)/1000;
   assert.equal(messages,60);
   const samples=[];
   // All 60 users cross the 64m refresh threshold at once each tick. This
   // intentionally includes serializing each nearby slice as actual JSON.
   for(let i=0;i<270;i++){
     for(const p of players.values())p.x+=i%2?-73:73;
     const start=performance.now();api.tick(.26,t+=260);
     if(i>=20)samples.push(performance.now()-start)
   }
   assert.equal(messages,60*271);
   assert.equal(reads,localReads);
   assert(maxRows>=30&&maxRows<=45);
   assert(maxBytes<8192);
   samples.sort((a,b)=>a-b);
   console.log(JSON.stringify({total,coldMs:ms(startup),idleTickMs:ms(idleMs),moving60P50Ms:ms(samples[125]),
     moving60P95Ms:ms(samples[237]),maxRows,maxBytes,additionalReads:reads-localReads}))
 }finally{
   db.close();assert.equal(dirname(dir),root);assert.match(basename(dir),/^boards-scale-[a-z0-9]+$/i);
   rmSync(dir,{recursive:true,force:true,maxRetries:3})
 }
}
bench(32);bench(320);
