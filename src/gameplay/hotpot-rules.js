// A plate is three choices, not a timer for cooking real food. Heat only
// accumulates while the chopsticks hold a slice below the surface.
const Scald=(()=>{
 const contact=.16,sweet=1.68,late=2.49,limit=3.54;
 const rate={tripe:.86,beef:.62};
 const rise=.18,season=.92,bite=.62,serve=.94;
 // Fix the order of condiments for keys 1–3 and the three gamepad buttons.
 const oil=1,herb=2,oyster=4;
 const grade=q=>q.heat<sweet?'raw':q.heat<=late?'tender':'tough';
 const secret=q=>q.food==='tripe'&&q.dips===8&&grade(q)==='tender';
 const match=q=>!!(q.sauce&oil)&&!!(q.sauce&(q.food==='tripe'?herb:oyster));
 function slice(q){
   Object.assign(q,{t:0,heat:0,dips:0,held:null,phase:'ready',counted:false,aimX:0,aimZ:0,stir:false})
 }
 function create(){
   const q={time:0,index:0,marks:[],plate:[],pause:false,food:'tripe',sauce:oil|herb,score:0};
   slice(q);return q
 }
 function phase(q,k){q.phase=k;q.t=0}
 function choose(q,food){
   if(!q.pause&&q.phase==='ready'&&(food==='tripe'||food==='beef')&&q.food!==food){
     q.food=food;q.t=0
   }
 }
 function flavor(q,mask){
   if(!q.pause&&(q.phase==='ready'||q.phase==='lift')&&(mask===oil||mask===herb||mask===oyster))
     q.sauce^=mask
 }
 function lift(q){
   if(q.pause||q.phase!=='dip')return;
   q.held=null;q.stir=false;phase(q,'lift')
 }
 function finish(q){
   const mark=grade(q),badge=secret(q),paired=mark==='tender'&&match(q);
   const score=mark==='raw'?0:mark==='tough'?5:20+(paired?5:0)+(badge?25:0);
   q.plate.push({mark,food:q.food,dips:q.dips,sauce:q.sauce,badge,paired,score});
   q.marks.push(mark);q.score+=score;
   phase(q,'serve');return mark
 }
 function plate(q){
   // The second action sets a raw piece aside. It is never eaten.
   phase(q,grade(q)==='raw'?'discard':q.sauce?'sauce':'eat')
 }
 function dip(q,key){
   q.held=key;q.counted=false;q.stir=false;q.aimX=q.aimZ=0;
   phase(q,'dip')
 }
 function more(q,key){
   if(q.pause||q.held||q.phase!=='lift'||q.heat>=limit)return;
   if(grade(q)==='raw')plate(q);else dip(q,key)
 }
 function start(q,key){
   if(q.pause||q.held)return;
   if(q.phase==='done'){Object.assign(q,create());return}
   if(q.phase==='taste'){phase(q,'eat');return}
   if(q.phase==='dip'){lift(q);return}
   if(q.phase!=='ready'&&q.phase!=='lift')return;
   if(q.phase==='lift'&&grade(q)!=='raw'){plate(q);return}
   dip(q,key)
 }
 function release(q,key){
   if(key!==q.held)return;
   q.held=null;
   // Quick taps toggle the dip. A deliberate hold cooks until release.
   if(q.t>=.28||q.stir)lift(q)
 }
 function point(q,x,z){
   if(q.pause||q.phase!=='dip')return;
   q.aimX=min(1,max(-1,x));q.aimZ=min(1,max(-1,z));q.stir=true
 }
 function step(q,t){
   if(q.pause)return;
   q.time+=t;q.t+=t;
   if(q.phase==='dip'){
     const immersed=max(0,q.t-contact);
     if(immersed>=.08){
       // Only a real immersion counts. Tapping in the air earns no heat.
       const elapsed=q.counted?min(t,immersed):immersed;
       if(!q.counted){q.counted=true;q.dips++}
       q.heat=min(limit,q.heat+rate[q.food]*elapsed)
     }
     if(q.heat>=limit)lift(q)
   }else if(q.phase==='sauce'&&q.t>=season)phase(q,'taste');
   else if((q.phase==='eat'||q.phase==='discard')&&q.t>=bite)return finish(q);
   else if(q.phase==='serve'&&q.t>=serve){
     if(q.plate.length===3)phase(q,'done');
     else{q.index++;slice(q)}
   }
 }
 return {create,choose,flavor,grade,secret,match,start,more,release,point,step,contact,rise,season,bite,serve,limit,sweet,late,rate,oil,herb,oyster}
})();
