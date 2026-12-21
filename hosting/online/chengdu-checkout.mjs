// The player sends a site ID, never a dish, price, position or heal value.
// Keep the historical 14 IDs separate from the streamed lane catalogue.
import {streetMenu} from './chengdu-menu.mjs';
import {laneSites} from './chengdu-sites.mjs';

// One contiguous client stream saves thousands of JS object keys and small
// base64 decodes. Varint headers carry the delta cell and 5-bit record count.
// Server checkouts read only the requested cell, never this build-time stream.
let packed;
function pack(){
 const bytes=[];
 let last=0;
 for(const [key,s] of Object.entries(laneSites)){
   const row=Buffer.from(s,'base64'),n=row.length/5;
   if(!Number.isInteger(n)||n<1||n>31||key<=last)throw Error('Invalid street cell');
   let header=(key-last-1)*32+n;
   last=Number(key);
   while(header>=128){bytes.push((header&127)|128);header>>>=7}
   bytes.push(header,...row)
 }
 return Buffer.from(bytes).toString('base64')
}
export const stallCatalog={base:1000000,menu:streetMenu,get sites(){return packed??=pack()}};
export function laneSite(id){
 if(!Number.isSafeInteger(id)||id<stallCatalog.base)return;
 const n=id-stallCatalog.base,key=Math.floor(n/256),packed=laneSites[key];
 if(!packed)return;
 const bytes=Buffer.from(packed,'base64'),i=n%256*5;
 if(i+4>=bytes.length)return;
 const tag=bytes[i+4],index=tag>=254?255:tag&127;
 if(index!==255&&!streetMenu[index])return;
 const x=(Math.floor(key/512)-256)*192+(bytes[i]*16+(bytes[i+1]>>4))/16;
 const z=(key%512-256)*192+((bytes[i+1]&15)*256+bytes[i+2])/16;
 return [x,z,bytes[i+3]*Math.PI/128,index]
}
export function laneMeal(id){
 const site=laneSite(id);
 if(!site||site[3]===255)return; // 254 and 255 are benches, never checkouts.
 const index=site[3],dish=streetMenu[index];
 const [name,,price,hp,energy]=dish;
 return [...site,name,price,hp,energy]
}
