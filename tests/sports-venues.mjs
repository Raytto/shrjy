// SHRJY_FIXTURE=tests/sports-venues.mjs node tests/online-game.mjs fixture [phone|wide]
// Local production services. A deliberate selection creates a quote, never a booking.
import assert from 'node:assert/strict';
import {revealPhoneApp} from './phone-page.mjs';
export default async function({srv,auth,launch,wait,snap,until,at,click,key,faults,exit}){
 const svc=srv.r.ctx.modules.motor,original=svc.handle,records=[];
 svc.handle=(p,m)=>{
   const out=original(p,m);
   if(m.t==='motor.plan'||m.t==='motor.book')records.push({t:m.t,name:m.name,ref:m.mapRef,x:m.x,z:m.z});
   return out
 };
 const yes=s=>until('Boolean('+at(s)+')'),gone=s=>until('!'+at(s));
 const open=k=>[key('P'),yes('[data-app="'+k+'"]'),revealPhoneApp(k),wait(300),click('[data-app="'+k+'"]'),yes('[data-venue]')];
 const cases={phone:[844,390,1],wide:[1280,800,2],compact:[568,320,3],tour:[1080,600,4]};
 const opts=process.argv.slice(3);
 function inspect(){
   const b=document.querySelector('#atlasFare'),r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5);
   const site=document.querySelector('[data-site][aria-pressed="true"]');
   return {site:site?.dataset.site,title:document.querySelector('#placeTitle').textContent,button:b.textContent,state:b.dataset.state,top:b.contains(hit)}
 }
 function venue(k,minimum,id){
   const all=Array.from(document.querySelectorAll('[data-venue]'));
   const b=id?all.find(q=>+q.dataset.venue===id):all[0];
   if(!b||all.length<minimum)throw Error('Missing venue '+k+' '+all.length);
   b.scrollIntoView({block:'center'});b.click();
   return {app:k,cnt:all.length,chosen:b.dataset.venue}
 }
 for(const mode of opts.length?opts:Object.keys(cases)){
   const [w,h,i]=cases[mode],trace=records.length;
   const script=[...auth(i)];
   const routes=mode==='tour'?[1120,1121,1122,1123].map(n=>['pool',6,n]):
     [['pool',6,1120],['ping',17,1140],['ping',17,1141],['basket',20],['playFish',8],['cards',1]];
   const task=f=>'('+f.toString().replace(/\r?\n/g,' ')+')';
   for(const [k,n,id] of routes){
     const label=mode+'-'+k+'-'+(id||'nearest');
     script.push(...open(k),snap(label),task(venue)+'('+JSON.stringify([k,n,id]).slice(1,-1)+')',
       yes('#atlasCanvas'),gone('#onContent'),wait(820),task(inspect)+'()',snap(label+'-pin'),
       click('#atlasClose'),gone('#atlasCanvas'),wait(475))
   }
   script.push(key('M'),yes('#atlasCanvas'),wait(500),at('#atlasFare')+'.hidden',click('#atlasClose'),gone('#atlasCanvas'),wait(275),faults,...exit);
   const log=await launch('venues-'+mode,script,w,h);
   const events=records.slice(trace);
   console.log('Phone landmarks',JSON.stringify(events));
   const points=log.split(/\r?\n/).filter(v=>/^\{.*"(chosen|site)":/.test(v)).map(v=>JSON.parse(v));
   assert.equal(points.length,routes.length*2);
   for(let k=0;k<points.length;k+=2){
     const a=points[k],b=points[k+1];
     assert.equal(a.chosen,b.site);
     assert.equal(b.top,true,b.title);
     if(+a.chosen===1140&&b.state==='near')assert.match(b.button,/步行更方便$/);
     else assert.equal(b.state,'ready',b.title)
   }
   assert.equal(events.length,points.filter(p=>p.state==='ready').length);
   assert(events.every(m=>m.t==='motor.plan'&&m.ref))
 }
}
