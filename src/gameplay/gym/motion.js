 // Each release/press adds one impulse. Gravity resists the lift and the
 // return is deliberately slower. Holding a key cannot complete a set.
 const en=()=>!!window.parkLanguage.en;
 const words=(cn,us)=>en()?us:cn;
 const task=q=>q.p.machine==='run'?words('加速','Run'):words('发力','Lift');
 const setLength=q=>q.p.machine==='run'?24:4;
 function drill(q){
   Object.assign(q,{speed:0,phase:0,stroke:0,down:false,effort:0,force:0,lastTap:-1})
 }
 function tap(q){
   if(q.age-q.lastTap<.056)return;
   q.lastTap=q.age;
   if(q.p.machine==='run')q.speed=Math.min(19,q.speed+2.75);
   else q.force=Math.min(1,q.force+.41);
   tone(194,245,.055,.02,'triangle')
 }
 function step(q,t,award){
   if(q.p.machine==='run'){
     q.speed=Math.max(0,q.speed-(3+.205*q.speed)*t);
     q.phase+=t*Math.min(11,q.speed*.85);
     q.effort+=q.speed*t/3.6
   }else{
     q.force=Math.max(0,q.force-t*1.24);
     if(q.down){
       q.stroke=Math.max(0,q.stroke-t*1.94);
       if(!q.stroke){q.down=false;q.effort++;tone(442,578,.085,.032,'sine')}
     }else{
       q.stroke=Math.min(1,Math.max(0,q.stroke+(q.force*2.25-.47)*t));
       if(q.stroke===1){q.down=true;tone(275,343,.064,.028,'triangle')}
     }
   }
   if(q.effort>=setLength(q)){
     q.effort-=setLength(q);award(q);
     if(en())q.notice='Fitness +1   Mood +1'
   }
   return true
 }
 function hint(q){
   if(touchUI)return en()?'Tap '+task(q)+' repeatedly':'连点「'+task(q)+'」';
   const key=padActive?'RT':mouseMode?'左键或空格':'空格';
   const exit=padActive?'→':'E';
   if(en())return (padActive?'Tap RT':mouseMode?'Click or tap Space':'Tap Space')+' repeatedly · '+exit+' to exit';
   return '连点'+key+'　'+exit+' 离开'
 }
 function status(q){
   const run=q.p.machine==='run';
   const detail=run?q.speed.toFixed(1)+' km/h　'+Math.floor(q.effort)+' / '+setLength(q)+' m':
     q.done+words(' 组　',' sets　')+q.effort+' / '+setLength(q)+words(' 次',' reps');
   return {ratio:(q.effort+(run?0:q.down?1:q.stroke))/setLength(q),detail}
 }
 function pose(q){
   const k=q.p.machine,d=q.stroke;
   if(k==='press')return {h:.679,z:.09,bend:-1.55,head:.14};
   if(k==='squat'){
     const squat=1-d;
     return {h:.854-.357*squat,z:-.18*squat,bend:.08+.39*squat,head:-.32*squat}
   }
   if(k==='run'){
     const b=Math.min(1,q.speed/15),bend=.046+.186*b;
     return {h:.852+.066*b*Math.abs(Math.sin(q.phase)),z:0,bend,head:-.74*bend}
   }
   return {h:.854,z:0,bend:.037-.065*d,head:.085*d}
 }
 function bar(frame,y,z){
   model(frame,0,y,z,.054,2.17,.054,0xb9c9d3,5,0,0,HPI,wheel);
   for(const s of [-1,1]){
     model(frame,.838*s,y,z,.424,.113,.424,0x26303a,0,0,0,HPI,wheel);
     model(frame,.902*s,y,z,.345,.026,.345,0xc3ee30,0,0,0,HPI,wheel);
     model(frame,.93*s,y,z,.157,.08,.157,0x4d5d65,5,0,0,HPI,wheel)
   }
 }
 function limbs(q,s,frame,hip,shoulder,foot,hand){
   const k=q.p.machine,d=q.stroke;
   let tilt=0,knee,elbow;
   if(k==='run'){
     const f=q.phase,b=Math.min(1,q.speed*.17),swing=b*s*Math.cos(f),lift=Math.max(0,-b*s*Math.sin(f));
     foot.z=.347*swing;foot.y+=lift*lift*.247;tilt=lift*.3;
     hand.set(s*.352,.69+.36*b-.17*swing,.08+.226*b-.283*swing);
     elbow=V(s*.41,.912+.038*b,-.11*b-.19*swing);
     const z=.766-((f/TAU*2+(s<0?.5:0))%1)*1.532;
     model(frame,0,.009,z,.768,.009,.032,0xaad336,0)
   }else if(k==='curl'){
     const angle=.19+2.46*d;
     elbow=V(s*.399,.932,.079);
     hand.set(s*.424,elbow.y-.312*Math.cos(angle),elbow.z+.312*Math.sin(angle));
     model(frame,hand.x,hand.y,hand.z,.057,.425,.057,0xb8c6ce,5,0,0,HPI,wheel);
     for(const i of [-1,1]){
       model(frame,hand.x+.162*i,hand.y,hand.z,.21,.102,.21,0x28333b,0,0,0,HPI,wheel);
       model(frame,hand.x+.218*i,hand.y,hand.z,.128,.02,.128,0xcbef32,0,0,0,HPI,wheel)
     }
   }else if(k==='press'){
     foot.set(s*.283,.101,.546);
     knee=V(s*.287,.559,.508);
     hand.set(s*.414,.919+.364*d,-.172-.065*d);
     elbow=V(s*(.452+.186*(1-d)),.661+.319*d,-.046-.103*d);
     if(s===1)bar(frame,hand.y,hand.z)
   }else{
     foot.set(s*.231,.101,.038);
     hand.set(s*.543,shoulder.y+.087,shoulder.z-.113);
     elbow=V(s*.545,shoulder.y-.133,shoulder.z-.24);
     if(s===1)bar(frame,hand.y,hand.z)
   }
   return {tilt,knee,elbow}
 }
