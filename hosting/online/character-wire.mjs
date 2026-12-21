import {characterFields,validCharacter} from './character.mjs';

// B1's version and field order stay fixed. Clients before costumes treat a
// single unknown index as a missing character and open the first-run editor.
const hat=Object.keys(characterFields).indexOf('hat')+1,firstCostume=4,bare=0;
const costume=row=>row?.[hat]>=firstCostume&&validCharacter(row);
export const legacyLook=row=>costume(row)?row.with(hat,bare):row;

// Only copy projected branches. A packet can go to both generations, and
// the bag, roster and player records can still reference the SQLite values.
function portrait(o,key='look'){
 if(!o)return o;
 const value=legacyLook(o[key]);
 return value===o[key]?o:{...o,[key]:value}
}
function portraits(rows,key){
 if(!Array.isArray(rows))return rows;
 let copy;
 rows.forEach((o,i)=>{
   const projected=portrait(o,key);
   if(projected!==o)(copy??=rows.slice())[i]=projected
 });
 return copy||rows
}
export function legacyCharacterPacket(m){
 switch(m?.t){
   case 'welcome':case 'racket.play':{
     const me=portrait(m.me),packet=me===m.me?m:{...m,me};
     const roster=portraits(m.roster);
     return roster===m.roster?packet:{...packet,roster}
   }
   case 'arrived':{
     const p=portrait(m.p);
     return p===m.p?m:{...m,p}
   }
   case 'character.saved':case 'character.error':return portrait(m);
   case 'field.bag':{
     const slots=portraits(m.orbs?.slots,'character');
     return slots===m.orbs?.slots?m:{...m,orbs:{...m.orbs,slots}}
   }
   case 'orbs.world':{
     const list=portraits(m.list,'character');
     return list===m.list?m:{...m,list}
   }
   case 'orbs.hide':case 'orbs.restore':case 'orbs.result':{
     const item=portrait(m.item,'character');
     return item===m.item?m:{...m,item}
   }
   default:return m
 }
}

export function saveCharacter(store,p,{parts,revision}){
 if(!p.costumes){
   if(costume(parts))return null;
   if(costume(p.look)&&validCharacter(parts)&&parts[hat]===bare){
     // A legacy editor did not select a different hat. Keep the animal
     // while applying other fields through the normal revision check.
     parts=parts.with(hat,p.look[hat]);
     if(revision===p.lookRev&&parts.every((v,i)=>v===p.look[i])){
       const stored=store.read(p.id);
       return {stored,ok:!!stored.look&&parts.every((v,i)=>v===stored.look[i])}
     }
   }
 }
 return store.save(p.id,revision,parts)
}
