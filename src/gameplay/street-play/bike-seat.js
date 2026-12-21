// Both pairs of existing rental cycles beside the Greenway bridge.
// E is still the normal borrow action; the leaflet only takes F.
{
 const {setup,host,oval,talk,hand,arm}=ParkBits;
 function leaflet(q,x,y,z,a,r){
   box(q,x,y,z,.193,.007,.133,0xffefd3,a,.23,r);
   box(q,x,y+.009,z,.166,.006,.052,0xe96931,a,.23,r);
   box(q,x-.017,y+.014,z,.099,.004,.019,0xffffe9,a,.23,r)
 }
 function paperGrip(side,m,b,s,lod){return side===-1&&arm(side,m,b,s,lod,-.236,.06,.444,.14)}
 function dampSeat(q){
   const h=held(q,'f');
   if(h<0)return q.wet;
   return max(0,q.wet-h/.83)
 }
 function attach(stop,i){
   const a=stop.a+(i%2?0:PI);
   const q=setup('saddle'+i,stop.x-.263*cos(a),stop.z+.263*sin(a),{
     r:1.76,range:19,reserve:1.1,aim:.89,stop,
     title:['天府绿道 · 擦坐垫','Greenway · Wipe seat'],
     init(q){
       const n=host(q,-.46,-.72,.46,8831+i*43,0xec9942);
       n.playPitch=.48;n.playAway=true;
       n.playArms=paperGrip;
       Object.assign(q,{rain:-1,wet:1,spill:0,drop:0,hold:0,start:0,look:0,cleared:false})
     },
     enabled:q=>liveStop(stop)&&sim-wetTime<225,
     near(q){
       const h=held(q,'f');
       if(q.wet<=.001&&h<0)return;
       return {nativeE:nearestStop()===q.stop?['借车','Borrow']:null,f:['刮坐垫','Wipe seat'],hands:true,
         hint:h>.76?['刮到边沿了，松手','At the edge · let go']:
           ['按住传单慢慢刮','Hold to wipe gently']}
     },
     act(q){focus(q,-.566);q.start=q.wet;q.hold=0},
     release(q,k,p,t){
       if(t<0||!q.start)return;
       q.wet=t<.245?0:max(0,q.start-t/.83);
       q.cleared=q.wet===0;q.drop=.49;
       const twin=q.twin;
       if(t<.245&&twin&&liveStop(twin.stop)){
         q.spill=.98;
         sfx('splash',.26,q)
       }else if(q.cleared){
         note(q,['传单湿了，坐垫干了。','Wet leaflet. Dry seat.']);
         sfx('swing',.2,q)
       }
     },
     update(q,dt,p){
       if(q.rain!==rainId){q.rain=rainId;q.wet=i%2?0:1;q.cleared=false}
       if(raining&&held(q,'f')<0)q.wet=min(1,q.wet+dt*.14);
       q.drop=max(0,q.drop-dt);
       if(q.spill>0){
         q.spill=max(0,q.spill-dt);
         const twin=q.twin;
         if(!q.spill&&liveStop(twin.stop)){
           twin.look=3.65;twin.wet=1;twin.cleared=false;
           twin.person.playAway=false;
           talk(twin,['哥子，我刚刚才刮干的！','Hey, I just dried that one!']);
           sfx('splash',.26,twin)
         }
       }
       q.look=max(0,q.look-dt);
       const n=q.person;
       n.playAway=!(i%2)&&!q.look;
       n.playPitch=damp(n.playPitch,q.look?-.126:.47,3.6,dt);
       const a=q.look?atan2(p.x-n.x,p.z-n.z):.46;
       n.a+=ang(n.a,a)*min(1,dt*4)
     },
     pose(q){return held(q,'f')>=0?paperGrip:null},
     draw(q,d){
       if(d>11)return;
       const h=held(q,'f'),wet=dampSeat(q);
       for(let j=0;j<18*wet;j++){
         const x=(.91-(j%6)*.33)*.105,z=((j*7)%5-2)*.036;
         oval(q,x*cos(a)+z*sin(a),.896,z*cos(a)-x*sin(a),.036,.019,.027,j%2?0x81c5eb:0xd3f3ff)
       }
       if(wet>0&&h<0)leaflet(q,.02,.064,.449,.34,.03);
       if(h>=0){
         const v=-.128+.262*clamp(h/.82);
         leaflet(q,v*cos(a),.928,-v*sin(a),a,.02)
       }
       const n=q.person;
       if(!n.playAway&&!n.streetDown)leaflet(q,...hand(q,n,-.236,.06,.444),n.a,.033);
       if(q.drop>0)for(let j=0;j<4;j++)oval(q,.13*cos(a),.89*(q.drop/.49)**2,.053*j-.09-.13*sin(a),.026,.088,.026,0xabdeeb);
       if(q.spill>0)for(let j=0;j<15;j++){
         const f=clamp(1-q.spill/.98-j*.005);
         oval(q,(q.twin.x-q.x)*f,.91+4.74*f*(1-f),(q.twin.z-q.z)*f+.023*sin(j*2),.041,.058,.037,0x95d0f1)
       }
     }
   });
   return q
 }
 onReady(()=>{
   const here=guiStops.filter(o=>o.kind==='bike'&&abs(o.z+2680)<25);
   for(let i=0;i+1<here.length;i+=2){
     const a=attach(here[i],i),b=attach(here[i+1],i+1);
     a.twin=b;b.twin=a
   }
 })
}
