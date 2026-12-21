function avenueSapling(id,u,v,r,k,type=0){
 const [x,z]=gp(id,u,v);
 if(obAt(x,.124,z,.491,1.971)||ranStep(x,z))return;
 const tall=type===2,shrub=type===1,h=(shrub?1.891:tall?4.842:4.12)*r,wide=(shrub?.185:.248)*r;
 const o=anchor(null,'tree',x,h*.5,z,wide,h,wide,0x684e36);
 const colors=tall?[0xe5ad43,0xd29030,0xe49931,0xf0c767,0xc77923]:shrub?[0x547a39,0x759046,0x56893c,0x678443,0x699344]:[0x6e9644,0x729752,0x489052,0x6c9353,0x93ac4b];
 form(o,x,h*.5,z,wide,h,wide,0x6f553a,51,k*.21,.038,.027,1,4,1,street);
 form(o,x,r*.593,z,wide+.041,1.13*r,wide+.041,0xe2dbd2,48,k*.21,.028,.027,1,1,.973,street);
 const W=(shrub?2.534:tall?2.721:3.524)*r,dy=shrub?2.167:tall?4.141:3.171;
 form(o,x,h,z,W,dy*r,W*.934,colors[k%5],52,k*.786,.084,-.076,1,1,1,greens);
 for(let i=0;i<(shrub?2:4);i++){
    const a=k*5.42+i*1.571,dx=W*.317*sin(a),dz=W*.317*cos(a),p=(i-1)*r*.323;
    if(!shrub)form(o,x+dx*.49,h-r*(1.18-.18*i),z+dz*.47,wide*.443,r*1.796,wide*.491,0x674f38,51,a,1.06,0,1,2,.901,street);
    form(o,x+dx,h+p,z+dz,W*.67,dy*.67*r,W*.714,colors[(k+i*3)%5],52,a,.039*cos(k+i),.135,1,1,i===0?.864:.958,greens)
 }
 greenings.push(o)
}
function hangBetween(A,B,b,y){
 b.fallHeight=y;
 if(!b.counts[0]){b.counts[0]=b.left[0]=1}
 for(const [h,k] of [[A,B],[B,A]])(h.bridges||(h.bridges=[])).push({other:k,attachment:clamp(floor(y/h.step),0,h.levels-1),bridge:b});
 return b
}
function crownAxis(A,B,width,height,amount,base,tone,tag){
 const dx=B.x-A.x,dz=B.z-A.z,rot=-atan2(dz,dx),span=hypot(dx,dz)-(A.w+B.w)*.5+.42;
 const b=site(tag,(A.x+B.x)*.5,(A.z+B.z)*.5,span,width,base+height,1,rot,'bridge');
 const slices=17,unit=span/slices;
 const y=x=>base+amount*(2*x/span)**2;
 for(let k=0;k<slices;k++){
    const x=(k+.5-slices*.5)*unit,Y=y(x),slope=atan2(y(x+unit*.5)-y(x-unit*.5),unit),s=1/cos(slope),w=unit*s+.046;
    const dep=width+abs(x)*.133;
    const belly=blockAt(b,0,'wall',x,Y+height*.5,0,unit+.111,height-.12,dep-.84,tone,184,0,.225,1.125);
    for(let dir of [-1,1]){
      const z=dir*(dep*.5-.23);
      for(let i=0;i<5;i++){
        const h=height*.2;
        band(b,belly,x,Y+(i+.5)*h,z,w+.071,h+.216,.658,0x8ca7bb,185,0,0,slope,.31,.25);
        band(b,belly,x,Y+(i+1)*h,z+dir*.196,w+.02,.632,.494,tone,48,0,0,slope);
      }
      band(b,belly,x,Y+.06,z+dir*.27,w+.08,.126,.441,0xe6e5d6,7,0,0,slope);
      band(b,belly,x,Y+height+.138,z+dir*.123,w+.055,.197,.632,0xbedff6,7,0,0,slope);
    }
    band(b,belly,x,Y+height-.114,0,w,.52,dep,0x858b94,48,0,0,slope);
    band(b,belly,x,Y+.155,0,w,.411,dep-.12,0x798e99,48,0,0,slope)
 }
 return hangBetween(A,B,b,base+height*.5)
}
plantYard(35,217,-20,393,181,({box,rect,path,circle,pavers,radar})=>{
 const r='#b3b0a9',l='#bec2b9',g='#75995a';
 path(r,89,[278,17],[353,120]);
 rect(249,-21,392,119,l);rect(320,97,394,172,r);
 path('#747d7c',8,[236,-22],[253,27],[270,54],[308,128],[326,161],[344,172],[386,169],[388,-31]);
 path(g,7,[263,6],[293,101],[319,143],[340,158]);
 if(!radar){pavers(290,6,357,129,'#918f84',5.95);for(let i=0;i<7;i++)box(306+i*8,79-i*4.75,2.193,18,'#e0d9c8',.545)}
});
breezeway(35,5.44,[392,-44],[396,54],[399,170],[393,187]);
function landGate(){
 const A=[291,43],B=[350,134],angle=-atan2(B[1]-A[1],B[0]-A[0]);
 const build=([x,z],tag,i)=>{
   const h=198.25;
   const b=pavilionAt(35,x,z,42.713,39.516,h,'领地环球金融中心 · '+tag,{floors:46,side:0,skin:185,rot:angle,dense:1,trim:0,frame:0x435562,cap:0x8a969d,dark:0x182938,glass:0xcbd2da,chunk:5,roof:false,pitch:1.346});
   for(let j=0;j<4;j++){
     const f=streetSide(b,j),L=f.len;
     for(let l=0;l<b.levels;l++){
       const y=(l+.5)*b.step;
       for(let k of [-1,1]){
          for(let u of [L*.5-.361,L*.5-2.536,L*.247]){
            const last=u===L*.247;
            const o=f.put(l,'trim',u*k,y,.278,last?.76:.39,b.step+.052,last?.868:.584,last?0xd2d8d9:0x223448,48);
            if(last)f.light(o,u*k,y,.761,.184,b.step,.176,0xd1d9df,0xaad5ff)
          }
       }
       if(l===b.levels-1){
         const r=f.put(l,'trim',0,h-.725,.277,L+.818,1.45,1.172,0x465968,4);
         f.light(r,0,h-.252,.92,L+.664,.227,.163,0xcedbe1,0xa0caff)
       }
     }
     if(j===0||j===2){
       for(let side of [1,-1])f.put(0,'trim',side*6.78,7.14,.83,1.245,14.34,2.336,0xc3bba6,48);
       const top=f.put(0,'trim',0,13.925,.802,14.778,1.551,2.407,0xdcdbd4,48);
       f.light(top,0,13.109,2.151,14.42,.069,.316,0xfff6df,0xffdb91);
       if(j===0)f.board(0,0,11.35,.74,10.61,1.961,411,0x294353)
     }
   }
   return b
 };
 const a=build(A,'北塔',0),b=build(B,'南塔',1);
 crownAxis(a,b,20.958,19.261,5.223,173.75,0x425972,'领地环球金融中心 · 云门');
 const pl=pavilionAt(35,359,49,42.39,37.49,23.616,'领地环球金融中心 · 商业',{side:1,skin:184,floors:5,retail:2,trim:1,frame:0x384550,roof:false});
 greenDeck(pl,pl.levels-1,8,0,23.784,21.618,20.168,.755);
 for(let s of [[365,170,342,170,5.93,1.02,6],[375,154,385,93,7.42,1.081,3],[324,11,369,12,7.38,1.072,8],[247,38,298,131,8.48,.97,8]])stripTrees(35,...s)
}
civicSigns[411]=['领 地 环 球 金 融 中 心','GLOBAL   FINANCIAL   CENTER','#263449','#ffe8b9'];
Object.assign(skinRepeat,{412:[4,4],413:[4,4]});
