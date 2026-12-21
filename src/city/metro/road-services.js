// Public, build-time positions shared with the server. Always render the
// new physical sites. Online alone handles paid service and respawns.
const AvenueServices=(()=>{
 const {clinics:doors,bays}=/*@avenue-services*/{};
 const clinics=doors.filter(q=>q.id>10);
 for(const q of [...doors,...bays]){q.co=cos(q.a);q.si=sin(q.a)}
 for(const q of bays)q.pin=86000+q.id;
 function clearDoor(x,z,r){
   for(const q of doors){
     const dx=x-q.x,dz=z-q.z;
     if(abs(dx)>r+24||abs(dz)>r+24)continue;
     const u=dx*q.co+dz*q.si,v=dz*q.co-dx*q.si;
     if(abs(u)<r+3.1&&v>=-q.gap-r-1.5&&v<3+r)return true
   }
   return false
 }
 function reserved(x,z,r){
   for(const q of bays){
     const dx=x-q.x,dz=z-q.z;
     if(abs(dx)>r+39||abs(dz)>r+39)continue;
     const sz=q.kind==='fuel'?26:15;
     if(abs(dx*q.co+dz*q.si)<r+sz&&abs(dz*q.co-dx*q.si)<r+sz)return true
   }
   for(const q of clinics){
     const dx=x-q.x,dz=z-q.z;
     if(abs(dx)>r+341||abs(dz)>r+341)continue;
     const u=dx*q.co+dz*q.si,v=dz*q.co-dx*q.si;
     if(abs(u)<r+(q.id===11?73:111)&&v>-r-21&&v<r+(q.id===11?113:q.id===12?310:181))return true
   }
   return false
 }
 const white=0xf0f1e9,slate=0x273844,blue=0x417089,ivory=0xf4e9d0;
 function parcel(q,name,u,v,w,d,h,n,kind='clinic',turn=0){
   return site(name,q.x+u*q.co-v*q.si,q.z+u*q.si+v*q.co,w,d,h,n,-q.a+turn,kind)
 }
 function hall(q,u,v,width,depth,n,main=false){
   // Separate bays retain a damage mask and a roof at every storey.
   const swap=depth>width,w=swap?depth:width,d=swap?width:depth;
   const hx=q.id===12,old=q.id===11,roof=q.id===13,grid=q.id===14;
   const h=old?3.7:hx?4.04:4.28,H=n*h;
   const b=parcel(q,q.name+(main?' · 门诊':' · 院楼'),u,v,w,d,H,n,'clinic',swap?HPI:0);
   const stone=old?0xe9dbc2:hx?0xe9cfac:grid?0xc1cad0:roof?white:0xeadbc2;
   const cap=hx?0xc55e29:grid?0xd19f53:old?0x457994:roof?0xc4d6d7:0xa56249;
   const glass=hx?0x4b7e83:old?0x435968:grid?0x577799:0x416172;
   const count=ceil(w/18),span=w/count;
   for(let l=0;l<n;l++)for(let j=0;j<count;j++){
     const x=span*(j+.5)-w/2,y=(l+.5)*h;
     const body=blockAt(b,l,'wall',x,y,0,span,h,d,stone,4);
     const detail=(dx,Y,Z,W,B,D,c,t=4)=>band(b,body,x+dx,y+Y,Z,W,B,D,c,t);
     const atrium=main&&(old?j===0:j===floor(count/2));
     const width=span-(grid||old?.75:.05);
     const sill=atrium||!l?h*.84:grid?h*.66:old?h*.48:h*.59;
     for(const side of [-1,1]){
       detail(0,.04,side*(d/2+.03),width,sill,.18,glass,6);
       detail(0,-sill/2,side*(d/2+.09),span,.19,.53,grid?0xffdc97:hx||old?stone:cap,grid?7:4)
     }
     const divisions=old||grid?4:3;
     for(let k=1;k<divisions;k++)detail((k/divisions-.5)*span,.04,-d/2-.14,
       old?.61:grid?.48:.127,grid?h:sill,.195,atrium?0x87b3bd:stone);
     if(hx&&(j===0||j===count-1)&&l){
       for(let k=0;k<7;k++)detail((k-3)*span/7,0,-d/2-.36,.43,h,.51,cap);
       detail(0,-.31*h,-d/2-.6,span,.278,.45,cap)
     }
     if(roof&&l===n-1)detail(0,h*.5+.03,0,span-1,.12,d-3,0x729663,1);
     if(!j||j===count-1){
       const dir=!j?-1:1;
       detail(dir*span*.5,0,0,.25,sill,d-2,glass,6);
       detail(dir*(span*.5+.1),-.42*h,0,.33,.22,d,cap)
     }
     if(l===n-1){
       const lid=blockAt(b,n,'floor',x,H+.18,0,span+.09,.36,d+.9,stone,4);
       for(const dir of [-1,1])band(b,lid,x,H+.56,dir*(d*.5-.22),span,.84,.52,stone,4);
       if((j&1)===0){
         band(b,lid,x,H+1.07,1,span*.7,1.39,3.82,0xc4c4b9,5);
         band(b,lid,x,H+1.78,1,span*.62,.14,3.21,0x4b6870,5)
       }
     }
     if(main&&!l){
       detail(0,.5*h,-d/2-1.83,span,.34,3.77,hx?cap:stone);
       detail(0,.5*h-.198,-d/2-3.42,span-.42,.06,.22,0xffe7a6,7)
     }
   }
   if(!main)return;
   const sign=blockAt(b,n-1,'trim',w*.282,H-1.35,-d/2-.76,9.1,3.82,.36,0x184e65,4);
   for(let k of [-1,1])band(b,sign,w*.282+k*.86,H-1.35,-d/2-.99,.56,2.73,.18,white,7);
   band(b,sign,w*.282,H-1.35,-d/2-.99,1.47,.56,.18,white,7)
 }
 function gallery(q,end){
   // The entrance lobby is protected for returning players. The elevated
   // glazed walkway behind it can be broken independently of that lobby.
   const length=end-16,blocks=ceil(length/8),span=length/blocks;
   const b=parcel(q,q.name+' · 连廊',0,16+length/2,11,length,8.66,1,'court');
   const lane=blockAt(b,0,'floor',0,-.09,0,10.7,.205,length,0xbbbeb9,48,0,3,blocks*2);
   for(const side of [-1,1])band(b,lane,side*4.4,.028,0,.31,.028,length,0xebe4cc,4);
   for(let i=0;i<blocks;i++){
     const v=span*(i+.5)-length/2;
     for(const side of [-1,1]){
       const post=blockAt(b,0,'core',side*3.69,2.46,v,.55,4.92,.62,white,4);
       band(b,post,side*3.69,.36,v,.744,.72,.82,slate,5)
     }
     const wing=blockAt(b,1,'wall',0,6.72,v,8.29,3.84,span+.01,blue,6);
     for(const dir of [-1,1]){
       band(b,wing,0,6.72+dir*1.78,v,8.97,.47,span+.03,white,4);
       band(b,wing,dir*4.21,6.72,v,.2,3.3,.27,white,4);
       band(b,wing,dir*4.21,5.58,v,.2,.18,span,0x99c3c8,4)
     }
   }
 }
 function campus(q){
   // From the street, -V faces out, U runs parallel to the kerb. Local
   // footprints leave a protected landing and an open approach on both sides.
   const plans={
     11:[[-1,35,70,21,4],[-26,73,27,43,8],[19,83,50,20,6]],
     12:[[-29,58,110,32,5],[54,53,36,32,4],[-68,127,32,87,5],
         [4,127,30,87,5],[-15,192,138,31,5],[33,254,95,34,11],[-75,253,42,35,7]],
     13:[[0,62,149,33,6],[-64,101,21,43,5],[64,101,21,43,5],[-36,148,95,28,13]],
     14:[[34,81,112,25,5],[-55,53,29,71,4],[32,126,96,26,15],[61,41,41,33,4]],
     15:[[-14,59,155,29,5],[-75,114,27,62,7],[-21,149,71,26,8],
         [63,94,63,25,6],[52,117,51,20,6],[44,137,36,19,6],[36,153,19,13,6]]
   };
   const plan=plans[q.id];
   plan.forEach((a,i)=>hall(q,...a,i===0));
   gallery(q,plan[0][1]-plan[0][3]*.5);
   const size=q.id===11?31:54;
   const b=parcel(q,q.name+' · 前庭',0,12,size*2,32,3.3,1,'court');
   const p=blockAt(b,0,'floor',0,-.073,0,size*2,.18,25,0xb8b8ad,48,0,12,5);
   for(const sign of [-1,1]){
     const offset=sign*(size+10)/2,len=size-10;
     band(b,p,offset,.025,1,len,.018,8.2,0x888d8e,0);
     band(b,p,offset,.04,4.75,len,.018,.13,white,4);
     for(const v of [-9,8]){
       const hedge=blockAt(b,0,'trim',offset,.283,v,len-3.7,.56,2.84,ivory,4);
       band(b,hedge,offset,.863,v,len-4.2,.67,2.31,0x517952,1);
       if(v<0){
         const n=q.id===11?2:5;
         for(let k=0;k<n;k++){
           const u=offset+(k-(n-1)*.5)*7.8,h=k%2?3.66:4.37;
           const trunk=blockAt(b,0,'tree',u,h*.5,v,.38,h,.38,0x695339,51);
           for(const s of [-1,1])band(b,trunk,u+s*.64,h+s*.54,v,3.41,3.72,3.88,
             s<0?0x477850:k%2?0x92ab57:0x69924f,52,.77*k,.33,0,1,1,greens)
         }
       }
     }
   }
   if(q.id!==12)return;
   // North-south campus aisle between the outpatient wings and the wards.
   const drive=parcel(q,q.name+' · 院内通道',0,221,207,11,4.65,1,'court');
   const lane=blockAt(drive,0,'floor',0,-.07,0,207,.18,11,0x8c918f,48,0,32,2);
   for(let i=-100;i<104;i+=8)band(drive,lane,i,.035,0,4,.019,.14,0xe9d6ad,4);
   for(const s of [-1,1]){
     for(const k of [-1,1])blockAt(drive,0,'core',s*95,2.12,k*5,.61,4.24,.69,0xb4582b,4);
     const gate=blockAt(drive,1,'floor',s*95,4.36,0,3.17,.42,11.8,ivory,4);
     band(drive,gate,s*96.59,4.36,0,.13,.36,10.98,0xffaa6a,7)
   }
 }
 function service(q){
   // V is the length of the car, -U is toward the road. Space on both
   // sides of the pumps allows an approach and a through departure.
   const gas=q.kind==='fuel',color=gas?(q.id===49?0x126fb1:q.id===52?0x155970:0xc5352b):0x088f83;
   const accent=gas?0xffdb51:0x6bffe5,depth=gas?46:24;
   const b=parcel(q,q.name+(gas?'加油站':'充电站'),0,0,gas?38:18,depth,gas?6.8:4.4,1,'fuel');
   const curb=CDRoads.nearest(q.x,q.z,0,52,s=>s.k>0&&abs(s.y)+abs(s.dy)<.24&&s.r.kind!=='pedestrian');
   const width=gas?39:19,join=curb?clamp(curb.d-curb.s.half-width*.5,0,3.6):0;
   const tile=blockAt(b,0,'floor',-join*.5,-.103,0,width+join,.251,depth,0xadb0ae,48,0,7,8);
   const side=gas?3.84:3.34;
   for(const s of [-1,1]){
     // Directional markings and aisle edges are flush with the concrete.
     const z=s*(gas?14:7);
     band(b,tile,0,.033,z,.29,.018,3.9,white,4);
     for(const k of [-1,1]){
       band(b,tile,k*.43,.034,z-1.31,.27,.018,1.58,white,4,k*.64);
       band(b,tile,k*2.62,.036,z*.66,.128,.019,gas?12:7,white,4)
     }
     const x=side*s;
     const island=blockAt(b,0,'trim',x,.119,0,1.73,.23,gas?14:6.15,0x8a9293,4);
     band(b,island,x,.23,0,1.78,.133,gas?14.16:6.25,accent,4);
     for(const z of gas?[-5.38,5.38]:[-2.12,2.12]){
       const y=gas?2.72:1.93;
       const beam=blockAt(b,0,'core',x,y,z,.51,2*y,.61,white,4);
       band(b,beam,x,1.33,z,.62,.23,.72,color,4);
       band(b,beam,x,1.57,z,.62,.13,.72,accent,7)
     }
     for(const z of gas?[-3.12,3.12]:[0]){
       const pump=blockAt(b,0,'wall',x,1.28,z,1.06,2.16,1.56,color,5);
       band(b,pump,x,1.56,z,1.11,1.08,1.59,white,5);
       band(b,pump,x,1.61,z,1.17,.7,1.21,slate,5);
       band(b,pump,x,1.73,z,1.19,.149,.84,0x91ffee,7);
       band(b,pump,x,2.27,z,1.23,.18,1.79,accent,7);
       for(let k of [-1,1]){
         band(b,pump,x,1.19,z+k*.99,.087,1.08,.097,slate,5);
         band(b,pump,x,1.74,z+k*.871,.094,.18,.36,slate,5);
         band(b,pump,x,.698,z+k*.882,.087,.08,.34,slate,5)
       }
     }
   }
   const W=gas?21:12,D=gas?18:7.22,Y=gas?5.84:4.11;
   const lid=blockAt(b,1,'floor',0,Y,0,W,.7,D,white,4);
   if(q.id===50){
     for(const edge of [-1,1]){
       band(b,lid,edge*W*.5,Y+.08,0,.135,.49,D-5.1,color,4);
       band(b,lid,0,Y+.08,edge*D*.5,W-5.1,.49,.135,color,4)
     }
   }else band(b,lid,0,Y+.12,0,W+.13,.56,D+.13,color,4);
   band(b,lid,0,Y-.204,0,W+.15,.106,D+.15,accent,7);
   for(const s of [-1,1]){
     for(const v of [0,1,2])band(b,lid,(.72+v*3)*s,Y-.406,0,.177,.084,D-1,0xe2faff,7);
     band(b,lid,s*W*.255,Y+.42,0,W*.45,.17,D*.82,0x536a75,5)
   }
   if(gas){
     // Suspended grade markers at the approach end of each island.
     for(const s of [-1,1]){
       const x=side*s;
       for(const d of [-1,1])band(b,lid,x+d*.61,5.23,7.88,.046,.68,.051,slate,5);
       band(b,lid,x,4.61,7.88,1.57,1.03,.14,slate,5);
       for(const [u,digit] of [[x-.33,9],[x+.33,s<0?2:5]]){
         for(let k=-1;k<=1;k++)band(b,lid,u,4.61+k*.36,7.97,.424,.082,.053,accent,7);
         for(const dir of [-1,1])if(digit===9||digit===2&&dir===1||digit===5&&dir===-1)
           band(b,lid,u+dir*.19,4.79,7.97,.084,.37,.053,accent,7);
         band(b,lid,u+(digit===2?-.19:.19),4.43,7.97,.084,.37,.053,accent,7)
       }
     }
     const kiosk=blockAt(b,0,'wall',15,2.07,0,7.12,4.14,18.15,ivory,4);
     band(b,kiosk,11.4,1.84,0,.33,3.26,17.42,0x427488,6);
     band(b,kiosk,14.2,4.13,0,9.33,.48,18.74,color,5);
     for(let v=-8;v<=8;v+=2)band(b,kiosk,11.19,1.78,v,.16,3.38,.11,white,4)
   }
   // Street-facing pylon with a pump and hose or lightning bolt.
   const X=gas?-15.23:-7.4;
   const post=blockAt(b,0,'trim',X,2.81,0,.65,5.62,2.45,slate,4);
   band(b,post,X,4.44,0,.78,2.29,2.61,color,4);
   if(gas){
     band(b,post,X,4.52,-.23,.83,1.52,1.08,white,7);
     band(b,post,X,4.87,-.23,.85,.54,.73,slate,5);
     band(b,post,X,4.36,.673,.83,1.14,.145,white,7);
     band(b,post,X,3.826,.437,.83,.136,.51,white,7)
   }else{
     for(const k of [-1,1])band(b,post,X,4.42+k*.367,k*.224,.82,1.21,.34,white,7,0,-.61);
     band(b,post,X,4.42,0,.82,.227,1.28,white,7)
   }
   for(let k=0;k<3;k++)band(b,post,X,2.58-.64*k,0,.71,.208,1.84,k===2?accent:white,7)
 }
 function build(){
   for(const q of clinics)campus(q);
   for(const q of bays)service(q)
 }
 return {clinics,doors,bays,reserved,clearDoor,build}
})();
