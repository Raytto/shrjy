// Exercise the release sender (also used in city-traffic.mjs). Time, the
// game world and successful DataChannel delivery are controlled by the caller.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../src/online/session.js',import.meta.url),'utf8');
const hits=readFileSync(new URL("../src/online/contacts.js",import.meta.url),"utf8");
const start=source.indexOf(' const reportEvery='),end=source.indexOf(' // A crew may',start);
if(start<0||end<0)throw Error('movement sample missing');
export function reporting(now,send,deliver,cityLink=true,nodeHits=false){
 const player={x:0,y:0,z:0,a:0};
 const env={cityLink,nodeHits,me:{hp:80,slot:0,...player},player,document:{hidden:false},phoneOpen:false,gate:'',paused:false,hudPause:false,readMode:false,
   connected:true,priorWarp:null,inArena:false,vehicle:null,race:null,peers:new Map(),lastMove:0,movement:0,shift:0,
   FieldNet:{units:[],pose:()=>0},presence:()=>{},send,performance:{now},mesh:{active:true,send:deliver},
   hypot:Math.hypot,abs:Math.abs,floor:Math.floor,round:Math.round,clamp:(x,lo,hi)=>Math.min(hi,Math.max(lo,x))};
 runInNewContext((nodeHits?hits+"\n":"")+source.slice(start,end),env);
 return env
}
