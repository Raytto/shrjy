 // One curved leading spar, a thumb and six swept fingers on each side.
 // Each pair of neighbours bounds one billowing sheet of skin. Endpoints
 // and finger joints are shared with the bone meshes, including folded poses.
 const raysAt=[
    // Outer reach, height, sweep, folded height and folded sweep.
    [2.177,.028,-.602,-.254,-1.294],
    [1.906,-.169,-1.035,-.313,-1.083],
    [1.548,-.304,-1.294,-.354,-.87],
    [1.151,-.354,-1.349,-.397,-.638],
    [.783,-.339,-1.197,-.317,-.507],
    [.458,-.302,-.985,-.269,-.397],
    [.126,-.092,-.574,-.094,-.408]
 ];
 function webPoint(p,u,v,shadow){
    const i=stream.n++,i3=i*3,i4=i*4,A=stream.p,B=stream.c;
    A[i3]=p[0];A[i3+1]=p[1];A[i3+2]=p[2];
    // Negative alpha identifies the membrane. The remaining channels hold
    // material coordinates, independent of the animated world positions.
    B[i4]=u;B[i4+1]=v;B[i4+2]=shadow;B[i4+3]=-1
 }
 function wing(s,wall){
    const q=pose,h=q.mid+.112,flex=q.power,glide=q.glide,fast=q.speed;
    const at=q.beat+.064*s,lean=s*q.bank;
    const air=q.air,open=q.mount?ease(.012,.886,air):1;
    const tuck=clamp(wall*.87+.08*fold,0,.94);
    const beat=sin(at-.12),wristBeat=sin(at-.53),tipBeat=sin(at-1.157);
    const reset=max(0,cos(at-.85))*flex,stroke=max(0,-cos(at-.69))*flex;
    const arch=.085*sin(q.t*1.72+.48*s);
    const spar=pelt(0x262431),ridgeTint=pelt(blueIron);
    // Rotate the leading arm about the shoulder. The wrist leads the tips
    // down on the power stroke and bends back against the air on recovery.
    const ar=.285+.475*flex*beat+.206*tuck+.164*q.alarm+.13*glide;
    const fore=.226+.535*flex*wristBeat-.233*glide+.472*tuck+.165*q.alarm;
    const rake=.165*fast+.139*glide+.272*tuck+.123*reset-.091*stroke;
    // Start cupping the wing before reaching the landing surface. Project
    // into the banked frame so the inside wing also clears during a turn.
    function A(x,y,z){
       const Y=h+y+q.slope*z*.33;
       const low=q.mid+(.084-q.room-q.mid-s*x*q.sn)/q.cs;
       const d=Y-low;
       if(d>.32)return P(x*s,Y,z);
       const pad=.32/(1+(.32-d)*3.125);
       const fold=max(0,pad-d)*.236;
       return P(x*s*(1-min(.234,fold)),low+pad,z-fold)
    }
    const root=A(.165,-.065,.096);
    const hinge=lerp(A(.318,.067,-.347),A(.19+.392*cos(ar)*(1-.44*tuck),.392*sin(ar)-.053,-.226-rake*.3),open);
    const elbowX=abs(hinge[0]),elbowY=hinge[1]-h;
    const knuckle=A(elbowX+.47*cos(fore)*(1-.45*tuck-.15*reset),elbowY+.47*sin(fore)+.092+.057*lean+.114*sin(PI*air),.235-rake+.04*flex*cos(at-.33));
    const wrist=lerp(A(.32+.026*beat,.635+.027*sin(q.t*1.9)-.08*q.intro,.063),knuckle,open);
    const arm=add(lerp(root,hinge,.57),.012*s,.023,.028);
    ridge([root,arm,hinge],[.118,.092,.074],basalt,ridgeTint,spar,1.07,uY,8);
    ridge([hinge,lerp(hinge,wrist,.56),wrist],[.071,.049,.061],spar,ridgeTint,basalt,1.17,uX,9);
    ell(wrist,.079,.068,.084,ridgeTint,basalt,0,8);
    ell(hinge,.081,.079,.096,spar,basalt,0,7);
    const thumb=add(wrist,s*.021,.159-.036*glide,.149);
    ridge([wrist,add(wrist,.027*s,.108,.031),thumb],[.052,.026,0],hornRoot,chert,tip,1.16,uX,7);
    spike(hinge,add(hinge,s*.127,.036,-.208),.053,[s*.015,-.019,.008],soot,slate,chert);
    for(let i=0;i<4;i++){
       const u=i*.204+.041,p=lerp(hinge,wrist,u);
       const a=add(p,.057*s,.013,.013),b=lerp(hinge,wrist,u+.215);
       blade(add(p,-.03*s,.031,.02),a,add(b,.082*s,.062,-.074),add(b,-.016*s,.044,.025),add(p,.047*s,.077,.036),basalt,ridgeTint)
    }
    const dials=[],m=8,across=7;
    for(let i=0;i<raysAt.length;i++){
       const [x,y,z,fy,fz]=raysAt[i],frac=i/6,u=ease(.113,1.81,x),outer=1-frac;
       const angle=.618*flex*tipBeat-.24*reset-.19*tuck;
       const dist=x-1.01;
       const reach=((dist>0?1.01+dist*cos(angle):x)*(1-.127*reset*u-.35*tuck)-(q.mount?0:.082*glide*u));
       const yy=y*(1-.57*fast-.65*glide)+.325*flex*wristBeat*u+
          (.764*flex*tipBeat-.123*glide+.162*tuck+.103*lean+arch*(.55+.29*glide))*u+
          .122*flex*sin(at-1.3-.147*i)*(1-u)*sin(PI*frac);
       const flight=A(reach,yy,z-rake*(.13+.86*u)-.115*reset*u+.158*stroke*u+.047*flex*cos(at-.32*i));
       const folded=A(.14+.268*outer+.037*sin(PI*frac),fy,fz);
       const end=lerp(folded,flight,open),joint=[];
       for(let j=0;j<=m;j++){
          const v=j/m,g=sin(v*PI);
          let P0;
          if(!j)P0=wrist;
          else if(j===m)P0=end;
          else if(i===6)P0=v<=.5?lerp(wrist,hinge,2*v):lerp(hinge,end,2*v-1);
          else{
             const a=lerp(wrist,end,v),bend=sin(v*PI*1.13)*g;
             const billow=.099+.038*sin(PI*frac)+.054*flex*cos(at-1.38-v)-.046*glide;
             P0=add(a,s*g*(open*(.093*outer-.047*frac)+.112*(1-open)),
                g*billow+.047*open*bend+.078*flex*g*u*sin(at-.081-v),
                g*mix(-.058,.195*outer-.044,open)+bend*.043);
          }
          joint.push(P0)
       }
       dials.push(joint);
       const wide=i===0?.052:i===6?.023:.033-.0024*i;
       const radii=joint.map((_,j)=>wide*(1-j/m*.893)*(j===3||j===6?1.123:1));
       if(i!==6)ridge(joint,radii,spar,i?0x412833:slate,0x210f18,.92,uY,6);
       else tube(hinge,end,.032,.021,basalt,soot,0,0,7);
       if(i<6){
          const R=joint[m-1],T=lerp(R,end,1.302);
          const point=add(T,.008*s,.012,-.024);
          // Limit the last centimetres of the spur, not the skin. The
          // tip-to-tip measurement includes both horns in a level glide.
          if(!i&&q.mount)point[0]=s*min(wingspan/(2*flightSize),abs(point[0]));
          spike(lerp(R,end,.766),point,i?.012:.022,[0,.001,-.008],soot,chert,tip);
          if(!i)for(let j=2;j<=5;j+=3){
             const a=joint[j];
             spike(a,add(a,.092*s,.073,.009),.022,[.01*s,.004,-.013],spar,hornRoot,chert)
          }
       }
    }
    for(let i=0;i<6;i++){
       const a=dials[i],b=dials[i+1];
       let prev;
       const shade=.986-.266*(i/5)+.044*cos(i*7);
       for(let j=0;j<=m;j++){
          const v=j/m,last=j===m,row=[];
          for(let k=0;k<=across;k++){
             const u=k/across;
             if(!j||!k||k===across){row.push(k===across?b[j]:a[j]);continue}
             const sine=sin(PI*u),pull=(i===5?.21:.119)*pow(v,3.58)*pow(sine,.739);
             const fray=last&&((k===2&&i%2===0)||(k===5&&i===3))?.027:0;
             const point=lerp(lerp(a[j],b[j],u),wrist,pull+fray);
             const tension=sine*(sin(PI*v)*(.066+.028*flex*sin(at-1.64-1.72*v))+.024*v);
             const flutter=.018*sine*v*v*sin(q.t*4.6+1.52*i+2.3*u);
             row.push(add(point,s*(1-open)*.88*tension,tension+flutter,
                       (.42-.17*fast)*tension+.011*sin(PI*4*u)*v*v))
          }
          if(j){
             const vertex=(line,k,l)=>webPoint(line[k],k/across,l/m,shade);
             for(let k=0;k<across;k++){
                vertex(prev,k,j-1);vertex(row,k,j);vertex(row,k+1,j);
                if(j>1){vertex(prev,k,j-1);vertex(row,k+1,j);vertex(prev,k+1,j-1)}
             }
          }
          prev=row
       }
    }
    const hip=A(.088,-.199,-.392);
    quad(root,hinge,dials[6][m],hip,soot,.06,0x381527,.06)
 }
 const roomCheck=new WeakMap();
 function wingRoom(n,q){
    let state=roomCheck.get(n),t=q.t;
    if(!state||t<state.last){
       state={last:t,next:t,now:[0,0,0],to:[0,0,0],fresh:true};roomCheck.set(n,state)
    }
    if(t>=state.next){
       state.next=t+.175;
       const h=q.scale,c=cos(n.a),s=sin(n.a),p=V(n.x,n.y+h*.6,n.z),dir=V();
       // Local Y is relative to a shoulder. Limit to solid scenery, not traffic.
       function lane(x,y,z){
          dir.set(x*c+z*s,y,z*c-x*s);
          const d=dir.length()*h,r=scanRay(p,dir.normalize(),d,false);
          return r.o&&(r.o.b||r.o.terrain)?clamp((1-(r.d-1.7)/d)*1.87,0,1.17):0
       }
       for(let a=0;a<2;a++){
          const u=a?1:-1;
          state.to[a]=max(lane(u*2.04,.391,-.205),lane(u*1.851,-.12,-.325),lane(u*1.327,-.413,-.474),lane(u*1.38,.371,-.763),lane(u*.964,.71,-1.125))
       }
       p.y=n.y+h*.23;
       state.to[2]=max(lane(-1.136,-.24,-1.24),lane(-.83,.13,-1.45),lane(.796,.36,-1.249));
       if(state.fresh){state.now=state.to.slice();state.fresh=false}
    }
    for(let i=0;i<3;i++)state.now[i]=damp(state.now[i],state.to[i],state.now[i]<state.to[i]?10:4.5,t-state.last);
    state.last=t;return state.now
 }
