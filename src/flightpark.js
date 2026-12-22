// Optional roadside jump lines. All dimensions, including the four-wheel
// contacts and odometer readout, are in scene metres.
const FlightPark=(()=>{
 const routes=[
    [17.1,270,2,24,8.4,8.7,'锦江岸线',0x12d7c6,114,[154,0],[171,.45]],
    [-2044,-1255,-1,17,4.12,8.2,'天府二街门廊',0xff8d25,13,[49,-2.41],[66,2.15]],
    [-179,-2806,1,15.5,3.42,7.74,'桂溪飞环',0xaf85ff,12,[46,-2.92],[65,1.72]],
    [-483,seaStart-41,2,18,4.66,8.39,'南湾入海',0x19b8ff,15,[54,1.25],[68,.36]]
 ].map(([x,z,dir,len,h,w,name,col,goal,g1,g2],id)=>{
    const a=dir*HPI,si=round(sin(a)),co=round(cos(a));
    return {x,z,a,co,si,len,h,w,name,col,goal,gates:[g1,g2],id,water:id===3,
       css:'#'+col.toString(16).padStart(6,'0'),rows:ceil(len/1.83),sx:abs(si)*len+w*.5+1,sz:abs(co)*len+w*.5+1,tiles:[],edge:[]}
 });
 // D East Road ends at a T. Keep the north-bank take-off and south-bank
 // braking lane clear when either park regenerates its street furniture.
 function clearway(x,z,pad=0,along=0){
    const r=routes[0];
    return abs(x-r.x)<r.w*.5+.84+pad&&((z>r.z-18-along&&z<r.z+r.len+3+along)||(z>r.z+125-along&&z<r.z+300+along))
 }
 // Flush, high-grip apron beyond the river. The visible track and the
 // tyre contact code share its limits. No boost or forced velocity change.
 const apron={x:routes[0].x,from:410,end:554,half:4.55};
 function onApron(x,y,z){
   return z>=apron.from&&z<=apron.end&&abs(y)<.15&&abs(x-apron.x)<apron.half
 }
 function drawApron(){
   const {x,from,end,half}=apron,mid=(from+end)*.5,len=end-from,c=camera.position;
   if((c.x-x)**2+(c.z-mid)**2>360**2)return;
   drops.add(trs(m1,x,.022,mid,2*half,.028,len,0),0x535c61,48);
   for(const side of [-1,1]){
     drops.add(trs(m1,x+side*(half-.22),.04,mid,.16,.009,len,0),white,5);
     for(let i=0;i<14;i++){
       const z=from+4+i*10;
       drops.add(trs(m1,x+side*(half-.67),.043,z,.5,.013,3.62,0),i%2?white:routes[0].col,5)
     }
   }
 }
 const finish=new Set(),records=[];
 const X=(r,s,u=0)=>r.x+r.si*s+r.co*u,Z=(r,s,u=0)=>r.z-r.co*s+r.si*u;
 const fwd=(r,p)=>(p.x-r.x)*r.si-(p.z-r.z)*r.co;
 const side=(r,p)=>(p.x-r.x)*r.co+(p.z-r.z)*r.si;
 const height=(r,s)=>.029+r.h*clamp(s/r.len)*(.71+.29*clamp(s/r.len));
 const width=(r,c)=>max(.62,(r.w-c.def.w)*.5-.18);
 function support(r,s,u){
    if(s<0||s>r.len||abs(u)>r.w*.5)return false;
    const i=min(r.rows-1,floor(s/r.len*r.rows)),k=clamp(floor((u/r.w+.5)*3),0,2);
    return r.tiles[i*3+k]&&!r.tiles[i*3+k].dead
 }
 function intact(r){
    const i=r.tiles.length-3;
    return i>=0&&(!r.tiles[i].dead||!r.tiles[i+1].dead||!r.tiles[i+2].dead)
 }
 function top(x,z,h=1e4){
    for(let j=0;j<routes.length;j++){
       const r=routes[j],dx=x-r.x,dz=z-r.z;
       if(abs(dx)>r.sx||abs(dz)>r.sz)continue;
       const s=dx*r.si-dz*r.co;
       if(!support(r,s,dx*r.co+dz*r.si))return 0;
       const y=height(r,s);return y<=h+.001?y:0
    }
    return 0
 }
 const ash=0x334453,coal=0x1e303d,white=0xf7f3dd,zinc=0x8799a8;
 function block(r,type,s,u,y,d,w,h,col,solid=true){
    return anchor(null,type,X(r,s,u),y,Z(r,s,u),abs(r.si)*d+abs(r.co)*w,h,abs(r.si)*w+abs(r.co)*d,col,0,solid)
 }
 function box(o,r,s,u,y,d,w,h,col,t=4,b=0,p=0,g=0){
    form(o,X(r,s,u),y,Z(r,s,u),w,h,d,col,t,-r.a+b,p,g)
 }
 function decorate(r){
    const {len,w,col,h,rows}=r,q=len/rows,v=w/3;
    r.tiles.length=0;r.edge.length=0;
    // Three columns of individually breakable modules. The edge, strut and
    // painted tread live on the same owner as the collision surface.
    for(let i=0;i<rows;i++){
       const s=(i+.5)*q,low=height(r,i*q),high=height(r,(i+1)*q);
       const slope=Math.atan((high-low)/q),z=(low+high)*.5,L=q/cos(slope);
       for(let k=-1;k<=1;k++){
          const u=k*v,panel=block(r,'bridge',s,u,high*.5,q,v,high,ash);
          panel.deck=true;panel.top=low;panel.via='jump-'+r.id;
          r.tiles.push(panel);
          box(panel,r,s,u,z-.098,L+.026,v+.01,.197,i%2?0x49565e:0x434f57,5,0,slope);
          box(panel,r,s+q*.5-.067,u,high-.002,.074,v-.01,.018,coal,4,0,slope);
          box(panel,r,s,u,.055,q+.007,.155,.1,zinc,5);
          if(i){
             box(panel,r,s+q*.408,u,high*.46,.148,.166,high*.88,ash,5);
             if(i===rows-1){
               box(panel,r,s+q*.45,u,high*.41,.192,v-.02,high*.794,coal,4);
               box(panel,r,s+q*.492,u,high*.672,.135,v-.12,.228,col,7);
               box(panel,r,s+q*.491,u,high*.284,.143,v-.12,.191,zinc,5)
             }
          }
          if(k){
             const edge=k*(w*.5-.2);
             box(panel,r,s,edge,z+.034,L+.021,.394,.115,i%2?coal:col,5,0,slope);
             box(panel,r,s,edge-k*.316,z+.013,L+.014,.108,.029,white,4,0,slope);
             box(panel,r,s,edge-k*.614,z+.019,L*.8,.176,.024,col,7,0,slope);
             if(i){
                box(panel,r,s,edge,.106,q+.048,.225,.21,ash,5);
                box(panel,r,s+q*.435,edge,high*.448,.167,.225,high*.889,ash,5);
                const a=Math.atan((high-.309)/q)*(i%2?1:-1);
                box(panel,r,s,edge,high*.449,q/cos(a),.19,.161,i%2?zinc:col,5,0,a)
             }
          }else if(i<rows-1&&i%2===1){
             for(let a=-3;a<=3;a++){
                const delta=.454-abs(a)*.304;
                box(panel,r,s+delta,a*.355,z+.028+delta*Math.tan(slope),.513,.361,.026,i%4===3?white:col,7,0,slope)
             }
          }
          if(i===rows-1)for(let a=-1;a<=1;a++)for(let j=0;j<2;j++){
             const b=.43-j*.634;
             box(panel,r,s+b,u+a*v/3,z+.022+b*Math.tan(slope),.643,v/3+.002,.02,(k+a+j)&1?white:coal,5,0,slope)
          }
       }
    }
    // Approach apron and small timing posts stay clear of the through lanes.
    for(let i=0;i<4;i++){
       const s=-2.02-4*i;
       for(let j of [-1,1]){
          const base=block(r,'span',s,j*w*.25,.013,4,w*.5,.024,ash,false);
          box(base,r,s,j*w*.25,.014,4.01,w*.5+.01,.027,ash,48);
          box(base,r,s,j*(w*.5-.25),.035,4.01,.252,.019,col,5);
          box(base,r,s,j*1.005,.046,.394,2.4,.018,i%2?white:col,7,-j*.528)
       }
    }
    for(let k of [-1,1]){
       const edge=k*(w*.5+.35),H=h+3.42,s=len-1.13;
       const p=block(r,'pole',s,edge,H*.5,.58,.53,H,ash);
       r.edge.push(p);
       box(p,r,s,edge,.265,.65,.724,.52,coal);
       box(p,r,s,edge,H*.5,.416,.336,H,ash,5);
       box(p,r,s,edge,H-.211,.55,.51,.416,col,7);
       box(p,r,s,edge,h+1.74,.487,.598,2.562,coal);
       for(let i=0;i<3;i++){
          box(p,r,s,edge,h+1.01+i*.674,.509,.62,.267,i===0?white:col,7,0,0,-k*.326)
       }
       for(const t of [-3.38,-12.6]){
          const mast=block(r,'pole',t,edge,1.031,.406,.385,2.06,coal);
          box(mast,r,t,edge,.147,.55,.55,.294,coal);
          box(mast,r,t,edge,1.07,.193,.194,1.84,zinc,5);
          box(mast,r,t,edge,1.414,.321,.316,1.07,coal);
          box(mast,r,t,edge,1.66,.337,.324,.394,col,7);
          box(mast,r,t,edge,1.25,.339,.324,.17,white,5)
       }
    }
 }
 let current=null,run=null,air=null,last=null,result=null;
 const log={jumps:0,land:0,air:0,long:0,tries:0,won:0,failed:0};
 function reset(){
    for(const r of routes)decorate(r);
    current=run=air=last=result=null;
    for(const key in log)log[key]=0;
    finish.clear();records.length=0
 }
 function busy(c){
    if(typeof RideEvents!=='undefined'&&RideEvents.busy(c))return true;
    return !c||c.dead||c.rig||c.response||c.passenger||race||gate||director||
       guard&&(guard.free||guard.phase==='loot'||playing(guard))
 }
 function nearest(c,maxD){
    let best=null,d=maxD*maxD;
    for(const r of routes){
       const q=(c.x-r.x)**2+(c.z-r.z)**2;
       if(q<d&&intact(r)){best=r;d=q}
    }
    return best
 }
 // Slower machines and cycles get a reachable line based on their own
 // speed and the same ballistic curve used on take-off.
 function lift(r,v){
    const vy=v*sin(Math.atan(1.29*r.h/r.len));
    if(r.id!==0)return clamp(vy*1.065+.6,2.48,8.27);
    // The tuned river lip recovers some suspension travel on take-off.
    // Limit launch pitch at high speed so the far lawn remains usable.
    // y(t)=h+vy*t-10.9*t*t, with a full flight earned at ~170 km/h.
    const t=(128+clamp((v-48)*.36,0,7))/max(1,v);
    return max(2.48,min(vy*1.35+.6,10.9*t-r.h/t+.65))
 }
 function goal(r,c){
    if(r.id===0)return r.goal;
    const v=c.def.speed,y=lift(r,v);
    return round(min(r.goal,.72*v*(y+sqrt(y*y+43.6*r.h))/21.8)*10)*.1
 }
 function carryOver(c,r,s,u,t){
    const lead=clamp(c.def.axle*.39,.7,1.43);
    const lip=r.len-.177,along=c.sp*cos(c.a-r.a);
    const nearEdge=s>=r.len-c.def.axle*.5-.24;
    if(nearEdge&&c.grounded&&s<lip&&along>4&&support(r,s,u))
       c.pitch=max(c.pitch,Math.atan(r.h/r.len)*.88);
    if(last&&last.r===r&&last.s<lip&&(s>=lip||nearEdge&&!c.grounded&&c.vy>0)&&along>5.2&&c.sp>0&&s-last.s<2.5&&
       last.ok&&abs(u)<width(r,c)+.16&&support(r,lip,u)&&support(r,lip-lead,u)&&
       c.y>height(r,min(s,last.s))-.56&&c.y<r.h+.48&&cos(c.a-r.a)>.75){
       const incline=Math.atan(1.29*r.h/r.len);
       // Keep the rear wheels from flipping the suspension down as the
       // front tyres clear the lip. The take-off speed is still earned.
       c.y=max(c.y,height(r,s)+.037);c.grounded=false;c.vy=lift(r,along);
       c.pitch=incline*.887;c.wobble=.063;
       if(!air)air={c,start:sim,x:c.x,z:c.z,y:c.y,high:c.y};
       air.r=r;air.a=c.pitch;air.v=c.sp;log.jumps++;
       if(run&&run.r===r&&run.c===c){
          run.flew=true;run.from=s;run.lift=sim;run.speed=along;
          sfx('swing',.37)
       }
    }
    const ok=c.grounded&&s>r.len*.49&&support(r,s,u)&&abs(height(r,s)-c.y)<.495;
    last={s,r,ok}
 }
 function airborne(c,t,allowed){
    if(!c.grounded){
       if(!air)air={c,start:sim,x:c.x,z:c.z,y:c.y,high:c.y};
       air.high=max(c.y,air.high);
       if(air.r){
          c.pitch=mix(c.pitch,clamp(Math.atan(c.vy/max(11.8,c.sp))*.65,-.248,.27),min(1,t*21.3));
          c.roll*=max(0,1-t*3.42);
          if(inputY()>.04&&c.locked<=0&&c.sp>air.v*.9)c.sp=max(c.sp,air.v*(1-.068*t));
          air.v=c.sp;c.susp.fill(-.089)
       }
       return
    }
    if(!air)return;
    const f=air,sec=sim-f.start,d=hypot(c.x-f.x,c.z-f.z);
    air=null;
    if(sec<.213||sec>12||d>sec*90+4)return;
    log.land++;log.air=max(log.air,sec);log.long=max(log.long,d);
    if(typeof cityFeat==='function')cityFeat('air',sec);
    if(!allowed)return;
    if(f.r&&run?.flew&&run.r===f.r){
       run.distance=d;run.air=sec;run.high=f.high;
       if(d+.23<run.goal){end(false,'还差 '+(run.goal-d).toFixed(1)+' m，再快一点');return}
       run.landed=true;run.touch=sim;
       if(run.step===2)end(true)
    }else if(sec>=.48&&d>4.6&&!run){
       result={c,until:sim+1.82,plain:true,ok:true,line:'腾空 '+sec.toFixed(2)+' s　飞跃 '+d.toFixed(1)+' m'}
    }
 }
 function end(ok,why=''){
    if(!run)return;
    const m=run,r=m.r,c=m.c;run=null;
    if(!ok){
       log.failed++;
       result={c,r,until:sim+2.55,ok:false,line:why};
       return
    }
    const centered=m.error<4.3,fast=m.distance>m.goal*(r.id===0?1.096:1.51);
    const mark=1+(centered?1:0)+(fast?1:0),best=records[r.id];
    const improved=!best||best.mark<mark||best.mark===mark&&m.distance>best.distance+.21;
    if(improved)records[r.id]={mark,distance:m.distance};
    const first=!finish.has(r.id);
    finish.add(r.id);log.won++;
    if(first&&typeof cityFeat==='function')cityFeat('stunt',1);
    const points=(first?420:80)+(improved?mark*150:0);
    award(points,r.name+' · 飞跃');
    result={c,r,ok:true,mark,points,d:m.distance,until:sim+3.83,
       line:(first?'首次通过':improved?'刷新纪录':'挑战完成')+'　'+m.distance.toFixed(1)+' m　'+m.air.toFixed(2)+' s'};
    sfx('chime',.44)
 }
 function course(c,r,s,u,allowed){
    if(!allowed){run=null;return}
    if(!run){
       if(!intact(r)||!c.grounded||c.y>.83||s< -28||s>1.42||
          c.sp<1.85||cos(c.a-r.a)<.68||abs(u)>r.w*.5+1.8)return;
       log.tries++;run={c,r,goal:goal(r,c),start:sim,step:0,flew:false,landed:false,distance:0,error:0};
       result=null
    }
    const m=run;
    if(!m.flew){
       if(s>r.len+1.6||s>2.6&&abs(u)>width(r,c)+.54){
          end(false,'沿彩色箭头直冲坡顶');return
       }
       if(s< -33||abs(u)>10||sim-m.start>21||c.sp< -1.54){run=null;return}
    }else{
       if(sim-m.lift>9.6||abs(u)>13.4||s<m.from-1.28){end(false,'偏离线路，回到坡前再跑一次');return}
       const q=r.gates[m.step];
       if(q&&s>=q[0]){
          const miss=abs(u-q[1]);
          if(miss>4.78){end(false,'没穿过彩门，靠准中间再试');return}
          m.error+=miss;m.step++;
          if(m.step===2&&m.landed)end(true);
          else if(m.step===1)sfx('click',.35)
       }
    }
 }
 function drive(c,t){
    if(!c||c.dead||c.rig||c!==vehicle)return;
    if(c!==current||c.airParkStamp+max(.17,t*2.5)<sim){
       run=air=last=result=null;current=c
    }
    c.airParkStamp=sim;
    const allowed=!busy(c);
    if(!allowed)run=result=null;
    let r=run?.r||nearest(c,92);
    if(r){
       const s=fwd(r,c),u=side(r,c);
       if(abs(u)<r.w&&s> -1&&s<r.len+3)carryOver(c,r,s,u,t);else last=null;
       course(c,r,s,u,allowed)
    }else last=null;
    airborne(c,t,allowed);
    if(result&&result.until<sim)result=null
 }
 function hint(c){
    if(busy(c))return '';
    if(result?.c===c&&result.until>sim)return result.ok?(result.plain?'保持速度，寻找彩色跳台':'飞得更远、靠近门心通过，可提高星级'):'回到箭头一侧，再跑一次';
    if(run?.c===c){
       if(run.flew)return run.landed?'微调方向，尽量从彩门正中通过':'保持方向，落地后瞄准下一道彩门';
       return touchUI?'按住加速，沿箭头冲上坡顶':'W / ↑ 全速前进　A / D 调整方向'
    }
    const lane=routes[0];
    if(c.z<lane.z-25&&c.z>lane.z-340&&abs(c.x-lane.x)<4&&cos(c.a-lane.a)>.94&&c.sp>10&&intact(lane))
       return '飞越锦江 · 沿 D 区东路向南加速至 170 km/h';
    const r=nearest(c,49);
    if(r&&abs(side(r,c))<18)return r.name+' · 飞跃　从箭头一侧加速上坡';
    return ''
 }
 function checkpoint(r,k,focus){
    const [s,u]=r.gates[k],x=X(r,s,u),z=Z(r,s,u);
    const tone=focus?r.col:0x9caeb3;
    const z0=z>=seaStart?seaDatum+.284:.16;
    for(const dir of [-1,1]){
       const col=dir*4.8,g=x+col*r.co,h=z+col*r.si;
       drops.add(trs(m1,g,z0+1.39,h,.262,2.84,.234,-r.a),tone,7);
       for(let i=0;i<3;i++)
          drops.add(trs(m1,g,z0+.37+i*.727,h,.421,.262,.353,-r.a),i===1?tone:white,7);
       if(focus){
          const H=3.64+sin(sim*4.2)*.145;
          for(let j of [-1,1])drops.add(trs(m1,g-.41*dir*r.co,z0+H+j*.32,h-.41*dir*r.si,1.22,.216,.256,-r.a,0,j*dir*.629),tone,7);
          if(uniforms.cycle.value.z>.12)billboard(g,z0+2.62,h,.81,tone,.56,3)
       }
    }
    if(focus)for(let j=-5;j<=5;j++){
       const off=j*.826;
       drops.add(trs(m1,x+off*r.co,z0+.02,z+off*r.si,.705,.053,.298,-r.a),j%2&&k===1?white:tone,7)
    }
 }
 function draw(){
    drawApron();
    const c=vehicle;
    if(current!==c)run=current=result=last=air=null;
    const blocked=busy(c);
    const playerCar=c||player,r=run?.r||nearest(playerCar,97);
    if(!r)return;
    if(!r.edge[0]?.dead||!r.edge[1]?.dead){
       const d=uniforms.cycle.value.z;
       if(d>.1)for(const p of r.edge)if(!p.dead)billboard(p.x,p.h-.182,p.z,1.41,r.col,.57*d,3)
    }
    if(blocked)return;
    const s=fwd(r,c),u=side(r,c);
    if(!run&&(s>4||abs(u)>22||cos(c.a-r.a)<.18))return;
    if(s< -4&&s> -67){
       for(let j=0;j<4;j++){
          const a=-19.5-j*4.52;
          if(a<s+3)continue;
          rallyArrow(X(r,a),.104,Z(r,a),r.a,1.4,(floor(sim*5)+j)%4===0?white:r.col)
       }
    }
    if(!run)return;
    for(let i=run.step;i<2;i++)checkpoint(r,i,i===run.step);
    if(run.flew&&run.step<2){
       const [m,v]=r.gates[run.step];
       if(m>s+5)rallyArrow(X(r,m-3.7,v),r.water&&m>55?.29:.102,Z(r,m-3.7,v),r.a,1.07,r.col)
    }
 }
 function radar(g,x,z,scale){
    if(race||guard&&playing(guard))return;
    for(const r of routes){
       if(abs(x-r.x)>187/scale||abs(z-r.z)>187/scale||!intact(r))continue;
       g.save();g.translate(r.x,r.z);g.rotate(r.a);
       g.fillStyle='#17283b';g.strokeStyle=r.css;
       g.lineWidth=2.24/scale;
       g.beginPath();g.roundRect(-r.w*.63,-r.len,r.w*1.26,r.len,1.37);g.fill();g.stroke();
       g.lineWidth=2.74/scale;g.strokeStyle=finish.has(r.id)?'#fbe187':'#f2fffc';
       g.lineJoin='round';
       for(const s of [.23,.54]){
          g.beginPath();g.moveTo(-3,-s*r.len);g.lineTo(0,-s*r.len-2.84);
          g.lineTo(3,-s*r.len);g.stroke()
       }
       if(run?.r===r){
          g.strokeStyle=r.css;g.lineWidth=1.4;g.beginPath();g.moveTo(0,-r.len);
          for(const [s,u] of r.gates)g.lineTo(u,-s);g.stroke()
       }
       g.restore()
    }
 }
 function tags(){
    const c=vehicle||player,r=nearest(c,vehicle?92:51);
    if(race||director||gate||guard&&(guard.free||guard.phase!=='ready')||vehicle&&busy(vehicle))return;
    if(r&&!run&&!result){
       const p=projected(X(r,r.len-.91),r.h+4.52,Z(r,r.len-.91));
       if(p.in&&p.x>87&&p.x<W-91&&p.y>H*.156&&p.y<H*.72){
          pen.save();
          worldText((finish.has(r.id)?'★ ':'')+r.name+' · 飞跃',p.x,p.y,r.css,14);
          pen.restore()
       }
    }
    if(!vehicle||!run&&!result&&(!air||sim-air.start<.3))return;
    let line='',title='',color='#95fbe6',progress=0;
    if(result&&result.until>sim){
       const m=result;
       color=m.ok?m.mark===3?'#ffdc72':'#78f4e2':'#ffbd7b';
       title=m.plain?'落地':m.r.name+'　'+(m.ok?'★'.repeat(m.mark)+'☆'.repeat(3-m.mark):'再试一次');
       line=m.line;progress=m.ok?1:0
    }else if(run){
       const m=run,q=m.r;
       color=q.css;
       if(!m.flew){
          title=q.name+'　飞跃 '+(+m.goal.toFixed(1))+' m';
          line='沿箭头加速　穿过两道彩门';
          progress=.29*clamp((fwd(q,c)+28)/(q.len+28))
       }else if(!m.landed){
          title='腾空 '+(sim-m.lift).toFixed(2)+' s';
          const d=max(0,fwd(q,c)-q.len);
          line=d.toFixed(1)+' m  /  '+m.goal.toFixed(1)+' m';
          progress=.29+.32*clamp(d/m.goal)
       }else{
          title='落地 '+m.distance.toFixed(1)+' m　彩门 '+m.step+'/2';
          line=(m.step?'冲过终点':'穿过两道彩门')+'　'+max(0,ceil(q.gates[m.step][0]-fwd(q,c)))+' m';
          progress=.61+.195*m.step
       }
    }else if(air){
       title='腾空 '+(sim-air.start).toFixed(2)+' s';
       line='飞跃 '+hypot(c.x-air.x,c.z-air.z).toFixed(1)+' m';progress=clamp(sim-air.start)
    }else return;
    const g=pen,w=min(264,W*.64),x=W*.5-w*.5,y=max(W<=640?94:58,H*(W<790?.194:.122));
    g.save();g.globalAlpha=result?clamp((result.until-sim)*3.7):1;
    g.beginPath();g.roundRect(x,y,w,59,9);g.fillStyle='#081c2adf';g.fill();
    g.fillStyle='#435867';g.fillRect(x+14,y+51,w-28,2.57);
    if(progress>0){g.fillStyle=color;g.fillRect(x+14,y+51,(w-28)*progress,2.57)}
    worldText(title,W*.5,y+21,color,w<219?13:16);
    worldText(line,W*.5,y+41,'#edf6fc',w<219?11:13);
    g.restore()
 }
 function report(){
    return {...log,finished:Array.from(finish),best:records.slice(),panels:routes.reduce((n,r)=>n+r.tiles.filter(t=>!t.dead).length,0),
       active:run?[run.r.id,run.step,!!run.flew,!!run.landed]:null,last:result?.line}
 }
 return {reset,top,drive,draw,hint,radar,tags,report,clearway,onApron}
})();
