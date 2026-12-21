 function add(maxTier,m,c,t,B,loss=9){
    const record={m,c,t,B,loss,shell:hullStrip};
   if(maxTier===-1)list[2].push(record);
   else for(let k=0;k<=maxTier;k++)list[k].push(record)
 }
 function bake(k,x,y,z,w,h,d,c,t=5,a=0,p=0,r=0,B=dyn,loss=9){
   add(k,trs(M(),x,y,z,w,h,d,a,p,r),c,t,B,loss)
 }
 const trim=(...v)=>bake(0,...v),body=(...v)=>bake(1,...v),
   core=(...v)=>bake(2,...v),far=(...v)=>bake(-1,...v);
 function beam(A,B,w,h,c,id=5,l=1,loss=9){
   const x=B[0]-A[0],y=B[1]-A[1],z=B[2]-A[2],d=hypot(x,y,z);
   bake(l,A[0]+x*.5,A[1]+y*.5,A[2]+z*.5,w,h,d+.004,c,id,atan2(x,z),-Math.asin(clamp(y/d,-1,1)),0,dyn,loss)
 }
 function face(ps,out,c,t=5,l=1){
   const a=V(...ps[0]),up=V(...out);
   for(let j=2;j<ps.length;j++){
     let u=V(...ps[j-1]).sub(a),v=V(...ps[j]).sub(a),n=V().crossVectors(u,v);
     if(n.lengthSq()<1e-12)continue;
     if(n.dot(up)<0){const tmp=u;u=v;v=tmp;n.negate()}
     add(l,M().makeBasis(u,v,n.normalize()).setPosition(a),c,t,panels)
   }
 }
 const top=[0,1,0],bottom=[0,-1,0],aft=[0,0,1],fore=[0,0,-1];
 // A row is z, upper radius, widest radius, lower radius, cap, chine and belly y.
 function hull(rows,decks,sides,belly,paint=5){
   hullStrip=true;
   const at=(r,s,k)=>[s*r[k+1],r[k+4],r[0]];
   for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      if(decks[i-1])face([at(a,1,0),at(b,1,0),at(b,-1,0),at(a,-1,0)],top,decks[i-1],paint);
      face([at(a,1,2),at(b,1,2),at(b,-1,2),at(a,-1,2)],bottom,belly,4);
      for(let s of both){
         face([at(a,s,0),at(b,s,0),at(b,s,1),at(a,s,1)],[s,.21,0],sides[i-1],paint);
         face([at(a,s,1),at(b,s,1),at(b,s,2),at(a,s,2)],[s,-.27,0],belly,5)
      }
   }
   for(let r of [rows[0],rows[rows.length-1]]){
      const A=at(r,1,0),B=at(r,1,1),C=at(r,1,2),x=at(r,-1,0),y=at(r,-1,1),z=at(r,-1,2);
      face([A,B,C,z,y,x],r===rows[0]?fore:aft,belly)
   hullStrip=false;
   }
 }
 function local(x,y,z,w,h,d,c,t=5,a=0,p=0,r=0,B=dyn){
   model(root,x,y,z,w,h,d,c,t,a,p,r,B)
 }
 function glowAt(x,y,z,w,c,k,kind=3,aspect=1){
   if(k<.018)return;
   point.set(x,y,z).applyMatrix4(root);
   billboard(point.x,point.y,point.z,w,c,clamp(k),kind,sim*.46,0,aspect)
 }
 function dim(c,k){
   return ((k*(c>>16)|0)<<16)|((k*((c>>8)&255)|0)<<8)|(k*(c&255)|0)
 }
 function prep(c,pilot,hp){
   pilot=pilot||!!c.motorPeople?.[0];
   let s=states.get(c);
   if(!s){
      const seed=sin(c.x*.281+c.z*.129+c.support*1.2);
      s={last:sim,staff:pilot?1:0,turn:0,phase:seed*PI,seed,hp,hit:0,park:!pilot,wake:null};
      states.set(c,s)
   }
   const dt=clamp(sim-s.last,0,.21),t=sim-s.last;
   if(t<0||t>.5||pilot===s.park){if(s.wake)s.wake.n=0;s.park=!pilot}
   if(hp<s.hp-.004)s.hit=1;else s.hit=max(0,s.hit-dt*2.6);
   s.last=sim;s.hp=hp;
   s.ride=pilot&&!c.motorRemote&&typeof RigRide!=='undefined'?RigRide.read(c):null;
   s.staff=s.ride&&c.support===2?s.ride.spin:pilot?min(1,s.staff+dt*1.9):max(0,s.staff-dt*1.04);
   s.turn=damp(s.turn,pilot?clamp(-(c.roll||0)*(c.support===1?7.74:c.support===2?4.41:1.6),-1,1):0,12,dt);
   if(s.ride&&c.support===1)s.turn=damp(s.turn,clamp(s.ride.turn*.699,-1,1),17,dt);
   if(c.support===2)s.fan=((s.fan||0)-dt*s.staff*15.142)%TAU;
   s.phase=(s.phase+dt*(s.staff*(c.support===2?12.71:9.11)+.031*sin(sim*.828+s.seed*3.394)))%TAU;
   return s
 }
 function head(x,y,z,tone,who,style,turn){
    People.chair(who,root,x,y-.35,z,{scale:.706,driver:true,wheel:turn*.56,lean:turn,yaw:turn*.26});
    for(const k of both){
       local(x+k*.18,y,z+.018,.066,.153,.192,carbon);
       local(x+k*.114,y-.339,z-.138,.063,.272,.051,tone,4,0,0,k*.23)
    }
 }
 // Floating split-colour runabout.

 function skiff(){
   const p=[[-2.99,.103,.128,.072,.809,.455,.24],[-2.248,.761,.831,.386,.726,.352,.045],
     [-1.161,1.178,1.268,.777,.631,.214,-.181],[.868,1.195,1.283,.862,.568,.158,-.263],
     [2.163,1.071,1.127,.811,.544,.136,-.247]];
   hull(p,[frost,frost,carbon,navy],[orange,orange,coral,coral],navy);
   far(0,.242,.125,2.36,.67,4.16,coral);
   far(0,.673,-1.235,1.973,.352,1.99,frost,5,0,.052);
   far(0,1.124,-.973,1.976,.517,.124,pane,6,0,.443);
   core(0,.692,1.473,1.813,.245,.511,carbon);
   body(0,.734,.129,1.702,.073,2.324,edge,58);
   body(0,.729,-.881,1.991,.267,.438,frost);
   body(0,.931,-.863,1.697,.149,.236,navy);
   body(0,1.142,-.949,1.708,.605,.087,pane,6,0,.435);
   trim(0,1.426,-.817,1.806,.069,.103,silver);
   trim(0,1.169,-1.001,.049,.575,.096,silver,4,0,.43);
   trim(0,.926,.624,.248,.218,.492,edge);
   trim(0,1.051,.568,.219,.049,.409,frost);
   trim(0,1.121,-.618,.587,.171,.051,ink,4,0,.153);
   trim(0,1.131,-.58,.407,.083,.036,cyan,7,0,.169);
   body(0,.889,1.613,1.794,.331,.313,frost,4,0,-.156);
   body(0,.579,2.102,2.137,.209,.327,frost);
   trim(0,.509,2.287,1.192,.138,.137,ink);
   trim(0,.684,1.967,1.626,.052,.391,0xb77d52,51);
   trim(0,.314,2.223,.462,.181,.132,carbon);
   trim(0,.343,2.297,.263,.052,.028,cyan,7);
   for(let s of both){
      for(let j=1;j<p.length;j++){
         const a=p[j-1],b=p[j];
         hullStrip=true;
         beam([s*a[1],a[4],a[0]],[s*b[1],b[4],b[0]],.178,.171,j<3?orange:frost,5,1);
         hullStrip=false;
         beam([s*(a[2]+.004),a[5]+.056,a[0]],[s*(b[2]+.004),b[5]+.056,b[0]],.079,.12,ink,4,1);
         beam([s*(a[2]-.007),a[5]+.132,a[0]],[s*(b[2]-.007),b[5]+.132,b[0]],.043,.044,j===3?cyan:gold,j===3?7:5,0)
      }
      beam([s*.028,.849,-2.985],[s*.497,.687,-1.173],.132,.054,navy,5,1);
      beam([s*.088,.844,-2.817],[s*.249,.693,-1.187],.109,.058,mint,5,0);
      beam([s*.311,.881,-2.605],[s*.948,.765,-1.57],.051,.074,silver,4,0);
      for(let k=0;k<2;k++)trim(s*(.312+k*.632),.786-k*.1,-2.602+k*1.045,.061,.181,.056,silver,4);
      hullStrip=true;
      body(s*.953,1.14,-.965,.118,.724,.117,navy,4,0,.426);
      hullStrip=false;
      beam([s*.921,1.433,-.831],[s*1.133,.925,-.062],.082,.079,edge,5,0);
      hullStrip=true;
      body(s*1.079,.718,.551,.269,.244,2.859,frost);
      hullStrip=false;
      body(s*1.078,.918,.496,.234,.188,2.011,orange,5,0,0,0,dyn,s>0?3:9);
      trim(s*1.075,.993,.595,.195,.076,1.198,navy,5,0,0,0,dyn,s>0?3:9);
      trim(s*1.084,1.039,.641,.071,.041,.961,silver,5,0,0,0,dyn,s>0?2:9);
      body(s*.449,.806,.041,.621,.211,.713,carbon);
      hullStrip=true;
      body(s*.451,1.049,.356,.632,.528,.237,navy,5,0,-.122);
      trim(s*.451,1.268,.399,.552,.093,.242,orange,5,0,-.11);
      hullStrip=false;
      trim(s*.451,1.171,.225,.361,.123,.093,edge,5,0,-.12);
      trim(s*.451,.894,-.079,.39,.095,.433,edge,4);
      body(s*.817,.456,2.167,.423,.566,.292,ink);
      body(s*.923,.828,1.827,.378,.273,.334,orange);
      trim(s*.927,.956,1.833,.211,.04,.236,ink,58);
      body(s*.972,.783,1.999,.167,.125,.069,red,7);
      far(s*.648,.756,-2.149,.29,.397,1.856,orange,5,s*.567);
      far(s*.733,.387,2.348,.523,.923,.673,carbon)
   }
   trim(-.442,1.124,-.381,.354,.082,.354,ink,4,0,1.19,0,wheel);
   trim(-.444,1.127,-.332,.116,.078,.115,orange,5,0,1.19,0,wheel);
   trim(.916,1.405,1.363,.049,.916,.063,silver,4,0,-.093);
   trim(.915,1.857,1.409,.169,.118,.182,frost,7)
 }
