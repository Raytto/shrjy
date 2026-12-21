// Test controller. Its inputs are the public interpolation chart, the HUD
// minimap arrow, the visible speed and gate count. It can only press keys.
export function notes(q){
 const n=q.line.length-1;
 const map=Array.from({length:513},(_,i)=>q.line[Math.round(i*n/512)]);
 const limits=k=>{const v=map.map(p=>p[k]);return [Math.min(...v),Math.max(...v)]};
 const [w,e]=limits(0),[u,d]=limits(2);
 return {ox:(w+e)/2,oz:(u+d)/2,k:Math.min(148/(e-w),112/(d-u)),ds:q.length/n,
   gates:q.stations.map(g=>Math.round(g[4]*n/q.length)),
   line:q.line.map(([x,,z])=>[x,z])}
}
export function helm({ox,oz,k,ds,gates,line},emit){
 const {atan2,sin,cos,max,min,round,hypot}=Math;
 const state={gates:0,travel:0,error:0,events:0,peak:0,resets:0};
 let at=5,duty=0,last=0;
 const keys=new Set();
 function key(code,down){
   if(keys.has(code)===down)return;
   state.events++;
   if(down)keys.add(code);else keys.delete(code);
   if(emit)return emit(code,down);
   document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',
    {code:'Key'+code,key:code.toLowerCase(),bubbles:true,cancelable:true}))
 }
 function release(){for(const c of [...keys])key(c,false)}
 function reset(){
   release();state.resets++;duty=0;at=state.gates?gates[state.gates-1]:6;
   key('R',true);key('R',false)
 }
 function read(transform,kph,count){
   const [u,v,angle]=transform.match(/-?[0-9]+(?:\.[0-9]+)?/g).map(Number);
   const x=ox+(u-88)/k,z=oz+(v-72)/k,a=angle*Math.PI/180,speed=kph/3.6;
   if(count!==state.gates){state.gates=count;last=at}
   let best=Infinity,idx=at;
   for(let i=max(0,at-55);i<min(line.length,at+45);i++){
     const dx=line[i][0]-x,dz=line[i][1]-z;
     const d=dx*dx+dz*dz;
     if(d<best){best=d;idx=i}
   }
   at=idx;
   state.peak=max(state.peak,kph);state.travel=round(ds*at);
   state.error=max(state.error,round(Math.sqrt(best)*100)*.01);
   const ahead=min(line.length-1,at+round((9+speed*.20)/ds));
   const [X,Z]=line[ahead],dx=X-x,dz=Z-z,dist=hypot(dx,dz);
   const error=atan2(dx,-dz)-a;
   const steer=dist<3?0:max(-1,min(1,2.55*max(12,speed)*sin(error)/max(6,dist)/1.32));
   duty+=steer;
   const command=max(-1,min(1,round(duty)));
   duty-=command;
   key('W',true);key('A',command<0);key('D',command>0);
   return {at,last,dist,steer}
 }
 return {read,reset,release,state}
}
export function onlineRun(pilot){
 const label=name=>document.querySelector('#cupView [data-ref="'+name+'"]');
 const arrow=label('arrow'),speed=label('speed'),gate=label('lap');
 const state=window.waterReport=pilot.state;
 const start=performance.now();
 let time=start,last=-1;
 function step(now){
   state.ms=Math.round(now-start);
   if(document.querySelector('#racePaid')||!arrow.isConnected||state.ms>=170000){
     pilot.release();state.done=true;return
   }
   const transform=arrow.getAttribute('transform');
   if(transform){
     pilot.read(transform,Number(speed.textContent),Number(gate.textContent));
     if(last!==state.gates){last=state.gates;time=now}
     if(now-time>14300&&state.resets<3){pilot.reset();time=now}
   }
   requestAnimationFrame(step)
 }
 requestAnimationFrame(step);
 return 'tracking'
}
