  function lookOut(){
    const b=site('锦江绿道 · 竹影亭',...P(1307,306),22.31,22.31,10.88,1,0,'park'),
      roof=0x2b5050,shade=0x345453,cedar=0x825234,dark=0x503627,gold=0xd9b471,
      rise=r=>5.813+3.853*(1-r/9.746)**2+.222*max(0,r-8.814);
    for(let j=0;j<8;j++){
      const angle=j*TAU/8,ax=sin(angle),az=cos(angle),
        edge=angle+PI/8,cx=sin(edge),cz=cos(edge),R=8.44;
      const o=blockAt(b,0,'core',cx*R,2.553,cz*R,.432,5.102,.432,cedar,51,edge);
      band(b,o,cx*R,.267,cz*R,.794,.548,.796,0xb5a895,48,edge);
      for(let k of [0,1,2]){
        const r=R+.27*k;
        band(b,o,cx*r,4.332+.355*k,cz*r,1.142+.523*k,.385,1.137+.616*k,k%2?0x617e6f:dark,51,edge)
      }
      band(b,o,cx*R,.604,cz*R,.48,.127,.48,gold,5,edge);
      const fr=blockAt(b,0,'trim',ax*7.792,4.796,az*7.792,6.481,.574,.816,cedar,51,angle);
      band(b,fr,ax*7.78,4.586,az*7.78,6.528,.103,.857,gold,5,angle);
      const A=[-az+ax*8.942,ax+az*8.942],E=[az+ax*8.942,-ax+az*8.942],e=TianfuSky.ribbonSide(b,A,E);
      for(let k of sides){
        e.trim(fr,k*2.719,4.752,.13,.08,1.945,.08,dark,4);
        e.trim(fr,k*2.719,3.816,.13,.747,.193,.723,0x864623,51);
        e.light(fr,k*2.719,3.435,.13,.639,.637,.619,0xffe4a8,0xffaa49);
        e.trim(fr,k*2.719,3.043,.13,.736,.135,.71,dark,51);
        e.trim(fr,k*2.719,2.788,.13,.091,.406,.093,0xb24123,4)
      }
      const roofPart=blockAt(b,0,'trim',ax*6.258,6.231,az*6.258,4.139,.365,6.363,shade,49,angle);
      for(let k=0;k<9;k++){
        const a=9.83*k/9,t=9.83*(k+1)/9,r=(a+t)*.5,y=(rise(a)+rise(t))*.5,
          A=atan2(rise(a)-rise(t),t-a),D=hypot(rise(a)-rise(t),t-a);
        band(b,roofPart,ax*r,y,az*r,t*.841+.137,.366,D+.084,j%2?roof:shade,49,angle,A,0,2,.491)
      }
      band(b,roofPart,ax*9.847,5.956,az*9.847,8.258,.298,.326,dark,51,angle);
      band(b,roofPart,ax*9.922,6.096,az*9.922,8.292,.091,.326,gold,5,angle);
      for(let k=0;k<5;k++){
        const u=k*1.966,v=(k+1)*1.966,r=(u+v)*.5/cos(PI/8),y=.295+(rise(u)+rise(v))*.5,
          D=(v-u)/cos(PI/8),dy=rise(u)-rise(v);
        band(b,roofPart,cx*r,y,cz*r,.34,.277,hypot(D,dy)+.13,0x244448,49,edge,atan2(dy,D))
      }
      if(j%2===1){
        areaBench(b,ax*6.414,az*6.414,angle+PI,'竹影亭 · 长椅');
        band(b,fr,ax*7.823,.939,az*7.823,6.237,.151,.201,cedar,51,angle);
        for(let n=-2;n<=2;n++)band(b,fr,ax*7.823+n*az*1.131,.418,az*7.823-n*ax*1.131,.135,.864,.135,dark,51,angle)
      }
    }
    const cap=blockAt(b,0,'trim',0,9.855,0,1.783,.734,1.783,shade,49,PI/8);
    band(b,cap,0,10.375,0,1.133,.408,1.133,gold,5,PI/8);
    band(b,cap,0,10.844,0,.632,.584,.632,shade,49,PI/8);
    for(let k of sides){
      const sign=streetSide(b,k>0?0:2,b.w,15.942);
      frontSign(b,sign,0,0,4.612,.373,4.649,1.412,4)
    }
    return b
  }
  function trellis(x,z,a,k){
    const w=21.283,d=10.117,wood=0x826044,top=0x574531,leaf=0x557535;
    const b=site('锦江绿道 · 竹廊 '+k,...P(x,z),w,d,4.697,1,a,'park');
    const f=streetSide(b,0,w,0);
    for(let s of sides){
      const o=f.put(0,'trim',0,3.846,4.186*s,w,.468,.683,wood,51,5);
      f.trim(o,0,3.536,4.186*s,w-.167,.163,.488,top,51);
      f.light(o,0,3.524,3.943*s,w-1.257,.074,.069,0xffe3bd,0xffcb79);
      for(let j of [-1,0,1])squarePillar(b,f,0,j*8.581,s*4.242,0,3.75,.358,wood);
      for(let j of sides)areaBench(b,j*4.371,s*3.957,s>0?PI:0,'锦江绿道 · 竹廊木椅');
      for(let j of [-1,0,1]){
        f.trim(o,j*7.102,4.493,4.453*s,6.957,.516,1.214,k+j===2?0x678c36:leaf,52);
        f.trim(o,j*7.11+.372,4.23,5.018*s,.976,1.038,.541,0x74a342,52)
      }
    }
    for(let j=-7;j<=7;j++)blockAt(b,0,'trim',j*1.442,4.229,0,.362,.322,10.798,wood,51,0,1,4)
  }
  function park(){
    lookOut();
    trellis(1281,334,.178,1);
    trellis(1363.274,345.017,-.292,2);
    trellis(1181,355,.678,3)
  }
  // Keep the centre of the player's construction plot and its approach open.
  const extraClear=surveyStrips([
    [[1274,793],[1306,793]],[[1300.12,410.27],[1314.56,428.59]],
    [[1307,287],[1307,320]],[[1208,334],[1206,354]],
    [[1084,825],[1096,846]],[[1172,661],[1182,672]]
  ],5.37);
  function openSpace(){
    const plots=parcels.filter(o=>o.x>gx(52,918)&&o.x<gx(52,1502)&&o.z>gz(52,247)&&o.z<gz(52,974));
    return (X,Z,R,h=6.387)=>{
      const [x,z]=P(X,Z),b={x,z,w:2*R,d:2*R,rot:0,co:1,si:0};
      if(FlightPark.clearway(x,z,R))return false;
      if(X<965.1||X>1407||Z<287||Z>929.85)return false;
      if(X>1356&&Z>375&&Z<461||X>1377&&Z>470&&Z<700)return false;
      if(plots.some(o=>!boxesClear(b,o,1.681))||walksClear.some(o=>!boxesClear(b,o,.387))||
         extraClear.some(o=>!boxesClear(b,o,.684)))return false;
      return available(x,z,R,h)
    }
  }
  function streetPoint(X,Z,a){
    const [x,z]=P(X,Z),co=cos(a),si=sin(a);
    const position=(u,v)=>[x+u*co+v*si,z+v*co-u*si];
    const base=(t,y,w,h,d,c,tex)=>piece(null,t,x,y,z,w,h,d,c,tex,0,a);
    function trim(o,u,y,v,w,h,d,c,t=4){
      const [p,q]=position(u,v);form(o,p,y,q,w,h,d,c,t,a)
    }
    return {base,trim}
  }
  function flowerBed(x,z,a,col){
    const {base,trim}=streetPoint(x,z,a);
    const o=base('bench',.264,4.635,.534,1.284,0xb9ad95,48);
    o.flowerBase=true;trim(o,0,.524,0,4.816,.148,1.473,0x6d5241,51);
    trim(o,0,.822,0,4.537,.591,1.197,0x547339,52);
    for(let k=0;k<4;k++)trim(o,(k-1.5)*1.119,1.143+(k%2)*.048,.042,.986,.286,.868,k%3?col:0x82a449,52)
  }
  function lantern(x,z,a,short=false){
    const {base,trim}=streetPoint(x,z,a),h=short?.73:3.435,pole=0x33433f;
    const o=base('lamp',h*.5,.135,h,.135,pole,4);
    trim(o,0,.212,0,.327,.432,.327,0x676655,48);
    trim(o,0,h+.038,0,.469,.187,.473,pole);
    trim(o,0,h+.394,0,.407,.556,.407,0xffde9f,7);
    trim(o,0,h+.711,0,.636,.129,.636,pole);
    trim(o,0,h+.808,0,.382,.089,.382,0x3f5350)
  }
  function bench(x,z,a){
    const {base,trim}=streetPoint(x,z,a),o=base('bench',.422,2.271,.165,.671,0xb6844f,51);
    for(let s of sides)trim(o,s*.897,.176,0,.191,.351,.644,iron);
    trim(o,0,.748,-.278,2.282,.496,.126,0x96573e,51);
    trim(o,0,.989,-.246,2.31,.108,.193,0xc18a57,51);
    if(typeof addOutdoorSeat==='function')addOutdoorSeat(o,a,'竹岛 · 路边长椅',0)
  }
  function lineSpots(line,pitch,offset,fn,start=0){
    let n=0;
    for(let k=1;k<line.length;k++){
      const [x,z]=line[k-1],[u,v]=line[k],L=hypot(u-x,v-z),
        dx=(u-x)/L,dz=(v-z)/L,r=atan2(-dz,dx);
      for(let j=start;j<L;j+=pitch){
        if(fn(x+j*dx-offset*dz,z+j*dz+offset*dx,r,n++)===false)return
      }
      start=(start-L)%pitch;if(start<0)start+=pitch
    }
  }
  function walksides(budgetStat,ok){
    const space=()=>stat.mesh.count<budgetStat-16;
    for(const [x,z,w,a,k] of [
      [1214,342,3.214,1.483,355],[1247,324,3.311,.421,450],
      [1355,321,3.545,.298,355],[1272,298,3.926,.128,96],
      [1037.11,549.59,3.661,.159,355],[1221,401,3.218,1.172,450],
      [987,571,3.09,1.641,355],[1252,387,3.711,.512,450]
    ])if(space()&&ok(x,z,w*.6))kioskSign(52,x,z,w,a,k);
    const colors=[0x8d394b,0xc57a9a,0x9d534b,0xd9a84c];
    for(let [k,x,z,a] of arches)for(let s of sides)for(let j=0;j<3;j++){
      const dist=s*(9.583+j*3.987),X=x+dist*cos(a),Z=z-dist*sin(a);
      if(ok(X,Z,2.573)&&space())flowerBed(X,Z,a,colors[k%4])
    }
    for(let [,x,z,w,d,r] of corners)for(let s of sides)for(let k of [0,1,2]){
      const L=s*w*(.476-.11*k)/scale,q=d*.5/scale+4.896,X=x+L*cos(r)+q*sin(r),Z=z-L*sin(r)+q*cos(r);
      if(ok(X,Z,2.353)&&space())flowerBed(X,Z,r,colors[(k+1)%4])
    }
    for(let s of sides){
      for(let i=0;i<3;i++){
        const u=s*(9.84+i*4.217),v=14.116,X=1300.12+u*cos(.667)+v*sin(.667),Z=410.27-u*sin(.667)+v*cos(.667);
        if(ok(X,Z,2.468)&&space())flowerBed(X,Z,.667,0xab4859)
      }
    }
    for(let [j,line] of walks.entries()){
      lineSpots(line,j<2?13.56:27.711,j%2?4.097:-4.097,(x,z,a,i)=>{
        if(!space())return false;
        if((i+j)%3===1){
          if(ok(x,z,1.531))bench(x,z,a+(j%2?PI:0))
        }else if(ok(x,z,.84))lantern(x,z,a,j>1)
      },6.979)
    }
    for(let line of paths){
      lineSpots(line,23.929,6.734,(x,z,a)=>{
        if(!space())return false;
        if(ok(x,z,.979))lantern(x,z,a)
      },11.433)
    }
  }
