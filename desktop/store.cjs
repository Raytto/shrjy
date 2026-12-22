'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createHash}=require('node:crypto');

const hash=body=>createHash('sha256').update(body).digest('hex');
const limit=8*1024*1024;
const slotIDs=[1,2,3];
const resolutions=['960x540','1280x720','1600x900','1920x1080','2560x1440','3840x2160'];
const movement=['KeyW','KeyA','KeyS','KeyD','Space','KeyE','KeyF','KeyR','KeyM','KeyP','KeyI','KeyX'];
const choices={
  language:['zh','en'],size:resolutions,fps:[0,30,60,90,120,144],distance:[75,100,125],
  quality:[0,1,2,3],resolution:[0,1,2],aa:[-1,0,2,4],automatic:[15,30,60,120,0]
};
function settings(data={}){
  const d={language:'zh',size:'1280x720',fullscreen:false,quality:0,lite:false,aa:-1,resolution:0,
    distance:100,fps:60,volume:70,sound:true,automatic:30,look:1,follow:false,showFPS:false,
    padLook:1,dead:.16,invert:false,feedback:true,keys:{}};
  if(!data||typeof data!=='object')return d;
  for(const k of Object.keys(d)){
    if(choices[k]?.includes(data[k]) || typeof d[k]==='boolean'&&typeof data[k]==='boolean')d[k]=data[k]
  }
  for(const [k,min,max] of [['look',.4,2.1],['padLook',.4,2.1],['dead',.06,.36],['volume',0,100]]){
    if(Number.isFinite(data[k])&&data[k]>=min&&data[k]<=max)d[k]=data[k]
  }
  // Store a permutation. Assigning a used key swaps the two actions.
  if(data.keys&&typeof data.keys==='object'){
    const pairs=Object.entries(data.keys);
    const codes=movement.map(k=>data.keys[k]||k);
    if(pairs.every(([k,v])=>movement.includes(k)&&movement.includes(v))&&new Set(codes).size===movement.length)
      d.keys=Object.fromEntries(pairs)
  }
  return d
}
const record=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
const validRun=r=>record(r)&&Number.isSafeInteger(r.level)&&r.level>=1&&Number.isFinite(r.hp)&&r.hp>0&&
  Array.isArray(r.packCells)&&Array.isArray(r.packNoticed)&&Array.isArray(r.stock)&&
  record(r.kit?.wear)&&record(r.kit?.items)&&typeof r.path==='string';
const pose=p=>[p?.x,p?.y,p?.z,p?.a,p?.p].every(Number.isFinite);
function validCheckpoint(p){
  return !!p&&p.format===1&&typeof p.place==='string'&&p.place.length<=160&&
    Number.isFinite(p.seconds)&&p.seconds>=0&&Number.isSafeInteger(p.cash)&&
    pose(p.pose)&&Number.isFinite(p.hour)&&validRun(p.run)&&(!p.boost||validRun(p.boost)&&pose(p.origin))&&
    (!p.medals||['cards','seen','views','meters'].every(k=>Array.isArray(p.medals[k]))&&p.medals.cards.every(Array.isArray))&&
    (!p.collection||Array.isArray(p.collection.slots))&&
    (!p.city||Array.isArray(p.city.damage)&&['wood','buildings'].every(k=>Array.isArray(p.city[k])&&
      p.city[k].every(r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite))))
}
function createStore(dir,version){
  fs.mkdirSync(dir,{recursive:true});
  function file(id){
    if(id!=='settings'&&!slotIDs.includes(id))throw Error('Unknown slot');
    return path.join(dir,(id==='settings'?id:'slot-'+id)+'.json')
  }
  function readOne(f,id){
    try{
      if(fs.statSync(f).size>limit)throw Error('File too large');
      const {body,sha256}=JSON.parse(fs.readFileSync(f,'utf8'));
      if(typeof body!=='string'||hash(body)!==sha256)throw Error('Damaged');
      const item=JSON.parse(body,(key,x)=>{
        if(['__proto__','constructor','prototype'].includes(key))throw Error('Unexpected key');
        return x
      });
      if(item.id!==id||!Number.isSafeInteger(item.when)||typeof item.game!=='string')throw Error('Bad slot');
      if(item.schema!==1||id!=='settings'&&item.data?.format!==1)return {state:'incompatible'};
      if(id!=='settings'&&!validCheckpoint(item.data))throw Error('Incomplete checkpoint');
      return {...item,state:'ok'}
    }catch(e){return {state:e.code==='ENOENT'?'empty':'damaged'}}
  }
  function read(id,backup=false){
    const f=file(id);
    if(backup)return readOne(f+'.bak',id);
    const a=readOne(f,id);
    if(a.state==='ok'||a.state==='incompatible')return a;
    const old=readOne(f+'.bak',id);
    if(old.state==='ok')return {...old,state:'recovered'};
    return a.state==='empty'?old:a
  }
  function write(id,data,keepBackup=false){
    const f=file(id);
    const previous=readOne(f,id);
    if(previous.state==='incompatible')throw Error('Newer file format');
    if(id!=='settings'&&!validCheckpoint(data))throw Error('Invalid checkpoint');
    const when=Date.now(),body=JSON.stringify({schema:1,game:version,id,when,data});
    const text=JSON.stringify({body,sha256:hash(body)});
    if(Buffer.byteLength(text)>limit)throw Error('Checkpoint too large');
    const temp=f+'.new';
    fs.writeFileSync(temp,text,{flag:'w',flush:true});
    if(readOne(temp,id).state!=='ok')throw Error('Cannot verify new file');
    // Do not rotate a corrupt primary over the last good recovery point.
    // The old name remains readable until the replacement has been flushed.
    if(!keepBackup&&previous.state==='ok'){
      fs.copyFileSync(f,f+'.bak.new');
      fs.renameSync(f+'.bak.new',f+'.bak')
    }
    fs.renameSync(temp,f);
    return when
  }
  function list(){
    return slotIDs.map(id=>{
      const s=read(id),backup=read(id,true);
      const summary=s=>s.data?{when:s.when,game:s.game,place:s.data.place,seconds:s.data.seconds,
        cash:s.data.cash,level:(s.data.boost||s.data.run).level,boost:!!s.data.boost}:null;
      return {id,state:s.state,...summary(s),backup:s.state==='ok'?summary(backup):null}
    })
  }
  return {list,read,write,preferences:()=>settings(read('settings').data),
    savePreferences:data=>write('settings',settings(data))}
}
module.exports={createStore,settings,validCheckpoint,slotIDs};
