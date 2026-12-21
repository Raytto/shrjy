// A public riverside walk extending from Tianfu 5th Street to the flag court.
// The stage and the tilted lip are generated from the same elliptical contour.
Object.assign(civicSigns,{
 377:['天 府 音 乐 厅','TIANFU   CONCERT   HALL','#59493b','#ffe9b6'],
 378:['软 件 园   E 区','TIANFU  SOFTWARE  PARK','#234663','#fff7cf'],
 379:['旗 阵 广 场','FLAG  SQUARE','#203e54','#faf4d9'],
 380:['天 府 五 街','TIANFU  5TH  STREET','#0f7986','#ffffff']
});
plantYard(27,946,795,1320,1123,({rect,path,circle,pavers,box,radar})=>{
 const cream='#c6c3b7',stone='#acaca2',lines='#918c81';
 path(stone,64,[1010,979],[1011,854],[1109,847]);
 path(cream,53,[1010,986],[1011,854],[1110,842]);
 path(stone,29,[1010,967],[1010,861],[1098,848]);
 path('#d2cbbb',30,[1042,923],[1044,882],[1088,856]);
 path('#c8c2b0',22,[1045,1011],[1073,963],[1105,926],[1137,883],[1208,853]);
 path('#d3cbbf',9,[1100,935],[1129,928],[1179,895],[1248,850],[1302,829]);
 path('#b1aea3',19,[1033,845],[1090,833],[1141,811],[1221,801],[1315,800]);
 path('#aeb7a5',16,[975,800],[974,974],[966,1052],[977,1118]);
 path(cream,8,[972,791],[972,906],[968,1052],[973,1111]);
 path('#93918a',9.7,[1043,944],[1056,944],[1079,946],[1103,932],[1131,912]);
 path('#ded5c4',8.8,[1043,944],[1056,944],[1079,946],[1103,932],[1131,912]);
 for(let i=0;i<6;i++)path(i%2?'#a1a39f':'#e0d9c7',.64,[980+i*10,1004],[980+i*10,1044]);
 circle(1041,888,30,24,'#c3bfb4',.77);
 circle(1041,888,26,22,'#918e86',.77,1.8);
 circle(1041,888,23,18,'#d7d1c4',.77);
 circle(1080,946,34.8,32.2,'#afa99a',.25);
 circle(1080,946,32.8,30.5,'#e2ded4',.25);
 circle(1080,946,29,26,'#b9afa4',.25);
 circle(1080,946,21,17.4,'#dbd0b9',.25);
 rect(978,1022,1037,1082,cream);
 circle(1007,1077,29.9,22.1,cream);
 circle(1008,1073,25,19,'#9c9487',0,1.6);
 circle(1008,1073,22.5,16.8,'#d9d0bd');
 circle(1008,1073,10.8,8.3,stone);
 circle(1008,1073,9.1,6.8,'#b49569',0,.97);
 if(!radar){
  pavers(979,1050,1036,1085,lines,3.96);
  for(let j=0;j<11;j++){
    const a=j*PI*2/11;path(lines,.53,[1008+8*sin(a),1073+6*cos(a)],[1008+25*sin(a),1073+18*cos(a)]);
  }
  for(let j=0;j<6;j++)box(1064+j*4,906-j*3.3,2.72,12.4,j%2?'#a69f91':'#dccbb2',.73)
 }
});
const welcomeFlags=[];
function flyBanners(){
 if(!welcomeFlags.length)return;
 const c=camera.position,lead=welcomeFlags[0];
 if(abs(c.x-lead.X)>630||abs(c.z-lead.Z)>630||c.y>429)return;
 const d=hypot(c.x-lead.X,c.z-lead.Z,c.y);
 const m=d<136?9:d<274?6:3;
 const wind=sim*3.61;
 for(let a of welcomeFlags){
    const {X,Z,h,o,j,palette}=a;if(o.dead||o.falling)continue;
    const k=X*.381+Z*.185,dir=-.341+.231*sin(sim*.471+k*.41);
    let x=X,z=Z,y=h-.67;
    for(let i=0;i<m;i++){
      const f=(i+1)/m;
      const t=k+f*5.834-wind,angle=dir+.565*sin(t)+.237*sin(1.373*t+.87);
      const L=1.836/m,dx=L*cos(angle),dz=-L*sin(angle);
      const Y=h-.67-f*(.168+.088*cos(wind*.628+2.41*k))+.065*f*sin(1.74*t);
      const a=atan2(Y-y,L),u=hypot(L,Y-y)+.027;
      if(j%3!==1||d>149){
        dyn.add(trs(m1,x+dx*.5,(y+Y)*.5,z+dz*.5,u,1.124,.042,angle,0,a),palette[floor(i*3/m)],4)
      }else for(let n=0;n<3;n++){
         dyn.add(trs(m1,x+dx*.5,(y+Y)*.5+.373*(1-n),z+dz*.5,u,.381,.037,angle,0,a),palette[n],4)
      }
      x+=dx;z+=dz;y=Y
    }
 }
}
function riversideTheatre(){
 welcomeFlags.length=0;
 const [x,z]=gp(27,1080,946),b=site('天府音乐厅',x,z,43.1,39.3,9.43,1,.305,'amphi');
 const S=36,ivory=0xfbf8ec,taupe=0xc1baa9;
 // Coordinates in the ellipse tangent frame, offset towards the south side.
 const point=(a,r,y)=>[sin(a)*(r+1.62),y,cos(a)*r];
 const arc=(a,r,da)=>TianfuSky.ribbonSide(b,...[-1,1].map(s=>{const p=point(a+s*da*.5,r,0);return [p[0],p[2]]}));
 for(let j=0;j<S;j++){
   const a=(j+.5)*TAU/S,k=.5+.5*cos(a-.49),da=TAU/S;
   const outer=r=>max(3.668,4.92+2.832*cos(r-.49)+.712*sin(2*r-.48));
   const inner=r=>8.59+2.774*cos(r-.49)+1.015*sin(2*r);
   const foot=arc(a,19.53,da),h=outer(a),w=foot.len;
   const passage=j===9||j===10||j===11||j===23||j===24||j===25;
   const low=passage?3.16:0,tall=h-low;
   const p=foot.put(0,'wall',0,low+tall*.48,-.231,w+.032,tall*.96,.43,taupe,364,.44,.64);
   foot.trim(p,0,low+tall*.505,.057,w+.056,tall*.92,.121,ivory);
   if(!passage)foot.trim(p,0,.213,.108,w+.042,.38,.187,0xa9aaa2);
   else{
     foot.trim(p,0,3.179,.031,w+.066,.204,1.294,0x473f39);
     foot.light(p,0,3.05,.493,w+.071,.118,.158,ivory,0xffbb64);
     if(j===24||j===10)foot.board(0,0,3.971,.46,5.74,1.176,377,0x363a44);
   }
   foot.light(p,0,h*.966,.133,w+.049,.116,.173,ivory,0xffd592);
   const left=a-da/2,right=a+da/2;
   const hood=(t,r)=>point(t,19.84-(4.16+2.964*(1+cos(t+.198)))*r,mix(outer(t),inner(t),sin(r*1.51))+.56*sin(r*PI));
   // Two curved skins followed by a thin illuminated rim.
   for(let n=0;n<3;n++){
      const A=hood(left,n/3),B=hood(left,(n+1)/3),C=hood(right,(n+1)/3),D=hood(right,n/3);
      triPanel(b,p,D,B,A,ivory,4);triPanel(b,p,C,B,D,ivory,4);
      for(const q of [A,B,C,D])q[1]-=.359;
      triPanel(b,p,A,B,D,0xd9dddc,4);triPanel(b,p,D,B,C,0xd7d8d7,4);
      if(n===0){const q=A.slice(),r=D.slice(); q[1]=r[1]=h*.876; triPanel(b,p,A,D,r,ivory,4);triPanel(b,p,A,r,q,ivory,4)}
      if(n===2){
        const T=B.slice(),U=C.slice();T[1]+=.381;U[1]+=.381;
        triPanel(b,p,B,T,U,0xffedd2,7);triPanel(b,p,B,U,C,0xffe7b7,7)
      }
   }
   if(cos(a-.06)>.095&&!passage){
     for(let i=0;i<10;i++){
        const r=7.51+i*.869,h=.223+.291*i,step=arc(a,r,da);
        const o=step.put(0,'trim',0,h*.5,0,step.len+.19,h,.853,0xb7afa0,48);
        step.trim(o,0,h+.036,0,step.len+.172,.068,.867,[4,12,23,31].includes(j)?0xe6e4dc:0xe2c38c,51);
        if(i%3===2)step.light(o,0,h-.029,-.43,step.len-.073,.051,.04,0xffebbd,0xffba64)
     }
     if(j%3===1){
       const [x,r]=foot.pt(0,-2.568);
       blockAt(b,0,'core',x,(h+1.425)*.5,r,.454,h+1.425,.454,0xb6bec1,4,0,1,1,1,pillars)
     }
   }else if(!passage&&(sin(a)<-.35||sin(a)>.945)){
     const h=3.208,d=arc(a,16.41,da);
     d.put(0,'core',0,h*.5,0,d.len+.107,h,.684,0xc5c8c6,49);
   }
 }
 // Low stage and illuminated board at the open north end.
 const stage=blockAt(b,0,'trim',0,.138,-4.578,12.98,.276,5.464,0xb0845c,51,0,3,1);
 for(const s of [-1,1]){
   band(b,stage,s*6.14,.278,-4.578,.235,.036,5.32,0xffd597,7);
   const o=blockAt(b,0,'core',s*5.1,2.315,-7.33,.285,4.63,.278,0x493e34,4);
   for(let k=0;k<5;k++)band(b,o,s*(5.672+k*.529),1.39+.231*k,-7.344,.174,2.58+.462*k,.212,0x938675,49)
 }
 localSign(b,0,3.782,-7.183,10.511,1.87,377);
 for(let j=-5;j<=5;j++){
   const y=2.97+.66*(1+cos(j*2.08))+.351*(1+sin(j*.8));
   const o=blockAt(b,0,'core',j*1.01,2.879+y/2,-7.807,.546,y,.514,0xc5beb5,49,0,1,1,1,pillars);
   band(b,o,j*1.01,2.946+y,-7.807,.559,.058,.538,0xffdfb4,7)
 }
 kioskSign(27,1056,928,6.23,-1.54,377);
 kioskSign(27,982,1014,7.838,-.62,350);
 kioskSign(27,1005,1057,6.33,PI,379);
 const [cx,cz]=gp(27,1008,1068);
 for(let j=0;j<24;j++){
   const a=(j-11.5)*.1446,h=8.06+(j===11||j===12?1.25:0);
   const X=cx+19.268*sin(a),Z=cz+16.33*cos(a);
   const o=piece(null,'pole',X,h*.5,Z,.127,h,.127,0xd9dbda,4,0,0,1,1,1,pillars);
   form(o,X,.281,Z,.514,.566,.514,0x77766f,48);
   form(o,X,h+.053,Z,.161,.135,.164,0xffd49b,7);
   const rule=[[0x284e91,0xe9e8da,0xb43439],[0xc14039,0xf7f2e9,0xb83b2b],[0x27886b,0xf5f0ce,0xd98441],[0xc33828,0xf9b740,0xaf2421],[0x426ea6,0xfac648,0x215684],[0xeeeada,0x356ba3,0xf7f2e3]];
   welcomeFlags.push({o,X,Z,h,j,palette:rule[j%6]});
   const pole=0x81786a;
   for(const y of [h-.164,h-1.187])form(o,X,y,Z,.136,.097,.135,pole,4);
   form(o,X,.634,Z,.232,.223,.228,0xb6a57e,5,0,0,0,1,1,1,pillars);
   form(o,X,.057,Z,.964,.143,.966,0xaaa393,48);
   form(o,X,.37,Z-.322,.296,.388,.12,0x696358,5);
   form(o,X,.543,Z-.346,.241,.062,.084,0xffdd8c,7);
 }
 for(const args of [[981,1003,1036,1004,8.44,.955,17],[981,1013,1002,1013,7.874,.845,3],[1013,1013,1035,1013,7.573,.922,6],[979,946,978,1018,7.433,1.29,16],[1076,899,1108,876,7.713,.966,14],[963,809,964,1004,8.82,1,2],[1039,1071,1119,953,6.7,.85,3],[1118,950,1279,839,6.3,.8,6],[1055,1008,1061,976,5.5,.892,8],[1121,888,1168,871,7.04,.786,9],[997,1112,978,1091,7,.67,3],[1059,894,1103,877,8,.649,17]])stripTrees(27,...args)
}

// West frontage. The light precast panels at the road are punctured with long,
// staggered slots. Courtyard elevations switch to continuous darker glazing.
function steppedSkin(g){
  g.clearRect(0,0,512,512);
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  rect(0,0,512,512,'#dbdfe0');
  const W=51.2,H=102.4;
  for(let i=0;i<10;i++)for(let j=0;j<5;j++){
    let X=i*W,Y=j*H,rand=floor(abs(1000*sin(i*12.741+j*12.58+808)))%17;
    rect(X,Y,1.656,H,'#a0a7a9');rect(X+1,Y,1.13,H,'#f7f6f1');rect(X,Y,W,1.852,'#b5b7bf');
    if((i+j)%9===0)continue;
    const h=rand%3!==1?.721*H:.361*H,x=X+(i%3===0?.163:.294)*W,w=(rand%3===1?.575:.439)*W,y=Y+H*.162;
    rect(x-2,y-1,w+4,h+2,'#646c74');
    rect(x+1,y+2,w-2,h-4,'#22344b');
    g.clearRect(x+1,y+2,w-2,h-4);
    const G=g.createLinearGradient(x,y,x,y+h);G.addColorStop(0,'#547487');G.addColorStop(1,'#152937');g.globalAlpha=.696;
    rect(x+1,y+2,w-2,h-4,G);g.globalAlpha=1;
    rect(x-3,y-1,2.86,h+2,'#d7d7d4');rect(x-4,y+h,w+6,2.24,'#f9f5ed');
    if(h>H*.48)rect(x+1,y+h*.692,w-2,3.22,'#273842');
    if(rand===8||rand===2||rand===3)rect(x+1,y+2,w-2,h*.36,'#c7d6e241')
  }
}
Object.assign(civicSigns,{
 382:['桂 溪 广 场','GUIXI   PLAZA','#2a414c','#faf5da'],
 383:['天府绿道运动场','GREENWAY SPORTS','#1e5345','#fffae6'],
 384:['锦 江 公 寓','R I V E R    H O U S E','#636762','#fbf3dc']
});
function rowWing(id,x,z,X,Z,depth,H,title,opt){
 const a=gp(id,x,z),u=gp(id,X,Z),dx=u[0]-a[0],dz=u[1]-a[1];
 return pavilion(mix(a[0],u[0],.5),mix(a[1],u[1],.5),hypot(dx,dz),depth,H,title,{...opt,rot:-atan2(dz,dx)})
}
function arcadeWing(id,x,z,X,Z,d,h,title,tint=0x2f4868,fy=10,H=13){
 const a=gp(id,x,z),u=gp(id,X,Z),dx=u[0]-a[0],dz=u[1]-a[1],L=hypot(dx,dz);
 const b=site(title,mix(a[0],u[0],.5),mix(a[1],u[1],.5),L,d,h,1,-atan2(dz,dx),'span');
 const n=max(1,round(L/10));
 for(const side of [-1,1]){
    const o=blockAt(b,0,'core',side*(L*.5-1.063),h*.5,0,1.268,h,d,0xc5c5c0,4);
    band(b,o,side*(L*.5-1.063),fy-.165,0,1.507,.372,d+.413,0x586672,4);
    for(let j=0;j<n;j++){
       const Y=(h+fy)*.5,dz=side*(d*.5-.09),w=L/n,x=(j+.5-n/2)*w;
       const a=blockAt(b,0,'wall',x,Y,dz,w+.014,h-fy,.31,0xe6edef,184,0,w/12,H/4);
       band(b,a,x,Y,side*(d*.5+.082),.227,h-fy,.241,tint,4);
       band(b,a,x,fy-.232,dz,w+.052,.514,.656,tint,4);
       band(b,a,x,h-.031,dz,w+.094,.324,.552,0xb3bdc2,4);
       tintRibbon(b,a,x,fy-.39,side*(d*.5+.249),w+.024,.081,.092,0,0xffedcc,0xffc16c)
    }
 }
 horizontalSlab(b,0,fy-.153,L,d,0xe0decf,48,9,.312);
 horizontalSlab(b,0,h-.123,L,d,0xacb6ba,48,9,.248);return b
}
plantYard(27,479,135,885,1031,({rect,path,circle,box,pavers,g,v,r,radar})=>{
 const road='#737878',walk='#c9c7b9',tile='#b6b4a9',grass='#77905b';
 rect(509,146,822,309,tile);rect(612,156,774,288,grass);
 path(walk,15,[609,136],[612,295],[810,301],[803,147],[626,149]);
 path(road,8,[611,121],[612,294],[801,294],[808,225],[807,187],[780,151],[517,154],[510,286],[612,294]);
 rect(682,193,735,249,'#abb894');
 path(walk,7,[543,247],[684,239],[710,228],[824,232]);
 path(walk,15,[823,168],[830,718],[834,977]);
 rect(703,355,814,591,'#b0b5ac');rect(707,641,820,991,tile);
 if(!radar)pavers(706,638,820,988,'#797e763d',6.3);
 path(walk,27,[513,614],[704,614],[839,608]);
 path(road,12,[488,604],[623,619],[690,617],[815,610],[856,610]);
 path(road,9,[692,609],[691,484],[690,376],[709,343],[795,334],[815,479],[810,515],[821,610],[824,738],[827,1002],[707,1006],[701,623]);
 path(walk,9,[691,482],[735,417],[796,406],[805,610]);
 for(let j=0;j<6;j++){
   const z=[402,508,565,734,824,947][j];
   box(752,z,78,34,grass);path(walk,4,[698,z],[760,z+2],[797,z+4],[817,z+1]);circle(754,z,j%2?12:9,j%2?9:13,'#a4b971')
 }
 path(walk,10,[719,957],[757,709],[764,592]);
 // A six-lane running track and a marked grass pitch, 1 px = .8 m.
 const loop=(x,z,w,d,c)=>{
    circle(x,z-d*.5,w*.5,w*.5,c);circle(x,z+d*.5,w*.5,w*.5,c);box(x,z,w,d,c)
 };
 loop(626,814,128,96,'#e6e1cc');loop(626,814,125,96,'#ad5443');
 for(let j=0;j<6;j++){loop(626,814,125-2.61*j,96,'#e9c8ac');loop(626,814,124.65-2.61*j,96,'#b75843')}
 loop(626,814,109,96,'#638c52');
 for(let i=-6;i<=6;i++)if(!(i%2))box(626,814+i*9.72,76.1,9.71,'#73975b');
 const ln='#f6f3d3';for(const sg of [-1,1]){
    path(ln,.405,[588,814],[588,814+sg*62.6],[664,814+sg*62.6],[664,814]);
    path(ln,.381,[602,814+sg*62.6],[602,814+sg*42],[650,814+sg*42],[650,814+sg*62.6]);
    path(ln,.39,[614.8,814+sg*62.6],[614.8,814+sg*55.9],[637.2,814+sg*55.9],[637.2,814+sg*62.6]);
    circle(626,814+sg*49,1,1,ln)
 }
 circle(626,814,11.43,11.43,ln,0,.423);path(ln,.456,[588,814],[664,814]);circle(626,814,1,1,ln);
 box(556,812,9.2,93,walk);path(walk,7,[692,920],[693,684],[548,684],[549,918]);
 for(let j=0;j<2;j++){rect(566+j*35,622,599+j*35,665,'#41856b');box(582+j*35,643,28,39,'#367885');circle(582+j*35,643,3,3,ln,0,.32)}
});
function eBlock(){
 // Office blocks on the west of the boulevard are intentionally separate from the east campus.
 const pale=0xf1eee4,light=0xc6cec8,u0=0x42505a;
 const E=(i,sx,sz,ex,ez,w,depth=14,tone=0xddd5cd,front=0,shop=false)=>{
    const name='软件园 E'+i,H=depth*3.826+1;
    const b=rowWing(27,sx,sz,ex,ez,w,H,name,{skin:381,frame:light,dark:u0,floors:depth,pitch:1.82,dense:1,chunk:5,trim:0,glass:tone,cap:0xd5dbde,sign:shop?378:0,retail:shop?1:0,side:front,pent:2.409});
    const side=streetSide(b,shop?front:(front+2)%4),N=max(1,floor(side.len/14));
    for(let k=0;k<N;k++)if((k===0||k===N-1)&&side.len>10.3){
       const u=(k+.5-N/2)*side.len/N+side.len*.08,w=min(side.len/N*.57,5.6);
       for(let l=0;l<b.levels;l++){
         const h=b.step,Y=h*(l+.5),glass=l===1&&Number(i)%2;
         const o=side.put(l,'trim',u,Y,.153,w,h,.286,glass?0xffffff:tone,glass?74:184,w/15,1);
         for(const s of [-1,1])side.trim(o,u+(w*.5-.16)*s,Y,.319,.29,h+.042,.222,0x343a43);
       }
    }
    if(shop){
     SoftwareWest.eFins(b,i);
     const f=streetSide(b,front);
     canopy(f,0,0,3.808,min(f.len*.862,14.52),3.64,light,u0,true);
     if(i===8){
       f.board(b.levels-1,0,H-2.873,.527,13.645,2.718,378,u0);
     }
    }
    return b
 };
 E(1,697,386,798,374,18.4,13,0xc8c6c1,0);
 E(1,794,382,800,458,20.1,13,0xb2baba,0,true);
 E(2,715,472,790,491,19.77,13,0xb8c3c3,2);
 E(2,736,483,722,524,17.4,13,0xc7c7c1,0);
 E(3,712,597,801,579,20.1,13,0xa6b2b6,0);
 E(3,789,500,797,574,17.9,13,0xb2bbc2,0,true);
 E(5,770,655,808,655,23.63,14,0xafa8a0);
 E(5,805,656,799,732,18.49,14,0xb5c3c2,0,true);
 E(5,713,698,791,710,20.22,14,0xa8b8bc,2);
 E(5,723,653,722,695,20.186,14,0x939fa8);
 E(6,721,751,733,794,16.253,14,0xc9c3bb);
 E(6,718,806,800,792,20.71,14,0xafa397);
 E(6,803,762,796,812,19.82,14,0xaba5a1,0,true);
 E(7,713,874,795,888,16.156,14,0xb6afac,0);
 E(7,804,804,793,886,18.68,14,0xb1c2b7,0,true);
 E(8,806,898,812,970,18.86,14,0xbdada2,0,true);
 E(8,723,968,798,960,18.76,14,0xbca8a2,2);
 E(8,727,925,732,957,16.98,14,0xb08072,0);
 arcadeWing(27,800,737,803,761,14.794,54.2,'软件园 E 区 · 凌空连廊',u0,18.43,9);
 arcadeWing(27,797,881,805,903,14.5,54.2,'软件园 E 区 · 通廊',u0,16.44,9);
 kioskSign(27,803,992,8.76,.039,378);
 kioskSign(27,800,622,7.86,PI-.03,378);
 parkMetro(...gp(27,963.5,899),-.019,125,'天府五街站','C1');
 parkMetro(...gp(27,836.2,709),PI-.025,125,'天府五街站','A');
 parkMetro(...gp(27,842,928),-.025,125,'天府五街站','B');
 for(const q of [[836,328,838,575,8,1.07,5],[834,643,835,684,7.61,.92,6],[836,742,840,902,8.224,.92,13],[700,346,698,563,7.39,1.04,12],[696,636,699,980,8.39,1.232,21],[759,991,709,984,8,.97,7],[770,401,724,408,6,1,6],[764,959,753,897,8,.72,14],[740,525,775,567,6,.89,18],[757,734,750,779,6.3,.842,19],[689,727,668,699,7.96,.92,2]])stripTrees(27,...q)
}
function riverCourt(){
 const light=0xf4f5ec,ink=0x516473;
 for(const [i,q] of [[0,[1141,873,1181,840]],[1,[1178,844,1235,844]],[2,[1233,839,1260,809]],[3,[1259,808,1303,802]]]){
    const b=rowWing(27,...q,17.6,35.6,'锦江公寓 · '+(i+1),{skin:68,frame:light,dark:ink,chunk:3,floors:11,side:0,sign:i===1?384:0,trim:1,banding:.278,pitch:1.793});
    for(let s of [0,2]){
       const f=streetSide(b,s),L=f.len,dy=b.step;
       for(let l=0;l<b.levels;l++){
          const p=f.put(l,'trim',-L*.28,dy*(l+.5),.332,1.243,dy+.02,.825,light,4);
          for(let j=0;j<2;j++)f.trim(p,-L*.28+(j?5:0),dy*(l+.5),.749,.211,dy,.408,light,4);
          if(l===b.levels-1)f.trim(p,0,b.H+.764,.214,L+.274,1.53,.381,light,4)
       }
    }
 }
}
function riversideBuildings(){
 riverCourt();eBlock();
}

