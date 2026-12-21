import assert from 'node:assert/strict';

export function validate(rows,mode){
 const close=(n,epsilon)=>Number.isFinite(n)&&Math.abs(n)<epsilon;
 for(const r of rows){
   const w=r.wheel,d=r.dir,g=r.travel??1,id=r.style;
   const road=id<17||id>19,bike=[15,16,20,21].includes(id),crawler=[9,11].includes(id);
   const msg=key=>[r.style,r.name,r.phase,d,g,key].join(' ');
   const ok=(a,key)=>assert.ok(a,msg(key));
   ok(r.gl===0,'WebGL');
   ok(r.inside===(r.phase!=='chase')&&r.inside===!!w,'camera/overlay mismatch');
   if(mode==='peer'){
     ok(r.remote===!(r.phase==='takeover')&&r.seat===Number(r.remote),'seat ownership');
     ok(r.padShown===!r.remote,'passenger control visibility');
     if(r.remote)ok(!r.input&&!r.pedal,'passenger input');
   }
   if(r.phase==='release'||r.phase==='yield'){
     ok(r.input===0&&r.throttle===0,'release');
     if(road)ok(close(r.turn,.001),'steering return');
     if(w.dx!=null)ok(close(w.markShift??w.dx,road?1:4),'rim return');
     if(bike)ok(close(w.barDZ,1),'fork return');
     if(crawler)ok(close(w.stickDY,1),'lever return');
     continue
   }
   if(!r.remote){
     ok(r.input*d>.6,'input sign');
     if(mode.startsWith('touch')||mode==='peer'){
       ok(r.knob*d>3,'touch marker');
       if(road)ok(r.pedal&&r.throttle*g>.9,'gas or brake');
     }
     if(road)ok(r.steer*d>.1&&r.speed*g>.05,'steer or drive speed');
   }else if(r.phase==='passenger'){
     ok(r.phaseRoll*g<0,'estimated wheel rolling direction');
   }
   ok(r.yaw*d*(crawler?1:g)>.0001,'actual heading');
   if(road){
     ok(r.front.length>0,'missing tyre sample');
     if(crawler)ok(r.front.every(a=>a===0),'crawler wheel angle');
     else ok(r.turn*d<-.001&&r.front.every(a=>a*d>.001),'rack and tyre angles');
     ok((r.rear||[]).every(a=>a===0),'rear tyre steered');
     if(r.phase==='chase'&&!crawler){
       ok(r.axles.some(a=>a.front),'missing front axle matrix');
       ok(r.axles.every(a=>a.front?a.angle*d>.001:close(a.angle,.0002)),'exterior tyre/fork angle');
     }
   }
   if(!r.inside)continue;
   ok(w.handDY*d>1,'grip height');
   if(bike){
     ok(w.barDZ*d>5&&w.gripDZ*d>5,'handlebar and wrist depth');
   }else if(crawler){
     ok(w.stickDY*d>2&&w.gripDZ*d>5&&w.gripDY*d<0,'lever differential');
   }else if(id===18||id===19){
     ok(w.local.stick.length===2&&w.local.stick.reduce((a,b)=>a+b[0],0)*d>1,'flight control bank');
   }else{
     ok((w.markShift??w.dx)*d>1,'top stripe displacement');
     ok(w.markRGB.length&&w.markRGB.every(v=>v?.length===3),'stripe offscreen');
   }
 }
 return rows.length
}
