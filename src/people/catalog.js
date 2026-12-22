// B style catalogue · stable option positions. Append new values, never sort saved IDs.
const WardrobeB=(()=>{
 const fields=/*@character-fields*/{};
 const keys=Object.keys(fields);
 const base={sex:0,face:0,skin:0,glasses:0,hair:0,dye:0,hat:1,cap:0,top:0,coat:0,legs:0,pants:0,shoes:0};
 // Street defaults are render colours, never inventory items or saved B1 IDs.
 const basics={body:0xf7fafc,legs:0x34465e};
 const identity=(part={})=>Object.assign({},base,part);
 const encode=s=>[1,...keys.map(k=>s[k])];
 function valid(v){return Array.isArray(v)&&v.length===keys.length+1&&v[0]===1&&keys.every((k,i)=>Number.isInteger(v[i+1])&&v[i+1]>=0&&v[i+1]<fields[k].values.length)}
 const decode=v=>valid(v)?Object.fromEntries(keys.map((k,i)=>[k,v[i+1]])):identity();
 function seed(key){
   let x=17;for(const c of String(key))x=(Math.imul(x,31)+c.charCodeAt(0))>>>0;
   return n=>{x=(x+0x6D2B79F5)|0;let t=Math.imul(x^x>>>15,x|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)%n}
 }
 const costumes=[[4,'银杏狐','Ginkgo Fox'],[5,'月白兔','Moon Rabbit'],[6,'花耳犬','Patch Pup']];
 const looks=[
  ['园区守护',{}],
  ['开发同事',{sex:0,face:3,hair:3,hat:0,glasses:1,top:2,coat:1,legs:1,shoes:1}],
  ['通勤搭档',{sex:1,face:2,hair:5,dye:2,hat:0,top:4,coat:2,legs:4,pants:2,shoes:3,skin:1}],
  ['河畔晨跑',{sex:1,face:0,hair:6,dye:1,hat:1,cap:2,top:1,coat:7,legs:2,pants:1,shoes:4,skin:3}],
  ['街头滑板',{sex:0,face:4,hair:1,dye:4,hat:3,cap:5,top:3,coat:6,legs:3,pants:4,shoes:1,skin:4}],
  ['银杏漫游',{sex:1,face:1,hair:4,dye:2,hat:2,cap:2,glasses:2,top:5,coat:11,legs:1,pants:6,shoes:7,skin:2}]
 ];
 const jobs=['开发','通勤','骑手','商贩','游客','运动','乘客','施工','学生','医护','司机','店员'];
 function generate(id,role=-1){
  const r=seed('B1:'+id),pick=(...xs)=>xs[r(xs.length)];
  const s=Object.fromEntries(keys.map(k=>[k,r(fields[k].values.length)]));
  s.glasses=pick(0,0,0,0,1,2,3);s.dye=pick(0,0,0,1,1,2,7,3,4,5,6);
  s.hair=s.sex?pick(0,1,3,4,4,5,5,6,7,8):pick(0,0,1,1,2,3,3,4,5,7);
  s.hat=pick(0,0,0,0,1,2,3);s.cap=pick(0,0,1,2,3,4,5,6);
  s.pants=pick(0,0,1,2,2,3,4,5,6,7,8,9);s.shoes=pick(0,1,1,2,3,4,5,6,7,8,9);
  if(role===0)Object.assign(s,{glasses:pick(1,2),top:pick(1,3,2),coat:pick(1,3,5,7),hat:0,legs:pick(1,4)});
  if(role===1)Object.assign(s,{hat:0,top:pick(2,4),legs:pick(0,1,4),glasses:pick(0,0,2)});
  if(role===2)Object.assign(s,{hat:1,cap:0,top:6,coat:pick(0,3),legs:0,pants:0,glasses:0});
  if(role===3)Object.assign(s,{top:2,coat:pick(11,2,0,4),hat:pick(0,1),cap:2,legs:1});
  if(role===4)Object.assign(s,{hat:pick(0,1,2),top:pick(1,5,3),legs:pick(3,4),glasses:pick(0,3)});
  if(role===5)Object.assign(s,{top:1,legs:pick(2,3),shoes:pick(1,3,4),glasses:0,hat:pick(0,1)});
  if(role===7)Object.assign(s,{hat:1,cap:3,top:6,coat:0,pants:1,legs:0,glasses:0});
  if(role===8)Object.assign(s,{top:pick(3,5),legs:pick(4,1),hat:pick(0,0,3),shoes:1});
  if(role===9)Object.assign(s,{top:4,coat:4,hat:0,pants:0,shoes:1,legs:1});
  if(role===10)Object.assign(s,{top:pick(4,2),coat:pick(7,4,3),legs:1,hat:0});
  if(role===11)Object.assign(s,{top:2,coat:pick(11,2),hat:1,cap:0,legs:1});
  return s
 }
 const colour=(s,k)=>fields[k].colors[s[k]];
 return {fields,keys,identity,looks,costumes,encode,decode,valid,generate,jobs,colour,seed,basics}
})();
