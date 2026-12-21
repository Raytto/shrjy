 function throat(q,u){
    // Cubic S bend from the shoulder into the base of the skull.
    const v=1-u,A=v*v*v,B=3*v*v*u,C=3*v*u*u,D=u*u*u;
    const arch=q.mount?.788-.04*q.air:.934-.231*q.pass;
    return P(q.cx*(C*1.34+D)-.012*sin(q.t*1.93)*B,
       q.mid*A+(q.mid+.155+.132*q.slope)*B+(arch+q.lift+.53*q.slope+.054*q.alarm)*C+q.cy*D,
       .104*A+.336*B+(q.cz-(q.mount?.214:.239))*C+q.cz*D)
 }
 function core(q){return P(0,q.mid-.077,q.mount?.345:.362)}
 function body(curl){
    const q=pose,t=q.t,speed=q.speed,air=q.air,h=q.mid,s=q.slope;
    const armored=pelt(slate),edge=pelt(blueIron),hide=pelt(0x202430),shade=0x11121a;
    const flex=.008*sin(t*2.37)+.023*charge;
    const path=[],widths=[],depths=[];
    function knot(p,w,d){path.push(p);widths.push(w);depths.push(d)}
    // The wake travels from the hip down to the tail with a delayed
    // counter-swing on turns. Ground poses coil clear of the rider.
    const bend=1-curl*.34,hip=h-.437*s-.062;
    for(let i=19;i>=1;i--){
       const u=i/19,v=u*u,whip=t*2.04-u*5.51,hang=air*(1-speed*.52);
       const sweep=q.mount?.29*sin(whip)*air-.83*sin(PI*u*.77)*(1-air):
          -1.18*sin(u*2.68-.33)*(1-.77*q.pass)+.213*sin(whip);
       const x=u*(sweep+.547*q.trail*u-.274*q.bank*u);
       const y=hip-(q.mount?.261:.432)*sin(PI*u*.83)*(1-.56*air*speed)
           +u*(.128*sin(t*2.26-u*5.33)*air+.052*powerTail(q,u))+(q.mount?.214:.244)*v-.172*s*u;
       const z=-.446-u*(q.mount?1.517:1.39+.244*q.pass)*bend+v*((q.mount?.23:.67-.41*q.pass)*hang+.56*(1-air)+curl*.34);
       const r=.145*pow(1-u,.9)+.003;
       // Sweep the tip clear of the street even when the tail is still
       // on the low side of a bank after the shoulders have turned.
       const low=q.mount?.049-.081*air:max(-.032,h+(1.29*r+.029-q.room-h-x*q.sn)/q.cs);
       knot(P(x,max(y,low),z),r,r*1.054)
    }
    knot(P(0,hip,-.446),.15,.156);
    knot(P(0,h-.34*s-.021,-.349),.191,.191);
    knot(P(0,h-.217*s-.009,-.224),.188,.197);
    knot(P(0,h-.082*s,-.092),.204,.21);
    knot(P(0,h+.033*s,.017),.254+flex,.253+flex);
    knot(throat(q,0),.267+flex,.26+flex);
    for(let i=1;i<=8;i++){
       const u=i/8,r=.146+.104*pow(1-u,2)-.026*sin(PI*u);
       knot(throat(q,u),r,r*(1.15-.157*u))
    }
    const ring=[],n=12;
    for(let i=0;i<path.length;i++){
       const p=path[i],dir=i<19?unit(path[i+1][2]-path[max(0,i-1)][2],0,path[max(0,i-1)][0]-path[i+1][0]):uX;
       const [X,Y,Z]=section(path,i,dir);
       const bulk=q.mount?0:ease(12,21,i)*(1-ease(24,32,i));
       const w=widths[i]*(1+.103*bulk),d=depths[i]*(1+.067*bulk),last=ring[i-1];
       const F=(a,k=1,l=0)=>xyz(p,sin(a)*w*k,X,cos(a)*d*k,Y,l,Z);
       const next=ring[i]=[];
       for(let j=0;j<n;j++)next.push(F(TAU*j/n));
       const base=i<3?rgb(hornRoot,armored,i*.327):hide;
       if(i)for(let j=0;j<n;j++){
          const b=(j+1)%n,col=j>=4&&j<8?0x362c30:j===0||j===11?shade:base;
          quad(last[j],next[j],next[b],last[b],col,.016,col,.016)
       }
       // Crests rise up from a wide root. A saddle replaces the central row.
       const saddle=q.mount&&i>=21&&i<=24;
       if(i>=2&&i<path.length-1&&!saddle){
          const crest=i<19?.043+.049*i/18:i<24?.125:.144+.068*sin((i-24)*.39);
          const r=min(w*.381,.054),height=crest*(i%2?.78:1)*(1+.117*bulk);
          const ember=phase?0xe44d21:0x77392c;
          const root=F(0,.93,.008),peak=xyz(root,height,Y,-height*.85,Z,.008*sin(i*1.93),X);
          const A=F(.396,1.026,.036),B=F(-.396,1.026,.036),D=F(0,1.12,-.072);
          blade(A,B,D,F(.22,1.032,-.028),F(0,1.21,-.019),soot,armored);
          ridge([root,F(0,1.22,-r*.54),xyz(root,height*.69,Y,-height*.4,Z),peak],
                [r,r*.818,r*.437,0],basalt,armored,i%3?0x9f8877:0x6a605d,1.46,X,6);
          if(i>11)for(let a of [-1,1]){
             tri(F(a*.082,1.16,-.047),F(a*.354,1.038,.006),F(a*.33,1.049,-.041),ember,.43+.36*burst)
          }
       }
       if(i<2||i===path.length-1)continue;
       const len=(i<19?.057:i<25?.095:.057)*clamp(w/.078,.45,1);
       for(const sign of [-1,1]){
          const layers=i<13?2:saddle?2:3;
          for(let j=0;j<layers;j++){
             const a=sign*((saddle?.995:.581)+.555*j+.035*sin(i*1.64+j));
             const o=j%2?len*.41:0,rim=i>24||j===0?edge:armored;
             const A=F(a,.966,len*.83+o),B=F(a-sign*.4,1.014,o),C=F(a-sign*.083,1.18,-len*1.47+o),
                D=F(a+sign*.356,.996,o),M=F(a,1.157,-len*.45+o);
             blade(A,B,C,D,M,shade,rim);
             tri(B,C,M,hide,.031,edge,rim,.077,.04);
             if(j===0&&!saddle&&(i>=25||i%3===0)){
                const l=min(.111,w*.576);
                const end=xyz(M,-l*1.54,Z,l*.61,Y,sign*l*.47,X);
                ridge([F(a,.974),M,end],[l*.37,l*.28,0],shade,colForSpur(i),i>23?chert:scaleEdge,.87,X,5)
             }
          }
       }
       // Wider ventral scutes run uninterrupted from the jaw to the tail.
       if(i>=7){
          const a=i>24?.909:.788;
          const tint=i>24?0x89604c:0x67504a;
          const center=F(PI,1.068,-len*.46);
          for(let o of [-1,1]){
             const A=F(PI,1.015,len*.58),B=F(PI+o*a,1.016,len),C=F(PI+o*a*.82,1.043,-len*.17);
             const D=F(PI,1.107,-len*1.13),E=F(PI+o*a*.67,1.086,-len*.01);
             quad(A,B,E,center,0x422c28,.032,tint,.072);
             quad(center,E,C,D,tint,.06,0x30222a,.026);
             // A low pass exposes the seams between the overlapping
             // breastplates. Light travels out from the throat to the tail.
             if(!q.mount&&i>=13&&i<26){
                const ember=(.23+.38*q.pass+.3*charge+.27*burst)*ease(12,20,i);
                const glow=ember*(.74+.26*sin(4.7*t+i*.72));
                const rim=F(PI+o*a*.57,1.096,-len*.236);
                tri(F(PI+o*a*.089,1.116,-len*.979),rim,F(PI+o*a*.49,1.106,-len*.49),
                    0x702b21,.14,0xff6922,0xe84419,glow+.21,glow)
             }
          }
       }
    }
    const heat=max(burst,charge,molt),ember=phase?0xf24218:0xd55424;
    for(const side of [-1,1]){
       const A=(x,y,z)=>P(side*x,h+y,z);
       ell(A(.151,.002,.103),q.mount?.151:.177,q.mount?.214:.235,.173,armored,basalt,-.235*side,9);
       for(let i=0;i<3;i++){
          const y=.121-i*.077;
          blade(A(.076,y,.292),A(.212,y+.068,.194),A(.298,y+.049,.067),A(.175,y-.068,.231),A(.209,y,.26),basalt,edge);
          spike(A(.217,y+.031,.095),A(.346-i*.01,y+.115,.002-i*.01),.042,[.011*side,.012,0],basalt,armored,chert)
       }
    }
    // The weak point is an opening between the ribs, lit from behind.
    const C=core(q);
    ell(C,.068,.087,.053,ember,0xa52c14,0,10,.95);
    for(let a of [-1,1])for(let i=0;i<4;i++){
       const y=.126-.064*i,k=i*.018;
       const F=(x,u,z)=>add(C,x*a,u,z);
       const L=F(.028+.014*sin(i),y-.033,.029-k*.21),R=F(.136-k,y+.036,-.049-k);
       blade(L,R,F(.19-k,y+.025,-.124-k),F(.087-k*.61,y-.071,-.018-k),F(.085,y-.009,.018-k),soot,armored);
       tri(L,R,F(.052,y-.017,.039-k),ember,.68+.34*heat)
    }
    ell(add(C,0,0,.036),.031,.058,.027,0xff9a21,0xef500f,0,8,1.21);
    ell(add(C,0,0,.057),.016,.031,.014,0xfff0a4,0xffca37,0,7,1.46);
    disc(C,.173+.083*heat,.185+.107*heat,0xff4b0f,.43+.42*heat,.073)
 }
 function powerTail(q,u){return q.power*cos(q.beat-3.4*u)}
 function colForSpur(i){return i>24?0x45373c:slate}
 function claws(side,front,wall){
    const q=pose,air=q.air,h=q.mid,s=q.slope,fly=q.mount?air:.94;
    const tuck=q.mount?air*(.65+.28*q.speed):.211+.44*q.glide+.12*q.alarm+.058*side*sin(q.t*1.72)+q.pass*(.68-.39*q.glide);
    const lag=.031*sin(q.t*2.17+(front?0:1.81)+side*.41)+.038*q.power*sin(q.beat-1.2);
    const reach=front?.23:-.32;
    function K(x,y,z){return P(side*x,y,z)}
    function move(x,y,z,X,Y,Z){
       const dx=mix(x,max(.074,X-.046*wall),fly);
       return K(dx,mix(y,h+Y+lag+s*Z,fly),mix(z,Z,fly))
    }
    const root=K(front?.183:.132,h+(front?.008:-.036)+s*reach,reach-(front?.106:0));
    const joint=front?move(.282,.274,.033,.337,-.168+.074*tuck,-.028-.155*tuck)
        :move(.281,.293,-.199,.294,-.216+.103*tuck,-.105-.29*tuck);
    const wrist=front?move(.253,.096,.357,.39,-.328+.17*tuck,.387-.597*tuck)
        :move(.242,.138,-.517,.286,-.404+.218*tuck,-.512-.264*tuck);
    const pad=front?move(.255,.051,.389,.353,-.403+.149*tuck,.429-.658*tuck)
        :move(.227,.053,-.403,.233,-.484+.191*tuck,-.332-.525*tuck);
    // Fold the low leg into a bank, then put the toes down on landing.
    const toe=.043+.103*fly,foot=h+(pad[1]-h)*q.cs+pad[0]*q.sn+q.room;
    const lift=max(0,(toe*q.cs+.084*abs(q.sn)+(q.mount?.001:.019)-foot)/q.cs);
    pad[1]+=lift;wrist[1]+=lift*.68;joint[1]+=lift*.22;
    const k=(front?.087:.112)*(q.mount?1:1.083),c=pelt(slate),j=pelt(blueIron);
    const bicep=add(lerp(root,joint,.46),side*k*.18,.014,front?-.03:.038);
    ridge([root,bicep,joint],[k*1.19,k*1.23,k*.757],c,c,basalt,1.1,uX,8);
    ell(root,k*1.21,k*1.35,k*1.28,j,basalt,side*.25,8);
    const elbow=add(joint,.011*side,.018,-.133);
    spike(joint,elbow,k*.434,[.006*side,-.022,0],basalt,c,tip);
    const m=lerp(joint,wrist,.41);
    ridge([joint,add(m,side*.018,.013,0),wrist,pad],[k*.81,k*.84,k*.45,k*.58],basalt,c,ink,1.071,uX,8);
    ell(m,k*.75,k*.9,k*.81,c,basalt,0,7);
    for(let i=0;i<3;i++){
       const a=lerp(joint,wrist,.2+i*.238),z=.053-.007*i;
       blade(add(a,.038*side,.056,.023),add(a,.052*side,.019,-z),add(a,.098*side,.074,-.106),
          add(a,.051*side,-.042,.023),add(a,.086*side,.037,0),basalt,j)
    }
    ell(pad,.086,.048,.081,c,0x221821,0,8);
    // Digits flex back in flight and spread to support the animal on landing.
    for(let i=-1;i<=2;i++){
       const spur=i===2,X=spur?-.063:i*.041,R=spur?-.107:.147-.017*abs(i);
       const pull=tuck*(front?1.57:1.96);
       const ext=R*(1-pull),off=(spur?-.067:.06*i);
       const A=add(pad,side*X,.005,spur?-.017:.012);
       const B=add(pad,side*off,-.007-.036*fly,.57*ext);
       const C=add(pad,side*off*1.18,-.01-.065*fly,.768*ext);
       const D=add(pad,side*off*1.17,-.019-.095*fly,.981*ext);
       const E=add(pad,side*off*1.14,-toe,ext+.011-.044*fly);
       ridge([A,B,C],[.03,.026,.021],basalt,c,hornRoot,1,uX,6);
       ridge([C,D,E],[.021,.012,0],chert,tip,bone,1.25,uX,6,.07)
    }
 }
