 // Monoline letters, raised above the masonry at Tianfu Third Street.
 // The space between the strokes stays open to the actual street behind it.
 function parkType(d,o,x,y,v){
   const script={
     T:'0646 2620',I:'2620',
     A:'002640 1232',N:'00064046',
     F:'000646 0333',U:'060110304146',
     S:'46160504133342413000',
     O:'103041453616050110',
     W:'0610233046',R:'00063645443303 2340',
     E:'46060040 0333',P:'00063645443303',K:'0600 460340'
   };
   const draw=(x0,y0,x1,y1,z,t,c)=>{
      const dx=x1-x0,dy=y1-y0;
      d.f(o,(x0+x1)*.5,(y0+y1)*.5,z,hypot(dx,dy)+.028,t,.118,c,7,0,0,atan2(dy,dx))
   };
   for(let p of [.287,1.711,3.483,4.932]){
      const h=p>4?1.374:2.172;
      d.f(o,x+p,y+h*.5-.072,v-.197,.045,h+.165,.085,0x5b676b,5)
   }
   const rim=[[-.13,.16],[-.073,1.673],[1.248,2.418],[4.053,2.474],[6.088,1.931],[6.284,1.484],[5.488,.517],[2.181,-.062],[-.13,.16]];
   for(let j=1;j<rim.length;j++){
     const [u,h]=rim[j-1],[p,q]=rim[j];draw(x+u,y+h,x+p,y+q,v-.115,.033,0x9c302b)
   }
   for(let [row,word] of ['TIANFU','SOFTWARE','PARK'].entries()){
      let X=x;
      for(let glyph of word){
         for(let path of script[glyph].split(' ')){
            const pt=i=>[X+Number(path[i])*.152,y+(2-row)*.795+Number(path[i+1])*.102];
            for(let j=2;j<path.length;j+=2)draw(...pt(j-2),...pt(j),v,.059,0xc3cbd0)
         }
         X+=glyph==='I'?.503:.793
      }
   }
 }
 function front(){
   const station=metro(...gp(35,1029,613),PI,124,'天府三街站','C2');
   const path=local(station,0,0);
   for(let j=0;j<3;j++){
     const z=8.428+j*4.288;
     const slab=path.p(0,'floor',0,-.019,z,5.969,.112,4.286,0xb8b4a9,48);
     path.f(slab,0,.046,z,.396,.038,4.227,0xdeb259)
   }
   const pt=gp(35,1011,602),angle=-2.341;
   const b=site('天府软件园 · 国家软件产业基地',...pt,20.4,2.28,3.516,1,angle,'landmark');
   const w=local(b,0,0),{p,f}=w;
   for(let j=0;j<8;j++){
     let x=(j-3.5)*2.47;
     const o=p(0,'wall',x,1.17,0,2.468,2.337,1.413,0xd5d9d4,48);
     f(o,x,.424,.156,2.464,.843,1.652,0xa4adb0,48);
     f(o,x,1.976,-.139,2.462,.972,1.619,ivory,48);
     if(j===1)parkType(w,o,-9.208,2.469,.054)
     if(j>=2){
       const tile=j-2,skin=229+floor(tile/3)+tile%3/8192,u=3.281+(tile-2.5)*12.91/6;
       f(o,u,1.267,1.006,12.91/6+.002,2.23,.041,0xffffff,skin,0,0,0,1,1/3);
       f(o,u,2.418,.637,12.91/6+.013,.132,.709,ivory)
     }
     if(j===0||j===7)for(let i=0;i<5;i++){
       const s=j===0?-1:1;
       f(o,s*(9.922+i*.152),1.09-i*.196,0,.382,2.15-i*.388,1.406,ivory,48)
     }
     if(j%2===1){
       const a=p(0,'trim',x,.169,3.183,.479,.306,.344,matte);
       f(a,x,.321,3.139,.391,.109,.243,lit,7,0,.311)
     }
   }
   grove(1019.336,628.684,.873,0,35);
   grove(1036.279,600.177,.942,1,35);
   beds(1024.442,596.521,3.331,1.317,0xd97845,angle,35);
   beds(1003.217,617.117,4.116,1.334,0xdb8852,angle,35);
   return b
 }

 // Every plate is split into small, independently removable cells. The stair void is
 // an actual gap in the plates, shared by rendering, movement, ray and collapse.
 function plates(b,l,x0,z0,x1,z1,bay=10,y=l*b.step,finish=0xaaa69b,at=null){
   const iw=max(1,ceil((x1-x0)/bay)),iz=max(1,ceil((z1-z0)/bay));
   const w=(x1-x0)/iw,d=(z1-z0)/iz,ground=l===0,h=ground?.16:bay>=9?.30:.27;
   let owner=null;
   for(let k=0;k<iw;k++)for(let j=0;j<iz;j++){
      const x=x0+w*(k+.5),z=z0+d*(j+.5);
      const t=blockAt(b,l,'floor',x,y-h*.5+(ground?.038:0),z,w+.007,h,d+.007,finish,48,0,max(1,w*.322),max(1,d*.322));
      if(at&&abs(x-at[0])<=w*.5+.003&&abs(z-at[1])<=d*.5+.003)owner=t;
      if(b.name==='软件园 D4'&&l<=5)D4Office.finish(b,t,l,x,z,w,d,y);
      else if(!ground&&w>=3&&d>=3&&b.levels<=17&&(b.levels<7||j===0||k%2===0)){
        band(b,t,x,y-h-.031,z,min(w*.514,3.71),.065,.173,(l+k+j)%4?lit:ice,7)
      }
   }
   return owner
 }
 function flatNumber(d,o,text,u,y,v,h,ink=lit){
   const lamps=['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011'];
   const strips=[[0,3,4,.75],[2,1.5,.75,3],[2,-1.5,.75,3],[0,-3,4,.75],[-2,-1.5,.75,3],[-2,1.5,.75,3],[0,0,4,.75]];
   const s=h/7.1,len=text.length;
   for(let j=0;j<len;j++){
     const x=u+(j-(len-1)*.5)*6.6*s,c=text[j];
     let row=c==='B'?'0011111':c==='F'?'1000111':c==='R'?'1100111':lamps[c];
     for(let k=0;k<7;k++)if(row[k]==='1'){
       const [a,b,w,z]=strips[k];d.f(o,x+a*s,y+b*s,v,w*s,z*s,.033,ink,7)
     }
     if(c==='R')d.f(o,x+s,y-1.72*s,v,.91*s,3.82*s,.034,ink,7,0,0,.543)
   }
 }
 function lift(b,l,x,z,a,deck,label,h=b.step*l,roof=false,shaft=0){
   const d=local(b,x,z,a),{p,f,uv}=d,base=h+(l===0?.038:0);
   const panel=p(max(0,l),'wallInner',0,base+1.139,0,1.477,2.277,.182,matte,5);
   for(let s of [-1,1]){
     f(panel,s*.369,base+1.106,.129,.706,2.197,.074,s<0?0x879eab:0xa3b4b9,5);
     f(panel,s*.744,base+1.103,.154,.036,2.209,.053,s<0?amber:ice,7);
     f(panel,s*1.013,base+1.312,-.026,.521,2.622,.311,metal,5)
   }
   f(panel,0,base+2.424,-.011,1.58,.461,.34,dark);
   f(panel,0,base+2.425,.181,.996,.337,.048,0xffffff,201);
   f(panel,.493,base+1.256,.188,.176,.343,.059,dark);
   f(panel,.493,base+1.313,.229,.111,.059,.034,amber,7);
   f(panel,.493,base+1.211,.229,.111,.06,.034,ice,7);
   f(panel,-.268,base+1.564,.195,.866,.47,.074,dark);
   flatNumber(d,panel,l<0?'B1':roof?'RF':String(l+1)+'F',-.268,base+1.564,.251,.273);
   f(panel,0,base+.036,.149,1.636,.071,.379,metal,5);
   const [X,Z]=uv(0,.237),[px,pz]=uv(0,1.576);
   if(typeof parkLiftPoint==='function')parkLiftPoint(b,panel,{x:X,z:Z,y:base+1.42,px,pz,py:base,
      a:shaft?PI-d.A:roof?-1.36:-d.A-.638,level:l<0?-1:l+1,deck,label,reach:2.22,shaft,
      title:shaft?b.name+(shaft===1?' · 北楼西梯':' · 南楼西梯'):b.name});
   doors.push({b,l,x:X,z:Z,px,pz,py:base});
   return panel
 }
 function canopy(d,l,u,y,w,depth,sign,light=amber){
   const {p,f}=d;
   const o=p(l,'trim',u,y,.82,w,.322,depth,matte);
   f(o,u,y+.164,.82,w+.141,.113,depth+.11,metal,5);
   f(o,u,y+.03,.91+depth*.5,w+.19,.267,.114,ivory,4);
   f(o,u,y-.18,.793+depth*.5,w,.071,.151,light,7);
   if(sign){
     f(o,u,y-.51,.84+depth*.5,min(3.414,w-.26),.764,.176,dark);
     f(o,u,y-.495,.954+depth*.5,min(3.291,w-.361),.664,.068,0xffffff,sign)
   }
   return o
 }
 function lobbyWall(d,l,y,h,width,door=null,w=4.818,id=0,awn=true){
   const {p,f}=d;
   function bays(left,right){
     let span=right-left;if(span<.092)return;
     const n=ceil(span/(abs(sin(d.A*2))>.75?3.2:5.08)),a=span/n;
     for(let i=0;i<n;i++){
       const u=left+a*(i+.5);
       const westD4=d.b.name==='软件园 D4'&&(d.lx<-29.77||d.arcade);
       const publicRoom=westD4&&abs(u)<9.69||d.b.kind==='campusCourt'&&(d.turn===HPI&&d.lx>0||d.turn===PI&&d.lz>0||d.b.name==='软件园 D4'&&d.lz<-30);
       const tint=westD4?(i%2?0x537180:0x516c7a):d.b.name==='软件园 D4'?(i%2?0x334857:0x384e5b):(i%2?0x86abbe:0x7d9daf);
       const o=publicRoom?d.clear(l,'wall',u,y+h/2,0,a+.003,h-.031,.174,142):p(l,'wall',u,y+h/2,0,a+.003,h-.031,.174,tint,6);
    if(d.b.name==='软件园 D4')Object.assign(o,{ow:a+.003,od:publicRoom?.174:.32,oc:cos(d.A),os:sin(d.A)});
       if(westD4){
          const base=abs(u)<6?.881:1.193;
          f(o,u,y+base*.5,.071,a+.006,base,.233,0x555460,48);
          f(o,u,y+base+.022,.115,a+.012,.072,.189,0x96989b,5);
          for(let k=0;k<4;k++)f(o,u+a*(k*.25-.5),y+(h+base)*.5,.084,.07,h-base,.137,dark,5);
          for(let level of [2.369,3.552,4.055])f(o,u,y+level,.083,a+.034,.081,.163,matte,5);
          if(i===1&&u<0){
             f(o,u+.542,y+2.93,.248,a*.238,1.149,.073,0x86a6bc,6,0,-.294);
             f(o,u+.542,y+2.418,.411,a*.243,.062,.093,alum,5)
          }
          continue
       }
       if(publicRoom){
         f(o,u,y+h-.156,.023,a+.057,.32,.245,0x445760,5);
         f(o,u,y+1.357,.052,a+.039,.063,.213,0xa6babb,5)
       }
       f(o,u,y+.284,.022,a+.069,.568,.263,matte,4);
       f(o,u-a*.5+.038,y+h*.5,.054,.106,h,.166,dark,5);
       f(o,u,y+h*.701,.045,a,.105,.211,metal,4);
       if(a>3.3)f(o,u,y+h*.5,.059,.071,h,.164,matte)
     }
   }
   if(door==null){bays(-width*.5,width*.5);return}
   const l0=door-w*.5,r0=door+w*.5;
   bays(-width*.5,l0);bays(r0,width*.5);
   if(d.arcade)return;
   if(d.b.name==='软件园 D4'&&width>65&&d.lx<-29.77)
     return p(0,'wall',door,3.739,0,10.324,.343,.236,0x292b2d,5);
   const ht=min(h-.714,3.09);
   let o=p(l,'wall',door,y+(ht+h)*.5,0,w+.012,h-ht,.236,dark);
   for(let s of [-1,1]){
      const k=door+w*.499*s;
      f(o,k,y+ht*.5,.07,.169,ht,.284,metal,5);
      f(o,k+s*.107,y+ht*.5,.205,.034,ht,.03,lit,7);
      f(o,k+s*.379,y+1.435,.155,.53,2.871,.119,0x7eb5bf,6)
   }
   f(o,door,y+ht+.064,.048,w+.132,.146,.557,alum,5);
   f(o,door,y+ht+.014,.244,w-.212,.074,.134,lit,7);
   if(awn)canopy(d,l,door,y+h-.392,w+1.16,2.091,id);
   else if(id)f(o,door,y+ht+.382,.156,min(w-.616,2.91),.646,.092,0xffffff,id);
   return o
 }
 function outside(d,l,u,y,w,H,t=224,open=false,stoneColor=stone){
    const {p,f}=d;
    if(!open){
      const wall=p(l,'wall',u,y+H*.5,-.08,w+.009,H-.024,.48,0xffffff,t);
      if(t===224){
        f(wall,u,y+((l&1)?.297:H-.323),.164,w+.011,.631,.064,stoneColor,48);
        if(l%2===1){
          const s=w*.333;
          f(wall,u+s,y+1.428,.364,min(w*.134,1.24),1.134,.116,0x7d99a9,6,0,-.316);
          f(wall,u+s,y+.893,.532,min(w*.134,1.24)+.037,.082,.098,0x233541)
        }
      }
      return wall
    }
    const c=t===224?stoneColor:0xa9b3ba,foot=.851,top=H-.637;
    let sill=p(l,'wall',u,y+foot*.5,-.068,w+.009,foot,.48,c,48);
    const cap=p(l,'lintel',u,y+(top+H)*.5,-.058,w+.01,H-top,.48,c,48);
    f(sill,u,y+foot+.012,-.111,w+.022,.066,.496,0xac9b86,4);
    f(cap,u,y+top,.066,w+.047,.098,.392,matte);
    const count=t===224?3:4;
    for(let i=0;i<=count;i++){
      const x=u+w*(i/count-.5),edge=i===0||i===count;
      const a=t===224?w/count*.439:w/count*.201;
      f(cap,x,y+(top+foot)*.5,0,edge?a*.503:a,top-foot+.097,.316,c,48)
    }
    f(cap,u,y+top-.521,.057,w,.086,.229,dark);
    f(cap,u,y+top-.233,.069,w-.018,.42,.059,0x91b1bd,6);
    return sill
 }
 function airPlant(b,l,x,z,y,scale=1){
   let plant=blockAt(b,l,'trim',x,y+.537*scale,z,2.778*scale,1.065*scale,1.998*scale,0x98a7ab,49);
   band(b,plant,x,y+1.058*scale,z,2.829*scale,.1,2.051*scale,0xcdcfc9,4);
   for(let i of [-1,1])band(b,plant,x+i*.669*scale,y+1.129*scale,z,1.122*scale,.085,1.121*scale,0x3c4b4e,58,0,0,0,1,1,pillars);
   return plant
 }
