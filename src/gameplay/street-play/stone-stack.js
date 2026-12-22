// Jincheng Lake, on the dry side of the promenade. Test the combined
// centre of mass above each contact; a small offset high up can tip the base.
{
 const {setup,host,disk,oval,talk,arm,hand}=ParkBits;
 const seatX=-.655,seatZ=-.519;
 const stones=[
   [.55,.162,0x6e7175],[.46,.158,0xb39e86],[.394,.119,0xb1bec1],
   [.325,.121,0x806b5f],[.281,.105,0xa4a49b],[.274,.119,0x798787]
 ];
 function stone(q,o,d){
   const {x,y,z,w,h,color,a,b}=o;
   oval(q,x,y,z,w,h,w*.78,color,a,0,b);
   if(d<6)box(q,x,y+h*.412,z,w*.375,.012,w*.14,0xcecbc0,a,0,b,frag)
 }
 function fresh(i,x=0,z=0){
   const [w,h,color]=stones[i%stones.length],round=i===6;
   return {i,x,y:h*.5,z,a:i*1.33,b:0,w:round?.174:w,h:round?.155:h,color,round}
 }
 function top(q){return q.stack[q.stack.length-1]}
 function tumble(q,from){
   const fallen=q.stack.splice(from);
   for(let i=0;i<fallen.length;i++){
     const o=fallen[i],s=i%2?1:-1;
     Object.assign(o,{vx:s*(.59+.11*i),vz:.27*sin(i*3.76+1.4),vy:.74+.09*i,n:0});
     q.fallen.push(o)
   }
   q.wobble=.46;q.roundAt=0;q.bonus=false;
   if(!q.stack.length)q.stack.push(fresh(0));
   talk(q,fallen.length>1?['哎哟，我气都没敢出。','I was holding my breath!']:
     ['这一颗滑得很，换个面嘛。','Slippery! Try the other side.']);
   sfx('bonk',.33,q)
 }
 function settle(q,o){
   const base=top(q);
   o.b*=.46;
   o.y=base.y+.454*(base.h+o.h)+.028*abs(o.b);o.z=base.z;
   q.stack.push(o);q.held=null;
   let mass=0,sum=0;
   for(let i=q.stack.length-1;i>0;i--){
     const u=q.stack[i],v=q.stack[i-1],weight=u.w*u.w*u.h;
     mass+=weight;sum+=u.x*weight;
     const support=(u.round?.082:.38)*min(v.w,u.w);
     if(abs(sum/mass-v.x)+abs(v.b+u.b)*.224>support){
       tumble(q,i);return
     }
   }
   sfx('place',.21,q);
   if(q.stack.length===4)talk(q,['最后一颗哈，我可没催你。','One last stone. No rush.']);
   if(q.stack.length===6&&!q.bonus){
     q.fallen=q.fallen.filter(p=>!p.round);
     q.roundAt=2.91;
     const a=q.person.a,x=o.x-seatX,z=o.z-seatZ;
     q.target=[x*cos(a)-z*sin(a),o.y+.454*(o.h+.155)-.588,x*sin(a)+z*cos(a)]
   }
   if(o.round)talk(q,['嚯，圆的也立住了！','Even the round one stayed up!'])
 }
 function lower(q,t,p){
   const o=q.held,b=top(q),s=clamp(t/.71);
   const d=hypot(p.x-q.x,p.z-q.z);
   const offset=clamp(p.x-q.x+d*sin(p.a),-.46,.46);
   o.x=b.x+.28*offset+.097*sin(2.66*sim+o.i)*(1-.83*s);
   o.z=b.z;o.y=b.y+.47*(b.h+o.h)+.17*(1-s);
   o.b=(q.flat?0:.325)+.064*cos(3*sim)*(1-s)
 }
 function grasp(s,m,body,style,lod){return arm(s,m,body,style,lod,.14*s,.007,.466,.134)}
 function carry(q){
   const t=q.roundAt?clamp(1-q.roundAt/2.91):clamp(q.retract/.66);
   const f=t*t*(3-2*t),[x,y,z]=q.target;
   return [mix(.43,x,f),mix(.024,y,f)+.241*sin(PI*f),mix(.19,z,f)]
 }
 setup('stack',-1768.62,-2757.52,{
   y:.053,r:2.37,reserve:2.45,title:['锦城湖 · 垒石头','Jincheng Lake · Stone tower'],
   inRound:q=>!!q.held||q.stack.length>1,
   endRound(q){q.held=null;q.grab=false;q.roundAt=0},
   init(q){
     const n=host(q,seatX,seatZ,.546,72036,0x657363);
     n.folk='uncle';n.courtSit=true;n.playPitch=.285;
     n.playArms=(s,m,b,style,lod)=>s===1&&(q.roundAt>0||q.retract>0)&&arm(s,m,b,style,lod,...carry(q),.098);
     q.retract=0;
     Object.assign(q,{stack:[fresh(0)],fallen:[],held:null,flat:false,wobble:0,roundAt:0,bonus:false,grab:false})
   },
   near(q,p){
     if(!q.held&&typeof Angling!=='undefined'&&Angling.near()&&p.p>-.18)return;
     if(q.held)return {space:true,e:['按住轻放','Hold to lower'],f:['转个面','Turn stone'],
       hint:held(q,'e')>.69?['松开手试试','Gently let go']:q.flat?['扁面朝下，瞄准石塔','Flat side down · aim at the tower']:
         ['这面有点翘','This side rocks']};
     return {e:top(q).round?['推一下','Nudge tower']:['捡扁石','Pick up stone'],
       f:q.stack.length>1?['取下顶石','Lift top stone']:null,
       hint:q.roundAt>0?['大爷悄悄掏出一颗圆石头','The angler has a round one…']:q.title}
   },
   act(q,k,p){
     focus(q,-.724);
     if(k==='f'){
       if(q.held){q.flat=!q.flat;q.held.a+=HPI;lower(q,0,p)}
       else if(q.stack.length>1){q.held=q.stack.pop();q.roundAt=0;q.flat=true;lower(q,0,p)}
       sfx('click',.19,q);return
     }
     if(top(q).round&&!q.held){tumble(q,1);return}
     if(!q.held){
       q.held=fresh(q.stack.length);
       q.flat=false;q.grab=true;q.roundAt=0;lower(q,0,p);
       q.fallen=q.fallen.filter(o=>o.i!==q.held.i)
     }else q.grab=false
   },
   pose(q){return q.held?grasp:null},
   release(q,k,p,t){
     if(k!=='e'||!q.held||t<0||q.grab)return;
     lower(q,t,p);
     if(t<.39)q.held.x+=.149;
     settle(q,q.held)
   },
   update(q,dt,p){
     const n=q.person;
     q.wobble=max(0,q.wobble-dt);
     q.retract=max(0,q.retract-dt);
     if(q.held){
       if(blip(q,p)>2.62||vehicle){q.held=null;q.grab=false}
       else lower(q,q.grab?0:max(0,held(q,'e')),p)
     }
     if(q.roundAt>0&&!n.streetDown&&blip(q,p)<4){
       q.roundAt=max(0,q.roundAt-dt);
       if(!q.roundAt){
         q.bonus=true;q.retract=.66;
         const b=top(q);
         settle(q,fresh(6,b.x+.003,b.z))
       }
     }
     for(const o of q.fallen){
       if(o.n>2)continue;
       o.vy-=9.8*dt;o.y+=o.vy*dt;o.x+=o.vx*dt;o.z+=o.vz*dt;
       o.b+=o.vx*dt*5;
       if(o.y<o.h*.48){
         o.y=o.h*.48;o.n++;o.vy=abs(o.vy)*.4;o.vx*=.53;o.vz*=.63;o.b=.09;
         if(o.n===1)sfx('bonk',.15,q)
       }
     }
   },
   draw(q,d){
     for(const o of q.stack)stone(q,o,d);
     if(q.held)stone(q,q.held,d);
     for(const o of q.fallen)stone(q,o,d);
     if(d<13)for(let i=q.stack.length+!!q.held;i<6;i++){
       if(q.fallen.some(o=>o.i===i))continue;
       const u=fresh(i,.32+.13*(i%3),-.63+.32*(i%4));stone(q,u,d)
     }
     const n=q.person;
     box(q,seatX,.405,seatZ,.45,.074,.397,0x806134,n.a);
     for(const s of [-1,1])rod(q,[seatX+s*.21,.018,seatZ],[seatX-s*.19,.39,seatZ],.047,0x37454c);
     disk(q,-1.36,.162,-.67,.273,.32,.273,0x44768a);
     disk(q,-1.36,.334,-.67,.259,.02,.259,0x92d4e5);
     if(n.streetDown)return;
     rod(q,[-1.31,.09,-.31],[-3.27,1.73,-1.37],.028,0xb87227);
     rod(q,[-3.27,1.73,-1.37],[-3.89,.057,-1.49],.007,0xc8d1ab);
     if(q.roundAt>0){
       const [x,y,z]=hand(q,n,...carry(q)),s=fresh(6,x,z);
       s.y=y;stone(q,s,d)
     }
   }
 })
}
