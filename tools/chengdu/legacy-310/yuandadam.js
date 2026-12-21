// Separate south catchment. Coordinates are metres in the city's X/Z plane.
const YuandaDam=(()=>{
 const X=441,Z=2015;
 // The original crest and boat launch stay in place. The toe is keyed
 // into the plain and the reservoir opens out behind both abutments.
 const reach=[[441,2015,90],[453,2065,94],[491,2113,98],[548,2151,106],
   [604,2161,101],[662,2169,87],[713,2199,82],[778,2256,102],[875,2310,119]];
 const ramp=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
 const segments=reach.slice(1).map(([x,z,w],i)=>{
    const [a,b,d]=reach[i],u=x-a,v=z-b,len=hypot(u,v);
    return {a,b,d,u,v,dw:w-d,inv:1/(u*u+v*v),sx:u/len,sz:v/len}
 });
 const westBank=z=>273+54*ramp(1920,2020,z)+37*ramp(2048,2127,z)+339*ramp(2188,2380,z)+
    (12*sin(.031*z)+8*sin(.054*z))*ramp(2150,2370,z)-39*ramp(1905,1994,z)*(1-ramp(2020,2117,z));
 const outlet=s=>X-114*ramp(14,176,s);
 const valley={};
 function section(x,z){
    let nearest=Infinity,q,t;
    for(const p of segments){
       const dx=x-p.a,dz=z-p.b,v=clamp((p.u*dx+p.v*dz)*p.inv);
       const d=(dx-v*p.u)**2+(dz-v*p.v)**2;
       if(d<nearest){nearest=d;q=p;t=v}
    }
    // A wide lower forebay and a deeper alpine lake. The surface climbs
    // smoothly between them, independent of segment ownership at a bend.
    const lake=hypot((x-817)/196,(z-2277)/166)*(1+.054*sin(x*.059+z*.016)+.039*cos(z*.071));
    const basin=hypot((x-584)/202,(z-2153)/145)*(1+.035*sin(x*.042+z*.036));
    const bank=min(sqrt(nearest)-q.d-q.dw*t,(lake-1)*166,(basin-1)*145);
    const margin=valley.margin=max(bank,westBank(z)+54+6*sin(z*.061)-x,x-1019+5*cos(.061*z),z-2436+6*sin(x*.044),
       abs(x-X)-90-1.33*max(0,z-Z)-214*ramp(4,119,z-Z));
    const high=ramp(529,803,x),h=valley.h=51+56*high;
    const u=clamp(-margin/68),slope=1.53+1.34*ramp(1,36,margin)+.43*sin(x*.061+z*.036);
    valley.bed=margin>0?h+mix(1.88,slope,ramp(2025,2068,z))*margin:
       h-(50.66+2.34*high)*u*(2-u);
    const flow=ramp(.65,1.09,lake);
    valley.vx=-q.sx*flow;valley.vz=-q.sz*flow;
    return valley
 }
 function height(x,z){
    if(z<1879||z>2820||x<210||x>1081)return null;
    // Preserve the harbour jetties and the twelve existing boat gates.
    const edge=min(z-1900-5*ramp(620,720,x),(x-westBank(z))*(1+.86*ramp(2014,2068,z)),2816-z);
    if(edge<-4)return null;
    const ridge=143+23*cos(x*.019+sin(z*.022))+17*sin(z*.025+x*.013)+
       8*sin(.052*x+.028*z)+4*cos(.12*z-.063*x)+2*sin(.19*x+.131*z);
    const wall=clamp((x-390)/360),crags=43+33*cos(x*.031+z*.017)+22*sin(x*.012-z*.042);
    let y=(ridge+53*wall-44*(1-ramp(1960,2200,z))+crags*ramp(1950,2150,z)*(1-ramp(2480,2680,z)))*ramp(0,84,edge)-3;
    if(z<Z){
       // Grade the apron down to street level. The flank walls flare
       // outwards downstream, leaving the bottom course in full view.
       const s=Z-z,u=abs(x-outlet(s)),v=ramp(12,123,s);
       const toe=.36-.13*v+max(0,u-76-27*v)*(2.61-1.28*v);
       return min(y,toe)
    }
    if(z<2604){
       const q=section(x,z);
       y=mix(q.bed,min(y,q.bed),ramp(13,52,q.margin))
    }
    return y
 }
 // A lane is one vertical set of concrete panels. The pressure and the
 // outlet come from its missing panels, never from an unrelated blast.
 const columns=[],openings=[],railTop=55.4,span=4.8,rowH=4.4,count=13;
 let first=-1,stored=0,spent=0,rate=0,elapsed=0,active=false,complete=false,clock=0,damage=-1;
 let breach=null,cutAt=0,jets=0,woods=0,removed=0,fog=0;
 const head=()=>51-spent;
 const close=(x,z,d)=>{const p=director?camera.position:vehicle||player||camera.position;return (p.x-x)**2+(p.z-z)**2<d*d};
 function plant(){
    const saved=seed,green=[0x204d38,0x3c7047,0x688642,0x2e5641,0x5c7e56,0x335e44];
    seed=1071956;woods=0;
    // Slopes use the rendered triangles, so roots stay on their contour.
    for(let j=0;j<2750&&woods<1260;j++){
       if(greens.size+4>greens.cap||pillars.size+1>pillars.cap)break;
       const x=rr(244,1076),z=rr(1894,2689),h=Longquan.ground(x,z);
       if(h==null||h<5||h>248||abs(x-X)<127&&z>Z-139&&z<Z+22)continue;
       if(abs(h-Longquan.ground(x+2,z))>2.16||abs(h-Longquan.ground(x,z+2))>2.16)continue;
       if(h<section(x,z).h+1&&z>Z||z<Z&&abs(x-outlet(Z-z))<60)continue;
       if(sin(x*.033+z*.012)+cos(x*.011-z*.025)<-.59&&rnd()<.77)continue;
       const H=rr(4.9,12.8),W=H*.046,leaf=pick(green);
       const o=anchor(null,'tree',x,h+H*.47,z,W,H*.94,W,0x664930);
       form(o,x,h+H*.33-.32,z,W,H*.7+.68,W,o.color,51,0,0,0,1,2,1,pillars);
       for(let i=0;i<3;i++){
          const size=H*(.58-i*.135);
          form(o,x,h+H*(.46+.17*i),z,size,H*(.61-.072*i),size,leaf,52,i,.04,.048,1,1,.8+i*.105,greens)
       }
       woods++
    }
    seed=saved
 }
 function build(){
    first=parts.length;columns.length=0;
    const iron=0x285463,warm=0xf8ad32,cream=0xf4eee3;
    for(let i=-22;i<=22;i++){
       const x=X+i*span,col={i,x,base:height(x,Z),panels:[]};
       columns.push(col);
       for(let j=0;j<count;j++){
          const top=railTop-rowH*(count-1-j),y=top-rowH*.5;
          if(j<count-1&&top<min(col.base,height(x,Z-8)??0)-4)continue;
          const depth=8+(count-j-1)*.414,z=Z+4-depth*.5;
          const o=piece(null,'weir',x,y,z,span+.004,rowH+.002,depth,i%2?0xc0c0b7:0xabaea8,48,j);
          col.panels[j]=o;o.fracture='stone';o.fixture=true;
          const f=Z+4-depth;
          if(j<count-1){
             form(o,x,floor(top*100)/100-.116,f-.052,span,.197,.15,0x8e9b9a,48);
             if(i%3===0){
                form(o,x,y,f-.465,1.15,rowH,.94,0xd9ded7,48);
                form(o,x-.479,y,f-.998,.179,rowH,.163,iron,4)
             }else{
                form(o,x,y,f-.106,4.515,rowH-.35,.254,j<5?0x4c6e72:0x688789,49);
                for(const k of [-1,1])form(o,x+k*2.197,y,f-.272,.147,rowH,.146,iron,4);
                if(j===count-3)form(o,x,y+.86,f-.337,4.36,.613,.134,warm,4)
             }
          }else{
             form(o,x,y-.39,f-.26,span,1.17,.547,iron,4);
             form(o,x,y+.25,f-.57,span,.142,.152,warm,7);
             for(const sign of [-1,1]){
                const from=o.draw.length;
                form(o,x,top+.167,Z+sign*3.84,span,.318,.311,cream,48);
                form(o,x,top+1.072,Z+sign*3.84,span,.116,.149,iron,4);
                for(let t=-1;t<=1;t++)form(o,x+1.6*t,top+.611,Z+sign*3.84,.101,.862,.111,iron,4);
                Streetscape.take(o,from,'weirRail')
             }
             if(i%3===0){
                const start=o.draw.length;
                form(o,x,top+1.63,Z+2.25,2.88,3.26,2.67,0xc54b2a,49);
                form(o,x,top+1.95,Z+.894,2.47,1.29,.117,0x33718a,6);
                form(o,x,top+3.381,Z+2.25,3.29,.311,3.2,iron,4);
                form(o,x,top+3.78,Z+2.25,.436,.48,.436,warm,7);
                Streetscape.take(o,start,'winch')
             }
          }
       }
    }
 }
 // The outflow is routed in strips perpendicular to the valley. Flux carries
 // volume between adjacent strips; increasing width and drag dissipate the bore
 // as it spreads west across the shops and north towards the housing estate.
 const ds=16,rows=100,cols=81,step=1/20;
 const flow=Array.from({length:rows},(_,i)=>{
    const s=i*ds,z=Z-s,centre=outlet(s)-724*ramp(115,815,s)+392*ramp(797,1265,s);
    const width=31+38*ramp(0,138,s)+584*ramp(110,950,s);
    const speed=66-26*ramp(96,571,s)-12*ramp(1130,1566,s);
    return {s,z,centre,width,speed,area:0,h:0}
 });
 const lookup=Array.from({length:32},()=>({h:0,vx:0,vz:0,depth:0,bank:true,yuanda:true}));
 let cursor=0;
 function sample(h,depth,vx,vz){
    const q=lookup[cursor++&31];q.h=h;q.depth=depth;q.vx=vx;q.vz=vz;
    return q
 }
 // Falling levels expose shorelines first. The headwater catchment is
 // deeper than the stream, which keeps a narrow thread of running water.
 const lowering=(h,drop)=>drop*(1-.54*ramp(51.5,56,h)+.25*ramp(95,107,h));
 function water(x,z){
    if(z>=Z&&z<2456&&x>332&&x<1035){
       const q=section(x,z),h=q.h-lowering(q.h,spent);
       if(q.margin>4)return null;
       const depth=h-(Longquan.ground(x,z)??q.bed);
       if(depth>.026){
          const speed=(1.86+min(9,rate*.000085))*ramp(Z,Z+42,z);
          return sample(h,depth,q.vx*speed,q.vz*speed)
       }
    }
    if(!active||z>Z||z<Z-(rows-1)*ds||x<-1051||x>648)return null;
    const row=(Z-z)/ds,i=min(rows-2,floor(row)),a=flow[i],b=flow[i+1],k=row-i;
    const depth=mix(a.h,b.h,k);
    if(depth<.025)return null;
    const u=(x-mix(a.centre,b.centre,k))/mix(a.width,b.width,k);
    if(abs(u)>=1||isRiver(x,z))return null;
    const slope=(b.centre-a.centre+u*(b.width-a.width))/ds;
    const speed=min(13,depth*1.96)*sqrt(1-u*u)/hypot(1,slope);
    const floorY=z>coast?max(0,height(x,z)??0):0;
    const d=depth*(1-abs(u*u*u))*(.19+.81*ramp(28,429,Z-z));
    const top=z>coast?min(head(),max(0,height(outlet(Z-z),z)??0)+d):d;
    return top-floorY>.025?sample(top,top-floorY,speed*slope,-speed):null
 }
 // One water sheet for the lake and mountain stream, one for the south
 // streets. Both are shaded by the same moving water material as the city.
 const upper=waterGrid(178,111),lower=waterGrid(cols,rows),spray=waterGrid(17,21,270);
 const levels=new Float32Array(upper.w*upper.h),depths=new Float32Array(levels.length);
 let made=false,last=-1;
 function prepare(){
    for(const g of [upper,lower,spray])StreamEffects.prepare(g);
    spray.m.renderOrder=2.15;
    for(let i=0;i<levels.length;i++){
       const x=332+i%upper.w*4,z=Z+1+floor(i/upper.w)*4,q=section(x,z);
       levels[i]=q.h;depths[i]=q.h-q.bed;
       upper.pos.setXYZ(i,x,q.h,z);
       const speed=hypot(q.vx,q.vz)*ramp(2051,2145,z);
       upper.aux.setXYZ(i,max(0,q.h-q.bed),.072*speed,.49*speed);
       upper.drift.setXYZ(i,q.vx*1.86,q.vz*1.86,.14*speed)
    }
    made=true
 }
 function reset(){
    if(!made)prepare();
    if(!columns.length||parts[first]!==columns.find(c=>c.panels.some(Boolean))?.panels.find(Boolean)){build();plant()}
    active=complete=false;stored=spent=rate=elapsed=clock=jets=removed=fog=0;
    breach=null;cutAt=0;damage=-1;last=-1;openings.length=0;
    for(const q of flow)q.h=q.area=0;
    upper.m.visible=lower.m.visible=spray.m.visible=false;
    lower.g.setDrawRange(0,0);spray.g.setDrawRange(0,0)
 }
 function scan(){
    damage=stats.broken;
    let n=0;
    for(const col of columns)for(const o of col.panels)if(o?.dead)n++;
    if(n===removed)return;
    removed=n;
    const previous=openings.splice(0);
    for(const col of columns){
       let hole=null;
       for(const o of col.panels){
          if(!o?.dead){hole=null;continue}
          const low=max(col.base,o.y-rowH*.5),high=o.y+rowH*.5;
          if(low>=high)continue;
          if(!hole){
             hole={x:col.x,lo:low,hi:high,z:o.z-o.d*.5,area:0,age:0};
             openings.push(hole)
          }else hole.hi=high
       }
    }
    for(const q of openings)for(const p of previous){
       if(q.x===p.x&&q.lo<p.hi&&q.hi>p.lo&&q.age<p.age){
          q.age=p.age;q.area=p.area;q.speed=p.speed
       }
    }
    if(!breach||complete){
       const wet=openings.filter(q=>q.lo<head()-.15).sort((a,b)=>a.lo-b.lo);
       if(!wet.length)return;
       breach={x:wet[0].x};active=true;complete=false;elapsed=clock=0;cutAt=.64;
       if(close(X,Z,320)){
          toast('远大坝决口 · 洪水正沿山谷冲向远大',3.1);
          sfx('splash',.81,V(breach.x,head(),Z))
       }
    }
 }
 // Pressure scours the downstream toe next to an actual opening. Detach
 // only contiguous panels, then let unsupported lintels go in sequence.
 function erode(){
    let next=null,best=Infinity;
    for(let i=0;i<columns.length;i++){
       const col=columns[i],dist=abs(col.x-breach.x);
       if(dist>span*5.1)continue;
       for(const p of col.panels){
          if(!p||p.dead||p.y+rowH*.5<=col.base+.24)continue;
          const j=p.l,below=col.panels[j-1]?.dead;
          const left=columns[i-1]?.panels[j]?.dead,right=columns[i+1]?.panels[j]?.dead;
          const above=col.panels[j+1]?.dead;
          if(!(below||left||right||above))continue;
          const unsupported=below&&(left||right||col.panels[j-2]?.dead);
          if(!unsupported&&p.y>head()+1.2)continue;
          const weight=dist*.63+p.y*.45-(above?4:0)-(below?2:0)-(unsupported?10:0);
          if(weight<best){best=weight;next=p}
       }
    }
    if(next){
       explodePiece(next,V(next.x,next.y,next.z+5),4.4,false,true);
       shadowDirty=reflectDirty=true
    }
 }
 function advance(){
    elapsed+=step;
    if(elapsed>=cutAt&&elapsed<17&&head()>2){
       cutAt=elapsed+.092;erode();
       if(stats.broken!==damage)scan()
    }
    let flux=0,sill=51;
    for(const port of openings){
       const hi=min(head(),port.hi),h=max(0,hi-port.lo);
       const velocity=sqrt(19.62*max(0,head()-port.lo-h*.5));
       port.area=h*span;port.speed=velocity;port.age+=step;
       flux+=port.area*velocity;sill=min(sill,port.lo)
    }
    // Accelerated game time between the dam and the district. Available
    // storage bounds the release; a high notch drains only down to its sill.
    const capacity=157000*(1-.88*ramp(4,31,spent));
    rate=min(205000,flux*12.7,max(0,head()-sill)*capacity/step);
    spent+=step*rate/capacity;
    if((elapsed>15&&head()-sill<.1)||elapsed>=65){
       spent=max(spent,51-sill);rate=0
    }
    let incoming=rate,total=0;
    for(const q of flow){
       const outgoing=q.area*q.speed;
       q.area=max(0,q.area+(incoming-outgoing)*step/ds);
       q.h=q.area/(1.5*q.width)*(1-ramp(1460,1582,q.s));
       total+=q.area*ds;incoming=outgoing
    }
    stored=total;
    if(elapsed>16&&rate<.05&&stored<.25){
       active=false;complete=true;rate=stored=0;
       for(const q of flow)q.h=q.area=0
    }
 }
 function tick(dt){
    if(stats.broken!==damage)scan();
    if(!active)return;
    clock+=min(.25,dt);
    while(clock>=step&&active){clock-=step;advance()}
 }
 function haze(p,h,vel,len,hi){
    if(!close(X,Z,390)||vel<4.5)return;
    for(let j=1;j<=13;j++){
       const s=len*j/13,z=p.z-s,y=hi-4.9*(s/vel)**2-.28*h;
       const bottom=water(p.x,z)?.h??height(p.x,z);
       if(y>bottom+.5)continue;
       const intensity=clamp(h*.15)*clamp(vel*.08);
       for(let i=0;i<9&&puffMesh.count<661;i++){
          const phase=p.x*1.372+i*2.4;
          const u=(sim*(.92+.25*sin(phase))+.61*i+abs(cos(p.x)))%1;
          const x=p.x+sin(phase)*(1.2+u*4),a=bottom+u*(4+2.1*sin(phase*1.76));
          billboard(x,a,z+cos(phase)*2.91-u*4.8,2.71+u*7.46,0xd5f5ff,
             .61*intensity*(1-u),1,phase,u*.74,.82+u*.63);
          fog++
       }
       break
    }
 }
 function jetsAt(){
    jets=fog=0;
    for(const p of openings){
       if(p.area<=0||jets>=spray.sets)continue;
       const hi=min(head(),p.hi),h=hi-p.lo;
       if(h<.01)continue;
       const vel=max(4,p.speed),target=min(88,vel*sqrt(max(1,hi+1)/4.9)),len=min(target,vel*p.age);
       haze(p,h,vel,len,hi);
       for(let j=0;j<spray.h;j++){
          const t=j/(spray.h-1),s=len*t,u=s/target,z=p.z-s;
          const phase=sim-s/vel,crease=.62*sin(phase*17.8+p.x)+.38*cos(phase*8.17-p.x*.36);
          const y=hi-4.9*(s/vel)**2+u*crease*.945;
          const taper=len<target?1-.91*ramp(.78,1,t):1;
          const w=(span*.502+u*(.91+.61*crease))*taper;
          for(let i=0;i<spray.w;i++){
             const k=(jets*spray.h+j)*spray.w+i;
             const a=TAU*i/(spray.w-1),c=clamp(cos(a)*1.4,-1,1),rise=clamp(sin(a)*1.4,-1,1);
             const roll=u*sin(phase*13.2+2*a+p.x*.69),thick=h*(1-u*.73);
             spray.pos.setXYZ(k,p.x+c*w+.61*roll,
                 y-.5*thick*(1+rise*taper)+.36*roll,z);
             spray.aux.setXYZ(k,.87,-1,u);
             spray.drift.setXYZ(k,p.x+c*span*.5+.24*thick*(1+rise)+roll*.39,s/vel*3.46-.05*rise,abs(c))
          }
       }
       jets++
    }
    spray.g.setDrawRange(0,jets*(spray.w-1)*(spray.h-1)*6);
    spray.pos.needsUpdate=spray.aux.needsUpdate=spray.drift.needsUpdate=true
 }
 function draw(){
    const p=camera.position;
    upper.m.visible=p.z>500&&p.x>-1250;
    lower.m.visible=active&&p.z>-1150;
    spray.m.visible=active&&rate>.01&&p.z>550&&p.x>-900;
    // Reflection passes turn fxLayers back on. Zero the hidden geometry as well.
    upper.g.setDrawRange(0,upper.m.visible?(upper.w-1)*(upper.h-1)*6:0);
    if(!spray.m.visible){spray.g.setDrawRange(0,0);jets=fog=0}
    if(upper.m.visible&&abs(last-spent)>.003){
       for(let i=0;i<levels.length;i++){
          const drop=lowering(levels[i],spent);
          upper.pos.setY(i,levels[i]-drop);
          upper.aux.setX(i,max(0,depths[i]-drop))
       }
       last=spent;upper.pos.needsUpdate=upper.aux.needsUpdate=true
    }
    if(!lower.m.visible){lower.g.setDrawRange(0,0);return}
    for(let j=0;j<rows;j++){
       const {width,centre,h}=flow[j],z=flow[j].z-6;
       for(let i=0;i<cols;i++){
          const k=j*cols+i,x=centre+width*(2*i/(cols-1)-1);
          const w=h>.024&&water(x,z);
          const front=w?clamp(abs(h-(flow[j+1]?.h||0))*.094):0;
          const v=w?min(1.28,hypot(w.vx,w.vz)*.089):0;
          const wave=.17*(front+.8*v)*sin(x*.72+z*.136+sim*4.2)*cos(x*.32-z*.22-sim*1.68);
          lower.pos.setXYZ(k,x,w?w.h+wave:-.16,z);
          lower.aux.setXYZ(k,w?w.depth:0,front*.63,v*.58);
          lower.drift.setXYZ(k,w?w.vx:0,w?w.vz:0,.22*v+.13*front)
       }
    }
    lower.g.setDrawRange(0,(cols-1)*(rows-1)*6);
    lower.pos.needsUpdate=lower.aux.needsUpdate=lower.drift.needsUpdate=true;
    if(spray.m.visible)jetsAt()
 }
 function label(c){
    if(c.z>Z-132&&c.z<Z+76&&abs(c.x-X)<131)return '远大坝 · 水位 '+head().toFixed(1)+' m';
    if(c.z<=430)return '';
    const w=water(c.x,c.z);
    return w&&c.y<w.h+1.4?(c.z>=Z?'山湖':'洪水')+' · 水深 '+w.depth.toFixed(1)+' m':''
 }
 function report(){return {active,complete,spent,rate,stored,elapsed,jets,fog,holes:openings.length,level:head(),x:breach?.x,woods}}
 return {height,water,reset,tick,draw,label,report,get active(){return active}}
})();
