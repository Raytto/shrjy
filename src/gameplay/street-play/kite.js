// The reel lives on the grass east of the poplar. The kite is a damped
// point mass held by an inextensible line, not a camera-relative animation.
{
 const {setup,host,disk,oval,arm,hand,talk}=ParkBits;
 const paints=[0xff6139,0x42cecc,0xffc638,0xe880c0,0x75b74c,0x52a4db];
 const treeX=-651.192,treeZ=-4498.963;
 function reel(q,[x,y,z],a){
   const f=sin(a),c=cos(a);
   disk(q,x,y,z,.137,.161,.136,0xecc989,a,0,HPI);
   for(const i of [-1,1])disk(q,x+c*i*.084,y,z-f*i*.084,.197,.022,.197,0xdb6629,a,0,HPI);
   const u=.098*cos(q.spin);
   oval(q,x+c*.132+f*u,y+.082*sin(q.spin),z-f*.132+c*u,.071,.061,.074,0x653627)
 }
 function diamond(q,x,y,z,k,a,roll,color,far=false){
   const s=sin(a),c=cos(a),u=sin(roll),v=cos(roll);
   const point=(X,Y,Z)=>[x+k*(c*(X*v-Y*u)+s*Z),y+k*(X*u+Y*v),z+k*(c*Z-s*(X*v-Y*u))];
   const wide=point(0,-.13,.009);
   box(q,...wide,.963*k,.963*k,.035*k,color,a,0,roll+PI/4);
   box(q,...point(0,.047,.034),.59*k,.59*k,.026*k,0xffecbc,a,0,roll+PI/4);
   box(q,...point(0,.047,.051),.359*k,.359*k,.041*k,0x21405b,a,0,roll+PI/4);
   if(!far){
     for(const i of [-1,1]){
       oval(q,...point(i*.182,.147,.072),.151*k,.172*k,.061*k,0xfdf4d4,a);
       oval(q,...point(i*.17,.139,.099),.067*k,.085*k,.03*k,0x143746,a);
       rod(q,point(i*.663,-.13,.027),point(0,-.123,.152),.018*k,0x966139);
       rod(q,point(i*.389,-.376,.033),point(0,-.683,.027),.038*k,0xffdb67)
     }
     rod(q,point(0,.552,.061),point(0,-.791,.055),.016*k,0xeeba64)
   }
   let prev=point(0,-.78,.008);
   for(let j=0;j<(far?3:7);j++){
     const p=point(sin(sim*4.1-.78*j)*.065*(j+1),-.94-.177*j,-.08*j);
     rod(q,prev,p,.03*k,j%2?color:0xf9df9b);
     if(j%2===0)box(q,...p,.24*k,.071*k,.034*k,color,a,0,.4*cos(sim*4-j));
     prev=p
   }
 }
 function carry(s,m,b,style,lod){
   return arm(s,m,b,style,lod,s*.228,s===1?.097:.22,s===1?.388:.487,.119)
 }
 function put(q){
   Object.assign(q,{playing:false,stuck:false,jolts:0,line:2.71,r:2.63,allSides:false,priority:0,
     spin:0,flight:false,high:false,wind:0,run:0,clear:0,tug:0,angle:0,jerk:0,
     k:{x:-1.84,y:.99,z:.24,vx:0,vy:0,vz:0}})
 }
 function start(q,p){
   put(q);q.playing=q.allSides=true;q.priority=31;q.r=19;
   q.lastX=p.x;q.lastZ=p.z;
   talk(q,['看草，迎到风跑两步嘛！','Watch the grass. Run into the wind!'])
 }
 function freeKite(q,p){
   q.stuck=false;q.jolts=0;q.clear=2.5;
   q.k.vx=-1.87;q.k.vy=3.58;q.k.vz=-.4;
   q.line=max(5,hypot(q.x+q.k.x-p.x,q.y+q.k.y-p.y,q.z+q.k.z-p.z)+.47);
   q.flight=true;q.tug=1;
   talk(q,['省得我把梯子搬过来了。','Saved me a trip with the ladder.'])
 }
 function advance(q,dt,p){
   const t=held(q,'e'),g=held(q,'f'),b=q.k;
   if(t>.19&&!q.stuck)q.line=max(1.5,q.line-dt*3.8);
   if(g>=0&&!q.stuck&&q.flight)q.line=min(25,q.line+dt*5);
   q.spin+=dt*(t>=0?15:g>=0?-19:0);
   q.tug=max(0,q.tug-dt);
   q.clear=max(0,q.clear-dt);
   const run=clamp((p.x-q.lastX)/max(dt,.001),-5,6);
   q.lastX=p.x;q.lastZ=p.z;
   q.run=damp(q.run,run,6.7,dt);
   const a=hand(q,p,-.228,.22,.487);
   if(q.stuck){
     if(q.tree?.dead||q.tree?.falling){freeKite(q,p);return}
     q.jerk=max(0,q.jerk-dt*2.6);b.x=treeX-q.x+1.46+q.jerk*.28;b.y=2.74+.16*q.jerk;b.z=treeZ-q.z+.254;
     return
   }
   if(!q.flight&&q.run>1.17){
     q.flight=true;q.tug=.89;talk(q,['有风咯，放点线！','It’s caught the wind. Give it some line!'])
   }
   const old=b.x,reach=q.line;
   const air=max(0,q.wind+q.run*.44);
   // Lift balances drag and weight. Slack line loses angle of attack;
   // a hand pull briefly restores it. Project overrun onto the taut line.
   const length=hypot(b.x-a[0],b.y-a[1],b.z-a[2]);
   const taut=clamp(1+(length-reach)*.45);
   const lift=q.flight?(2.55+air*air*.87)*(.69+.31*taut)+q.tug*4:0;
   b.vx+=(-air*air*.39-b.vx*1.24)*dt;
   b.vz+=((.51+.39*sin(sim*1.48))*1.48-b.vz*1.49)*dt;
   b.vy+=(lift-9.81-.83*b.vy)*dt;
   b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;
   const x=b.x-a[0],y=b.y-a[1],z=b.z-a[2],d=hypot(x,y,z);
   if(d>reach){
     const r=(d-reach)/d,v=max(0,x*b.vx+y*b.vy+z*b.vz)/(d*d);
     b.x-=r*x;b.y-=r*y;b.z-=r*z;
     b.vx-=v*x;b.vy-=v*y;b.vz-=v*z
   }
   if(b.y<.78){b.y=.78;b.vy=max(0,b.vy);b.vx*=.76;b.vz*=.75}
   if(q.flight&&b.y>7.4&&!q.high){
     q.high=true;talk(q,['这回飞过树梢了！','Clear over the treetops!'])
   }
   if(!q.clear&&q.tree&&!q.tree.dead&&!q.tree.falling&&b.y>1.2&&b.y<q.tree.h+.24&&
       abs(q.x+b.x-treeX)<1.53&&abs(q.z+b.z-treeZ)<1.84){
     q.stuck=true;q.jolts=0;talk(q,['第七只！绕到树背面抖两下。','Number seven! Get behind it and tug twice.'])
   }
   q.angle=damp(q.angle,clamp((b.x-old)/dt,-1,1)*.27,6,dt)
 }
 setup('kite',-644,-4500,{
   y:.033,reserve:3.65,range:47,title:['交子公园 · 放风筝','Jiaozi Park · Fly a kite'],
   inRound:q=>q.playing,endRound:put,
   init(q){
     put(q);
     const n=host(q,-1.14,-.89,.48,80073,0xc82919);
     n.folk='uncle';
     q.tree=null;q.lookAt=-1
   },
   follow(q,p){
     if(q.playing&&(vehicle||player.swim||player.fly||player.stool||gate||blip(q,p)>18.94||abs(p.y-q.y)>2))put(q)
   },
   near(q,p){
     if(!q.playing)return {e:['接线轮','Take the reel'],hint:q.title};
     if(q.stuck)return {space:true,e:['抖一下','Tug'],f:['收手','Put down'],
       hint:p.x<treeX-.32?(q.jolts?['再抖一下！','One more!']:['从这头抖两下','Tug twice from here']):['绕到树背面','Circle behind the tree']};
     if(!q.flight)return {space:true,e:['轻轻一拉','Pull'],f:['放回线轮','Put down'],
       hint:['草倒向西，朝东跑两步','Grass leans west. Run east']};
     return {space:q.line>1.55,e:q.line<=1.55?['放回线轮','Put down']:['拉紧 · 长按收线','Tug · Hold to reel'],
       f:['松线','Pay out line'],hint:q.high?['让它再飘一会儿','Let it drift a little longer']:
         ['迎风跑，放线越过树梢','Run into the wind and pay out line']}
   },
   act(q,k,p){
     if(!q.playing){start(q,p);return}
     if(q.stuck){
       if(k==='f'){put(q);return}
       q.jerk=1;
       if(p.x<treeX-.32&&hypot(p.x-treeX,p.z-treeZ)<4.7){
         q.jolts++;sfx('swing',.22,q);
         if(q.jolts>=2)freeKite(q,p)
       }
       return
     }
     if(!q.flight&&k==='f'||q.flight&&k==='e'&&q.line<=1.55){put(q);return}
     if(k==='e'){
       q.tug=.81;
       if(q.flight)q.line=max(1.5,q.line-.43);
       else {q.k.vy=2.94;q.k.vx=-1.29}
       sfx('swing',.26,q)
     }else q.line=min(25,q.line+.86)
   },
   update(q,dt,p){
     if(!q.tree&&sim>q.lookAt){
       q.lookAt=sim+2.1;
       region(treeX,treeZ,2,o=>{if(o.type==='tree'&&abs(o.x-treeX)<.61&&abs(o.z-treeZ)<.61)q.tree=o})
     }
     q.wind=4.18+.43*sin(sim*.87)+.21*sin(sim*2.7);
     const b=q.k,n=q.person;
     if(q.playing)advance(q,dt,p);
     else{q.spin=sim*.869;b.y=.885+.033*sin(sim*2.81)}
     n.playPitch=damp(n.playPitch,-clamp((b.y-1.72)*.12,-.26,.61),3,dt);
     n.a+=ang(n.a,atan2(q.x+b.x-n.x,q.z+b.z-n.z))*min(1,dt*3)
   },
   pose(q){return q.playing?carry:null},
   draw(q,d){
     const b=q.k,dx=treeX-q.x,dz=treeZ-q.z;
     if(q.tree&&!q.tree.dead&&!q.tree.falling){
       for(let i=0;i<6;i++){
         const a=i*2.399;
         diamond(q,dx+2.77*sin(a),3.26+.35*(i%3),dz+2.77*cos(a),.633,a+.42,.32*cos(a),paints[i],true)
       }
       for(const s of [-1,1])rod(q,[dx+1.44,.03,dz+s*.276],[dx+.34,3.85,dz+s*.276],.072,0xa36632);
       for(let j=1;j<=9;j++)box(q,dx+1.44-.11*j,.386*j,dz,.062,.073,.62,0xe0b15e)
     }
     if(d<17)for(let j=0;j<15;j++){
       const x=.96*sin(2.39*j),z=.314*cos(j*.496)-.46;
       rod(q,[x,.023,z],[x-q.wind*.029,.18+.04*sin(sim*2+j),z+.04],.025,j%2?0x608b34:0x8fb53b)
     }
     const p=player,a=q.playing?hand(q,p,-.228,.22,.487):[0,.147,0];
     reel(q,q.playing?hand(q,p,.228,.097,.388):a,q.playing?PI-p.a:sim*.42);
     diamond(q,b.x,b.y,b.z,1.23,HPI+.12*sin(sim),q.angle+.119*sin(sim*3.2),0xff5e25,d>28);
     let prev=a;
     for(let j=1;j<=9;j++){
       const k=j/9,v=[mix(a[0],b.x+.14,k),max(.054,mix(a[1],b.y-.07,k)-sin(PI*k)*(q.flight?.086:.199)),mix(a[2],b.z,k)];
       rod(q,prev,v,.009+.009*k,0xe9deb7);prev=v
     }
   }
 })
}
