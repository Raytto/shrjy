// A compact, invented public lobby and repeatable office bays.  Local axes support player-built copies too.
const RoyalRooms=(()=>{
 const A=.46,B=A-7*.412,C=B-1.56,L=1.664,glass=0x3e6473,leather=0x245454,birch=0xe8c999,coal=0x23313a,
       stone=0xc9b99f,copper=0xb88247,brass=0xf5c16e,cloud=0xf7efe0,lead=0x695845;
 const label=['大堂接待','空中书廊','林下会议厅','光合工坊','创意中心','天府映像','白昼画室','城市场景组','交互研究室','音乐工坊','下午茶间','夜航工作室','平面设计室','工程中心','晨会空间','开放工位','数字绘景','动捕剪辑室','数值策划组','落日茶社','界面实验室','创作者空间','茶歇层','川西地理','道具工坊','画面研究室','交互设计室','灯光工作室','音景制作','映像中心','公共阅览室','角色设计间','放映室','场景研究院','效果实验室','云端办公室','策划交流厅','天际书房','空中会客厅','星光茶室','钟楼观景台'];
 function slab(b,l,y,W,D){
   const floor=(x1,x2,z1,z2)=>horizontalSlab(b,l,y-.119,x2-x1+.008,z2-z1+.008,l===b.levels-2?0xe2d0b1:l%4<2?0xddd6c4:0xccc9bf,48,8.46,.238,(x1+x2)*.5,(z1+z2)*.5);
   // Split the whole floor around a genuine 3.33 m stairwell.
   const x=W*.5,z=D*.5;
   for(let i=-1;i<=1;i+=2){
     const x1=i<0?-x:L,x2=i<0?-L:x;
     if(l===0&&i>0&&b.kind==='royal'&&x>20){
        // Overlook along the east wall. Leave a full-height opening under the coffered ceiling.
        floor(x1,10.01,-z,0);floor(x1,10.01,0,z);
        floor(18.62,x2,-z,0);floor(18.62,x2,0,z);
        floor(10.01,18.62,-z,-9.64);floor(10.01,18.62,9.64,z);
        floor(16.346,18.62,1.7,4.632)
      }else{floor(x1,x2,-z,0);floor(x1,x2,0,z)}
   }
   floor(-L,L,-z,C);return floor(-L,L,A,z)
 }
 function stair(b,l){
   let y=l?l*b.step:.122,t=(l+1)*b.step,dy=(t-y)/16,Y=(t+y)*.5;
   const seam=blockAt(b,l,'trim',0,Y,(A+B)*.5,.127,t-y,A-B-.05,0x22414b,5);
   for(let j=0;j<3;j++){
     let z=B+.29+j*1.14;
     band(b,seam,0,Y,z,.16,t-y,.061,brass,4)
   }
   band(b,seam,0,Y,A-.005,.15,t-y,.048,copper,4);
   const o=blockAt(b,l,'step',0,Y-.117,(B+C)*.5,2*L,.234,B-C+.01,stone,48);
   band(b,o,0,Y+.018,C+.051,L*2,.038,.08,brass,7);
   // Each landing and tread supports the avatar and can be removed separately.
   for(let i of [-1,1]){
     const x=i*(L+.058)*.5;
     for(let j=0;j<7;j++){
       let n=i<0?1+j:9+j,top=y+n*dy,z=i<0?A-(j+.5)*.412:B+(j+.5)*.412;
       const a=blockAt(b,l,'step',x,top-dy*.56,z,L-.058,dy*1.12,.419,0xdccfb7,48);
       band(b,a,x,top-.021,z-i*.185,L-.084,.041,.039,j%2?copper:brass,4);
       if(j%2===1)band(b,a,i*(L-.052),top+.419,z,.063,.879,.063,lead,5)
     }
     const bar=blockAt(b,l,'trim',i*L,Y,(A+B)*.5,.095,t-y-.01,A-B-.018,0x394949,4);bar.oriented=bar.noDeck=true;
     // The brass strip follows the rake independent of the player camera.
     band(b,bar,i*(L-.061),y+(i<0?4:12)*dy+.88,(B+A)*.5,.079,.091,(A-B)*sqrt(1+(dy/.412)**2),brass,4,0,-i*atan2(dy,.412));
     band(b,bar,i*(L-.021),Y+.45,(B+C)*.5,.063,.9,.076,lead,4);
     band(b,bar,i*(L-.021),Y+.89,(B+C)*.5,.088,.088,B-C,brass,4);
   }
   const post=blockAt(b,l,'trim',0,Y+.82,C+.037,1.29,1.19,.086,lead,5);post.oriented=post.noDeck=true;
   band(b,post,0,Y+.82,C+.099,1.22,1.12,.044,0xffffff,204);
   return o
 }
 function lift(b,l,f,r){
   const x=-min(4.07,b.w*r*.5-1.379),z=-.12, top=l===b.levels-1;
   const panel=blockAt(b,l,'trim',x,f+1.349,z-.38,2.212,2.698,.76,0x3a3531,5);
   for(const s of [-1,1]){
     band(b,panel,x+s*.404,f+1.081,z+.019,.796,2.162,.047,s<0?0x8d7965:0xa88e6d,4);
     band(b,panel,x+s*.85,f+1.14,z+.047,.085,2.28,.108,brass,4);
     band(b,panel,x+s*.958,f+1.35,z+.032,.026,2.485,.08,0xffe4ae,7)
   }
   band(b,panel,x,f+2.24,z+.052,1.74,.088,.104,brass,4);
   band(b,panel,x,f+2.468,z+.031,1.64,.309,.058,0xffffff,205);
   band(b,panel,x+1.034,f+1.15,z+.069,.103,.188,.07,0x7ce6c6,7);
   if(typeof parkLiftPoint==='function'){
     const [X,Z]=worldPair(b,x,z+.07),[px,pz]=worldPair(b,x,z+1.22);
     parkLiftPoint(b,panel,{x:X,y:f+1.32,z:Z,px,py:f,pz,a:1.709-b.rot,title:'皇庭国际中心',level:l+1,label:label[l],reach:2.06})
   }
 }
 function register(b,l,o,kind,x,y,z,Y,rot){
   Scenery.furniture(o,'wood');
   const [X,Z]=worldPair(b,x,z),[px,pz]=worldPair(b,x+1.05*sin(rot),z+1.05*cos(rot));
   (b.indoorStops||(b.indoorStops=[])).push({b,o,kind,sofa:kind==='bench',title:label[l]+' · '+(kind==='desk'?'临窗双屏':'沙发'),x:X,y,z:Z,a:b.rot+rot,px,pz,reach:2.03,seatY:Y+.034,floor:l+1})
 }
 function planter(b,l,y,x,z){
   const p=Scenery.furniture(blockAt(b,l,'trim',x,y+.29,z,.62,.58,.62,0x645443,5));
   band(b,p,x,y+.584,z,.656,.075,.66,brass,4);
   band(b,p,x,y+.89,z,.32,.628,.38,0x31705a);
   for(let i of [-1,1])band(b,p,x+.147*i,y+.903,z+.095*i,.232,.504,.265,i===1?0x4e8d56:0x639558,0,0,0,-i*.49)
 }
 function couch(b,l,y,x,z,w,d,dir){
   const p=blockAt(b,l,'trim',x,y+.246,z,w,.492,d,leather,51);
   register(b,l,p,'bench',x,y+.612,z,y,dir===1?PI:0);
   band(b,p,x,y+.138,z,w+.041,.076,d+.041,copper,4);
   band(b,p,x,y+.637,z+dir*(d*.5-.147),w,.597,.294,0x265258);
   for(let s of [-1,1])band(b,p,x+s*(w*.5-.123),y+.608,z,.249,.322,d,0x487472);
   for(let s of [-1,1])band(b,p,x+s*(w*.29),y+.677,z+dir*.108,.401,.406,.179,s<0?birch:0xc47138,0,.14,-.12,s*.142)
 }
 function desk(b,l,y,x,z,color,k){
   const p=blockAt(b,l,'trim',x,y+.403,z,2.56,.806,.86,0x40494d,5);
   register(b,l,p,'desk',x,y+1.16,z-.09,y,0);
   band(b,p,x,y+.797,z,2.706,.089,1.02,birch,51);
   for(let s of [-1,1]){
     let u=x+s*.621;
     band(b,p,u,y+1.024,z-.204,.068,.38,.059,coal,4);
     band(b,p,u,y+1.25,z-.204,.863,.51,.083,coal);
     band(b,p,u,y+1.258,z-.154,.796,.435,.032,0xffffff,221+(l+(s>0?1:0)+(x<0?1:0))%3);
     band(b,p,u,y+.864,z+.156,.491,.034,.149,coal);
     const chair=blockAt(b,l,'chair',u,y+.497,z+.801,.513,.133,.436,coal,5);
     band(b,chair,u,y+.79,z+.973,.509,.607,.146,0x3a5661);
     band(b,chair,u,y+.24,z+.747,.12,.493,.119,0x5f6971,4);
     band(b,chair,u,y+.062,z+.747,.445,.105,.429,coal,4)
   }
 }
 function room(b,l,W,D,ratio){
   const y=l?l*b.step:.122,h=(l+1)*b.step-y,top=l===b.levels-1,X=W/2,Z=D/2;
   if(l<b.levels-1)stair(b,l);
   // Separate stair and floor plates let a player keep their bearings before the HUD updates.
   let st=blockAt(b,l,'trim',-.85,y+2.72,.509,1.467,.758,.099,coal,5);st.oriented=st.noDeck=true;
   band(b,st,-.85,y+2.72,.572,1.394,.689,.033,0xffffff,300+l);
   for(let s of [-1,1])band(b,st,-.85+.55*s,y+h-.754,.488,.042,1.187,.042,copper,4);
   if(l){
     let po=blockAt(b,l,'trim',.827,y+2.994,Z-.458,1.349,.692,.086,coal,5);po.oriented=po.noDeck=true;
     band(b,po,.827,y+2.994,Z-.512,1.303,.64,.045,0xffffff,300+l,PI);
     for(let s of [-1,1])band(b,po,.827+.483*s,y+3.725,Z-.411,.05,.882,.05,copper,4)
   }
   lift(b,l,y,ratio);
   const lamp=(x,z,w,d,c)=>{
     const a=blockAt(b,l,'trim',x,y+h-.311,z,w,.122,d,copper,4);
     band(b,a,x,y+h-.385,z,w-.094,.052,d-.096,c,7)
   };
   for(let s of [-1,1])lamp(s*3.61,1.15,.33,4.01,0xffebc7);
   lamp(0,2.257,2.86,.38,0xffedcb);
   if(!l){
     const rec=blockAt(b,l,'trim',4.2,y+.501,-.635,3.25,1.002,.86,lead,5);
     band(b,rec,4.2,y+1.023,-.635,3.49,.13,1.008,cloud,48);
     band(b,rec,4.2,y+.179,-.18,3.275,.102,.096,brass,7);
     band(b,rec,4.2,y+.637,-.185,2.915,.584,.102,0xffffff,206);
     for(let j of [-1,1])band(b,rec,4.2+j*.81,y+1.263,-.708,.655,.385,.073,coal,5);
     const menu=blockAt(b,l,'trim',4.054,y+1.587,-4.51,3.541,3.17,.279,0x223538,5);
     band(b,menu,4.054,y+1.751,-4.31,3.137,2.576,.13,0xffffff,207);
     for(let s of [-1,1])band(b,menu,4.054+1.705*s,y+1.586,-4.33,.079,3.13,.167,brass,7);
     couch(b,l,y,-4.013,4.69,3.33,.864,1);couch(b,l,y,4.137,4.69,3.403,.864,1);
     for(let s of [-1,1])planter(b,l,y,s*5.583,3.11);
     for(let s of [-1,1])planter(b,l,y,s*5.89,-3.26);
     for(let s of [-1,1]){
       const z=s*3.815;let rug=blockAt(b,l,'trim',0,y+.014,z,3.44,.028,3.739,leather,51);
       for(let side of [-1,1])band(b,rug,1.598*side,y+.031,z,.051,.018,3.72,brass,4)
     }
   }else if(top){
     couch(b,l,y,0,3.054,2.967,.861,1);
     for(let s of [-1,1])planter(b,l,y,s*3.444,3.54);
   }else{
     const right=X-2.072,left=-(X-2.095),accent=[0x68b49b,0xc8694a,0xd9a858,0x559da6][l%4];
     desk(b,l,y,right,-.49,accent,l%2);
     if(l%3===1){desk(b,l,y,left,3.373,accent,true);couch(b,l,y,right,3.847,2.863,.81,1)}
     else if(l%3===2){couch(b,l,y,left,3.814,2.833,.829,1);desk(b,l,y,right,3.27,accent,true)}
     else{
       couch(b,l,y,left,3.841,2.969,.81,1);couch(b,l,y,right,3.841,2.969,.81,1);
       const table=blockAt(b,l,'trim',0,y+.3,3.789,2.04,.6,.692,0xb27b54,51);
       band(b,table,0,y+.647,3.789,2.159,.099,.754,birch,48)
     }
     planter(b,l,y,X-.923,2.19);planter(b,l,y,-X+.967,-2.13);
   }
 }
 return {slab,room,label}
})();
function cornerSkin(id,g){
 const bg=(ink,a=0,b=0,c=512,d=512)=>{g.fillStyle=ink;g.fillRect(a,b,c,d)};
 const text=(s,f,x,y,c='#ffe7ad')=>{g.font='bold '+f+'px "Microsoft YaHei",sans-serif';g.fillStyle=c;g.fillText(s,x,y)};
 bg('#152f37');bg('#ba8b51',9,9,494,494);bg('#1b343b',17,17,478,478);
 const line=(s,x,y,w,h,c='#ffdfa4',font='Microsoft YaHei')=>{
   g.save();g.translate(x,y);g.font='800 96px '+font+',Arial,sans-serif';g.scale(w/max(1,g.measureText(s).width),h/96);g.fillStyle=c;g.fillText(s,0,0);g.restore()
 };
 if(id>=221&&id<300){
   const p=id===221?'#ffb73d':id===222?'#18e0cc':'#f77867';
   bg(id===221?'#142434':'#19374a');bg('#455267',0,0,512,54);
   for(let i=0;i<3;i++)bg(['#ee6065','#ffbd48','#58b488'][i],17+i*29,18,16,18);
   bg(p,389,17,106,20);bg('#12232f',0,54,89,458);
   for(let i=0;i<5;i++)bg(i===2?p:'#538699',15,106+i*63,60,30);
   if(id===221){
     for(let i=0;i<10;i++){
       let x=123+(i%3)*20,y=87+i*40;bg(i%3===0?p:'#a3dbda',x,y,72+36*(i%4),17);
       if(i%3!==2)bg(i%2===0?'#639bfe':'#d1abe1',x+93+36*(i%4),y,52+i*8,17)
     }
   }else if(id===222){
     for(let i=0;i<9;i++){let h=86+157*abs(sin(i*1.558+.59));bg(i===3?p:'#5d9cc8',131+i*39,436-h,25,h)}
     bg('#8cc9da',115,436,375,13);line('UPDATE',233,130,199,59,p)
   }else{
     line('500',307,223,272,227,p,'Consolas');line('再试一次',307,391,211,63,'#fdf1c7')
   }
 }else if(id>=208){
   const i=id>=300?id-300:id-208;line((i+1)+'F',119,258,i<9?124:149,212,i===40?'#9df1c5':'#fcce77','Consolas');
   bg('#bc9353',211,86,6,340);line(RoyalRooms.label[i],353,190,234,98,'#fff0db');
   line(i?'HUANGTING':'LOBBY',353,337,i?210:141,48,'#add6c8','Consolas')
 }else if(id===204){
   text('楼 梯',99,256,105);text('STAIRS',39,256,186,'#a9c9bf');
   bg('#c3a678',93,233,326,5);
   text('← 下   上 →',65,256,318,'#ffdfa0');text('观景台  41F',48,256,422,'#fcf8e4')
 }else if(id===205){
   bg('#1d2d30');line('客梯    ▲    LIFT',256,255,426,271,'#ffda80')
 }else if(id===206){
   bg('#2d302a');line('皇 庭 国 际 中 心',256,188,402,186);line('HUANGTING     •     CHENGDU',256,369,382,77,'#b1d6cc')
 }else{
   text('皇庭国际中心',57,256,82);text('D I R E C T O R Y',27,256,144,'#f6fff8');
   for(let i=0;i<4;i++){
     let y=207+i*69;bg('#95744f',58,y-29,396,2);
     text(['41F     钟楼观景台','39–40F  空中会客厅','02–38F  创意办公区','01F     大堂接待处'][i],34,256,y+3,i<1?'#ffe1a3':'#e0e8dc')
   }
 }
}
