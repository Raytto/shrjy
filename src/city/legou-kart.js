// The original eastbound kart circuit sits on breakable slabs over the
// Jinjiang. Its supports stop at the soffit, never at the driving surface.
function legouPier(x,y,z,a,span){
 const cap=y-.28,base=riverBed(x,z)-.08;
 const post=piece(null,'pillar',x,(cap+base)*.5,z,1.36,cap-base,1.36,0x889da8,48);
 post.noDeck=true;
 form(post,x,cap-.16,z,span,.32,1.58,0x526473,48,-a);
 form(post,x,cap-.47,z,1.83,.3,1.83,0x5f7781,48);
 form(post,x,cap-.68,z,1.41,.13,1.41,0xf4ad36);
 form(post,x,-.92,z,1.88,.39,1.88,navy)
}
function clearLegou(){
 const q=legou;
 // Query just the club footprint in the city's existing 4 m grid.
 region(q.ox+12,q.oz-9,75,o=>{
   if(o.z<q.shore||o.z>q.oz+65||o.x<q.ox-53||o.x>q.ox+76)return;
   if(o.b||o.deck||o.type==='pave'||o.w>36||o.d>36||o.y-o.h*.5>7||o.y+o.h*.5<.11)return;
   const margin=.5*hypot(o.w,o.d);
   if(o.z<=q.oz-12&&abs(o.x-q.entry[0])<q.accessWidth*.5+1.5+margin||
      o.z>=q.oz-16&&(q.near(o.x,q.level,o.z).distance<7.11+margin||o.z<q.oz&&abs(o.x-q.ox+7)<23+margin))setHidden(o)
 })
}
function legouStart(q){
 const w=q.width,x=q.ox,z=q.oz,y=q.level,h=3.64,span=w+q.run+.53;
 const board=piece(null,'sign',x,y+h,z,1.21,1.45,span*2,navy);
 for(const sign of [-1,1]){
   const pillar=piece(null,'pillar',x,y+h/2,z+span*sign,1.13,h,1.04,navy);
   form(pillar,x-.043,y+h/2,z+span*sign,.905,h,1.075,q.accent,7);
   form(board,x+sign*.597,y+h+.04,z,.06,1.28,span*1.99,navy);
   banner(board,'乐狗   /   KARTING',x+sign*.652,y+h,z,span*1.52,1.12,sign*HPI,q.accent)
 }
 form(board,x,y+h+.746,z,1.276,.143,span*2.083,q.accent,7);
 q.signals=[];
 for(let i=-2;i<=2;i++){
   const a=piece(null,'sign',x-.03,y+h-1.062,z+i*.737,.66,.618,.707,navy);
   const lamp={a,x:x-.381,y:y+h-1.062,z:z+i*.737};
   q.signals.push(lamp);
   form(a,lamp.x,lamp.y,lamp.z,.11,.348,.34,0x3e262b)
 }
 const size=(w-.34)/10;
 for(let j=0;j<3;j++)for(let i=-10;i<10;i++)
   form(board,x+(j-1)*size,y+.046,z+(i+.5)*size,size+.002,.027,size+.002,(i+j)%2===0?ivory:navy);
 for(let i=0;i<q.field;i++){
   const p=q.at(grid(q,i)),d=(i%2?1:-1)*w*.39;
   const X=p.x+cos(p.a)*d,Z=p.z+sin(p.a)*d;
   form(board,X,p.y+.042,Z,.144,.032,1.98,ivory);
   for(const j of [-1,1])form(board,X-.61,p.y+.042,Z+.99*j,1.29,.032,.13,ivory)
 }
}
function legouPaddock(q){
 const x=q.ox,z=q.oz,y=q.level,X=q.entry[0],half=q.accessWidth*.5,front=q.apron[1],lip=y-.014;
 const path=Array.from({length:13},(_,i)=>({x:X,z:mix(q.shore,front+.04,i/12),
   y:mix(.036,lip,min(1,i/10)),a:0}));
 function railAt(a,b,d,col){
   const rail=strip(null,a,b,d,.31,.62,.29,col,0,true);
   rail.via='paddock';
   strip(rail,a,b,d,.634,.052,.31,q.accent,7)
 }
 for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],deck=panel(a,b,q.accessWidth,q.key,.025);
   strip(deck,a,{...a,y:mix(a.y,b.y,.55),z:mix(a.z,b.z,.55)},0,.018,.015,.112,ivory);
   for(const s of [-1,1]){
     strip(deck,a,b,s*(half-.51),.018,.018,.13,q.accent);
     if(i>=8)railAt(a,b,s*(half-.15),i%2?navy:steel)
   }
   if(i>=8&&i%2===0)legouPier(a.x,a.y,a.z,0,8.38)
 }
 for(const s of [-1,1]){
   const px=X+s*(half+.66),pz=q.entry[1],post=piece(null,'sign',px,1.98,pz,1.16,3.98,.37,navy);
   form(post,px,4,pz,1.19,.13,.41,q.accent,7);
   for(let j=0;j<3;j++)form(post,px,.53+.21*j,pz,1.17,.114,.39,q.accent);
   banner(post,'KART',px,3.32,pz-.19,1.13,.49,PI,q.accent);
   banner(post,'D4',px,3.32,pz+.19,1.13,.49,0,q.accent)
 }
 const west=q.apron[0],east=q.apron[2];
 const apron=plaza(x-7,front+4.75,lip,45,9.5,q.key,0x96a0ab);
 for(let i=0;i<4;i++)legouPier(west+5.625+11.25*i,lip,front+4.75,HPI,7.8);
 for(const [u,v,U,V] of [[west,front,X-half,front],[X+half,front,east,front],
     [west,front,west,front+9.5],[east,front,east,front+9.5]]){
   railAt({x:u,y:lip,z:v,a:0},{x:U,y:lip,z:V,a:0},0,navy)
 }
 const [cx,cz]=q.box,roofY=lip+3.23;
 const pit=piece(null,'roof',cx,roofY,cz,15.34,.179,4.13,navy);
 for(let j=-2;j<=2;j++){
   const px=cx+j*3.04;
   form(apron,px+1.52,lip+.015,cz,.105,.019,3.88,ivory);
   form(pit,px,roofY+.12,cz,2.995,.1,4.22,j%2?ivory:q.accent);
   form(pit,px,roofY-.176,cz-2.115,3.017,.398,.114,j%2?ivory:q.accent)
 }
 for(const px of [cx-7.474,cx+7.474])for(const pz of [cz-1.75,cz+1.75]){
   const post=piece(null,'pillar',px,lip+1.615,pz,.123,3.23,.134,navy);
   form(post,px,lip+1.19,pz,.174,1.069,.18,q.accent)
 }
 banner(pit,'乐狗卡丁车场',cx,roofY-.066,cz-2.212,4.368,.726,PI,q.accent);
 plaza(x+32,z+9.3,y,16.2,5.42,q.key);
 for(const px of [x+27,x+37])legouPier(px,y,z+9.3,HPI,4.75)
}
function legouStand(q){
 const X=q.ox+32,Z=q.oz+7.64,y=q.level,len=15,rows=3,H=5.69;
 for(let r=0;r<rows;r++){
   const h=.75+r*.76,O=piece(null,'stand',X,y+h*.5,Z+r*1.27,len,h,1.32,0x90a0a9);
   for(let i=0;i<len-1;i++){
     const xx=X-len*.5+i+1;
     form(O,xx,y+h+.18,Z+r*1.27,.843,.382,.76,(r+i)%5<2?q.accent:navy);
     if((i*3+r*4)%7<2)continue;
     form(O,xx,y+h+.72,Z+r*1.27,.459,.718,.435,[red,ivory,0xfba931,0x225296,mint][(i+r)%5]);
     form(O,xx,y+h+1.226,Z+r*1.27,.366,.36,.367,0xeeb58c)
   }
 }
 for(const s of [-1,1])piece(null,'pillar',X+s*(len*.5-1),y+H*.5,Z+rows*1.27,.296,H,.36,navy);
 const roof=piece(null,'roof',X,y+H,Z+rows*.64,len,.33,rows*1.49+1,ivory);
 form(roof,X,y+H-.21,Z-.745,len,.52,.44,q.accent)
}
