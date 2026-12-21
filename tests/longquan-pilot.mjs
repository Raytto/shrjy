// Local QA only. The navigator reads the rendered speed, arrow and gate counter.
// It cannot touch the car, timers, server connection, gate proofs or standings.
export function roadbook(q){
 const {line,length}=q,n=line.length-1;
 const get=i=>line[Math.min(n,Math.max(0,i))];
 const limits=[];
 let cap=39;
 for(let i=n;i>=0;i--){
   const diff=get(i+5)[3]-get(i-5)[3];
   const turn=Math.abs(Math.atan2(Math.sin(diff),Math.cos(diff)));
   const target=turn<.06?39:Math.max(8.3,Math.min(37,15.2/Math.sqrt(turn)));
   cap=Math.min(target,Math.sqrt(cap*cap+24*length/n));
   limits[i]=Math.round(cap*100)/100
 }
 const points=Array.from({length:513},(_,i)=>line[Math.round(i*n/512)]);
 const axis=id=>{const a=points.map(p=>p[id]);return [Math.min(...a),Math.max(...a)]};
 const [left,right]=axis(0),[top,bottom]=axis(2);
 return {scale:Math.min(148/(right-left),112/(bottom-top)),ds:length/n,
   line:line.map(([x,y,z],i)=>[Math.round((x-(left+right)/2)*100)/100,Math.round((z-(top+bottom)/2)*100)/100,limits[i]])}
}

export function keyboardPilot({line,scale,ds},maxSpeed=25.5){
 const keys=new Set(),state={gate:0,top:0,travel:0,worst:0,recoveries:0,events:0};
 let wheel=0,pedal=0,at=10;
 const cap=(x,a,b)=>Math.max(a,Math.min(b,x));
 const key=(code,down)=>{
   if(keys.has(code)===down)return;
   if(down)keys.add(code);else keys.delete(code);
   state.events++;
   document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',
     {code:'Key'+code,key:code.toLowerCase(),bubbles:true,cancelable:true}))
 };
 const release=()=>{for(const k of [...keys])key(k,false)};
 const reset=()=>{release();wheel=pedal=0;state.recoveries++;key('R',true);key('R',false)};
 function read(text,kph,gate){
   const [u,v,d]=text.match(/-?[0-9]+(?:\.[0-9]+)?/g).map(Number);
   const x=(u-88)/scale,z=(v-72)/scale,speed=kph/3.6;
   let best=Infinity,idx=at;
   const first=Math.max(0,at-63),end=Math.min(line.length,at+37);
   for(let i=first;i<end;i++){
     const p=line[i],gap=(p[0]-x)**2+(p[1]-z)**2;
     if(gap<best){best=gap;idx=i}
   }
   at=idx;state.travel=Math.round(at*ds);state.worst=Math.max(state.worst,Math.round(Math.sqrt(best)*100)/100);
   state.top=Math.max(state.top,kph);state.gate=gate;
   const look=3.8+speed*.45,p=line[Math.min(line.length-1,at+Math.round(look/ds))];
   const angle=Math.atan2(p[0]-x,z-p[1])-d*Math.PI/180;
   const rate=cap(2.082-.031*speed,.91,2.096)*1.05;
   const raw=cap(2*Math.max(6,speed)/look*Math.sin(angle)/rate,-1,1);
   // Fractional duty cycle, compensating for the steering rack's stronger
   // self-centring when no direction is held.
   wheel+=raw*17/(10.9+6.1*Math.abs(raw));
   const dir=Math.round(wheel);wheel-=dir;
   const target=Math.min(maxSpeed,line[Math.min(line.length-1,at+3)][2]*.88);
   const feed=.095*speed/(17.4*(1-.23*Math.min(1,speed/31.4)));
   pedal+=cap(feed+(target-speed)*.29,-1,1);
   const gas=Math.round(pedal);pedal-=gas;
   key('A',dir<0);key('D',dir>0);key('W',gas>0);key('S',gas<0)
 }
 return {read,release,reset,state}
}
