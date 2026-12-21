// Street workshop. The garage saves small, bounded part indices, never prices,
// previewed figures, vehicle dimensions or handling coefficients from a client.
import {byStyle} from './motor-market.mjs';

export const finishes=[null,0xf0ebe2,0x232932,0x898e90,0xab2828,0xe0a343,0x45978c,0x214d86,0x735888,0xd69198,0x617446,0xc86232];
const table={
 paint:[0,90,90,110,140,140,165,165,180,180,180,210],
 stripe:[0,65,100,135,160],rim:[0,160,250,340,430],
 rubber:[0,190,260,365,265],brakes:[0,260,460,690],
 bias:[0,35,35,35,35],engine:[0,360,880,1620],
 wing:[0,280,520,970],spring:[0,200,390],
 wide:[0,260,640],front:[0,105,260],rear:[0,110,270],exhaust:[0,95,205,380]
};
// Kits are dimensioned per body in the client. Tall, flat roofs take a lip,
// not a track wing. Two-wheelers never get a fake rear wing or car dampers.
const track=new Set([2,5,6,27,28,29]);
const bodyKits=new Set([0,2,3,5,6,7,24,25,26,27,28,29,30]);
const tailpipes=new Set([0,2,3,5,6,7,24,25,26,29]);
const touring=new Set([0,3,4,7,24,25,26,30,35]);
export function partsFor(style,street=false){
 const s=byStyle.get(style);
 if(!s||s.flight||!s.price&&!street)return null;
 const bike=[15,16,20,21,23,32,33,36,37,38].includes(style);
 const scale=style===15?.12:style===16?.33:Math.min(6,Math.max(.85,Math.sqrt(s.price/190000)));
 const parts={};
 for(const [id,cost] of Object.entries(table)){
   // Municipal, cargo and street-only bodies keep their real silhouettes,
   // wheelbases and suspension. Offer only the parts their models support.
   if(!s.price&&!['paint','rubber','brakes','engine'].includes(id))continue;
   if(style===11&&!['paint','brakes','engine'].includes(id))continue;
   let count=cost.length;
   if(['wide','front','rear'].includes(id)&&!bodyKits.has(style))continue;
   if(id==='exhaust'&&!tailpipes.has(style))continue;
   if(id==='wing')count=track.has(style)?4:touring.has(style)?(style===35||style===3?2:3):0;
   if(id==='spring'&&bike)count=0;
   if(id==='bias'&&bike)count=0;
   if(id==='engine'&&(style===15||style===16))count=style===15?0:3;
   if(id==='rim'&&bike)count=3;
   if(id==='stripe'&&bike)count=3;
   if(id==='brakes'&&(style===15||style===16))count=3;
   if(id==='rubber'&&bike)count=4;
   if(count)parts[id]=cost.slice(0,count).map(v=>v?Math.max(5,Math.round(v*scale/5)*5):0)
 }
 return parts
}
export function fitParts(book,request){
 if(!book||!request||typeof request!=='object'||Array.isArray(request))return null;
 const result={};
 for(const id of Object.keys(request)){
   const i=request[id];
   if(!Object.hasOwn(book,id)||!Number.isSafeInteger(i)||i<0||i>=book[id].length)return null;
   if(i)result[id]=i
 }
 return result
}
export function restoreParts(s,o){
 const rev=o.revision;
 if(!Number.isSafeInteger(rev)||rev<=0||rev>=2e9)return {color:s.color};
 const mods=fitParts(partsFor(s.style,true),o.mods);
 return mods?{mods,color:finishes[mods.paint]??s.color,revision:rev}:{color:s.color}
}
export function partBill(book,current,next){
 let price=0,count=0;
 for(const id of Object.keys(book)){
   if((next[id]||0)===(current?.[id]||0))continue;
   price+=book[id][next[id]||0];count++
 }
 return {price,count}
}
