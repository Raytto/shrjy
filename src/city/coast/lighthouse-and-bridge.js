 function crag(x,z,y,h,s){
    const t=rng(x,z),o=tie(x,z,obj('reef',x,y+h*.5,z,10.4,h,12.8,0x747367));
    const k=clamp(h/42,.68,1.21),tilt=.065*s;
    // Basalt outcrops are rooted in one breakable block. Side slabs have
    // their own support where they actually meet a second patch of land.
    const rock=t>.45?[0x69655e,0x897b6b,0xaba08c,0xc8b494]:[0x656866,0x837f75,0xa6a18d,0xbdb391];
    for(let j=0;j<5;j++){
       const a=j/5,m=(1-.411*a),X=x+s*2.35*a,Z=z+1.46*sin(t*5+a*4);
       const w=(13.57+4.1*k)*m,d=(14.76+1.67*k)*m,Y=y+h*(a+.069);
       box(o,X,Y,Z,w,h*.369,d,rock[min(j,3)],52,t+j*.38,.07,tilt,hills);
       box(o,X,Y-.104*h,Z,w*.641,h*.39,d*.644,rock[max(0,j-1)],52,.071*j,.023,tilt,stat,2,3);
       if(j>1)box(o,X,Y+h*.128,Z,w*.917,.814,d*.914,j===4?0x76a040:rock[j-1],52,t+.19*j,.046,.06,hills)
    }
    for(let j=0;j<5;j++){
       const a=t+TAU*j/5,dx=sin(a),dz=cos(a),X=x+dx*8.07,Z=z+dz*7.97;
       const b=contact(X,Z);if(!b)continue;
       const f=rng(X,Z),H=h*(.178+.534*f),w=5.81+4.9*k;
       const p=own(b.o,obj('reef',X,b.y+H*.5,Z,w*.755,H,w*.78,rock[1]));
       box(p,X,b.y+H*.419,Z,w,H*1.23,w*.905,rock[1],52,a,.087,.134*dz,hills);
       box(p,X-dx*1.17,b.y+H*.736,Z-dz*1.14,w*.842,H*.61,w*.913,rock[2],52,a+.48,-.093,.078*dx,hills);
       if(f>.32)box(p,X-dx,b.y+H*.977,Z-dz,w*.776,1.178,w*.71,0x809e46,52,a+.285,.19,.067,hills)
    }
    for(let j=0;j<5;j++){
       const a=t+TAU*j/5,X=x+s*2+sin(a)*3.116,Z=z+cos(a)*3.24;
       box(o,X,y+h*(.992+.018*rng(j,x)),Z,5.39,1.94*k,4.92,j%2?0x56914a:0x7ca143,52,a,.092,-.16,greens)
    }
 }
 function lighthouse(x,z,h,y=.04,alt=0){
    const c=alt?jade:red,w=clamp(h*.218,4.1,6.51),ill=alt?ice:0xffdd77;
    const o=tie(x,z,obj('beacon',x,y+h*.504,z,w,h*1.06,w,c));
    if(y<.12){
       let foot=obj('caisson',x,-6.72,z,w*1.33,14.73,w*1.33,0x79878b);
       post(foot,x,-6.67,z,w*1.39,14.91,0x656c61,48);
       own(foot,o)
    }
    post(o,x,y+.62,z,w*1.25,1.42,0x434b51,48);
    for(let j=0;j<8;j++){
       let r=w*(1-j*.048);
       post(o,x,y+h*(.057+.098*(j+.5)),z,r,h*.099,j%2?white:c,5);
       if(j%2)for(let d of [-1,1])box(o,x,y+h*(.097+j*.098),z+d*r*.491,.47,.79,.142,ink,6)
    }
    post(o,x,y+.851*h,z,w*1.02,.42,ink,4);
    post(o,x,y+.907*h,z,w*.58,h*.097,ill,7);
    for(let j=0;j<9;j++){
       const a=j*TAU/9;
       box(o,x+sin(a)*w*.492,y+.894*h,z+cos(a)*w*.492,.085,.094*h,.085,ink,4,a);
       box(o,x+sin(a)*w*.466,y+.933*h,z+cos(a)*w*.466,w*.35,.09,.11,ink,4,a)
    }
    post(o,x,y+.971*h,z,w*.861,.47,c,5);post(o,x,y+.992*h,z,w*.6,.71,c,5);
    post(o,x,y+h+.59,z,.21,1.4,ink);post(o,x,y+h+1.36,z,.43,.51,white,7);
    beacons.push({o,x,z,w,y:y+.911*h,c:ill})
 }

 const signs=[
   ['南 湾 港','NANWAN  •  HARBOR','#103851','#ffb535'],
   ['海风之门','N A N W A N   ／   B A Y','#006473','#93ffff'],
   ['白帆大桥','JINJIANG   /   ESTUARY','#147684','#f5e288'],
   ['环湾大道','COASTAL   DRIVE','#116452','#fff6dd'],
   ['飞行俱乐部','09   /   NANWAN  AIR   /   27','#2d435d','#feac42'],
   ['直行入海','A M P H I B I O U S','#bf4c26','#fff6bf'],
   ['落日沙滩','S U N S E T    B E A C H','#b95935','#ffdfa4'],
   ['潮汐之眼','T I D E    •    W H E E L','#306298','#aef2ff']
 ];
 function skin(id,g){
    const item=signs[id-479];if(!item)return false;
    const [title,sub,c,accent]=item;
    g.save();g.fillStyle=c;g.fillRect(0,0,512,512);
    g.strokeStyle=accent;g.lineWidth=7;g.strokeRect(9,14,494,484);
    g.save();g.translate(69,241);g.scale(1,2.2);
    g.beginPath();g.arc(0,-8,28,PI,TAU);g.fillStyle=accent;g.fill();
    for(let j=0;j<3;j++){
       g.beginPath();g.moveTo(-33,1+j*15);g.bezierCurveTo(-7,-16+j*15,7,12+j*15,33,-3+j*15);
       g.lineWidth=5.3;g.strokeStyle=j===0?'#fbfff1':accent;g.stroke()
    }g.restore();
    g.fillStyle='#feffff';g.textAlign='center';g.textBaseline='middle';
    g.save();g.translate(302,212);g.scale(1,2.44);g.font='900 81px "Microsoft YaHei",sans-serif';g.fillText(title,0,0,362);g.restore();
    g.save();g.translate(302,383);g.scale(1,2.05);g.fillStyle=accent;g.font='900 31px Arial,sans-serif';g.fillText(sub,0,0,362);g.restore();
    g.restore();return true
 }
 function antenna(x,z,h,y=0,c=red){
    const p=tie(x,z,obj('tower',x,y+h*.5,z,.67,h,.67,c));
    for(let i=0;i<7;i++)post(p,x,y+h*(i+.5)/7,z,1-i*.119,h/7+.06,i%2?white:c);
    for(let i of [-1,1])beam(p,x+i*2.2,y,z,x,y+h*.48,z,.132,steel);
    post(p,x,y+h+.21,z,.53,.54,0xff5838,7);return p
 }
 function streetLamp(x,z,i){
    const p=obj('pole',x,3.05,z,.29,6.1,.29,steel);
    post(p,x,3.05,z,.17,6.16,ink);post(p,x,.55,z,.35,1.1,steel);
    box(p,x,5.91,z,.74,.23,.74,navy,4);
    box(p,x,5.78,z,.681,.102,.681,0xffeaac,7);
    if(i%2===0){
       box(p,x-.56,4.02,z,1.09,2.29,.093,i%4?jade:red);
       box(p,x-.56,4.86,z+.058,.9,.055,.08,white);
       box(p,x-.56,3.2,z-.058,.91,.055,.08,white);
       box(p,x-.56,4.06,z,.62,.68,.16,sun,4,0,0,.83)
    }
    lamps.push({o:p,x,y:5.726,z})
 }
 function banner(x,z,id,a=PI,w=6.6,h=2.05,height=4.04,parent=null){
    const p=own(parent,obj('board',x,height/2,z,.28,height,.28,ink));
    post(p,x,height*.5,z,.166,height,steel);
    box(p,x,height-.92,z,.325,.57,.32,white,4);
    plaque(p,x,height,z,w,h,id,a,true);
    return p
 }
 function portal(){
    // Two offset white arcs frame the view from the avenue. Clear height at the centre is over 14 m.
    let X=-532.71,z=Y(-70.6);
    for(let s of [-1,1]){
       const x=X+s*31.74;
       const base=obj('pylon',x,6,z,1.68,12.14,4.16,white);
       box(base,x,.54,z,2.63,1.08,5.2,ink,48);
       for(let t of [-1,1]){
          const Z=z+t*1.88;
          beam(base,x,.84,Z,x+s*1.6,22,Z,.697,white);
          beam(base,x+s*1.6,22,Z,X+s*10.17,16.8,Z+1.3,.464,white);
          beam(base,x+.26*s,.94,Z,x-s*6.44,13.8,Z+.95,.436,jade);
          for(let k=0;k<=9;k++){
            const a=k/10,u=x-s*6.52*a,v=x+s*1.6-s*23.12*a;
            beam(base,u,2.13+12.21*a,Z+a*.94,v,21.81-5.1*a,Z+a*1.3,.116,k%2?white:0xe7ad67)
          }
       }
       box(base,x+s*1.6,21.96,z,.78,.89,4.24,red,7);
       for(let j=0;j<11;j++){
         const a=j/11,b=a+1/11,y=r=>1.08+13.6*sqrt(r*(2-r)),x0=x-s*31.71*a,x1=x-s*31.71*b;
         beam(base,x0,y(a),z,x1,y(b),z,4.82,white,48,1.04);
         beam(base,x0,y(a)-.54,z-2.09,x1,y(b)-.54,z-2.09,.22,ice,7,.21);
         if(j%2)beam(base,x0,y(a)+.39,z,x0,22.17-5.91*a,z,.125,white)
       }
    }
    const o=obj('trim',X,15.7,z,18.32,4.19,4.85,navy);
    box(o,X,15.71,z,18.68,3.79,5.51,ink,4);
    for(let s of [-1,1]){
       plaque(o,X,15.77,z+s*2.83,18.13,4.07,480,s>0?0:PI);
       box(o,X,13.68,z+s*2.62,17.22,.16,.16,0x91fbff,7)
    }
 }
 function bridge(){
    const q={name:'白帆大桥',id:'estuary',kind:'bridge',width:16.12,lanes:4,piers:false,pts:crossPts};
    buildViaduct(q);
    const roadAt=x=>{for(let j=1;j<crossPts.length;j++){
       const [X,z,h]=crossPts[j],[A,Z,H]=crossPts[j-1];if(x>=A&&x<=X)return H+(x-A)/(X-A)*(h-H)
    }return 0};
    const z=1819;
    for(let x of [-1098,-1053,-1010,-957,-919,-790,-749,-712,-681]){
       const y=roadAt(x)-.83;
       for(let s of [-1,1]){
          let Z=z+s*5.92;
          if(ranStep(x,Z)===2&&x> -809||isRiver(x,Z))continue;
          const owner=solid('girder',x,y*.5,Z,1.82,y+.11,1.9,0xc2c7c4,48);
          box(owner,x,y-.49,Z,3.3,.885,3.46,0x819a96,4);
          box(owner,x,y-.96,Z,2.86,.184,2.87,jade,4)
       }
    }
    // A cable-supported span leaves the navigation channel open.
    for(let x of [-919,-790])for(let s of [-1,1]){
       const Z=z+8.42*s;
       const o=obj('pylon',x,23.3,Z,2.11,47.74,2.12,white);
       box(o,x,4.15,Z,3.74,8.31,3.42,steel,48);
       beam(o,x,4.03,Z,x,47.5,z+s*1.02,1.22,white,48,2.45);
       beam(o,x,4.03,Z,x,47.5,z+s*1.02,.14,0xffe7ae,7,2.57);
       box(o,x,47.5,z+s,2.96,1.81,2.03,red,4);
       box(o,x,48.6,z+s,.86,.45,.87,white,7);
       for(let k=1;k<=8;k++)for(let side of [-1,1]){
         const end=x+side*(6.9+6.9*k),H=28+k*2.23;
         beam(o,x,H,z+s*(8.42-7.4*(H-4.03)/43.47),end,roadAt(end)+.31,z+s*7.84,.091,k%4===0?0xffc179:white,4)
       }
    }
    banner(-1160,1806.6,481,HPI,5.6,1.71,3.35);
    banner(-623,1832,481,HPI,5.6,1.71,3.35)
 }
