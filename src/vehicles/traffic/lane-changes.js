 function traffic(c,si,co,sight){
    const f=c.autoFlow,F=c.def,l=F.d*.5;
    f.close.length=0;
    for(const b of cars){
       if(b===c||b.dead||abs(c.y-b.y)>2.55)continue;
       const x=b.x-c.x,z=b.z-c.z;
       if(abs(x)>sight||abs(z)>sight)continue;
       if(abs(x)<19&&abs(z)<19)f.close.push(b);
       const u=x*si-z*co,v=x*co+z*si;
       // Meter both streams as a single queue *before* a lane disappears.
       // Comparing the projected station along the receiving lane gives both
       // drivers the same order, even while one of them is negotiating a bend.
       const otherFlow=b.autoFlow,link=otherFlow?.link;
       const entering=f.link?.join&&f.link.to===otherFlow?.l&&f.s>f.link.s-(f.l.deckSide?33.8:9.51);
       const yielding=link?.join&&link.to===f.l&&otherFlow.s>link.s-(otherFlow.l.deckSide?33.8:9.51);
       if(entering||yielding){
          const delta=entering?otherFlow.s-f.link.e+f.link.s+f.link.len-f.s:
             link.e-link.s-link.len+otherFlow.s-f.s;
          if(delta>.012||delta>=-.012&&otherFlow.id<f.id){
             const gap=delta-l-b.def.d*.5;
             caution(c,gap,1.74,'queue',b,max(0,b.sp-max(0,1.91-gap)*1.28))
          }
          continue
       }
       if(u< -4||u>sight)continue;
       const bx=sin(b.a),bz=-cos(b.a),dot=si*bx-co*bz,cross=si*bz+co*bx,lat=abs(cross),same=abs(dot);
       const L=.5*(b.def.d*same+b.def.w*lat),H=.5*(b.def.w*same+b.def.d*lat);
       const m1=f.link,m2=b.autoFlow?.link;
       const merging=dot>.82&&(m1&&m1.to===b.autoFlow?.l&&
          (m1.type==='merge'&&f.s>m1.s+9||(m1.type==='change'||m1.type==='ramp')&&f.s>m1.s+m1.len-18.9)||
          m2&&m2.to===f.l&&(m2.type==='merge'&&b.autoFlow.s>m2.s+9||
          (m2.type==='change'||m2.type==='ramp')&&b.autoFlow.s>m2.s+m2.len-18.9));
       const near=abs(v)<H+F.w*.5+(merging?4.43:.19);
       // A faster driver behind a lane change should light the brakes
       // before the two side mirrors meet. Use the player's sideways
       // motion and yaw rate only while the cars are nearly parallel.
       // Keep the ordinary stop-line and intersection decisions intact.
       if(b===vehicle&&!near&&u>1.01&&u<49&&dot>.81&&abs(v)<6.24&&b.sp>1.8){
          const sign=v>0?-1:1,slip=b.slip||0;
          const lateral=sign*(cross*b.sp+dot*slip+co*b.vx+si*b.vz);
          const along=max(0,dot*b.sp-cross*slip+si*b.vx-co*b.vz);
          const turn=sign*(b.spinSteer||0),edge=abs(v)-H-F.w*.5-.18;
          const closing=c.sp-along,steering=min(3.24,max(0,turn)*b.sp*.57);
          const horizon=sat(.79+.125*closing,.58,1.54);
          if(closing>-.26&&lateral>-.13&&(lateral>.32||turn>.114)&&
             edge<(lateral+steering)*horizon){
             caution(c,u-l-L,1.97,'queue',b,along);
             continue
          }
       }
       if(near&&u>.11){
          // Yield early while the neighbouring vehicle is still changing
          // lanes. Matching speed alone can't open a gap if already close.
          const gap=u-l-L,along=max(0,b.sp*dot-(merging?max(0,1.84-gap)*1.26:0));
          if(!(dot<-.47&&b.bot&&abs(v)>H+F.w*.5-.27))
             caution(c,gap,b===vehicle?2.01:1.63,b.bot?'queue':'parked',b,along);
          continue
       }
       if(b.bot&&b.sp<.43||lat<.39||u<0)continue;
       const A=(x*bz-z*bx)/cross,B=(x*(-co)-z*si)/cross;
       const other=b.autoFlow,hero=b===vehicle;
       if(A<0||B< -1.6||A>sight||B>max(10,abs(b.sp)*3.74))continue;
       const m=A/max(3,c.sp),n=B/max(2,b.sp);
       const right=other?.l?.road?.priority||3,left=f.l.road.priority;
       if(n>m+1.53||m>n+1.79)continue;
       if(hero||!other||m>n+.26||m>=n-.26&&(right>left||right===left&&f.id>other.id)){
          caution(c,A-l-H,hero?2.7:1.22,'yield',b)
       }
    }
    if(lineCells)priorityLine(c);
 }

 function groundHazard(p,c){
    const y=surface(p,p.l),r=.46*c.def.w;
    if(p.x<west+2||p.x>=east-2)return 'edge';
    if((p.z<north+2||p.z>=coast-3)&&
       (typeof CDRoads==='undefined'||!CDRoads.traffic?.avenueEdge?.(p.l,p)))return 'edge';
    const actual=contactY(p.x,p.z,y);
    if(abs(actual-y)>.86||currentAt(p.x,p.z).h>max(.87,y+.91))return 'gap';
    return obAt(p.x,actual+.066,p.z,r,c.def.h*.94,.71)
 }
 function ahead(c){
    const f=c.autoFlow,front=c.def.d*.5;
    const span=min(58,max(12,c.sp*c.sp/6.19+front+4.1));
    let x=sin(c.a),z=-cos(c.a),prev=0;
    for(let r=front-.61;r<=span;r+=r<8?2.02:3.81){
       const p=future(f,r,N);
       const hit=groundHazard(p,c);
       if(hit){caution(c,r-front,.94,'road',hit);break}
       const dot=x*p.dx+z*p.dz;
       if(dot<.984){
          const pace=sqrt(4.15*(r-prev)/Math.acos(sat(dot,-1,1)));
          f.target=min(f.target,sqrt(max(13,pace*pace)+5.1*max(0,prev-front)))
       }
       x=p.dx;z=p.dz;prev=r
    }
 }
 function bus(c,t){
    const f=c.autoFlow;
    if(c.style!==8||!f.l.bus)return;
    if(f.dwell>0){
       f.dwell=max(0,f.dwell-t);f.kind='dwell';f.target=0;
       c.brake=.27;c.door=min(1.42,c.door+t*3.8,f.dwell*3.35);
       if(!f.dwell){f.depart=f.l.stops[f.station++];f.sense=0;f.lag=.31;stat.departed++}
    }
 }
 function station(c){
    const f=c.autoFlow;
    if(c.style!==8||!f.l.bus||f.dwell)return;
    while(f.station<f.l.stops.length){
       const a=f.l.stops[f.station],d=a.s-f.s;
       if(d<-.72||a.stop.anchor?.dead||!a.stop.actual){f.station++;continue}
       if(d<.22&&c.sp<.48){
          f.dwell=3.14+2.37*dice();c.sp=0;f.target=0;f.kind='dwell';stat.boardings++;
       }else if(d<56)caution(c,d,.054,'station',a.stop);
       return
    }
 }
 function sideRoom(c,q){
    if(!q)return false;
    const f=c.autoFlow,old=f.link;f.link=q;
    let clear=true;
    for(let d=1.75;d<=q.len+5.8;d+=2.12){
       const p=future(f,d,Z);
       if(groundHazard(p,c)||lineCells&&d>q.len*.69&&protectedLane(p,2.77,surface(p,p.l))){clear=false;break}
       const eta=d/max(5.4,c.sp);
       for(const o of cars){
          if(o===c||o.dead||abs(c.y-o.y)>2.33)continue;
          const x=o.x+o.sp*sin(o.a)*eta-p.x,z=o.z-o.sp*cos(o.a)*eta-p.z;
          if(abs(x*p.dx+z*p.dz)<(c.def.d+o.def.d)*.5+1.72&&abs(x*p.dz-z*p.dx)<(c.def.w+o.def.w)*.5+.29){clear=false;break}
       }
       if(!clear)break
    }
    f.link=old;return clear
 }
 function change(c,end=false){
    const f=c.autoFlow,l=f.l;
    if(f.link&&f.s>f.link.s-9.26||clock<f.last+2.76||f.shift>0)return false;
    f.shift=.48+dice()*.62;
    for(const dir of f.id%2?[-1,1]:[1,-1]){
       const q=l.deckSide&&dir===1?get('avenue',l.dir,4):get(l.road.id,l.dir,l.i+dir);
       if(!q||q.main!==l.main)continue;
       const p=nearest(q,c.x,c.z);
       if(p.distance>5.3||end&&!q.gates.some(g=>q.len-g.s<48.15&&g.s>p.s+16))continue;
       const taper=end&&l.road.id==='eastline'&&l.dir<0&&l.i===3;
       if(taper){
          // A car changing lanes decelerates during the manoeuvre. Leave a
          // rear gap based on that lower speed, not just the current speed.
          const room=max(19.3,13.6+(12.4-min(12.4,c.sp))*3.26);
          if(live.some(b=>b!==c&&b.autoFlow?.l===q&&b.autoFlow.s>p.s-room&&b.autoFlow.s<p.s+14.34))continue
       }
       const u=taper?31.57:end?24:min(29.2,max(12.61,f.gap*.94)),v=connector(l,f.s,q,p.s+u,taper?11.87:8.74,'change',1,u*.395,u*.395,false);
       if(!sideRoom(c,v))continue;
       if(c.style===8&&l.bus&&!end)f.returnTo={lane:l,clearAt:f.s+f.gap+c.def.d+3.41};
       f.link=v;f.last=clock;f.sense=0;f.lag=0;return true
    }
    return false
 }

 function resumeBus(c){
    const f=c.autoFlow,l=f.l,target=f.returnTo;
    if(!target||f.link||f.shift>0||clock<f.last+1.59)return;
    const dest=target.lane;
    if(l===dest||l.road!==dest.road||l.dir!==dest.dir){f.returnTo=null;return}
    f.shift=.32;
    const s=nearest(dest,c.x,c.z).s,available=dest.stops.find(p=>p.s>s+18)?.s-s;
    if(s<target.clearAt)return;
    const u=available<41.2?16.85:22.5;
    const q=connector(l,f.s,dest,s+u,8.89,'change',1,u*.39,u*.39,false);
    if(!sideRoom(c,q))return;
    f.link=q;f.sense=0;f.returnTo=null;f.last=clock
 }
