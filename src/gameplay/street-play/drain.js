// C7. The two basins drain independently. A leaf dam closes the narrow
// channel to the little bay, never the street grate or the walking path.
{
 const {setup,host,disk,oval,fan,talk,arm,hand}=ParkBits;
 const gold=[0xffca35,0xe7a629,0xffdd64,0xc5882f,0xffb22e];
 const stems=[0xffcf43,0xc28733,0x8f5329];
 const names=[['黄叶细梗','Thin yellow stalk'],['褐叶软梗','Springy brown stalk'],['枯叶老梗','Dry stalk']];
 function picking(s,m,b,style,lod){
   return s===1&&arm(s,m,b,style,lod,.211,.184,.459,.137)
 }
 function pick(q){
   const i=q.steps%3;
   if(q.pocket===i){
     q.pocket=null;note(q,['轻轻放回去','Leaf put back']);return
   }
   q.pocket=i;q.picked=sim;
   sfx('swing',.19,q);
   note(q,[names[i][0]+'，拿去找长椅边的大爷',names[i][1]+' · Try it at the bench'],3.4)
 }
 function boat(q,x,y,z,a,lean){
   const c=cos(a),s=sin(a),paper=q.revised?0xfff4d2:0xfffbeb;
   const part=(u,v,w,h,d,color,t=0,r=0)=>box(q,x+u*c,y+v,z-u*s,w,h,d,color,a,t,lean+r);
   part(0,.02,.28,.031,.126,0xd7e4e3);
   for(let i of [-1,1]){
     part(i*.133,.068,.235,.033,.145,paper,0,i*.31);
     part(i*.042,.115,.155,.015,.093,0xf9f3d5,0,-i*.98);
     box(q,x+s*i*.073,y+.058,z+c*i*.073,.374,.066,.018,paper,a,i*.45,lean)
   }
   if(q.revised){
     box(q,x+s*.085,y+.086,z+c*.085,.153,.018,.013,0xd42e1e,a,0,lean);
     for(const r of [-1,1])box(q,x+s*.086+.065*c,y+.086,z+c*.086-.065*s,.063,.015,.019,0xd42e1e,a,0,r*.51+lean)
   }
 }
 function setWet(q){
   Object.assign(q,{rain:rainId,sea:true,depth:1,bay:1,steps:0,pile:0,gap:0,dam:false,caught:0,
     stranded:false,said:false,push:0,turn:0,spill:0,look:0,flow:0,steering:false,route:0,landed:false});
   q.person.playAway=false
 }
 function nudge(q,p){
   q.steps=q.steps===3?0:q.steps+1;
   p.streetKickUntil=sim+.31;p.streetKickSide=-1;
   q.motion=.33;q.last=sim;
   if(!q.steps){q.dam=false;q.said=false;q.steering=false;q.caught=0;q.route=0;q.landed=false}
   if(!q.sea)q._until=-1;
   if(q.steps===3&&q.depth>.04){sfx('splash',.32,q);q.spill=2}
   else sfx('swing',.15,q)
 }
 setup('drain',-375.15,14.23,{
   y:.055,r:2.16,title:['C7 · 银杏雨箅','C7 · Ginkgo drain'],
   init(q){
     const n=host(q,1.03,-.81,-.64,67110,0xfdb530,true);
     n.playAway=true;n.playPitch=.42;
     q.walk=npc(q,-4.8,.82,HPI,60571,0x346985,1);
     q.walk.playAway=true;
     Object.assign(q,{rain:-1,sea:false,revised:false,depth:0,bay:0,steps:0,gap:0,dam:false,
       pile:0,caught:0,turn:0,push:0,look:0,flow:0,spill:0,travel:-5.35,way:1,rest:0,detour:0,
       picked:-10,pocket:null,steering:false,route:0,landed:false,crossings:0})
   },
   near(q){
     if(!q.sea)return {e:['拨银杏叶','Nudge leaves'],f:site('plane')?.finalCopy?['折纸船','Fold the draft']:
       q.pocket===q.steps%3?['放回叶子','Put it back']:q.pocket==null?['捡这片叶子','Pick up leaf']:['换一片','Swap leaf'],
       hint:names[q.steps%3]};
     if(q.steering){
       const t=held(q,'f');
       return {f:['松手推船','Release to push'],hint:t<.4?['还差一点劲','A little more…']:
         t<.9?['松手，绕过浅滩！','Release to clear the shoal!']:['太用力要撞上啦','Too hard for that bend!']}
     }
     return {e:q.steps===3?['拨叶回去','Replace leaves']:['鞋尖拨叶','Nudge leaves'],
       f:site('plane')?.finalCopy?['废稿折船','Fold the draft']:
         !q.dam?['拢成水湾','Bank the bay']:q.caught?['按住推纸船','Hold to push']:null,
       hint:q.steps===3&&!q.dam?['右边还滴着水','Still dripping on the right']:
         q.dam&&!q.caught?['等小湾蓄水','Let the bay fill']:
         q.dam?['水往低处走，船留下了','Road drains, boat stays']:['银杏叶在打颤','Those leaves are trembling']}
   },
   act(q,k,p){
     focus(q,-.65);
     if(k==='e'){
       if(sim-q.last>.17)nudge(q,p);
       return
     }
     const plane=site('plane');
     if(plane?.finalCopy){
       q.revised=true;plane.finalCopy=false;
       note(q,['“最终版”下水了','The “final draft” sets sail']);
       if(q.sea)talk(q,['这个红箭头，指到哪儿喃？','Where’s that red arrow pointing?']);
       return
     }
     if(!q.sea){pick(q);return}
     if(q.dam&&q.caught){
       q.steering=true;q._until=-1
     }else{
       q.dam=true;q.motion=.42;q.caught=0;
       if(q.bay<.2)note(q,['一滴，两滴……','One drop, two drops…'])
     }
   },
   pose(q){return !q.sea&&q.pocket!=null&&sim-q.picked<1.45?picking:null},
   release(q,k,p,t){
     if(k!=='f'||!q.steering)return;
     q.steering=false;
     if(t<0||!q.dam||!q.caught||!q.sea)return;
     q.push=2.4;q.landed=false;q.route=t<.4?1:t<.9?2:3;
     sfx('splash',.11,q)
   },
   update(q,dt,p){
     if(q.rain!==rainId&&sim-wetTime<200)setWet(q);
     if(q.sea&&sim-wetTime>275&&blip(q,p)>5){
       q.sea=false;q.depth=q.bay=0;q.dam=q.steering=false;q.person.playAway=q.walk.playAway=true
     }
     q.gap=damp(q.gap,q.steps,10,dt);
     q.pile=damp(q.pile,q.dam?1:0,8,dt);
     if(!q.sea)return;
     const n=q.person;
     q.spill=max(0,q.spill-dt);q.push=max(0,q.push-dt);q.look=max(0,q.look-dt);
     if(q.route&&!q.landed&&q.push<1.28&&q.dam&&q.caught){
       q.landed=true;q.look=1.3;
       if(q.route===2){
         q.crossings++;
         talk(q,q.revised?['最终版，靠岸！','Final draft, safely ashore!']:
           q.crossings>1?['船长，下一趟带我！','Captain, take me next time!']:['转过去了！换我开。','Round the bend! My turn.'])
       }else talk(q,q.route===3?['撞到浅滩啦，轻一点。','Aground! Try a gentler push.']:
         ['没到，再多按一哈。','A bit short. Hold a little longer.'])
     }
     const drain=clamp((q.gap-2.04)/.92);
     q.flow=q.depth>0?(.018*min(2,q.gap)+.455*drain):0;
     q.depth=clamp(q.depth+dt*((raining?.115:.025)*(1-drain)-q.flow));
     const old=q.bay;
     q.bay=q.dam?min(1,q.bay+dt*(raining?.41:.241)):clamp(q.bay+(q.depth-q.bay)*min(1,dt*3.28));
     q.turn+=dt*(.48+13*q.flow);
     if(old>.08&&q.bay<=.08&&!q.dam){
       q.stranded=true;q.look=3.25;q.said=true;
       talk(q,['我的海喃？','Where did my sea go?'])
     }
     if(q.dam&&!q.caught&&q.bay>.5&&q.pile>.84){
       q.caught=1;q.stranded=false;q.push=2.4;q.look=2.81;q._until=sim;q.route=0;
       talk(q,['换你开。','Your turn to steer.'])
     }
     const dx=q.look?p.x-n.x:-.42,dz=q.look?p.z-n.z:.69;
     n.a+=ang(n.a,atan2(dx,dz))*min(1,dt*5);
     n.playPitch=damp(n.playPitch,q.look?-.23:.56,6,dt);
     // A single regular passer-by steps around the water. When the
     // channel clears he cuts straight across on the return leg.
     const w=q.walk,t=q.travel;
     if(!w.streetDown){
       q.rest=max(0,q.rest-dt);
       if(!q.rest){
         q.travel+=q.way*dt*1.62;
         if(abs(q.travel)>5.4){q.way*=-1;q.rest=2.46}
       }
       // Commit to one side before crossing. Skirt the far side of
       // the child when the player watches from the street.
       if(abs(t)>3.08)q.detour=q.depth>.15?(p.z>q.z?-1.86:1.08):0;
       const arc=clamp((2.92-abs(t))*.82);
       w.playAway=false;
       w.x=q.x+t;w.z=q.z+.09+q.detour*arc;
       const side=arc>0&&arc<1?-Math.sign(t)*.82*q.detour:0;
       w.a+=ang(w.a,atan2(q.way,q.way*side))*min(1,dt*8);
       w.step+=dt*(q.rest?0:6);w.speed=q.rest?0:1.62
     }
   },
   draw(q,d){
     const close=d<10,z=.01,swirl=q.turn,water=q.sea;
     box(q,-.63,.004,z,.487,.021,.589,0x1b2527);
     for(let i=-3;i<=3;i++)box(q,-.63,.019,z+i*.086,.476,.023,.035,0x47565b);
     for(const s of [-1,1])box(q,-.63+s*.238,.018,z,.037,.019,.605,0x8b887a);
     if(d>18)return;
     const h=.015+.02*q.depth,h2=.014+.019*q.bay;
     if(q.depth>.022){
       const k=.34+.66*sqrt(q.depth);
       disk(q,-.41,.007,z,1.63*k,.006,1.26*k,0x687f86,-.13);
       disk(q,-.41,h-.008,z,1.58*k,.012,1.23*k,0x658fa3,-.13);
       disk(q,-.27,h,z+.12,1.22*k,.008,.86*k,0x81a8b8,.32);
       if(q.bay>.07&&!q.dam)box(q,.22,h-.002,0,.84,.01,.115+.25*q.depth,0x7b9eac,.19);
       if(close)for(let i=0;i<16;i++){
         const a=swirl+2.399*i,r=(.12+.028*i)*k;
         const u=a+.35*r+sin(a)*.08;
         box(q,-.56+sin(u)*r,h+.01,z+.8*r*cos(u),.056+.08*r,.005,.013,
            i%2?0xb7dce1:0x51849c,u-.25-.43*q.flow)
       }
     }
     const push=sin(PI*clamp(q.push/2.4));
     if(q.bay>.025){
       const k=.37+.63*sqrt(q.bay);
       disk(q,.548,.008,-.114,1.26*k,.008,1.095*k,0x697f87);
       disk(q,.548,h2,-.114,1.215*k,.011,1.044*k,0x6e9eb4);
       disk(q,.64,h2+.008,-.11,.947*k,.008,.834*k,0x84b1c3);
       if(close)for(let i=0;i<7;i++){
         const a=i*.835;
         box(q,.572+sin(a)*.438*k,h2+.016,-.097+cos(a)*.356*k,.104,.006,.013,0xc2e2e9,a)
       }
     }
     if(water||q.revised){
       const floating=q.bay>.08;
       const sailing=q.caught&&q.dam&&floating,route=sailing?q.route:0;
       const bend=route===2?.194*sin(PI*push):0;
       const travel=push*(route===1?.104:route===2?.51:route===3?.283:.302);
       if(sailing&&close){
         oval(q,.732,h2+.028,-.114,.113,.052,.165,0xa38462);
         fan(q,.713,h2+.055,-.084,1.7,.69,0xe8a628)
       }
       boat(q,.565+sin(sim*1.7)*.024-bend+(route===3?.132*push:0),(floating?h2+.021+.008*sin(sim*2.85):.036),
         -.326+travel,.12+.25*q.pile+.12*sin(sim)+bend*3,floating?sin(sim*2)*.068+(route===3?.29*push:0):.31)
     }
     if(water&&close&&sim-wetTime<200){
       const f=sim*(raining?3.31:1.2)%1;
       oval(q,.89,h2+.78*(1-f*f),-.36,.029,.078,.029,0xcbeaf7);
       for(const i of [-1,1])box(q,.89+i*f*.132,h2+.018,-.36,.022,.007,.119*f,0xc8e5e9)
     }
     if(close&&!water){
       const i=q.steps%3,age=sim-q.picked;
       if(i!==q.pocket)fan(q,-.167,.053,.418,.91,1.7,stems[i]);
       if(q.pocket!=null&&age<1.45&&current?.q===q){
         const p=hand(q,player,.211,.184,.459),k=clamp(age/.39);
         fan(q,mix(-.167,p[0],k),mix(.056,p[1],k),mix(.418,p[2],k),.91+1.42*k,1.48,stems[q.pocket])
       }
     }
     for(let i=0;i<17;i++){
       const a=i*2.4,g=i%3,k=clamp(q.gap-g),m=i<9?0:q.pile;
       const r=.042+(i%5)*.046,j=(i-9)*.33;
       const x=mix(-.63+sin(a)*r-.24*k,.68-.59*sin(.27+j),m);
       const Z=mix(cos(a)*r+(.32+.158*sin(a))*k,.43-.93*(i-9)/7,m);
       fan(q,x,mix(h+.016,h2+.035,m)+i*.0017+.087*sin(k*PI)+.005*sin(17*sim+i)*(q.depth>.05),Z,
         a+.047*sin(sim*9+i)+k*.61,1+.17*cos(i),gold[i%5],close)
     }
   }
 })
}
