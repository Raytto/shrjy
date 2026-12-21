// Browser-only QA helpers. The host evaluates each function on a local
// test page. Inputs are limited to the same buttons and keys a player sees.
export function playHand(){
   const css=v=>'[data-ma="'+v+'"]';
   const el=v=>document.querySelector(css(v));
   const root=document.getElementById('teaRoom');
   const state=window._qaTea={start:Date.now(),moves:0,done:false};
   const choose=()=>{
     if(el('again')){state.done=true;obs.disconnect();return}
     if(el('swap')){
       el('suggest').click();
       if(!el('swap').disabled){el('swap').click();++state.moves}
       return
     }
     if(el('lack0')){
       const a=['lack0','lack1','lack2'].map(el).sort((a,b)=>Number(a.innerText.split('·')[1])-Number(b.innerText.split('·')[1]));
       ++state.moves;a[0].click();return
     }
     const claim=el('hu')||root.querySelector('[data-ma^=kong]')||el('pong')||el('pass');
     if(claim){++state.moves;claim.click();return}
     if(el('out')){
       if(el('out').disabled)el('suggest').click();
       if(!el('out').disabled){++state.moves;el('out').click()}
     }
   };
   const obs=new MutationObserver(()=>{if(!state.done)choose()});
   obs.observe(root,{childList:true,subtree:true});choose();
   return 'READY'
 }

// Follow the HUD minimap at a conservative pace. Do not assign a car
// transform, progress value, server message or other game state.
// Inputs come entirely from the rendered minimap and speedometer. The
// longer GP straight needs brake planning beyond the immediate turn.
export function driveKart(goal,length,formula=false){
   const select=k=>document.querySelector('#cupView [data-ref="'+k+'"]');
   const path=select('path'),arrow=select('arrow'),speed=select('speed');
   const map=path.getTotalLength(),k=map/length,n=Math.round(length*2);
   const points=Array.from({length:n},(_,i)=>path.getPointAtLength(i/n*map));
   const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
   const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
   const plan=formula?new Float32Array(n):null;
   if(plan){
     const tangent=i=>{
       const a=points[(i+n)%n],b=points[(i+n+14)%n];
       return Math.atan2(b.x-a.x,a.y-b.y)
     };
     for(let i=0;i<n;i++){
       const turn=Math.abs(delta(tangent(i-14),tangent(i)));
       plan[i]=clamp(Math.sqrt(72/Math.max(.001,turn)),9.6,goal)
     }
     for(let i=2*n-1;i>=0;i--){
       const j=i%n;
       plan[j]=Math.min(plan[j],Math.sqrt(plan[(j+1)%n]**2+6.8))
     }
   }
   const state=window._kart={start:Date.now(),i:0,off:0,done:false,hot:[],resets:0,lastReset:null};
   const held=new Set();
   function set(dir,value){
     if(held.has(dir)===value)return;
     document.body.dispatchEvent(new KeyboardEvent(value?'keydown':'keyup',{code:'Key'+dir,key:dir.toLowerCase(),bubbles:true,cancelable:true}));
     if(value)held.add(dir);else held.delete(dir)
   }
   let last=performance.now(),aa=null,w=0,torque=0,gas=true,restore=-1e4;
   function step(time){
     if(document.querySelector('.quickCursor:not([hidden])')&&Date.now()-state.start>1800){
       state.blocked='compatibility input was lost after automatic grid transfer';
       for(const key of [...held])set(key,false);
       state.done=true;return
     }
     if(document.querySelector('#clubStandings')||!arrow.isConnected){
       for(const key of [...held])set(key,false);
       state.done=true;return
     }
     const vec=arrow.getAttribute('transform')?.match(/-?[0-9]+(?:\.[0-9]+)?/g);
     if(!vec){requestAnimationFrame(step);return}
     const [x,z,degrees]=vec.map(Number),a=degrees*Math.PI/180,v=Number(speed.textContent)/3.6;
     const dt=clamp((time-last)*.001,.012,.086);last=time;
     if(aa!==null)w=.52*w+.48*clamp(delta(aa,a)/dt,-2.5,2.5);
     aa=a;
     let best=Infinity,j=0;
     for(let n=0;n<points.length;n++){
       const sq=(points[n].x-x)**2+(points[n].y-z)**2;
       if(sq<best){best=sq;j=n}
     }
     const dist=Math.sqrt(best)/k;
     const look=formula?4+v*.37:2.2+v*.31,delay=formula?.08:.10;
     const target=points[(j+Math.round((look+v*delay)*2))%points.length];
     const heading=Math.atan2(target.x-x-Math.sin(a)*v*k*delay,z-target.y-Math.cos(a)*v*k*delay);
     const err=delta(a+w*delay,heading);
     const rate=clamp(2.082-.031*v,.91,2.096)*(formula?1.04:1.10);
     const aim=clamp(2*Math.max(6,v)/look*Math.sin(err)/rate,-1,1);
     torque=clamp(torque+aim,-1.4,1.4);
     const dir=torque>.47?1:torque<-.47?-1:0;
     torque-=dir;
     const tangent=i=>{
       const a=points[(j+i)%n],b=points[(j+i+6)%n];
       return Math.atan2(b.x-a.x,a.y-b.y)
     };
     const bend=Math.max(...[0,6,12,18].map(i=>Math.abs(delta(tangent(i),tangent(i+6)))));
     const limit=plan?plan[(j+5)%n]*(dist>2.8?.78:1):Math.min(goal*(dist>1.8?.76:1),Math.max(7.2,Math.sqrt(20/Math.max(.01,bend))));
     if(v<limit-.36)gas=true;
     if(v>limit+.24)gas=false;
     if(time-restore>420){
       set('A',dir<0);set('D',dir>0);set('W',gas);set('S',!gas&&v>limit+1);
       if(dist>(formula?8:5)||Math.abs(err)>1.68)state.off++;else state.off=0;
       if(state.off>10&&time-restore>2400){
         state.lastReset={j,dist,v,err,hot:state.hot.slice(-4)};
         for(const key of [...held])set(key,false);
         set('R',true);set('R',false);state.off=0;state.resets++;restore=time;aa=null;w=0;torque=0
       }
     }
     state.i++;
     if(state.i%60===0){state.hot.push([j,Math.round(dist*10),Math.round(v*10),Math.round(err*100),select('split').innerText]);if(state.hot.length>9)state.hot.shift()}
     requestAnimationFrame(step)
   }
   requestAnimationFrame(step);
   return 'kart input enabled'
 }
