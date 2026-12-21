// Compact three-row van. The shell, suspension, glass, lamps and hatch use
// the same local axle centre and metric station grid as the rest of the fleet.
function rongguang(){
 const {w,d,h,axle,track,r,tyre}=drivingProfiles[35];
 const p=special(35,w,d,h,axle,track,r,tyre,0,.171,h,
   [-1.255,-.631,1.875,2.064,.679,1.025,1.092],
   [[-d/2,.714,.792,.768],[-2.111,.765,.832,.834],[-1.92,.804,.879,.905],
    [-1.572,.827,.948,.981],[-1.305,.829,.999,1.015],[-1.063,.829,.907,1.027],
    [-.481,.828,.814,1.034],[.186,.83,.815,1.048],[.98,.83,.866,1.065],
    [1.36,.83,.938,1.077],[1.83,.817,.982,1.085],[2.07,.792,1.029,1.083],
    [d/2,.742,1.032,1.057]]);
 p.estate=true;
 lampsByStyle[35]=[.553,.698,-2.25,.649,1.004,2.255];
 markers[35]=[.649,.906,2.251,.649,.839,2.251];
 return p
}
// Pressed D post. Keeping its section aligned to the body avoids a stepped
// seam where the rear window and quarter glass meet on a near-vertical hatch.
function vanPillar(g,points,s){
 const rings=points.map(([x,y,z],i)=>{
   const t=i/(points.length-1),w=.057-.014*t,h=.072-.037*t;
   const v=y+(i===0?-.055:t===1?.009:0);
   return [[-.065,-.065],[w,-.065],[w,.022],[w-.028,h],[-.065,h]].map(([a,b])=>[x+s*a,v,z+b])
 });
 g.strip(rings,body,true);
 g.face(rings.at(-1),body);
 g.rail(rings.map(row=>row[4]),.017,.014,glassEdge,0,[0,0,1])
}
function vanMask(g,p,level){
 const {H}=p,near=!level,steel=0x95a7ae,liner=0x172028;
 // Narrow, pressed-steel bonnet, trapezoidal grille and a two-tone sill.
 const horizontal=(y,z,w,h,c,d=.018)=>g.box(0,y,z,w,h,d,c);
 const grille=[[-.402,.769],[.402,.769],[.339,.572],[-.339,.572]];
 g.face(grille.map(([x,y])=>[x,y,-H-.021]),black);
 g.rail([...grille,grille[0]].map(([x,y])=>[x,y,-H-.029]),.024,.023,silver);
 for(let n=0;n<3;n++)horizontal(.608+.062*n,-H-.032,.674+.039*n,n===2?.032:.016,n===2?alloy:grey);
 horizontal(.346,-H-.014,.961,.154,liner,.037);
 horizontal(.233,-H-.006,1.292,.069,carbon,.063);
 horizontal(.293,H+.009,1.361,.132,liner,.061);
 horizontal(.362,H+.029,1.129,.043,steel);
 horizontal(.824,H+.031,.962,.044,alloy);
 horizontal(.775,H+.035,.204,.037,ink);
 horizontal(1.616,2.025,.358,.033,stop,.043);
 for(const s of both){
   // Stepped halogen housings sweep up into the front quarter panels.
   const lens=(scale,k)=>[[.389,.753],[.698,.785],[.721,.646],[.48,.608],[.423,.647]]
      .map(([x,y])=>[s*mix(.563,x,scale),mix(.698,y,scale),-H-k]);
   const rim=lens(1.079,.022),inner=lens(.944,.03),glass=lens(.748,.043);
   g.link(lens(1.02,-.087),rim,liner,true);
   g.link(rim,inner,carbon,true);g.link(inner,glass,alloy,true);g.face(glass,led);
   const edge=(t,u)=>lerp3(lerp3(rim[2],rim[1],t),[s*.802,mix(.758,.852,t),-1.957],u);
   const strip=(a,b,c)=>g.q(edge(a,0),edge(b,0),edge(b,.94),edge(a,.94),c);
   strip(0,.08,alloy);strip(.08,.32,indic);strip(.32,.89,led);strip(.89,1,alloy);
   g.box(s*.676,.698,-H-.042,.05,.091,.024,indic);
   g.box(s*.605,.35,-H+.004,.177,.122,.087,liner);
   g.q([s*.691,.289,-H-.039],[s*.691,.411,-H-.039],[s*.786,.444,-2.008],[s*.773,.311,-2.008],liner);
   // Each signal wraps around the quarter panel, so following traffic
   // can still read a turn from an oblique angle.
   g.box(s*.649,.903,H-.004,.158,.355,.096,0x551829);
   const turn=(y,u)=>[s*mix(.722,.807,u),y+(1.069-y)*.18*u,H+mix(.048,-.173,u)];
   for(const [y,t,c] of [[1.006,.119,stop],[.906,.054,indic],[.839,.046,rLamp],[.774,.062,stop]]){
      g.box(s*.649,y,H+.051,.145,t,.023,c);
      const lo=y-t/2,hi=y+t/2;
      g.q(turn(lo,0),turn(hi,0),turn(hi,1),turn(lo,1),c)
   }
   g.box(s*.601,.418,H+.024,.149,.04,.024,0xce392f);
   // A narrow black rub strip follows the passing doors, clear of the arches.
   g.box(s*.833,.553,0,.021,.063,1.941,liner);
   g.box(s*.824,.268,0,.028,.04,1.902,grey);
   if(near){
     g.disc(s*.535,.697,-H-.047,.056,.013,alloy,2,0,12,.039);
     g.disc(s*.535,.697,-H-.055,.038,.011,led,2,0,12);
     g.disc(s*.606,.352,-H-.047,.047,.018,led,2,0,10);
     g.rail([[-.546,.464],[-.56,.595],[-.56,.981]].map(([x,y])=>[x*s,y,H+.014]),.011,.012,grey);
     g.box(s*.827,.898,-1.383,.011,.028,.079,indic);
     // Four pressed channels follow the roof's camber.
     for(const x of [.204,.425]){
       const line=[];
       for(let k=0;k<=6;k++){
          const t=k/6,b=4*t*(1-t),u=x/(.679+.027*b);
          line.push([s*x,p.roof-.106+.046*b+(1-u*u)*(.076-.032*b)+.014*(1-t*.173),mix(-.631,1.875,t)+.097*(t*2-1)*(1-u*u)])
       }
       g.rail(line,.042,.015,body)
     }
   }
 }
 // Original red tile emblem. Reuse the game's engraved district plates.
 for(const end of both){
   const y=end<0?.492:.648,z=end*(H+.039);
   horizontal(y,z,.456,.137,0x21517c,.026);
   const Y=end<0?.685:.941,Z=end*(H+.052);
   g.face([[-.106,0],[0,-.061],[.106,0],[0,.061]].map(([x,h])=>[x,Y+h,Z]),silver);
   g.face([[-.088,0],[0,-.05],[.088,0],[0,.05]].map(([x,h])=>[x,Y+h,Z+.009*end]),ruby);
   if(near)districtTag(g,35,y,z+.023*end,end)
 }
 if(near){
   g.pipe([-.076,1.107,H+.012],[.435,1.192,H-.036],.023,.027,ink);
   g.disc(-.076,1.107,H+.018,.038,.024,ink,2,0,8);
   g.disc(-.466,.193,H-.02,.04,.12,alloy,2,0,8);
   g.disc(-.466,.193,H+.044,.033,.012,ink,2,0,8);
 }
 // The third row is folded low at the back with two visible headrests.
 g.box(0,.916,1.586,1.318,.171,.398,carbon,matte);
 g.box(0,1.102,1.792,1.284,.409,.142,iron,matte,0,.114);
 for(const s of both)g.box(s*.413,1.367,1.844,.271,.141,.134,iron,matte)
}
