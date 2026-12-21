// Street-level tea rooms inside the north frontage of 新希望国际 A 座.
// The centre aisle is clear from the three-street frontage to the back wall.
const TeaHouse=(()=>{
 const x=-700,z=-707.67,name='浣溪茶府',ground=.122;
 const walnut=0x693827,cedar=0x9d5940,brass=0xdfb364,jade=0x275a50,ink=0x242f31,cream=0xf5dfb7;
 let pin=null;
 function index(){
   if(pin!==null)return;
   pin=districts.length;
   districts.push({id:pin,activity:true,name:name+' · 天府三街',short:name,x,z,a:x,b:z-12,h:2.58,side:1,
     u:invU(x),v:invV(z),shot:[x-3,z-17,3.1,x,z-4,2.12,55],
     hint:'新希望国际 A 座临街茶府 · 进门左侧四川麻将，右侧斗地主'})
 }
 function skin(id,g){
   const main=id===608,mahjong=id===609;
   const bg=main?'#123732':mahjong?'#194740':'#6e261f',fg='#ffdfa1';
   g.fillStyle=bg;g.fillRect(0,0,512,512);
   g.fillStyle=fg;
   for(const y of [19,483]){
     g.fillRect(6,y,500,8);
     g.fillRect(16,y===19?40:463,480,3)
   }
   for(const x of [7,502])g.fillRect(x,20,3,472);
   function line(t,y,width,height,font){
     g.save();g.textAlign='center';g.textBaseline='middle';
     g.translate(256,y);g.font=font;
     g.scale(width/g.measureText(t).width,height/100);g.fillText(t,0,0);g.restore()
   }
   line(main?name:mahjong?'四川麻将':'斗地主',201,main?375:329,233,
     'bold 100px "STKaiti","KaiTi","Microsoft YaHei",sans-serif');
   line(main?'品 茶　·　棋 牌':mahjong?'四 人　·　血 战 到 底':'三 人　·　经 典 扑 克',389,main?225:285,74,
     '600 100px "Microsoft YaHei",sans-serif');
   for(const x of [42,470]){
      g.beginPath();g.moveTo(x-11,205);g.lineTo(x,161);g.lineTo(x+11,205);g.lineTo(x,249);g.fill()
   }
 }
 function build(){
   const b=site(name,x,z,16,11,4.7,1,0,'tea');
   const put=(type,u,y,v,w,h,d,c,t=0)=>blockAt(b,0,type,u,y,v,w,h,d,c,t);
   const timber=(type,...a)=>{const o=put(type,...a,51);o.fracture='wood';return o};
   function stool(u,v,cloth){
     const o=Scenery.furniture(anchor(b,'chair',x+u,ground+.239,z+v,.444,.478,.415,walnut),'wood');
     band(b,o,u,ground+.433,v,.444,.066,.415,walnut,51);
     band(b,o,u,ground+.467,v,.417,.016,.387,brass,5);
     band(b,o,u,ground+.486,v,.405,.027,.375,cloth);
     for(const s of [-1,1])for(const f of [-1,1])band(b,o,u+s*.153,ground+.2,v+f*.134,.054,.4,.056,walnut,51)
     for(const s of [-1,1])band(b,o,u+s*.153,ground+.153,v,.038,.042,.266,cedar,51)
   }
   function lamp(u,v,h){
     const o=put('trim',u,h,v,.39,.579,.39,0xff7939,7);
     band(b,o,u,(4.55+h)/2,v,.047,4.55-h,.047,ink,4);
     for(const j of [-1,1]){
       band(b,o,u,h+j*.308,v,.328,.059,.328,walnut,51);
       band(b,o,u,h+j*.217,v,.403,.028,.403,brass,5)
     }
     band(b,o,u,h-.428,v,.062,.19,.062,0xe54b28,7)
   }
   horizontalSlab(b,0,ground/2,b.w,b.d,0xdfb985,51,4,ground);
   horizontalSlab(b,1,4.7,17.18,12.83,ink,48,4.45,.32);
   for(let j=-2;j<=2;j++){
     const u=j*3.2;
     put('wall',u,2.337,5.316,3.196,4.47,.342,cream,48);
     for(let s of [-1,1]){
       timber('lintel',u,4.224,s*5.3,3.2,.632,.419,walnut);
       timber('trim',u,4.52,s*6.24,3.2,.168,.222,cedar);
       put('trim',u,4.41,s*6.244,3.2,.065,.231,brass,5);
       timber('lintel',u,4.429,s*2.62,.202,.302,5.24,walnut)
     }
   }
   for(const s of [-1,1]){
     const u=s*3.78;
     for(const t of [-1,1])for(const k of [2.27,5,7.79]){
       const o=timber('core',k*s,2.313,t*5.213,.321,4.48,.334,walnut);
       band(b,o,k*s,.294,t*5.213,.449,.427,.452,ink,48);
       band(b,o,k*s,3.884,t*5.213,.461,.136,.476,brass,5)
     }
     for(let j=0;j<3;j++){
       const v=(j-1)*3.452;
       put('wall',s*7.791,.602,v,.342,1,3.448,cream,48);
       timber('lintel',s*7.791,1.176,v,.359,.164,3.448,walnut);
       put('wall',s*7.791,2.506,v,.189,2.495,3.448,0x89a8ae,6).fracture='glass';
       timber('lintel',s*7.791,4.157,v,.351,.802,3.456,walnut);
       for(const d of [-1.68,-.56,.56,1.68])timber('trim',s*7.791,2.502,v+d,.355,2.493,.075,walnut)
     }
     // The shop front has low sills and open lattice windows around a 4 m entry.
     for(const k of [3.64,6.4]){
       const wall=put('wall',k*s,.566,-5.211,2.474,.927,.331,jade,48);
       band(b,wall,k*s,1.071,-5.211,2.477,.099,.383,cedar,51);
       const window=put('wall',k*s,2.5,-5.211,2.47,2.752,.162,0x97b9b5,6);
       window.fracture='glass';
       for(const j of [-1,0,1])timber('trim',k*s+j*.645,2.492,-5.211,.067,2.828,.381,walnut);
       for(const j of [-1,1])timber('trim',k*s,2.492+j*.979,-5.211,2.464,.073,.397,walnut)
     }
     lamp(s*2.998,-5.898,3.13);lamp(s*6.481,-5.898,3.341);
     const cards=s<0;
     boardAt(b,0,u,2.822,4.941,3.527,1.136,cards?610:609,PI,walnut);
     // A tea sideboard and two settings by the back wall.
     const cabinet=Scenery.furniture(timber('cabinet',u,.612,4.616,3.22,.981,.724,walnut),'wood');
     band(b,cabinet,u,1.119,4.616,3.307,.114,.778,cedar,51);
     for(const j of [-1,1]){
       band(b,cabinet,u+j*.785,.623,4.248,1.5,.691,.067,jade);
       band(b,cabinet,u+j*.785,.645,4.196,.152,.049,.057,brass,5);
       band(b,cabinet,u+j*.591,1.255,4.522,.163,.163,.163,cream);
       band(b,cabinet,u+j*.591,1.336,4.522,.131,.013,.131,0x955823)
     }
     band(b,cabinet,u,1.31,4.522,.314,.249,.314,jade);
     band(b,cabinet,u,1.453,4.522,.293,.051,.294,brass,5);
     band(b,cabinet,u-.207,1.347,4.522,.172,.094,.105,jade,0,0,0,-.48);
     // Seat islands leave a central aisle and a crossing between the rows.
     // Card tables keep the fourth stool even though the game has three seats.
     for(let row=0;row<2;row++)for(let col=0;col<2;col++){
       const cx=s*(2.49+col*3.5),cz=-2.39+row*4.23;
       Angling.install({x:x+cx,y:ground,z:z+cz,theta:PI},b,cards);
       const cloth=cards?0x933932:jade;
       for(const f of [-1,1]){
         stool(cx+f*.978,cz,cloth);stool(cx,cz+f*.978,cloth)
       }
       lamp(cx,cz,3.237)
     }
   }
   boardAt(b,0,0,3.704,-5.51,5.012,1.426,608,PI,walnut);
   indoorList.push(b)
 }
 return {build,index,skin}
})();
