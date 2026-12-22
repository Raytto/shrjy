// Local boat visual models, in metres. Bow faces -Z, waterline y=0.
// The hull, deck and fittings use separate low-poly sections.
// Static panels share a single moving batch with the game's existing lighting.
const JinjiangShapes=(()=>{
 const sides=[-1,1],ivory=0xfff4db,salt=0xfffdf1,graphite=0x192732,steel=0xadbfca,
   navy=0x113449,ink=0x0d2330,glass=0x184760,caramel=0xbd8254,oak=0xd6a36c,
   mango=0xffac1d,orange=0xf85017,red=0xcc2c17,foam=0xd4ffff,turquoise=0x39dada,
   teal=0x166683,warm=0xffc466;
 const hullFrame=M(),flat=M(),detail=M(),aft=M(),seat=M(),temp=M(),pose=M(),chest=M(),blade=M();
 const specs={
   speed:{helm:[.424,.824,.097],beam:2.6,len:5.7,eye:1.403,boom:8.9,lift:1.64},
   kayak:{helm:[0,.334,.221],beam:.84,len:3.65,eye:.916,boom:5.91,lift:1.02},
   raft:{helm:[0,.38,.17],beam:1.16,len:3,eye:.966,boom:5.64,lift:1.02},
   row:{helm:[0,.66,-.69],beam:2.18,len:4.82,eye:1.24,boom:7.42,lift:1.28},
   yacht:{helm:[.355,2.388,.166],beam:3.35,len:8.6,eye:2.969,boom:12.46,lift:2.61}
 };
 const plans=new Map();
 let skin=null;
 function panels(){
   if(skin)return skin;
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,0,1,0,0,0,1,0]),3));
   g.setAttribute('normal',new T.BufferAttribute(new Float32Array([0,0,1,0,0,1,0,0,1]),3));
   g.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,0,1,0,0,1]),2));
   skin=new Batch(g,6144,true);
   g.dispose();
   return skin
 }
 function shape(type,lod){
   const fast=type==='speed',slim=type==='kayak',big=type==='yacht',near=!lod,far=lod===2;
   const rows=[],panel=panels();
   function box(x,y,z,w,h,d,c,t=5,a=0,p=0,r=0,B=dyn){
     rows.push([B,trs(M(),x,y,z,w,h,d,a,p,r),c,t])
   }
   function line(a,b,w,c,t=5,h=w){
     const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],len=hypot(x,y,z);
     box(a[0]+x*.5,a[1]+y*.5,a[2]+z*.5,w,h,len+w*.23,c,t,atan2(x,z),-Math.asin(clamp(y/len,-1,1)))
   }
   function face(points,normal,c,t=5){
     const origin=V(...points[0]),out=V(...normal);
     for(let i=2;i<points.length;i++){
       let x=V(...points[i-1]).sub(origin),y=V(...points[i]).sub(origin),z=V().crossVectors(x,y);
       if(z.lengthSq()<1e-12)continue;
       if(z.dot(out)<0){[x,y]=[y,x];z.negate()}
       rows.push([panel,M().makeBasis(x,y,z.normalize()).setPosition(origin),c,t])
     }
   }
   if(type==='raft'){
     // Seven tied cedar logs with staggered ends and two rope lashings.
     for(let j=-3;j<=3;j++){
       const d=2.98-.026*j*j;
       box(j*.162,.021,0,.161,d,.161,j%2?caramel:oak,5,0,HPI,0,wheel);
       if(near)for(const q of sides)box(j*.162,.021,q*d*.5,.122,.01,.122,0xa3683b,5,0,HPI,0,wheel)
     }
     for(const q of sides){
       box(0,.128,q*1.013,1.16,.083,.157,0x875431);
       for(const k of sides){
         if(!far)for(const z of [-.038,.038])box(k*.416,.047,q*1.013+z,.047,.292,.041,ivory);
         line([q*.46,.128,k*1.048],[q*.46,.19,k*1.048],.063,navy)
       }
       box(0,.205,.172+q*.09,1.04,.081,.169,caramel)
     }
     if(!far)for(let j=-3;j<=3;j++)box(0,.121,.172+j*.235,1.06,.043,.226,j%2?0xb17549:0xb9774d);
     return rows
   }
   if(type==='row'){
     // Splayed, clinker-built sides, a raised prow and split lifting strakes.
     const ribs=[[-2.39,.042,.684],[-1.89,.67,.557],[-1.18,.97,.482],[0,1.066,.459],
       [1.28,.984,.482],[2.01,.73,.529],[2.391,.036,.574]];
     for(const q of sides){
       const point=([z,w,y],f)=>[q*w*(.693+.307*f),-.139+(y+.139)*f,z];
       for(let j=1;j<ribs.length;j++){
         const p=ribs[j-1],r=ribs[j],count=far?1:3;
         for(let k=1;k<=count;k++){
           const a=(k-1)/count,b=k/count;
           const side=[point(p,a),point(r,a),point(r,b),point(p,b)];
           face(side,[q,-.38,0],a===0?0x20494a:k===2?0x207072:0x974725);
           face(side,[-q,.38,0],k===2?0xa96737:caramel);
           if(near&&k<count)line(side[2],side[3],.026,k===1?ivory:0xf6b553)
         }
         const floor=[point(p,.34),point(r,.34),[0,.074,r[0]],[0,.074,p[0]]];
         face(floor,[0,1,0],j%2?0x9c6238:0x945836);face(floor,[0,-1,0],navy);
         line(point(p,1),point(r,1),.099,oak,5,.072);
         if(!far)line(point(r,.34),point(r,.96),.064,0x6f422d)
       }
       box(0,.489,q*.81+.12,1.946,.078,.351,oak);
       for(const k of sides)box(.548*k,.268,q*.81+.12,.083,.37,.226,0x71452e);
       if(!far){
         for(const k of sides)box(.962*k,.554,q*.81-.115,.074,.125,.1,steel);
         box(0,.357,q*1.91,.762,.082,.249,caramel);
         box(0,.504,q*2.276,.081,.354,.1,0x70391e);
         box(0,.687,q*2.276,.163,.052,.134,warm)
       }
     }
     if(near)for(let k=-3;k<=3;k++)box(k*.19,.112,0,.176,.043,abs(k)===3?2.148:3.28,k%2?0xb17743:0xc68850);
     if(!far)for(let i=0;i<12;i++){
       const rim=k=>[.231*sin(k*PI/6),.421,1.93+.231*cos(k*PI/6)];
       line(rim(i),rim(i+1),.085,i%3?orange:ivory)
     }
     return rows
   }
   if(type==='paddle'){
     // Rounded tip, raised central ridge and a narrow coloured edge. Width
     // runs along local Y, so the power face can turn normal to the current.
     const sections=[[1.008,.027,.016],[1.117,.079,.023],[1.33,.112,.021],
       [1.457,.103,.016],[1.537,.065,.009]];
     for(const q of sides){
       for(let i=1;i<sections.length;i++){
         const a=sections[i-1],b=sections[i],rim=p=>[p[0],q*p[1],0];
         for(const k of sides){
           const rib=p=>[p[0],0,k*p[2]];
           face([rib(a),rim(a),rim(b),rib(b)],[0,q*.23,k],i===4?mango:q===1?orange:0xe64613)
         }
       }
       for(const i of [0,4]){
         const [x,r,h]=sections[i];
         face([[x,0,-h],[x,q*r,0],[x,0,h]],[i?1:-1,0,0],i?mango:graphite)
       }
     }
     return rows
   }
   // Section station, half-beam, sheer, keel. Rise the keel and flare the
   // deck at each stem. The kayak is double-ended; powered craft have transoms.
   const full=slim?
     [[-1.825,.017,.313,.164],[-1.45,.185,.253,-.03],[-.82,.347,.203,-.127],[-.19,.42,.189,-.157],
      [.35,.408,.18,-.143],[.81,.337,.2,-.112],[1.44,.178,.23,-.036],[1.825,.018,.284,.16]]:
     fast?
     [[-2.85,.047,.838,.263],[-2.42,.539,.757,-.003],[-1.64,1.017,.654,-.189],
      [-.81,1.233,.551,-.254],[.3,1.30,.507,-.316],[1.38,1.247,.506,-.287],[2.26,1.09,.597,-.248]]:
     [[-4.3,.057,1.146,.128],[-3.77,.693,1.065,-.173],[-2.835,1.276,.947,-.363],
      [-1.71,1.579,.862,-.477],[-.26,1.675,.81,-.511],[1.32,1.63,.745,-.491],[3.52,1.447,.665,-.392]];
   const profile=far?full.filter((_,k)=>k===0||k===full.length-1||k%2===1):full;
   const colour=big?ivory:fast?orange:mango,bottom=slim?orange:fast?red:navy;
   const hull=profile.map(([z,r,y,low])=>{
     const h=y-low,belt=y-h*(slim?.473:big?.447:.376);
     return sides.map(k=>[[k*r*.941,y,z],[k*r,belt,z],[k*r*.972,belt-h*.125,z],[k*r*.653,low+h*.219,z],[0,low,z]])
   });
   for(let j=1;j<hull.length;j++){
     const a=hull[j-1],b=hull[j];
     face([a[0][0],a[1][0],b[1][0],b[0][0]],[0,1,0],slim?mango:fast?(j<=3?orange:graphite):j<4?ivory:caramel);
     for(let q=0;q<2;q++){
       const s=sides[q],p=a[q],r=b[q];
       const strip=(i,k,c)=>face([p[i],p[k],r[k],r[i]],[s,i>=2?-.51:.13,0],c);
       if(far){
         strip(0,2,colour);strip(2,4,bottom)
       }else{
         strip(0,1,colour);strip(1,2,slim?graphite:big?navy:ivory);strip(2,3,bottom);strip(3,4,slim?red:ink);
         line(p[0],r[0],slim?.023:big?.064:.086,slim?orange:fast?ivory:navy);
         if(near&&!slim)line(p[2],r[2],.028,big?oak:ink)
       }
     }
   }
   for(const i of [0,hull.length-1]){
     const [a,b]=hull[i];
     face([...a,...b.slice(0,-1).reverse()],[0,0,i?1:-1],slim?orange:big?ivory:red)
   }
   if(slim){
     box(0,.194,.03,.52,.044,1.23,graphite);
     box(0,.223,.237,.419,.045,.496,ink);
     box(0,.37,.442,.44,.344,.078,graphite,4,0,.149);
     // A roll-top bag is stowed across the rear deck under two tie-downs.
     box(0,.301,1.043,.222,.336,.203,teal,5,0,0,HPI,far?dyn:wheel);
     if(near){
       for(const q of sides)box(.118*q,.302,1.043,.229,.031,.21,graphite,5,0,0,HPI,wheel);
       box(.176,.302,1.043,.033,.094,.169,steel);
       box(0,.406,1.055,.106,.019,.04,ivory);
       box(0,.23,-1.087,.301,.059,.33,graphite,4,0,.082,0,wheel);
       box(0,.254,-1.087,.236,.031,.246,ink,4,0,.082,0,wheel);
       line([-.06,.279,-1.1],[.06,.279,-1.1],.023,steel);
       for(const s of sides){
         line([s*.27,.221,-.607],[s*.29,.218,.516],.035,graphite);
         line([s*.282,.244,-.292],[s*.295,.244,.282],.019,ivory);
         line([s*.218,.238,.809],[-s*.189,.39,1.231],.017,ink);
         line([s*.135,.27,-1.378],[-s*.075,.295,-1.61],.015,graphite);
         line([s*.119,.277,1.41],[s*.055,.302,1.668],.016,ink)
       }
       box(0,.253,1.679,.139,.064,.153,graphite)
     }
   }else{
     // Twin helmside seats, stitched backrests and the low instrument shelf.
     const [x,y,z]=specs[type].helm;
     for(const s of sides){
       const cx=s*x;
       box(cx,y-.17,z,.554,.14,.489,fast?caramel:ivory);
       box(cx,y+.022,z+.21,.565,.45,.123,ivory,5,0,.115);
       if(!far){
         box(cx,y+.035,z+.278,.471,.26,.03,fast?red:caramel,5,0,.115);
         box(cx,y+.196,z+.22,.488,.09,.159,fast?caramel:oak);
         box(cx,y-.29,z,.21,.275,.229,graphite);
         for(const k of sides)box(cx+.24*k,y-.08,z-.021,.066,.083,.391,fast?ivory:caramel)
       }
     }
     const dashZ=z-.753;
     box(0,y-.091,dashZ-.071,big?2.103:1.803,.455,.462,fast?ink:ivory,5,0,.071);
     box(0,y+.118,dashZ,big?2.12:1.859,.116,.434,big?caramel:navy,5,0,.133);
     if(near){
       box(x,y+.205,dashZ+.07,.536,.241,.127,big?oak:graphite,4,0,-.258);
       for(const q of [-1,0,1]){
         const cx=x+q*.166,cy=y+(q?.222:.258),cz=dashZ+.143;
         const radius=q?.063:.077;
         box(cx,cy,cz,radius*2,.039,radius*2,big?0xa16c34:steel,5,0,1.313,0,wheel);
         box(cx,cy,cz+.006,radius*1.70,.039,radius*1.70,big?ivory:ink,4,0,1.313,0,wheel);
         // Graduations sit on the tilted face of each dial, behind
         // the moving needles. The centre dial reads water speed.
         const n=q?2:6;
         for(let j=0;j<=n;j++){
           const a=-2.09+4.18*j/n,r=.76*radius;
           box(cx+r*sin(a),cy+.006+.967*r*cos(a),cz+.027-.255*r*cos(a),
             .005,.012,.003,j===n?red:big?navy:salt,5,0,-.257,-a)
         }
       }
       box(-.126,y+.187,dashZ+.102,.371,.223,.059,big?ivory:graphite,4,0,-.273);
       box(-.126,y+.187,dashZ+.14,.321,.174,.016,0x093444,5,0,-.273);
       const mapPoint=(u,v)=>[-.126+u,y+.187+v,dashZ+.151-.28*v];
       const river=[[-.143,.034],[-.083,-.018],[-.021,-.018],[.054,.036],[.145,.025]];
       for(let j=1;j<river.length;j++)line(mapPoint(...river[j-1]),mapPoint(...river[j]),.017,turquoise,7,.008);
       box(x+.333,y+.121,dashZ+.146,.108,.079,.202,big?caramel:graphite)
     }
     // Low smoked spray deflector. The driver's eye is above the coaming.
     const edge=big?1.115:.98;
     for(const s of sides){
       const bow=[0,y+.374,z-.781],corner=[s*edge,y+.331,z-.594],end=[s*(edge+.082),y+.115,z+.304];
       const low=[0,y+.12,z-.972],ankle=[s*edge,y+.053,z-.768];
       face([low,bow,corner,ankle],[0,.321,-1],glass,6);
       face([ankle,corner,end,[end[0],y-.039,end[2]]],[s,0,-.066],glass,6);
       if(!far){
         line(bow,corner,.038,steel);line(corner,end,.038,steel);
         line(ankle,corner,.049,navy);
         box(s*(edge+.088),y+.117,z-.033,.084,.062,.179,s>0?0x45f49d:0xff5240,7)
       }
     }
     if(fast){
       for(const s of sides){
         box(s*1.055,.694,.261,.259,.34,2.139,orange);
         box(s*1.064,.859,.375,.217,.094,1.781,ivory);
         box(s*.614,.527,2.48,.481,.648,.562,graphite);
         box(s*.614,.818,2.466,.52,.19,.612,red);
         if(!far){
           line([s*.042,.818,-2.737],[s*.312,.664,-1.537],.093,ivory,5,.037);
           line([s*.118,.79,-2.517],[s*.426,.666,-1.506],.078,ink,5,.032);
           box(s*.623,.685,1.732,.521,.232,.762,red);
           box(s*.623,.803,1.727,.42,.041,.656,graphite);
           box(s*.614,.829,2.776,.319,.042,.033,0xff6638,7);
           if(near){
             for(let u=-2;u<=2;u++)box(s*.623,.822,1.727+u*.112,.378,.031,.056,steel,5,0,.183);
             box(s*.614,.422,2.752,.32,.125,.32,ink,4,0,HPI,0,wheel);
             box(s*.614,.422,2.786,.196,.09,.196,teal,5,0,HPI,0,wheel)
           }
         }
       }
       box(0,.712,.991,1.701,.179,.435,caramel);
       box(0,.823,1.153,1.748,.398,.142,ivory,5,0,.136);
       if(near)for(let j=-3;j<=3;j++)box(j*.228,.841,1.083,.209,.321,.041,caramel,4,0,.136)
     }else{
       // Raised flybridge, teak step, dark wrap-around salon and open aft deck.
       box(0,.938,.334,2.739,.441,3.807,ivory);
       box(0,1.489,.412,2.553,.74,3.397,glass,6);
       box(0,1.451,-1.416,2.51,.872,.218,glass,6,0,.454);
       box(0,1.955,.497,2.87,.228,3.721,ivory);
       box(0,2.073,.514,2.584,.047,3.353,oak);
       box(0,.646,3.762,2.551,.211,.97,ivory);
       box(0,.764,3.796,2.38,.056,.796,caramel);
       box(0,.906,3.068,2.428,.282,.454,ivory);
       box(0,1.107,3.199,2.422,.317,.162,oak);
       for(const s of sides){
         box(s*1.32,1.507,.139,.11,.824,.191,ivory,5,0,.142);
         box(s*1.323,1.549,2.025,.134,.8,.17,ivory,5,0,-.19);
         box(s*1.321,2.117,.609,.154,.251,2.842,ivory);
         box(s*.429,1.036,-2.435,.765,.165,1.348,0xf2d3a3,5,0,.105);
         box(s*.429,1.116,-1.963,.742,.19,.43,ivory,5,0,.228);
         if(!far){
           box(s*1.436,1.952,.45,.021,.044,3.437,navy);
           line([s*1.267,2.14,1.047],[s*1.124,3.362,1.564],.132,ivory);
           line([s*1.248,2.22,.828],[s*1.124,3.289,1.411],.055,navy);
           box(s*1.403,1.055,2.716,.204,.583,1.458,ivory);
           box(s*1.401,1.363,2.713,.222,.056,1.378,oak);
           box(s*1.184,1.119,3.479,.277,.056,.071,warm,7);
           for(const j of [1,2,3]){
             const a=full[j-1],b=full[j];
             const post=v=>[s*v[1]*.919,v[2]+.38,v[0]];
             line(post(a),post(b),.029,steel);
             line(post(b),[s*b[1]*.919,b[2],b[0]],.031,steel)
           }
           if(near){
             for(const z of [-.95,-.48,.78,1.249])box(s*1.281,1.483,z,.031,.694,.06,steel);
             for(const z of [-.91,.116,1.147])box(s*1.565,.632,z,.098,.117,.472,navy);
             for(let j=0;j<2;j++)box(s*(.858+j*.466),.555,4.223,.036,.776,.04,steel);
             for(let j=0;j<3;j++)box(s*1.079,.383+j*.157,4.235,.463,.032,.055,caramel)
           }
         }
       }
       if(!far){
         box(0,3.385,1.555,2.449,.159,.429,ivory);
         box(0,3.33,1.775,2.197,.046,.047,warm,7);
         box(0,3.534,1.54,.592,.173,.509,steel,5,0,0,0,wheel);
         box(0,3.616,1.54,.581,.07,.498,salt,5,0,0,0,wheel);
         box(.038,2.292,1.559,1.751,.317,.478,ivory);
         box(.038,2.481,1.711,1.782,.292,.162,caramel);
         box(0,1.523,2.117,.089,.728,.061,navy);
         for(const x of [-.871,-.399])line([x,.75,2.624],[x,2.312,2.164],.044,steel);
         for(let j=0;j<6;j++)box(-.635,.94+.203*j,2.576-.061*j,.499,.052,.157,oak);
         for(let j=0;j<12;j++){
           const a=j*TAU/12;
           box(.699+.236*sin(a),1.484+.236*cos(a),2.221,.144,.092,.085,j%3===0?ivory:orange,5,0,0,-a)
         }
         if(near)for(let j=-6;j<=6;j++)box(j*.178,.794,3.799,.017,.009,.716,oak)
       }else{
         // Keep the radar arch on the far silhouette at the last LOD.
         for(const q of sides)line([q*1.22,2.14,1.047],[q*1.12,3.36,1.56],.139,ivory);
         box(0,3.385,1.555,2.449,.159,.429,ivory);
         box(0,3.552,1.54,.588,.188,.501,salt)
       }
     }
   }
   rows.panels=rows.filter(q=>q[0]===panel).length;
   return rows
 }

 function align(c){
   const still=c!==vehicle&&!c.motorRemote,phase=(c.x+c.z)*.119;
   const pitch=c.pitch||0,roll=c.roll||0;
   return trs(hullFrame,c.x,c.y+(still?.021*sin(sim*2.181+phase):0),c.z,1,1,1,-c.a,
     pitch+(still?.009*sin(sim*1.82+phase):0),roll+(still?.018*cos(sim*1.69+phase):0))
 }
 function stick(frame,a,b,w,h,colour,t=5,overlap=0){
   const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,len=hypot(dx,dy,dz);
   if(len<.0001)return;
   model(frame,a.x+dx*.5,a.y+dy*.5,a.z+dz*.5,w,h,len+overlap,colour,t,atan2(dx,dz),-Math.asin(clamp(dy/len,-1,1)))
 }
 function wheelAt(c,v,turn){
   const [x,y,z]=v.helm,angle=-turn*1.19,yacht=c.jinjiang==='yacht';
   const speed=clamp(abs(c.sp||0)/(yacht?14:26)),thrust=RigRide.read(c)?.thrust??speed;
   detail.multiplyMatrices(hullFrame,trs(temp,x,y+.134,z-.443,1,1,1,0,-.224,angle));
   const point=a=>V(.163*sin(a),.163*cos(a),0);
   let p=point(0);
   for(let j=1;j<=18;j++){
     const q=point(j*TAU/18);
     const trim=j===18||j===1;
     stick(detail,p,q,.031,.03,trim?(yacht?ivory:orange):yacht?0x904b28:graphite,5,.007);
     if(j%6===3)stick(detail,V(),q,.024,.031,yacht?0xdbc480:steel);
     p=q
   }
   model(detail,0,0,0,.101,.091,.101,ink,5,0,HPI,0,wheel);
   model(detail,0,0,.049,.058,.017,.058,yacht?oak:salt,5,0,HPI,0,wheel);
   for(let j=-1;j<=1;j++){
     const reading=j===0?speed:j<0?thrust:clamp(.5+(c.pitch||0)*4.7);
     const a=reading*4.18-2.09,r=j?.022:.028;
     model(hullFrame,x+.166*j+r*sin(a),y+(j?.228:.264)+.967*r*cos(a),z-.578-.255*r*cos(a),
       .008,r*1.93,.006,yacht?red:j?turquoise:mango,yacht?5:7,0,-.257,-a)
   }
   // Heading pointer on the chart; the lever responds to actual throttle.
   model(hullFrame,-.142+.017*sin(c.a),y+.169+.017*cos(c.a),z-.586,
     .012,.042,.006,orange,7,0,-.273,-c.a);
   const tilt=.11-.666*thrust*(c.sp<0?-1:1);
   detail.multiplyMatrices(hullFrame,trs(temp,x+.333,y+.146,z-.57,1,1,1,0,tilt));
   model(detail,0,.072,0,.029,.173,.035,steel);
   model(detail,0,.159,0,.072,.058,.084,yacht?navy:red)
 }
 function bladePair(frame,mid,axis,lift,stowed=false){
   if(!plans.has('paddle'))plans.set('paddle',shape('paddle',0));
   const along=t=>mid.clone().addScaledVector(axis,t);
   stick(frame,along(-1.07),along(1.07),.035,.034,steel);
   stick(frame,along(-.616),along(.616),.042,.042,ink);
   for(const q of sides){
     // The two faces are fixed 36 degrees apart. Rolling the entire shaft
     // in the hands brings the working blade broadside at mid-stroke.
     const d=axis.clone().multiplyScalar(q);
     const up=V(-axis.y,axis.x,0).normalize().applyAxisAngle(axis,
         (stowed?HPI:.15+.31*lift)+q*.31);
     const n=V().crossVectors(d,up);
     blade.multiplyMatrices(frame,temp.makeBasis(d,up,n).setPosition(mid));
     for(const [batch,matrix,colour,id] of plans.get('paddle'))batch.add(flat.multiplyMatrices(blade,matrix),colour,id);
     model(blade,.969,0,0,.083,.067,.062,graphite);
     model(blade,.921,0,0,.021,.058,.055,mango)
   }
 }
 function bladeSpray(c,mid,axis,lean,power){
   // The blade enters and leaves at its actual water-plane intersection.
   // Use the same vertical reference as the physics step, including waves.
   if(!power||abs(lean)<.53)return;
   const side=lean<0?1:-1,water=RigRide.read(c)?.floor??c.y-.059;
   const o=mid.clone().applyMatrix4(seat);
   const tip=mid.clone().addScaledVector(axis,side*1.537).applyMatrix4(seat);
   if(tip.y>=water||o.y<=water)return;
   const d=(o.y-water)/(o.y-tip.y),x=mix(o.x,tip.x,d),z=mix(o.z,tip.z,d);
   const energy=clamp((water-tip.y)*6.1)*clamp(power*2);
   if(energy<.022)return;
   const t=trail(c);
   if(t.side!==side||sim-t.last>.442||sim<t.last){
     t.swirls.push({x,y:water,z,a:c.a,side,t:sim});
     if(t.swirls.length>3)t.swirls.shift();
     t.side=side;t.last=sim
   }
   trs(aft,x,water+.018,z,1,1,1,-c.a);
   for(let i=0;i<7;i++){
     const u=(sim*3.2+i*.372)%1,a=i*2.43;
     const r=(.056+.138*u)*energy;
     model(aft,r*cos(a),i%3===1?.47*u*(1-u)*energy:0,r*sin(a)+u*.082,
       .044*energy,.018+.019*energy,.046+.043*energy,foam,5,a,0,0,drops)
   }
 }
 function pilot(c,v,who,first,turn,slim){
   const [x,y,z]=v.helm,k=.804;
   seat.multiplyMatrices(hullFrame,trs(temp,x,y,z,k,k,k,PI));
   const art=People.art,s=People.of(who),power=clamp(abs(c.paddle||0)),phase=c.stroke||0;
   // The physics stroke lasts half a turn and peaks at sin²(phase).
   // Start level, reach forwards, immerse at mid-stroke, draw aft and
   // recover level at nπ. Negative phases reverse the sequence naturally.
   const wave=sin(phase),u=abs(wave),r=clamp(u*2.32),amp=clamp(power*8)*(.84+.16*power);
   const raise=r*r*(3-2*r);
   const lean=wave*(1.13-.13*u*u)*amp,reach=-cos(phase)*raise*amp;
   const twist=slim?-.43*reach:0;
   trs(pose,0,0,0,1,1,1,twist,slim?.031+.071*abs(reach):0,slim?.095*lean:0);
   chest.multiplyMatrices(seat,pose);
   if(!first){
     art.seated(s,chest,sim,{hands:false,legs:false,belt:0,
       lean:slim?.19*lean:turn*.35,yaw:slim?-.67*twist:turn*.218,nod:slim?.051*lean:0});
     if(slim){
       for(const q of sides){
         model(chest,q*.169,.187,-.177,.271,.421,.102,orange,5,0,.038,-q*.122);
         model(chest,q*.203,.214,.188,.147,.376,.074,mango,5,0,0,-q*.123);
         model(chest,q*.177,.291,-.233,.142,.063,.014,ivory)
       }
       model(chest,0,.081,-.231,.582,.061,.029,graphite)
     }
   }
   const wheelAngle=-turn*1.19;
   let axis,mid;
   if(slim){
     axis=V(sqrt(1-.4096*lean*lean-.25*reach*reach),.64*lean,.5*reach);
     mid=V(0,.199+.112*amp*raise-.067*abs(lean),.403+.051*abs(lean));
     bladePair(seat,mid,axis,lean);
     bladeSpray(c,mid,axis,lean,power)
   }
   for(const q of sides){
     let palm;
     if(slim){
       palm=mid.clone().addScaledVector(axis,q*.411);
       const foot=V(q*.147,-.091,.757);
       art.leg(s,seat,q,V(q*.133,-.122,0),V(q*.176,.034,.347),foot,BModel.frame(seat,foot.x*1000,-91,757,-.43))
     }else{
       const rx=-q*.154*cos(wheelAngle)-.05*sin(wheelAngle),ry=-q*.154*sin(wheelAngle)+.05*cos(wheelAngle);
       palm=V(-rx/k,(.134+ry*.975)/k,(.443+ry*.222)/k);
       // Both cameras use the same footwell, with soles on the deck.
       const foot=V(q*.149,-.241,.448);
       art.leg(s,seat,q,V(q*.131,-.106,0),V(q*.166,-.049,.281),foot,BModel.frame(seat,q*149,-241,448,-.116))
     }
     const shoulder=V(.316*q,.355,.023).applyMatrix4(pose);
     // Resolve the elbow against an outward/downward pole. Bend absorbs
     // changes in grip distance instead of shortening the lower arm.
     const path=palm.clone().sub(shoulder),d2=path.lengthSq();
     const pole=V(q*.47,-.71,-.18);
     pole.addScaledVector(path,-pole.dot(path)/max(.0001,d2)).normalize();
     const elbow=shoulder.clone().addScaledVector(path,.507);
     elbow.addScaledVector(pole,sqrt(max(.0023,(slim?.281:.296)**2-.257*d2)));
     if(!(first&&q<0&&Online.phoneFrame()))art.arm(s,seat,q,shoulder,elbow,palm,0)
   }
 }
 // A wake belongs to the water, not the yawing boat. Bound its lifetime
 // and keep it out of save games, controls, simulation RNG and collisions.
 const trails=new WeakMap();
 function trail(c){
   let t=trails.get(c);
   if(!t){t={path:[],swirls:[],side:0,last:-10};trails.set(c,t)}
   return t
 }
 function wash(c,v,slim){
   const speed=abs(c.sp||0),yacht=c.jinjiang==='yacht',sign=c.sp<0?-1:1;
   const power=clamp(speed/(slim?5.7:yacht?13:23));
   const water=RigRide.read(c)?.floor??c.y-.059;
   const t=trail(c),samples=t.path;
   const tail=(slim?.26:.335)*v.len*sign,co=cos(c.a),si=sin(c.a);
   const x=c.x-si*tail,z=c.z+co*tail;
   const life=slim?.444:.91;
   const prev=samples.at(-1);
   if(prev&&(sim<prev.t||sim-prev.t>life||hypot(x-prev.x,z-prev.z)>6||prev.sign!==sign))samples.length=0;
   if(power>(slim?.236:.064)&&(!samples.length||hypot(x-prev.x,z-prev.z)>(slim?.201:.472))){
     samples.push({x,y:water,z,co,si,sign,t:sim,power});
     if(samples.length>(slim?10:21))samples.shift()
   }
   aft.identity();
   // Short expanding arcs remain at each paddle contact after the boat
   // has glided on. At a gentle pace this is the kayak's only wake.
   for(const s of t.swirls){
     const f=(sim-s.t)/.67;
     if(f<0||f>=1||abs(s.x-c.x)+abs(s.z-c.z)>12)continue;
     const r=.077+.285*f;
     for(let i=0;i<7;i++){
       const a=s.a+s.side*(f*1.41+i*(i<4?.574:.65)+.377);
       model(aft,s.x+r*cos(a),s.y+.014,s.z+r*sin(a),
         .031*(1-f)+.006,.014,.042+.171*r,i%3?0xb6eeef:0x73c9ce,5,-a,0,0,drops)
     }
   }
   for(const q of sides){
     let ax=x+q*co*v.beam*.41,az=z+q*si*v.beam*.41;
     for(let i=samples.length-1;i>=0;i--){
       const s=samples[i],age=(sim-s.t)/life;if(age>=1)break;
       const wave=sin(s.t*34.17+q*1.23),amount=(1-age)*s.power;
       const width=q*(v.beam*.41+age*(slim?.225:.43+1.67*s.power)+wave*(slim?.007:.031));
       const bx=s.x+s.co*width,bz=s.z+s.si*width,dx=bx-ax,dz=bz-az,len=hypot(dx,dz);
       if(len>.039&&len<3.1&&amount>.027){
         const tint=age>.69?0x73c9ce:wave>0?foam:0xa2e1e4;
         model(aft,(ax+bx)*.5,s.y+.014,(az+bz)*.5,(slim?.054:.222)*(1+.297*wave)*amount,
           .014,len*(.763+.212*wave),tint,5,atan2(dx,dz),0,wave*.109,drops)
       }
       ax=bx;az=bz
     }
   }
   if(slim||power<.078)return;
   // Spray follows the bow. Froth between the two engine wakes is broken
   // up, with larger flecks on acceleration and at the outside of a turn.
   trs(aft,c.x,water,c.z,1,1,1,-c.a);
   for(const q of sides)for(let i=0;i<8;i++){
     const f=(sim*(1.43+power)+i*.618+q*.097+1)%1;
     const mist=power*(1+q*.171*clamp(c.turn||0,-1,1));
     const r=q*(v.beam*.45+mist*(.091+f*.547));
     const d=sign*v.len*(-.12+.518*f);
     model(aft,r,.026+mist*1.27*f*(1-f),d,.027+.051*mist,.028,.056+.104*mist,foam,
       5,q*.322,.59*f,0,drops);
     const b=(sim*1.81+i*.724+q*.069+1)%1;
     model(aft,q*v.beam*(.229+.091*sin(i*17+b*2)),.019+mist*.047*(1-b),
       sign*(v.len*.427+b*(.76+mist*1.355)),(.061+.105*mist)*(1-.48*b),.024,
       .105+.224*mist,b>.53?0x9de2e8:foam,5,-.267*q+.157*i,0,.077*q,drops)
   }
 }
 function rowers(c,first,level){
   for(let i=0;i<c.crew.length;i++){
     const self=c===vehicle&&i===c.parkSeat,who=self?player:c.motorPeople[i];
     if(!who)continue;
     const [x,y,z]=ParkBoats.seat(c,i);
     if(level){People.chair(who,hullFrame,x,y+.147,z,{lod:2,scale:.804});continue}
     const o=c.arms[i]||{},amp=clamp(abs(o.power||0)*3),phase=o.phase||0;
     const dip=sin(phase)**2*amp,sweep=sin(phase*2)*amp;
     seat.multiplyMatrices(hullFrame,trs(temp,x,y,z,.804,.804,.804,PI));
     const art=People.art,s=People.of(who);
     if(!(self&&first))art.seated(s,seat,sim,{hands:false,legs:false,belt:0,nod:sweep*.071,lean:sweep*.13});
     for(const q of sides){
       const foot=V(q*.172,-.523,.413);
       art.leg(s,seat,q,V(q*.138,-.122,0),V(q*.196,-.113,.362),foot,BModel.frame(seat,q*172,-523,413,-.18));
       const out=!x||q*x<0;
       const palm=out?V(q*.412,.152+.101*dip,.297+.213*sweep):V(q*.19,.032,.252);
       const shoulder=V(q*.316,.355,.03),elbow=V(q*.402,.133,palm.z*.46-.103);
       if(!(self&&first&&q<0&&Online.phoneFrame()))art.arm(s,seat,q,shoulder,elbow,palm,0);
       if(!out)continue;
       // Each occupant in a pair controls the outside oar. A solo rower
       // spans the bench and controls both. The palm follows the handle.
       const tip=V(q*(2.665-abs(x)/.804-.232*dip),-.412-.827*dip,.19-1.024*sweep);
       const cut=palm.clone().lerp(tip,.728);
       stick(seat,palm,cut,.061,.061,oak,5,.061);
       stick(seat,cut,tip,.235,.061,0x914226,5,.025);
       stick(seat,tip.clone().lerp(cut,.22),tip,.239,.065,warm);
       const pos=tip.applyMatrix4(seat);
       if(pos.y<c.y-.072&&sim-(o.last??-5)>.296){
         const t=trail(c);
         t.swirls.push({x:pos.x,y:c.y-.059,z:pos.z,t:sim,a:c.a,side:q});
         if(t.swirls.length>8)t.swirls.shift();
         if(q>0||x)o.last=sim
       }
     }
   }
 }
 function draw(c){
   if(!c||c.dead)return;
   const type=c.jinjiang,v=specs[type];if(!v)return;
   const self=c===vehicle,first=self&&modeCam===1,slim=type==='kayak'||type==='raft';
   const d2=(camera.position.x-c.x)**2+(camera.position.y-c.y)**2+(camera.position.z-c.z)**2;
   // Reserve enough panels for the local player and paddle. Densely
   // occupied multiplayer docks reduce distant fittings first.
   const crowded=!self&&(skin?.mesh.count>4032||dyn.mesh.count>dyn.cap-512||wheel.mesh.count>wheel.cap-42);
   if(!self&&skin&&skin.mesh.count>skin.cap-294)return;
   const level=crowded?2:self||d2<31**2?0:d2<76**2?1:2,key=type+level;
   if(!plans.has(key))plans.set(key,shape(type,level));
   const layout=plans.get(key);
   align(c);
   for(const [batch,matrix,colour,id] of layout){
     const paint=c.regatta?(colour===orange?c.color:colour===red?c.keel:colour):colour;
     batch.add(flat.multiplyMatrices(hullFrame,matrix),paint,id)
   }
   const who=self?player:c.motorPeople?.[0];
   if(type==='row'){
     rowers(c,first,level);
     if(self||c.crew.length&&level<2)wash(c,v,true);
     return
   }
   if(level===0){
     const turn=clamp(c.turn??c.steer??0,-1,1);
     if(!slim)wheelAt(c,v,turn);
     if(who)pilot(c,v,who,first,turn,slim);
     else if(slim){
       detail.multiplyMatrices(hullFrame,trs(temp,.276,.272,.016,.804,.804,.804,HPI-.067));
       bladePair(detail,V(),V(1,0,0),0,true)
     }
   }else if(who){
     const [x,y,z]=v.helm;
     // People.chair takes seat height, while our helm denotes belt height.
     People.chair(who,hullFrame,x,y+.183*.804,z,{driver:!slim,lod:2,scale:.804})
   }
   if(self||who&&level<2)wash(c,v,slim)
 }
 function eye(c,t){
   const v=specs[c.jinjiang],pitch=clamp(player.p,-1.17,.67),f=forward(driveCam,pitch);
   if(modeCam){
     const [x,,z]=c.jinjiang==='row'?ParkBoats.seat(c,c.parkSeat):v.helm;
     camera.position.set(x,v.eye,z-(c.jinjiang==='kayak'?.052:.027)).applyMatrix4(align(c));
     camera.rotation.set(pitch+(c.pitch||0)*.39,-driveCam,(c.roll||0)*.35,'YXZ')
   }else{
     const lead=forward(driveCam),speed=clamp(abs(c.sp||0)/20);
     const focus=V(c.x,c.y+v.lift,c.z).addScaledVector(lead,v.len*.162+speed*.743);
     const length=v.boom+speed*1.106;
     const room=followSpace(focus,f.clone().negate(),length+.216,c);
     camera.position.copy(focus).addScaledVector(f,-max(.117,min(length,room-.216)));
     camera.position.y=max(camera.position.y,c.y+.411);
     // During an upward orbit at the bank the river can lie below street
     // grade. Keep the lens on the visible side of the quay.
     if(camera.position.y<.38&&!overWater(camera.position.x,camera.position.z))camera.position.y=.38;
     camera.lookAt(focus)
   }
   camera.fov=damp(camera.fov,aiming?44:modeCam?74:65+min(8,abs(c.sp||0)*.327),8,max(.002,t));
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 return {draw,camera:eye}
})();
