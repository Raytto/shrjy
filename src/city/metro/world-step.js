// The station model uses its own axes, just like a building. This frame
// registers the centre of the top landing with the real street aperture.
// All camera, HUD and body transforms remain in the original city scene.
function frameAt(i,j){
 const e=MetroMap.stops[i].exits[j],portal=MetroMap.portal(i);
 const u=sin(e.a),c=cos(e.a),depth=portal.threshold-concourseTop;
 return {x:e.x-c*portal.side+u*depth,y:terrainDeck(e.x,e.z,1.6)+.067-streetFloor,
   z:e.z-u*portal.side-c*depth,a:e.a,u,c,i,j}
}
function floorWorld(x,z){
 const b=s.world;
 return b.y+levelAt(-(x-b.x)*b.c-(z-b.z)*b.u,(x-b.x)*b.u-(z-b.z)*b.c)
}
function blendFrame(a,b,f,dz=0){
 const r=a.a+ang(a.a,b.a)*soft(f),u=sin(r),c=cos(r);
 return {x:mix(a.x,b.x,f)-dz*u,y:mix(a.y,b.y,f),z:mix(a.z,b.z,f)+dz*c,a:r,u,c,i:b.i,j:b.j}
}
function movingFrame(m){
 const tr=m.ride;
 if(tr&&tr.q>=dwell){
    // Station names change at the tunnel midpoint. Advance along a single
    // continuous trip, cancelling the old ±123 m local mesh wrap.
    if(!m.leg){
       const i=clamp(m.i+tr.dir,0,m.names.length-1);
       const j=max(0,MetroMap.stops[i].exits.findIndex((e,k)=>MetroMap.live(i,k)));
       m.leg={from:m.world,to:frameAt(i,j)}
    }
    return blendFrame(m.leg.from,m.leg.to,soft((tr.q-dwell)/(span-dwell)),tr.z)
 }
 if(m.leg){
   m.world=m.leg.to;m.leg=null;m.reframe=null
 }
 if(m.world.i!==m.i||m.world.j!==m.j){
   // A different exit may be selected below the stairs. Rebase while
   // moving through its covered connector, before the street is visible.
   m.reframe={from:m.world,to:frameAt(m.i,m.j),at:m.elapsed}
 }
 const r=m.reframe;
 if(!r)return m.world;
 const f=clamp((m.elapsed-r.at)/1.05);
 if(f>=1||m.z< -56.6){m.reframe=null;return r.to}
 return blendFrame(r.from,r.to,soft(f))
}
function placeWalker(m,t,oldX=m.x,oldZ=m.z){
 const b=m.world=movingFrame(m);
 const p=player,x=b.x-m.x*b.c+m.z*b.u,z=b.z-m.x*b.u-m.z*b.c;
 // A moving carriage transports a standing passenger without running
 // their walk cycle. Only their displacement on the cabin floor counts.
 const dx=m.x-oldX,dz=m.z-oldZ,X=-dx*b.c+dz*b.u,Z=-dx*b.u-dz*b.c;
 p.x=x;p.y=b.y+m.y-1.65;p.z=z;p.a=b.a+m.a-PI;p.p=m.p;
 p.ground=true;p.fly=p.swim=false;p.vy=0;
 if(t>0){
    p.vx=X/t;p.vz=Z/t;
    p.wave=max(0,p.wave-t);p.strike=max(0,p.strike-t);
    punchTime=max(0,punchTime-t);waveTime=max(0,waveTime-t);kick*=exp(-t*8.3);
    Footwork.advance(p,x-X,z-Z,t,true)
 }
}
function step(t){
 const m=s;if(!m||document.hidden&&!capturing||Online.active&&!Online.connected)return;
 const x=m.x,z=m.ride?m.local:m.z,train=m.ride;
 if(!gate&&!freeCursor)edgeTurn(t);
 advance(t);
 if(m!==s)return;
 placeWalker(m,t,x,train?z+train.z:z)
}
// Centre the city shoulder rig under the lintel instead of zooming
// through the fascia. While the player's feet are outside, the back of
// the boom may still be between the station name and the exit sign.
function fitBoom(origin,boom){
 let b=s?.world;
 if(!b){
   if(abs(player.y)>1.3||!guard||guard.ended||race||Online.arena)return;
   const door=MetroMap.nearest(player);
   if(door.i<0||door.d>8.4)return;
   b=frameAt(door.i,door.j)
 }
 const x=-(origin.x-b.x)*b.c-(origin.z-b.z)*b.u,z=(origin.x-b.x)*b.u-(origin.z-b.z)*b.c;
 if(!s&&(z> -68.33||abs(x)>2.52))return;
 let dx=-boom.x*b.c-boom.z*b.u,dz=boom.x*b.u-boom.z*b.c;
 const near=(a,r)=>1-soft((abs(z-a)-r)/3.6);
 const mouth=near(-68.2,4.88),upper=near(-61,6.65),lower=near(-27,9.13);
 const train=s?.ride||s?.auto,screen=near(scannerZ,4.3),gate=near(-40.6,10.95);
 const y=origin.y-b.y;
 // Move sideways into the carriage as the passenger walks through the
 // doorway. This keeps the train wall outside the sightline.
 if(train){
   if(abs(dz)>1.26){
     // At the sill the body is already in the car, but a diagonal
     // shoulder boom can still skim the closed panel beside the opening.
     const side=Math.sign(x),toward=soft((5.96-abs(x))/.8);
     dx=side*clamp((x+dx)*side,5.89+1.28*toward,7.52)-x
   }
   boom.y=min(boom.y,2.19-y)
 }else{
   if(abs(dz)>2.05){
     if(abs(x)<=2.34)dx=mix(dx,clamp(x+dx,-2.21,2.21)-x,upper);
     if(abs(x)<=1.55)dx=mix(dx,clamp(x+dx,-1.41,1.41)-x,max(lower,screen,gate))
   }
   if(mouth)boom.y=mix(boom.y,min(boom.y,streetFloor+1.81-y),mouth);
   if(screen)boom.y=mix(boom.y,min(boom.y,hallFloor+1.81-y),screen);
   if(gate)boom.y=mix(boom.y,min(boom.y,hallFloor+2.14-y),gate)
   // A lens still above the previous landing must clear its higher floor
   // while approaching the next overhead sign.
   if(abs(dz)>2.05&&abs(x+dx)<2.32)boom.y=max(boom.y,levelAt(x+dx,z+dz)+.45-y)
 }
 // A sideways step through the screen door would otherwise retract the
 // full four-metre boom on one frame. Guide its lens through the same
 // opening as the passenger. The short lift keeps the cap below the lens.
 const u=abs(x);
 if(s&&!s.auto&&u>2.61&&u<6.67&&abs(z)<25&&abs(dz)>.7){
   const door=s.ride||s.trains.find(t=>x*t.dir>0);
   if(door&&doorway(door,z)){
     const mask=soft((u-2.61)/.91)*(1-soft((u-5.76)/.91))*soft((abs(dz)-.7)/1.03);
     const throat=soft((u-3.38)/1.26)*(1-soft((u-5.16)/.83));
     const lateral=mix(3.55,6.84,soft((u-4.02)/1.81));
     dx=mix(dx,Math.sign(x)*lateral-x,mask);
     dz=mix(dz,doorAt(z)-z+Math.sign(dz)*.67,mask*throat);
     boom.y=mix(boom.y,2.154-y,mask*throat)
   }
 }
 // Looking along the platform, keep the shoulder inside the clear aisle
 // instead of retracting past each support. The stair walls are narrower
 // than the columns. Check both ends when the lens is still over a stair.
 let aisle=0;
 if(s&&!train&&u<2.61&&abs(z)<27&&abs(dz)>2.5){
   const lane=(1-soft((u-1.75)/.86))*soft((abs(dz)-2.5)/1.16)*(1-soft((abs(z)-25)/2));
   const room=z+20.78,edge=mix(1.41,1.63,soft((room+min(0,dz))/1.56));
   dx=mix(dx,clamp(x+dx,-edge,edge)-x,lane);
   // Backing up beside the stair rail, the ends can both be clear while
   // the middle hits the wall. Ease in, then project the shoulder through
   // the 1.55 m opening at the fraction room / -dz along the boom.
   if(room>0&&room< -dz&&u>1.53){
     dz=mix(dz,max(dz,-1.5*room-.36),lane*soft((u-1.53)/.1));
     const side=Math.sign(x),through=max(0,u+max(0,u-1.55)*dz/max(.08,room));
     dx=mix(dx,side*min(side*(x+dx),through)-x,lane)
   }
   // Start shortening before the shoulder leaves the aisle on the way
   // to an open door. Let the doorway guide take over at 2.61 m.
   aisle=lane*(1-soft((u-1.5)/.4))
 }
 // Ease around the next platform support before the ray meets the column.
 if(s&&!train&&u<4.16&&abs(z)<21.05&&abs(dz)>2.5){
   const offset=doorAt(z)-z;
   const nearby=(1-aisle)*soft((abs(x+dx)-.76)/.91)*(1-soft((u-3.21)/.95))*(1-soft((abs(offset)-.78)/.85));
   dz=mix(dz,clamp(dz,offset-3.09,offset+3.09),nearby)
 }
 boom.x=-b.c*dx+b.u*dz;boom.z=-b.u*dx-b.c*dz
}
// Keep the original walking camera. Replace only the city ray test with
// a probe against the stairs, hall equipment, screen doors and carriage.
function cameraSpace(origin,dir,length,t){
 const b=s.world;
 const relX=origin.x-b.x,relZ=origin.z-b.z;
 const X=-relX*b.c-relZ*b.u,Z=relX*b.u-relZ*b.c;
 const dx=-dir.x*b.c-dir.z*b.u,dz=dir.x*b.u-dir.z*b.c;
 const cabin=s.ride,margin=.19;
 let gap=length;
 for(let d=.12;d<length;d+=.113){
   const x=X+dx*d,z=Z+dz*d,y=origin.y-b.y+dir.y*d,u=abs(x);
   let wall=false;
   if(cabin){
     const local=z-cabin.z,hatch=doorway(cabin,local);
     wall=y>2.39||y<.25||u>7.81||abs(local)>27.36||u<5.29&&!hatch||
       u>7.35&&y<1.28&&!hatch
   }else if(z< -69.31){
     // The back of the boom can be outside while the feet are inside.
     wall=y<streetFloor+.32||z> -71&&u>2.44||z> -70.6&&y>streetFloor+2.72
   }else{
     const level=levelAt(x,z);
     const ceiling=z< -61.37?11.68:z< -56.62?10.65:z< -33?9.12:
       z< -24.8&&u<1.93?8.46-(z+33)*.414:5.03;
     wall=y<level+.27||y>ceiling-margin;
     if(!wall&&z< -56.35)wall=u>2.32||abs(z+68.04)<.27&&y>streetFloor+1.98;
     if(!wall&&z>=-56.35&&z< -33.31){
       wall=u>6.82||abs(z-scannerZ)<.56&&y>4.95+1.97||
         abs(z-scannerZ)<1.77&&u>1.58&&u<3.94||
         abs(z-fareZ)<1.17&&u>1.47&&y<6.45||
         hallWall(x,z)&&abs(z-fareZ)>1.3;
       if(!wall&&y>7.23)for(const sign of [-54.68,-45.467,-40.471,-34.571]){
         if(abs(z-sign)<.34&&u<2.36){wall=true;break}
       }
     }
     if(!wall&&z>=-33.31&&z< -20.78&&u<1.92)wall=u>1.55;
     if(!wall&&z>=-33.31&&z< -20.78&&u>=1.92)wall=u<2.13;
     if(!wall&&z>=-33.31)wall=wall||u>4.53&&!(u<6.91&&z>=-24.89&&
       s.trains.some(r=>r.dir*x>0&&doorway(r,z)))||
       abs(u-2.36)<.55&&abs(z)<20.58&&abs((z+32)%8-4)<.57||z>32.61;
   }
   if(wall){gap=min(length,max(.64,d));break}
 }
 return s.boomGap=min(gap,(s.boomGap??gap)+max(.006,t)*6.3)
}
function panView(dx,dy){
 if(!s||s.auto)return;
 s.a+=dx;s.p=clamp(s.p-dy,-1.48,1.432);s.aim=false;
 player.a=s.world.a+s.a-PI;player.p=s.p;
 viewChanged=true
}
function interior(){
 return !!s&&(!!s.ride||s.z> -46.25)
}
// A station has multiple geographic entrances but a single concourse.
// Rebase visitors into this camera's station frame. A rider is relative
// to the carriage floor, never interpolated through a tunnel mesh wrap.
function peerPosition(i,j,x,z,a,dir){
 const m=s;if(!m)return;
 if(m.i!==i&&!(dir&&dir===m.ride?.dir&&abs(m.i-i)===1&&abs(m.ride.q-mid)<.55))return;
 const b=m.world;
 if(!dir&&j!==m.j&&(z< -56.6||!m.ride&&m.z< -56.6))return;
 if(m.ride&&abs(m.ride.z)>32&&dir!==m.ride.dir)return;
 if(dir){
   const tr=m.trains.find(r=>r.dir===dir);
   if(!tr||m.ride!==tr&&abs(tr.z)>32)return;
   z+=tr.z
 }
 const y=dir?.01:levelAt(x,z);
 if(abs(y-(m.y-1.65))>3.4||hypot(x-m.x,z-m.z)>56)return;
 return {x:b.x-x*b.c+z*b.u,y:b.y+y,z:b.z-x*b.u-z*b.c,a:b.a+a-PI}
}
function prepare(t){
 if(!s)return false;
 placeWalker(s,0);
 actors();SeatGuess.passengers(s);
 if(s.friend?.size>0)s.actors.push(s.friend);
 if(!interior())return false;
 viewCamera(t);
 for(const b of moving)b.mesh.count=0;
 if(modeCam===1)personMesh(player,true);
 if(Online.active)Online.metroPlayers();
 return true
}
function renderInside(){
 // Beyond the bend the outside city is fully occluded. Cull its layer,
 // including water and distant terrain. Render the very same actor buffers,
 // camera, station group and post-processing pass used at the doorway.
 const previous=camera.layers.mask;
 try{
   camera.layers.set(9);
   if(camera.near!==.048){camera.near=.048;camera.updateProjectionMatrix()}
   uniforms.clock.value=sim;uniforms.eye.value.copy(camera.position);
   tide.value.set(0,0,0,0);renderer.info.reset();
   for(const b of moving)if(b.mesh.count){b.mesh.layers.enable(9);b.flush()}
   cameraPass()
 }finally{camera.layers.mask=previous}
}
function interactPointer(x,y){
 if(!s)return;
 const n=s.target;
 if(n&&abs(x-n.x)<n.r&&y>n.y&&y<n.bottom)toss()
}
