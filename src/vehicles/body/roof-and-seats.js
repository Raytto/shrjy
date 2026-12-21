// Near-field signatures sit on the actual triangles of each fender. Sample only while
// baking the model so flared arches can't bury a strip when the body tapers or rounds off.
function bonnetPoint(g,p,s,z,x,lift=0){
 const rows=s>0?g.starboard:g.port;
 let k=1;while(k<rows.length-1&&rows[k].z<z)k++;
 const a=rows[k-1],b=rows[k];
 const t=clamp((z-a.z)/max(.000001,b.z-a.z)),u=clamp(x,0,.938);
 const edges=p.id===5?[.939,.808,.539,.427,0]:[.939,.808,.604,.427,0];
 let j=0;while(j<3&&u<edges[j+1])j++;
 const v=clamp((edges[j]-u)/(edges[j]-edges[j+1]));
 const A=a.r[5+j],B=t>v?b.r[5+j]:a.r[6+j],C=b.r[6+j];
 const h=1-max(t,v),m=abs(t-v),q=min(t,v);
 return [h*A[0]+m*B[0]+q*C[0],h*A[1]+m*B[1]+q*C[1]+lift,h*A[2]+m*B[2]+q*C[2]]
}
// Circular lamps sit on raised front wings. Four small optics inside
// the continuous rim remain one baked strip in the body draw.
function roundProjector(g,p,s,level){
 const n=level?12:20;
 // The barrel tips towards the road. Give the lens its own plane
 // instead of stretching a decal over the steep shoulder of the arch.
 const at=(x,y,k)=>[s*(.676+.154*x),.639+.127*y+.012*x+k*.47,-2.163+.138*y+.038*x-k];
 const ring=(r,k)=>Array.from({length:n+1},(_,i)=>{
   const a=2*PI*i/n;
   return at(r*cos(a),r*sin(a),k)
 });
 const base=ring(1.223,-.159),rim=ring(1.096,-.015);
 g.s=36;g.link(base,rim,body);g.s=0;
 let last=rim;
 for(const [r,h,c] of [[1.026,.002,body],[.893,.007,black],[.766,.014,led],[.001,.026,ink]]){
    const next=ring(r,h);g.link(last,next,c);last=next
 }
 if(!level)for(const a of both)for(const b of both){
    const x=a*.296,t=b*.322;
    g.q(at(x-.139,t-.1,.032),at(x+.139,t-.1,.032),at(x+.139,t+.1,.032),at(x-.139,t+.1,.032),led)
 }
}
function raceLamp(g,p,s,level){
 if(p.id===2)return roundProjector(g,p,s,level);
 const id=p.id,h=p.H,hi=!level,k=id===6?1:id===5?2:0,n=level===2?3:hi?11:7;
 const z=-h+[.159,.18,.143][k],l=[.483,.298,.533][k];
 const at=(t,a,e=0)=>{
   const u=id===6?.528+.035*t:id===5?.604+.078*t:.612+.119*t;
   const v=id===6?.893+.018*t:id===5?.905+.029*t:.883+.046*t;
   const d=z+l*t+(id===6?.037:.094)*(a-.517)*(1-.479*t);
   const left=bonnetPoint(g,p,s,d,u,.016),right=bonnetPoint(g,p,s,d,v,.017);
   const f=bonnetPoint(g,p,s,d,mix(u,v,a));
   f[1]=max(mix(left[1],right[1],a)+.044*a*(1-a),f[1]+.014)+e;
   return f
 };
 const lane=(a,b,c,d,dy,col,m=n)=>{
    const strip=[];
    for(let i=0;i<=m;i++){
       let t=mix(c,d,i/m);
       strip.push([at(t,typeof a==='number'?a:a(t),dy),at(t,typeof b==='number'?b:b(t),dy)])
    }
    g.strip(strip,col,false,col<0?0:matte);return strip
 };
 const bed=lane(0,1,0,1,0,0x102131);
 for(let a of [0,1]){
    const wall=bed.map(q=>q[a]);
    g.link(wall,wall.map(q=>upward(q,-.076)),carbon);
    if(hi)lane(a?.938:0,a?1:.043,.002,.998,.005,0x69828e)
 }
 for(let j of [0,n]){
    const edge=bed[j],bevel=edge.map(q=>shift(q,0,-.019,j?.005:-.014));
    g.link(edge,bevel,j?carbon:led);g.link(bevel,bevel.map(q=>upward(q,-.067)),ink)
 }
 if(id===5){
    // Double fork with a long white outer stroke and three recessed blue elements.
    const edge=t=>.09+.593*clamp(t/.242),rim=t=>edge(t)+.217;
    lane(edge,rim,0,1,.012,led);
    lane(t=>.651-(t-.199)*1.214,t=>.824-(t-.199)*1.211,.199,.592,.013,led,hi?6:2);
    if(hi)for(let i=0;i<3;i++)lane(.163,.551,.637+.116*i,.693+.116*i,.011,i===2?indic:led,1)
 }else if(id===6){
    // Four narrow ice-blue lenses in a single jewel surround. Gaps stay readable by day.
    for(let i=0;i<4;i++){
       const x=.062+i*.229,y=x+.158;
       lane(x,y,.103,.728+.058*i,.011,led,hi?5:2);
       if(hi)lane(x,y,.131,.339,.016,0x91b6cd,1)
    }
    lane(.017,.948,0,.108,.009,led,1);
    if(hi)lane(.043,.746,.9,.967,.011,0x6eabc4,1)
 }else{
    lane(.71,.909,.009,.998,.013,led);
    lane(.075,.833,.003,.132,.014,led,2);
    if(level!==2)for(let i=0;i<3;i++){
       const t=.287+.252*i,x=.319+i*.05;
       lane(x-.18,x+.185,t-.096,t+.104,.012,0xb9d2df,2);
       lane(x-.126,x+.136,t-.076,t+.079,.017,led,2);
       if(hi)lane(x-.115,x+.125,t-.023,t+.008,.019,0x7aa0af,1)
    }
 }
}
function roofline(g,v,p,level){
 const [a,b,c,d,w]=p.cabin,{id,race,roof,field}=p,close=level===0,far=level===2,n=far?4:close?12:8;
 const tint=id===6?0x997777:field?0x5d6974:0x3a595a;
 const screen=far?g:v;
 // Shape side glass and the neighbouring windscreen posts with the same
 // curve so the fastback stays sealed when the rear glass slopes away.
 const fast=id===2||id===6||id===7||id===27||id===28||id===30;
 const dip=id===2?.082:id===7?.065:id===27?.05:id===28?.043:id===30?.027:0;
 const arch=(t,rear)=>!fast?0:4*t*(1-t)*(rear?(id===2?.088:id===30?.03:.055):id===30?.073:id===6?.066:.041);
 const base=(s,z)=>[s*(profile(p,z)[0]*.929),belt(p,z)+.006,z];
 const top=(s,z)=>{
   const x=clamp((z-b)/(c-b)),bow=4*x*(1-x);
   return [s*(w+.027*bow),roof-.106+.046*bow-(id===5?.033*x:0)-dip*x*x,z]
 };
 const post=(s,t,rear=false)=>{
    let z=rear?d:a,u=rear?c:b,q=lerp3(base(s,z),top(s,u),t);
    q[0]+=s*.024*4*t*(1-t);q[1]+=arch(t,rear);
    q[2]+=(rear?1:-1)*(field?.005:.028)*4*t*(1-t);return q
 };
 const upper=(u,t)=>{
    const z=mix(b,c,t),q=top(u,z);
    q[1]+=(1-u*u)*(.076-.032*4*t*(1-t))+.014*(1-t*.173);
    q[2]+=((t-.5)*2)*(1-u*u)*(field?.026:.097);
    return q
 };
 const glassAt=(u,t,end)=>{
   const back=end>0,z=back?d:a,h=back?c:b;
   const a0=post(u,t,back),v=profile(p,z);
   const lip=max(p.id===3?.998:v[1]+.026,belt(p,z)-.041);
   let y=lip*(1-t)+upper(u,back?1:0)[1]*t+arch(t,back);
   a0[1]=mix(y,a0[1],u*u*.75);
   a0[2]+=end*(1-u*u)*mix(field?.037:.119,field?.025:.093,t);
   a0[1]+=.026*(1-u*u)*4*t*(1-t);
   return a0
 };
 for(let e of both){
    const rear=e===1;
    if(rear&&id===4)continue;
    let sets=[];
    const m=far?1:close?4:2;
    for(let i=0;i<=m;i++){
       let row=[];
       for(let j=0;j<=n;j++)row.push(glassAt(j*2/n-1,i/m,e));
       sets.push(row)
    }
    screen.s=69+e;
    screen.strip(sets,tint,false,pane);screen.s=0;
    const lower=sets[0],topRow=sets[m];
    g.link(lower,lower.map(v=>shift(v,0,-.115,-e*.082)),carbon);
    if(!far){
       g.rail(lower,.046,.034,glassEdge);
       g.rail(topRow,.049,.038,glassEdge);
       if(close&&!rear){
          windscreens[id]=sets;
          g.box(0,roof-.123,b+.068,.241,.061,.063,ink)
       }
       if(close&&rear&&(id===0||id===7||id===35))rearPanes[id]=sets;
    }
    g.link(topRow,topRow.map(v=>upward(v,-.071)),id===4?ink:body);
    if(id!==4)g.link(topRow,topRow.map((u,j)=>upper(j*2/n-1,rear?1:0)),body);
    for(let s of both){
       let u=sets.map(row=>row[s<0?0:n]);
       if(far){g.pipe(...u,.079,.095,body);continue}
       if(rear&&id===35){vanPillar(g,u,s);continue}
       let width=rear?(race?.147:.121):.073;
       g.rail(u,width,width*.81,id===4?carbon:body);
       if(close&&!rear)g.rail(u.map(v=>shift(v,-s*.028,0,e*.003)),width*.243,width*.665,glassEdge)
    }
 }
 if(id!==4){
   let rows=[];
   const m=far?1:close?6:3;
   for(let i=0;i<=m;i++){
      let row=[];
      for(let j=0;j<=n;j++)row.push(upper(j*2/n-1,i/m));
      rows.push(row)
   }
   g.s=88;
   for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){
      const sun=(id===6||id===5||id===7||id===27||id===28||id===30)&&j>1&&j<n&&(i<m||far);
      g.q(rows[i-1][j-1],rows[i-1][j],rows[i][j],rows[i][j-1],sun?0x344a62:body,sun?pane:0)
   }
   g.s=0;
   for(let s of both){
      let path=rows.map(r=>r[s<0?0:n]);
      let edge=path.map(q=>shift(q,.013*s,-.048));
      g.link(path,edge,body);
      if(!far)g.rail(edge,.028,.021,race?carbon:silver,alloy);
   }
 }
 for(let s of both){
    const lower=z=>base(s,z),path=[];
    for(let i=0;i<=n;i++)path.push(base(s,mix(a,d,i/n)));
    g.link(path,path.map(q=>shift(q,s*.013,-.077)),body);
    if(!far){
       g.rail(path.map(q=>shift(q,s*.014,.003)),.039,.029,glassEdge);
       g.rail(path.map(q=>shift(q,s*.024,.009)),.012,.014,id===5||id===4?grey:silver,alloy)
    }
    if(id===4)continue;
    let rows=[];
    const zFor=(t,h)=>mix(mix(a,b,h),mix(d,c,h),t);
    let intervals=race?[0,.328,.624,.844,1]:p.estate?[0,.304,.469,.635,.806,.902,1]:[0,.253,.482,.738,1];
    if(id===35)intervals=[0,.181,.448,.586,.731,.854,1];
    if(far)intervals=[0,.47,1];
    for(let i=0;i<intervals.length;i++){
       const t=intervals[i],z=lerp3(lower(mix(a,d,t)),top(s,mix(b,c,t)),.458);
       const points=[];
       const levels=far?[0,1]:fast?[0,.257,.539,.779,1]:[0,.427,1];
       for(let k of levels){
          let q=lerp3(lower(mix(a,d,t)),top(s,mix(b,c,t)),k);
          let cur=zFor(t,k),extra=4*k*(1-k);
          q[0]+=s*.025*extra;q[1]+=mix(arch(k,false),arch(k,true),t);
          q[2]+=(2*t-1)*(field?.005:.028)*extra;
          if(k===1)q[1]-=.014;
          points.push(q)
       }
       if(!far&&i===2){
          g.rail(points,race?.039:.091,race?.049:.089,carbon,matte,[0,0,1]);
          if(close&&!race)g.rail(points.map(q=>shift(q,s*.051)),.014,.029,glassEdge)
       }
       if(!far&&p.estate&&i===4)g.rail(points,.096,.071,id===7||id===30?carbon:body,0,[0,0,1]);
       rows.push(points)
    }
    screen.s=97+s;screen.strip(rows,tint,false,pane);screen.s=0;
    const last=rows[rows.length-1];
    if(!far){
      if(id!==35)g.rail(last.map(q=>shift(q,-.009*s,0,.002)),race?.173:.156,race?.108:.141,body);
      g.rail(rows.map(row=>row[row.length-1]),.048,.041,glassEdge)
    }
    if(id===6||id===5||id===2){
       const back=[s*profile(p,d)[0]*.76,belt(p,d)+.014,d+.127];
       g.face([top(s,c-.251),top(s,c),back,base(s,d),base(s,d-.106)],id===6?0x172656:body);
    }
 }
}
function seatRail(p){
 // Share the measured hat clearance of the sports car and estate with
 // their other roofed variants. Leave the open safari frame unchanged.
 return p.roof-(p.id===4?.614:p.id===35?.705:p.race?.748:.731)
}
function cabin(g,p,level){
 const [a,b,c,d]=p.cabin,{field,race,roof,id}=p;
 // Keep the brim and crown clear of the curved outer roof even at full
 // lock. Move the seat and steering column together, not just the head.
 const y=seatRail(p),z=p.wheelZ=race?.063:id===3?-.263:id===4?-.151:id===7?-.304:-.162;
 p.seat=y;p.chair=field?.453:race?.421:.423;
 const base=field?.482:.379;
 g.box(0,base,.091,1.528,.161,d-a,black,matte);
 g.box(0,y-.222,z+.122,.301,.224,1.42,carbon,matte);
 const dash=belt(p,a)-.097;
 g.box(0,dash-.109,a+.102,id===35?1.488:1.613,.239,.582,iron,matte,0,.139);
 g.box(0,dash+.017,a+.145,id===35?1.527:1.641,.071,.484,carbon,matte,0,.098);
 g.box(0,dash-.015,a+.412,.425,.229,.053,ink,matte,0,-.241);
 const seat=id===3||id===4?0x64493a:id===6?0x783c2e:id===2?0x65313a:0x283441;
 for(let s of both){
   let x=s*p.chair;
   g.box(x,y-.261,z,.471,.132,.481,seat,matte);
   g.box(x,y+.022,z+.23,.482,.594,.152,seat,matte,0,.162);
   g.box(x,y+.328,z+.293,.306,.202,.131,seat,matte,0,.132);
   if(level!==2){
      g.box(x,y+.347,z+.354,.248,.015,.016,race?amber:grey);
      g.box(x,y+.189,z+.142,.133,.032,.012,race?0xffb442:grey);
      for(let l of both){
         g.box(x+l*.226,y+.073,z+.174,.069,.371,.122,0x495161,matte,0,.162);
         g.box(x+l*.19,y+.067,z+.135,.018,.389,.041,race?0xbc5c43:grey,matte,0,.162)
      }
   }
 }
 if(!race){
    const rear=min(d-.194,z+.875);
    g.box(0,y-.268,rear,1.368,.162,.502,seat,matte);
    g.box(0,y+.006,rear+.126,1.329,.459,.168,seat,matte,0,.181);
    for(let s of both)g.box(s*.421,y+.266,rear+.147,.307,.151,.158,seat,matte)
 }else{
    g.box(0,y-.111,z+.784,1.349,.219,.494,carbon,matte);
    g.box(0,y+.069,z+.621,1.284,.196,.175,ink,matte)
 }
 if(level===0){
   g.box(0,dash+.016,a+.459,.351,.142,.021,0x275071,0,0,-.241);
   g.box(-.067,dash+.044,a+.471,.162,.015,.018,sea,refl);
   g.box(.097,dash+.005,a+.477,.061,.061,.013,0x378ca3);
   g.box(0,y-.059,z-.121,.082,.136,.067,grey,alloy);
   g.box(0,y+.023,z-.139,.113,.044,.069,silver,alloy);
   g.pipe([-.423,y+.023,z-.451],[-.423,dash-.056,a+.343],.084,.071,ink);
   g.box(-.423,dash+.013,a+.317,.413,.076,.186,carbon,matte);
   g.box(-.423,dash+.063,a+.311,.391,.037,.178,iron);
   for(let i=0;i<5;i++)g.box(-.539+i*.053,dash+.028,a+.417,.03,.029,.017,i===3?amber:refl)
 }
}
// Kept independent from static upholstery so all occupants share the city's palette.
function sit(c,m,person,side,x,y,z,level=0,field=false,recline=0){
 const driver=side<0,lean=(c.turn||0)*(driver?1:.49);
 if(!level&&driver){
    fit(m,E,x,y+.017,z-.389,1,1,1,0,.242,lean*1.834);
    cubeAt(E,0,0,0,.102,.104,.061,iron,5);
    cubeAt(E,0,0,0,.306,.041,.027,grey,5);
    cubeAt(E,0,-.074,0,.04,.126,.023,grey,5);
    for(let j=0;j<10;j++)cubeAt(E,sin(TAU*j/10)*.161,cos(TAU*j/10)*.161,0,.114,.035,.028,j===0?amber:carbon,4,0,0,-TAU*j/10);
 }
 if(!person||driver&&Takeover.leaving(c))return;
 const visor=driver&&c===vehicle;
 // The head has its own pivot. Hands follow the wheel rim rather than
 // sliding along the dashboard while turning. A small tuck accompanies hits.
 const st=c.hull<c.hullMax?strike(c):null;
 const hit=st?clamp(1-(sim-(st.t??-31))*2.3)*(st.k||0):0;
 const hard=clamp(abs(c.slip||0)*.092+max(0,-(c.brakePitch||0))*6.4);
 const shock=clamp(hit*1.52+hard*.36+(person.panic||0)*.57);
 const turn=visor&&!director&&!viewer&&lookFree>0&&modeCam===1?
    clamp(ang(c.a,driveCam),-.69,.69):clamp(-1.14*lean,-.39,.39);
 const nod=clamp((c.brakePitch||0)*1.11-.125*hit,-.172,.077);
 People.chair(person,m,x,y,z,{driver,lod:level?2:0,lean,wheel:lean*1.834,
   recline,
   shock,yaw:-turn,nod,roll:.13*lean+.057*(c.roll||0),belt:-side});
}
function passengers(c,m,p,level){
 if(level===2)return;
 const dent=c.hull<c.hullMax&&GarageWear.compression(c);
 const drop=dent?dent.middle*dent.fade*.39:0;
 const recline=p.id===4||p.id===35?0:p.race?.202:.159;
 for(let s of both){
    const who=c.motorPeople?c.motorPeople[s<0?0:1]:s<0?(c===vehicle?player:c.driver):c.passenger;
    sit(c,m,who,s,p.chair*s,p.seat-drop,p.wheelZ,level,p.field,recline);
    const rear=c.motorPeople?.[s<0?2:3];
    if(rear)sit(c,m,rear,1,p.chair*s,p.seat-drop,p.wheelZ+.86,level,p.field,recline)
 }
}
