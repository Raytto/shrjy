// The water, bridge and spectator remain in the original city scene.
const StoneView=(()=>{
 const basis=M(),rot=M(),piece=M(),scratch=M(),warm=0xffd474,pale=0xb4fff1;
 const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
 const at=(s,d,r=0)=>[player.x+s.target.X*d-s.target.Z*r,player.z+s.target.Z*d+s.target.X*r];
 function eye(s){
   const b=s.ball,p=player,rest=s.track,landing=rest.water(rest.meet)??s.target.y;
   const d=b?.distance||0,fan=CityLife.stoneFans.person();
   const eyeY=p.y+1.68,back=s.phase==='done'?smooth((s.since-.21)/.72):0;
   const seen=smooth((d-1.54)/3.4),push=max(0,d-5.8)*(1-back);
   const over=smooth((push-rest.start)/3.6),height=mix(eyeY,landing+1.72,over);
   const [X,Z]=at(s,push);
   const relaxed=atan2(landing-eyeY-.12,max(4.4,min(rest.meet,9)))*.84;
   const fall=atan2((b?.y??landing)+.09-height,max(1.7,d-push));
   const pitch=mix(relaxed,fall,seen*(1-back));
   const turn=fan?smooth(s.turn):0;
   let yaw=p.a,look=pitch;
   if(turn){
     const dx=fan.x-p.x,dz=fan.z-p.z;
     yaw+=ang(yaw,atan2(dx,-dz))*turn;
     look=mix(look,atan2(fan.y+1.08-eyeY,hypot(dx,dz)),turn)
   }
   const bob=sin(s.clock*2.42)*.008*(1-seen);
   camera.position.set(X,height+bob,Z);
   camera.rotation.set(look,-yaw,0,'YXZ');
   camera.fov=(W<H?67:55)+turn*4;
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function bit(k,x,y,z,w,h,d,c,material=0,a=0,p=0,r=0,batch=dyn){
   batch.add(scratch.multiplyMatrices(k,trs(piece,x,y,z,w,h,d,a,p,r)),c,material)
 }
 function disk(m,phase){
   rot.multiplyMatrices(m,trs(piece,0,0,0,1,1,1,phase));
   bit(rot,0,-.004,0,.172,.041,.145,0x3c4851,0,0,0,0,frag);
   bit(rot,.003,.006,0,.163,.034,.135,0xa5b4b4,0,0,0,0,frag);
   bit(rot,-.02,.02,0,.018,.006,.095,0xffdfaf,0,.45,0,0,frag);
   bit(rot,.041,.013,.013,.026,.012,.033,0x627e87,0,0,0,0,frag);
   bit(rot,.063,.008,-.021,.036,.013,.025,0xe9bc80,7,0,0,0,frag)
 }
 function hand(s){
   const sweep=s.phase==='ready'?0:clamp((s.clock-s.releaseAt)/.224);
   const finger=1-smooth((sweep-.2)*2.1);
   const u=smooth(sweep*1.55),v=smooth((sweep-.63)*3.1);
   const x=min(.212,.175*W/H)+.027*sin(s.clock*2.1)*(s.holder!==null?.4:.1);
   const y=-.138+.015*sin(s.clock*2)+.049*u-.29*v,z=-.477-.14*u;
   basis.multiplyMatrices(camera.matrixWorld,trs(piece,x-.15*u,y,z,1,1,1,.22-u*.69,.12,-.085+.26*u));
   bit(basis,.071,-.092,.261,.127,.14,.42,0x263851,0,.22,.21,.12);
   bit(basis,.047,-.046,.101,.129,.126,.069,0xeeb55b,0,.23,.21,.1);
   bit(basis,.026,-.031,.026,.125,.096,.169,0xd9824c,0,.23,.17);
   for(let i=0;i<4;i++)bit(basis,-.035-i*.003,-.054+i*.011,-.017-i*.023,
     .082,.027,.026,0xf0a669,0,-.09,.08,.11);
   bit(basis,-.015,.025+.031*(1-finger),.02,.09,.043,.049,0xffb77e,0,.27,-.07,.19);
   if(!s.ball){
     basis.multiply(trs(piece,-.056,.013,-.039,1,1,1,-.15,s.angle*PI/180,-.06));
     disk(basis,.31)
   }
 }
 function ripple(s,mark){
   const age=s.clock-mark.at;
   if(age>1.57||age<0)return;
   const [x,z]=at(s,mark.distance),h=mark.y;
   for(let i=0;i<2;i++){
     const t=(age-i*.135)/1.36;
     if(t<0||t>=1)continue;
     const r=(.098+1.09*Math.sqrt(t))*mark.scale,thick=.045*(1-t)+.006;
     const count=r>.58?36:22;
     for(let j=0;j<count;j++){
       const a=j*TAU/count;
       const u=x+cos(a)*r,v=z+sin(a)*r;
       if(r>mark.clear&&open(u,v)===null)continue;
       dyn.add(trs(piece,u,h+.031+i*.004,v,r*TAU/count*1.04,thick*.46,thick,HPI-a),
         t>.74?0x61a993:i?0x78d4d7:pale,7)
     }
   }
   for(let n=0;n<11;n++){
     const a=n*2.403,r=age*(1.03+.27*(n%3)),dy=age*(.91+.48*(n%5)-4.9*age);
     if(dy<0)continue;
     const [u,v]=at(s,mark.distance+.32*age+r*cos(a),.7*r*sin(a));
     const size=.052-.031*age;
     frag.add(trs(piece,u,h+.051+dy,v,size,size*1.62,size),n%3?pale:0xf7f9ff,7)
   }
 }
 function impact(s,hit){
   let clear=min(hit.distance-s.track.start,s.track.end-hit.distance,1.27);
   for(const j of [-1,1]){
      const [u,v]=at(s,hit.distance,j*clear);
      if(open(u,v)===null)clear=0
   }
   s.splashes.push({...hit,at:s.clock,clear,scale:hit.skim?1:.76})
 }
 function draw(s){
   const b=s.ball;
   if(s.phase==='ready'||s.phase==='flick'||s.phase==='air'&&s.clock-s.releaseAt<.226)hand(s);
   if(s.phase==='ready'||s.phase==='flick'){
     const [u,v]=at(s,s.track.meet);
     AnglingArt.ring(u,(s.track.water(s.track.meet)??s.target.y)+.033,v,
       .36+.046*sin(s.clock*2.63),warm,22,true)
   }else if(b&&!b.stop){
     const [x,z]=at(s,b.distance);
     const y=b.y,h=s.track.water(b.distance);
     trs(basis,x,y,z,1,1,1,-player.a,b.tilt,.064*sin(b.phase*.47));
     disk(basis,b.phase);
     if(h!==null&&b.distance>=s.track.start&&y-h<.91)
       frag.add(trs(piece,x,h+.012,z,.161,.011,.141,-player.a),0x214f62)
   }
   for(const mark of s.splashes)ripple(s,mark)
 }
 return {eye,draw,impact}
})();
