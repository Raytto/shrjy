// CYCLEWORKS START — ground styles 15 and 16. Forward is -Z, right is +X.
// The two colourways share the rack bike's dimensions and accents.
const cycleSpec={
 name:'锦江共享单车',color:0x1aced3,w:.674,h:1.446,d:1.702,axle:1.052,track:.167,
 speed:7.78,accel:4.92,steer:1.213,hull:48,mass:.386,r:.32,tyre:.062,
 smokeX:-.114,smokeY:.44,smokeZ:.381,accent:0xffb634
};
const scooterSpec={
 name:'桔风电动踏板车',color:0xf15d43,w:.818,h:1.478,d:1.953,axle:1.302,track:.244,
 speed:14.22,accel:8.73,steer:1.137,hull:73,mass:.614,r:.266,tyre:.151,
 smokeX:-.16,smokeY:.58,smokeZ:.502,accent:0xffefd5
};
const CycleWorks=(()=>{
 const coal=0x192939,ink=0x101925,iron=0x293b46,rubber=0x242e37,grip=0x172128,
   steel=0x5a6d78,alloy=0x93adba,ice=0xc2d2d5,cream=0xffefd5,white=0xf6fbf8,
   red=0xf24c35,aqua=0x65e9ef,gold=0xffb634,brick=0xbb3f2e,mint=0x1aced3,
   navy=0x143554,slate=0x304c5f,lens=0x2a536b,reflector=0xfff5cd,
   P=-1,ACC=-2,BRAKE=-3,BEAM=-4,DISPLAY=-5;
 const root=M(),bar=M(),rotor=M(),torso=M(),head=M(),aux=M(),part=M(),posture=M();
 const local=V(),sides=[-1,1],plan=[[],[]],state=new WeakMap();
 let tread=null,records=[],branch=0,pivot=0;
 const cover=(c,k)=>((k*(c>>16)|0)<<16)|((k*((c>>8)&255)|0)<<8)|(k*(c&255)|0);
 function block(l,x,y,z,w,h,d,col,id=5,a=0,p=0,r=0,disk=false){
    const m=trs(M(),x,y,z-pivot,w,h,d,a,p,r);
    records.push({l,m,col,id,branch,disk})
 }
 const near=(...a)=>block(0,...a),mid=(...a)=>block(1,...a),core=(...a)=>block(2,...a);
 function beam(l,x,y,z,X,Y,Z,w,h,col,id=5){
    const u=X-x,v=Y-y,t=Z-z,d=hypot(u,v,t);
    block(l,x+u*.5,y+v*.5,z+t*.5,w,h,d+.004,col,id,atan2(u,t),-atan2(v,hypot(u,t)))
 }
 function span(m,x,y,z,X,Y,Z,w,h,col,id=5,overlap=.009){
    const u=X-x,v=Y-y,t=Z-z;
    model(m,x+u*.5,y+v*.5,z+t*.5,w,h,hypot(u,v,t)+overlap,col,id,atan2(u,t),-atan2(v,hypot(u,t)))
 }
 function mount(which,z=0){branch=which;pivot=z}
 function initialize(){
    // A single open 22-sided ring mesh serves every near tyre and every rim. Its
    // aperture, bevelled shoulder and flat normals keep the spokes and frame readable.
    const g=new T.BufferGeometry(),pos=[],norm=[],uv=[],idx=[];
    const sides=22,section=[[-.5,.849],[-.5,.952],[-.354,1],[.354,1],[.5,.952],[.5,.849]];
    const point=(s,a)=>[s[0],s[1]*cos(a),s[1]*sin(a)];
    const n=V(),u=V(),v=V();
    for(let i=0;i<sides;i++){
       const a=(i-.5)*TAU/sides,b=(i+.5)*TAU/sides;
       for(let j=0;j<section.length;j++){
          const p=section[j],q=section[(j+1)%section.length];
          const A=point(p,a),B=point(p,b),C=point(q,b),D=point(q,a);
          u.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);
          v.set(D[0]-A[0],D[1]-A[1],D[2]-A[2]);
          n.crossVectors(u,v).normalize();
          const k=pos.length/3;
          pos.push(...A,...B,...C,...D);
          for(let j=0;j<4;j++)norm.push(n.x,n.y,n.z);
          uv.push(0,0,0,1,1,1,1,0);idx.push(k,k+1,k+2,k+2,k+3,k)
       }
    }
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
    g.setAttribute('normal',new T.BufferAttribute(new Float32Array(norm),3));
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
    g.setIndex(idx);tread=new Batch(g,384,true);
    records=plan[0];mount(0);bicycle();
    records=plan[1];mount(0);moped();
    for(const a of plan)a.sort((u,v)=>v.l-u.l);
    records=null
 }
 const bikePivot=-.347,scootPivot=-.476;

 function bicycle(){
    // Shared-bike dimensions follow the rack prop, including the low front basket.
    beam(2,0,.316,.021,0,.848,.246,.076,.073,P);
    beam(2,0,.321,.024,0,.72,-.383,.09,.102,P);
    beam(1,0,.724,.185,0,.749,-.358,.063,.044,P);
    beam(1,0,.757,.203,0,.876,.256,.058,.058,steel);
    beam(0,.044,.5,-.131,.044,.64,-.275,.009,.036,white);
    beam(0,-.044,.5,-.131,-.044,.64,-.275,.009,.036,white);
    beam(0,0,.333,.052,0,.429,.093,.08,.068,iron);
    mid(0,.756,.196,.094,.056,.092,ink);
    core(0,.883,.251,.188,.081,.254,coal);
    near(0,.91,.287,.203,.033,.162,ink);
    near(0,.894,.18,.119,.044,.162,grip,4,0,-.091);
    mid(0,.666,.525,.148,.051,.414,P);
    near(0,.694,.524,.118,.021,.329,coal);
    near(0,.642,.735,.15,.071,.055,iron);
    mid(0,.645,.763,.102,.055,.02,BRAKE,7);
    near(0,.618,.714,.124,.032,.087,cream);
    mid(0,.332,.022,.173,.137,.163,iron,5,0,0,HPI,true);
    near(.094,.332,.022,.205,.026,.205,alloy,5,0,0,HPI,true);
    near(.11,.332,.022,.164,.014,.164,coal,4,0,0,HPI,true);
    mid(.09,.357,.309,.056,.10,.48,P,5,0,.01);
    near(.121,.365,.312,.011,.032,.324,cream);
    near(.09,.26,.264,.028,.023,.462,iron,4,0,-.087);
    for(let s of sides){
       beam(1,s*.059,.402,.497,s*.061,.646,.641,.025,.027,iron);
       beam(0,s*.053,.624,.462,s*.039,.739,.214,.029,.031,steel);
       near(s*.068,.655,.538,.025,.04,.301,iron);
       near(s*.054,.694,.494,.018,.017,.313,alloy);
       near(s*.039,.765,.198,.022,.032,.078,steel)
    }
    mount(1,bikePivot);
    beam(2,0,.683,-.395,0,.848,-.352,.085,.101,P);
    beam(1,0,.794,-.366,0,1.047,-.334,.064,.067,steel);
    near(0,.856,-.355,.094,.057,.1,ink);
    mid(0,.698,-.457,.081,.044,.195,iron,4,0,.121);
    core(0,.741,-.582,.318,.081,.327,coal);
    mid(0,.774,-.591,.288,.033,.293,ink);
    // Open, slatted basket with an enamel number plate and two amber reflectors.
    for(let s of sides){
       mid(s*.156,.849,-.582,.026,.158,.339,iron);
       near(s*.168,.844,-.582,.013,.077,.178,cream);
       near(s*.177,.845,-.573,.009,.034,.076,P);
       near(s*.155,.888,-.571,.025,.074,.028,alloy);
       mid(s*.162,.939,-.581,.043,.046,.371,P);
       mid(0,.94,-.582+s*.169,.341,.047,.039,P);
       near(0,.835,-.582+s*.158,.313,.024,.026,iron);
       near(s*.118,.801,-.754,.052,.042,.026,gold,7);
       near(s*.131,.997,-.332,.099,.036,.038,alloy,4,-s*.21)
    }
    for(let i=-2;i<3;i++)near(i*.066,.85,-.743,.019,.15,.029,iron);
    mid(0,.856,-.756,.163,.122,.028,iron);
    near(0,.851,-.778,.132,.093,.029,alloy);
    core(0,.851,-.793,.109,.071,.033,BEAM,7);
    mid(0,.838,-.422,.293,.142,.028,coal);
    mid(0,1.045,-.318,.51,.05,.058,iron);
    mid(0,1.055,-.333,.139,.054,.122,coal,4,0,.16);
    near(0,1.087,-.329,.111,.015,.086,DISPLAY,7,0,.158);
    near(-.019,1.097,-.33,.032,.012,.056,ink,4,0,.158);
    for(let s of sides){
       mid(s*.228,1.047,-.304,.156,.062,.068,grip,4,-s*.106);
       near(s*.302,1.046,-.298,.02,.07,.077,P);
       beam(0,s*.154,1.033,-.347,s*.251,1.012,-.387,.017,.019,alloy);
       beam(0,s*.164,1.028,-.332,s*.086,.92,-.398,.012,.012,iron)
    }
    near(.121,1.097,-.334,.068,.044,.066,alloy,5,0,0,0,true)
 }

 function moped(){
    // Coral commuter with a cream leg shield, two-level saddle and a lit instrument pod.
    core(0,.236,-.086,.419,.145,.864,coal);
    mid(0,.304,-.181,.473,.078,.598,ACC);
    mid(0,.349,-.235,.431,.022,.412,ink);
    for(let i=0;i<4;i++)near(0,.365,-.371+.089*i,.352,.013,.028,steel);
    core(0,.461,.216,.466,.255,.427,P);
    core(0,.631,.398,.517,.289,.864,P,5,0,-.049);
    mid(0,.477,.727,.372,.277,.247,coal,4,0,-.21);
    mid(0,.637,.776,.477,.202,.224,ACC,5,0,-.211);
    mid(0,.72,.824,.448,.124,.194,coal,4,0,-.113);
    mid(0,.707,.918,.404,.093,.054,BRAKE,7,0,-.083);
    near(0,.729,.949,.212,.019,.014,cream);
    near(0,.565,.861,.244,.109,.038,iron,4,0,-.221);
    near(0,.565,.883,.198,.071,.017,0x2c91a7,5,0,-.221);
    near(0,.563,.898,.121,.024,.011,white);
    core(0,.763,.304,.454,.12,.963,coal);
    mid(0,.806,.487,.436,.103,.486,ink,4,0,-.039);
    mid(0,.794,.015,.427,.076,.369,ink,4,0,.015);
    near(0,.834,.753,.472,.062,.068,steel);
    near(0,.861,.756,.311,.034,.059,alloy);
    core(0,.565,-.443,.467,.568,.182,P,5,0,.117);
    mid(0,.559,-.365,.414,.448,.119,ACC,5,0,.111);
    mid(0,.765,-.487,.53,.151,.211,ACC,5,0,.091);
    mid(0,.69,-.548,.41,.204,.097,P,5,0,.138);
    mid(0,.614,-.593,.147,.172,.058,navy,4,0,.111);
    near(0,.621,-.622,.071,.098,.021,ACC,5,0,.112);
    near(0,.756,-.368,.172,.081,.06,iron);
    near(0,.753,-.333,.111,.038,.029,alloy);
    near(0,.7,-.312,.073,.101,.072,ink);
    mid(0,.881,-.478,.144,.27,.138,iron,4,0,.062);
    for(let k of sides){
       mid(k*.245,.546,.323,.071,.218,.63,P,5,0,-.096);
       mid(k*.249,.647,.411,.085,.069,.682,ACC,5,0,-.096);
       near(k*.293,.653,.422,.023,.031,.349,iron,5,0,-.099);
       near(k*.288,.55,.206,.013,.081,.19,coal,4,0,-.083);
       near(k*.298,.571,.236,.018,.031,.089,aqua,7,0,-.08);
       for(let i=0;i<3;i++)near(k*.284,.53+i*.041,.461+.038*i,.019,.018,.123,ink,4,0,.147);
       mid(k*.221,.813,.642,.047,.052,.282,alloy,4,0,-.139);
       near(k*.237,.686,.815,.056,.065,.115,iron);
       mid(k*.243,.677,.877,.074,.048,.052,gold,5);
       mid(k*.252,.389,.358,.127,.059,.139,steel);
       near(k*.273,.424,.351,.122,.026,.143,ink);
       mid(k*.222,.285,-.152,.057,.087,.623,P);
       near(k*.244,.317,-.225,.026,.036,.372,cream);
       mid(k*.236,.599,-.435,.046,.477,.152,P,5,0,.126);
       near(k*.265,.555,-.444,.021,.196,.082,ACC,5,0,.128);
       near(k*.18,.695,-.607,.057,.077,.031,BEAM,7);
       beam(0,k*.181,.364,.518,k*.195,.52,.369,.07,.066,steel);
       beam(0,k*.165,.288,.64,k*.171,.541,.507,.062,.066,iron)
    }
    mount(1,scootPivot);
    mid(0,1.015,-.477,.606,.057,.071,iron);
    core(0,1.035,-.509,.369,.229,.239,P,5,0,.052);
    mid(0,1.052,-.617,.312,.167,.086,coal,4,0,.047);
    near(0,1.054,-.66,.274,.131,.041,alloy);
    core(0,1.054,-.679,.226,.106,.043,BEAM,7);
    near(0,1.051,-.705,.137,.067,.018,BEAM,7);
    mid(0,1.141,-.464,.239,.064,.158,coal,4,0,.312);
    near(0,1.176,-.451,.196,.016,.113,DISPLAY,7,0,.32);
    near(0,1.189,-.455,.042,.012,.096,navy,5,0,.32);
    mid(0,1.183,-.562,.33,.119,.061,lens,6,0,.307);
    for(let s of sides){
       mid(s*.298,1.056,-.43,.178,.074,.077,grip,4,-s*.179);
       near(s*.385,1.057,-.41,.023,.081,.089,alloy);
       near(s*.216,1.06,-.452,.072,.087,.094,ink);
       near(s*.208,1.11,-.423,.052,.026,.041,s>0?red:gold);
       beam(0,s*.219,1.02,-.501,s*.356,1.028,-.526,.02,.024,alloy);
       beam(1,s*.182,1.062,-.541,s*.296,1.275,-.536,.026,.029,iron);
       mid(s*.302,1.292,-.542,.171,.114,.056,coal,4,-s*.34,.183,s*.156);
       near(s*.299,1.286,-.514,.145,.091,.013,alloy,6,-s*.34,.183,s*.156);
       mid(s*.216,.985,-.556,.08,.062,.095,ACC);
       near(s*.214,.988,-.61,.062,.039,.039,gold,5)
    }
 }

 function wheelSet(c,e,front,level,paint,travel){
    const f=e?scooterSpec:cycleSpec,frame=front?bar:root;
    const z=front?-f.axle*.5-(e?scootPivot:bikePivot):f.axle*.5;
    const i=front?0:2,dy=c.susp?((c.susp[i]||0)+(c.susp[i+1]||0))*.5:0;
    const lift=clamp(dy,e?-.09:-.055,e?.066:.047);
    const r=f.r,thick=f.tyre,y=r+lift;
    const spin=level===2?0:travel;
    rotor.multiplyMatrices(frame,trs(aux,0,y,z,1,1,1,0,spin));
    if(!level&&typeof GaragePlus!=='undefined')GaragePlus.rimCycle(c,e,front,rotor,frame,y,z,paint);
    if(level===2||tread.mesh.count>=tread.cap-2){
       model(rotor,0,0,0,r*2,thick,r*2,rubber,4,0,0,HPI,wheel);
       if(level<2)model(rotor,0,0,0,r*1.26,thick+.01,r*1.26,alloy,5,0,0,HPI,wheel)
    }else{
       tread.add(part.multiplyMatrices(rotor,trs(aux,0,0,0,thick,r,r)),rubber,4);
       if(!level||e)tread.add(part.multiplyMatrices(rotor,trs(aux,0,0,0,thick*.718,r*.873,r*.873)),e?slate:alloy,5);
       const spokes=e?3:level?3:6;
       for(let j=0;j<spokes;j++){
          const a=PI*j/spokes;
          model(rotor,0,0,0,e?.066:.019,e?.047:.012,r*1.745,e?alloy:ice,5,0,a)
       }
       model(rotor,0,0,0,e?.212:.092,thick+.037,e?.212:.092,e?coal:paint,5,0,0,HPI,wheel);
       if(!level){
          model(rotor,0,0,0,e?.142:.062,thick+.07,e?.142:.062,e?alloy:steel,5,0,0,HPI,wheel);
          for(let k of sides){
             if(e)model(rotor,k*(thick*.5+.036),0,0,.08,.017,.08,ink,4,0,0,HPI,wheel);
             else model(rotor,0,k*r*.584,0,.029,.105,.034,gold,5)
          }
       }
    }
    if(front){
       const width=e?.109:.064;
       for(let s of sides){
          if(level===2&&s>0)continue;
          const x=s*width;
          span(frame,x,y,z,x,e?.846:.754,-.007,e?.06:.039,e?.065:.043,e?iron:paint);
          if(!level)span(frame,x,y,z,x,y+.214,z+.083,e?.062:.044,e?.07:.048,e?alloy:steel)
       }
       if(!level&&typeof GaragePlus!=='undefined')return;
       if(e){
          model(frame,0,y+.287,z-.014,.201,.071,.334,paint,5,0,-.019);
          if(!level){
             model(frame,0,y+.222,z-.215,.193,.064,.203,paint,5,0,-.564);
             model(frame,0,y+.206,z+.211,.177,.046,.231,iron,4,0,.713);
             model(frame,0,y+.31,z-.15,.179,.026,.065,cream,5,0,-.239)
          }
       }else if(!level){
          model(frame,0,y+.339,z-.037,.096,.028,.257,paint);
          model(frame,0,y+.275,z+.181,.089,.025,.209,iron,4,0,.631)
       }
    }else for(let s of sides){
       if(level===2&&s>0)continue;
       const x=s*(e?.112:.056);
       span(frame,x,y,z,x,e?.311:.317,e?.164:.021,e?.083:.052,e?.079:.053,e?iron:paint);
       if(!e)span(frame,x,y,z,x*.58,.716,.199,.042,.045,paint);
       if(!level&&e){
          span(frame,x*1.25,y,z,x*1.25,.55,.477,.051,.06,alloy);
          model(frame,x*1.42,y+.101,z-.069,.064,.19,.076,ink,4,0,-.513);
          for(let j=0;j<3;j++)model(frame,x*1.42,y+.051+j*.048,z-.047-j*.024,.089,.026,.095,paint,5,0,-.49)
       }
    }
 }
 function cranks(angle,level){
    if(level===2)return;
    const S=sin(angle),C=cos(angle);
    for(let k of sides){
       const y=.332+k*C*.151,z=.022-k*S*.151;
       span(root,.123*k,.332,.022,.123*k,y,z,.023,.034,steel);
       model(root,.168*k,y,z,.106,.036,.112,coal);
       if(level===0){
          model(root,.168*k,y,z+.052,.067,.018,.014,gold,5);
          model(root,.132*k,.332,.022,.036,.028,.034,alloy,5,0,0,HPI,wheel);
          model(root,.124,.332+k*S*.057,.022+k*C*.057,.013,.019,.021,ice,5,0,-angle)
       }
    }
 }
 // An analytic two-link joint, solved from an endpoint and a pole vector.
 // This keeps the hands at the grips and the feet on the moving pedals at every angle.
 function bend(x,y,z,X,Y,Z,nx,ny,nz,reach){
   const u=X-x,v=Y-y,w=Z-z,d=u*u+v*v+w*w;
   const proj=(nx*u+ny*v+nz*w)/max(.0001,d);
   const a=nx-proj*u,b=ny-proj*v,c=nz-proj*w;
   const r=sqrt(max(.0009,reach*reach-d*.25)/max(.0001,a*a+b*b+c*c));
   local.set(x+u*.5+a*r,y+v*.5+b*r,z+w*.5+c*r);
   return local
 }

 function cyclist(o,e,back,level,s,angle,turn,speed,first,park,brake){
   const hero=o===player,tint=o.palette??gold,skin=o.skin??0xf4bc91,hair=o.hair??ink,pants=o.pants??navy;
   const variant=o.variant??3;
   const activity=e||park?0:clamp(speed*.252)*s.load;
   const lift=clamp((speed-5.7)/4.27)*activity;
   const cadence=sin(angle)*activity,osc=cos(2*angle)*activity;
   const idle=sin(sim*2.27+(o.id||0)*.71)*.009*(1-clamp(speed/4));
   const lean=e?(back?.101:.153+.092*clamp(speed/12)):.312+.131*lift+.017*osc+.087*brake;
   const sway=-.021*cadence+(e?.026:.058)*turn;
   const X=.013*cadence-(first?0:.021*turn),Y=(back?.918:e?.896:.984)+lift*.049+.009*osc;
   const Z=(back?.574:e?.018:.228)-lift*.045+brake*.014;
   const a=turn*(back?.13:e?.185:.128);
   if(level===2){
      model(root,0,Y+.222,Z-.072,.443,.526,.287,tint,0,0,-lean);
      model(root,0,Y+.653,Z-.611*lean,.349,.367,.356,skin);
      model(root,0,Y+.846,Z-.611*lean,.399,.172,.402,e?tint:hair);
      for(let k of sides){
         span(root,.232*k,Y+.361,Z-.081,.212*k,back?.979:1.061,back?.253:e?-.421:-.321,.121,.121,tint,0);
         span(root,.142*k,Y,Z,.171*k,e?.418:.374,Z-.228,.181,.167,pants,0)
      }
      return
   }
   torso.multiplyMatrices(root,trs(posture,X,Y,Z,1,1,1,a,-lean,sway));
   if(!first){
      model(torso,0,.213,0,.449,.47,.284,tint,0);
      model(torso,0,-.003,.006,.406,.131,.289,pants,0);
      model(torso,0,.061,.005,.439,.049,.31,coal,4);
      model(torso,0,.441,-.017,.171,.151,.137,skin,0);
      if(level===0){
         model(torso,0,.25,-.146,.032,.332,.012,cream);
         model(torso,0,.399,-.138,.23,.069,.029,white);
         if(variant===2||variant===3){
            for(let k of sides)model(torso,k*.138,.252,-.144,.045,.395,.028,variant===3?cream:navy);
            if(!back){
               model(torso,0,.266,.164,.357,.347,.134,navy);
               model(torso,0,.29,.232,.301,.224,.051,slate);
               model(torso,0,.339,.263,.291,.046,.023,ice);
               model(torso,0,.204,.26,.202,.057,.016,coal);
               model(torso,0,.214,.273,.082,.021,.016,hero?gold:mint)
            }
         }
      }
      local.set(0,.681+idle,-.043).applyMatrix4(torso);
      head.copy(root);
      head.elements[12]=local.x;head.elements[13]=local.y;head.elements[14]=local.z;
      head.multiply(trs(aux,0,0,0,1,1,1,turn*.462+(back?.178:.054)*sin(sim*1.262+variant),.059+idle,-sway*.55));
      model(head,0,0,0,.384,.394,.368,skin);
      model(head,0,.187,.014,.422,.137,.422,hair);
      model(head,0,.044,.129,.413,.24,.128,hair);
      if(e){
         const shell=back?cream:tint;
         model(head,0,.248,.009,.449,.144,.453,shell);
         model(head,0,.295,.012,.394,.094,.367,shell);
         model(head,0,.189,.152,.445,.169,.161,shell);
         model(head,0,.156,-.208,.432,.042,.137,coal);
         if(!level){
           model(head,0,.342,.018,.088,.019,.361,back?mint:cream);
           model(head,0,.227,.236,.329,.047,.017,back?navy:white);
           for(let k of sides){
              model(head,.206*k,.079,.034,.062,.204,.22,shell);
              model(head,.234*k,.058,.024,.043,.107,.106,navy,4,0,0,HPI,wheel);
              model(head,.2*k,-.061,-.036,.026,.196,.034,coal,4,0,.393)
           }
         }
      }else if(hero||variant===0||variant===3){
         model(head,0,.241,.01,.436,.144,.447,tint);
         model(head,0,.189,-.219,.443,.041,.211,hero||variant===3?coal:tint);
         if(!level){
            model(head,0,.193,.235,.241,.034,.019,navy);
            model(head,0,.244,-.221,.121,.043,.028,cream)
         }
      }else if((variant===2||variant===5)&&!level)model(head,0,-.089,.184,.417,.371,.124,hair);
      if(!level){
         model(head,-.092,.115,-.184,.174,.078,.052,hair);
         if(variant===1)model(head,0,.023,-.185,.415,.081,.038,coal);
         for(let k of sides){
            if(variant!==1)model(head,.099*k,.023,-.187,.046,.051,.018,ink);
            if(!e)model(head,.193*k,-.013,.002,.04,.093,.087,skin)
         }
         model(head,0,-.101,-.186,.088,.021,.019,0x964937)
      }
   }
   for(let k of sides){
      // Grip targets are expressed in steering space, just like the handle assembly.
      const gripX=k*(e?.293:.224),gripZ=(e?-.43:-.304)-(e?scootPivot:bikePivot);
      const hx=back?k*.234:gripX*cos(turn)+gripZ*sin(turn);
      const hy=back?1.063:e?1.065:1.059;
      const hz=back?.123:gripZ*cos(turn)-gripX*sin(turn)+(e?scootPivot:bikePivot);
      local.set(k*.269,.383,-.004).applyMatrix4(posture);
      const ax=local.x,ay=local.y,az=local.z;
      const glove=hero?0x263e49:skin;
      if(level===0){
         const q=bend(ax,ay,az,hx,hy,hz,k*.439,-1,.19,back?.276:e?.281:.301);
         const ex=q.x,ey=q.y,ez=q.z;
         span(root,ax,ay,az,ex,ey,ez,.148,.151,tint,0,.072);
         span(root,ex,ey,ez,hx,hy,hz,.118,.121,skin,0,.046);
         model(root,hx,hy,hz,.119,.102,.128,glove,0,back?0:turn);
         model(root,hx,hy+.04,hz-.038,.105,.056,.061,glove,0,back?0:turn)
      }else{
         span(root,ax,ay,az,hx,hy,hz,.144,.141,tint,0,.039);
         model(root,hx,hy,hz,.119,.103,.116,glove)
      }
      if(first)continue;
      const brace=k<0&&!back?s.rest:0;
      const py=e?back?.437:.371:.332+k*cos(angle)*.151+.018;
      const pz=e?back?.35:-.25:.022-k*sin(angle)*.151;
      const fx=k*mix(e?back?.29:.179:.165,.305,brace);
      const fy=mix(py+.061,.074,brace),fz=mix(pz+.018,e?.047:.153,brace);
      const boot=e?0:-.108*k*sin(angle)*(1-brace);
      const ankleY=fy+.043,ankleZ=fz+.067,hip=X+k*(back?.169:.125);
      const q=bend(hip,Y,Z,fx,ankleY,ankleZ,k*(back?.615:e?.293:.144),.054,-1,back?.321:e?.322:.378);
      const kx=q.x,ky=q.y,kz=q.z;
      span(root,hip,Y,Z,kx,ky,kz,.172,.177,pants,0,.064);
      span(root,kx,ky,kz,fx,ankleY,ankleZ,.152,.158,pants,0,.068);
      model(root,fx,fy,fz,.163,.105,.251,coal,4,0,boot);
      if(!level){
         model(root,fx,fy-.045,fz-.009,.167,.032,.267,cream,5,0,boot);
         model(root,fx,fy+.016,fz-.086,.164,.037,.049,hero?gold:alloy,5,0,boot)
      }
   }
 }

 function draw(c){
    if(!c||c.style!==15&&c.style!==16)return false;
    if(c.dead)return true;
    if(!tread)initialize();
    const e=c.style===16,hero=c===vehicle,first=hero&&modeCam;
    const rider=hero?player:c.driver,back=e?c.passenger:null;
    const eye=camera.position,d=(eye.x-c.x)**2+(eye.y-c.y)**2+(eye.z-c.z)**2;
    const level=hero?0:d>59*59||dyn.mesh.count>dyn.cap-460||wheel.mesh.count>wheel.cap-52||tread.mesh.count>tread.cap-10?2:d>20*20?1:0;
    const speed=abs(c.sp||0),park=!rider&&speed<.451;
    const travel=Number.isFinite(c.tyrePhase)?c.tyrePhase:-(c.trip||0)/(e?scooterSpec.r:cycleSpec.r);
    const brake=clamp((c.brake||0)*6.11);
    const load=!e&&rider&&!brake?(c.engineLoad??1):0;
    const rest=c.grounded===false?0:clamp(1-speed*1.337);
    let s=state.get(c);
    if(!s){
       s={last:sim,angle:.965-.328*travel,travel,rest,load};
       state.set(c,s)
    }
    const t=sim-s.last;
    if(t<0||t>.59){s.rest=rest;s.load=load;s.angle=.965-.328*travel}
    else if(t>0){
      s.rest=damp(s.rest,rest,13.4,t);
      s.load=damp(s.load,load,9,t);
      // Freewheel: when coasting the cranks settle while the rims keep rolling.
      const driven=(!hero&&rider||c.bot)&&!brake?1:s.load;
      s.angle=(s.angle-.328*(travel-s.travel)*driven)%TAU;
      if(s.load<.11&&hero&&speed>1.24)s.angle+=ang(s.angle,sin(s.angle)>0?HPI:-HPI)*min(1,t*4.1)
    }
    s.last=sim;s.travel=travel;
    const turn=clamp(c.turn||0,-.534,.534)*(park?.374:1);
    const carve=turn*clamp(speed/(e?9.6:6.02))*(e?.589:.494);
    const roll=clamp((c.roll||0)*.562+carve+(park?.072:!rider?0:.037*s.rest),-.379,.379);
    const pitch=c.pitch||0;
    trs(root,c.x,c.y,c.z,1,1,1,-(c.a||0),pitch,roll);
    bar.multiplyMatrices(root,trs(aux,0,0,e?scootPivot:bikePivot,1,1,1,turn));
    const hp=c.hullMax>0?clamp(c.hull/c.hullMax):clamp(1-(c.dmg||0)/26),shade=hp<.29?.54:hp<.53?.747:hp<.77?.877:1;
    const f=e?scooterSpec:cycleSpec;
    const paint=cover(c.color??f.color,shade);
    const lights=hp>.29&&(!!rider||uniforms.cycle.value.z>.277);
    const rows=plan[+e];
    const detail=!level&&typeof GaragePlus!=='undefined'?GaragePlus.cyclePlan(e,rows):null;
    for(let j=0;j<rows.length;j++){
       const p=rows[j];if(level>p.l)break;
       if(detail&&detail.masked[j])continue;
       let color=p.col,id=p.id;
       if(color===P)color=paint;
       else if(color===ACC)color=cover(f.accent,shade);
       else if(color===BEAM){color=lights?reflector:hp>.29?ice:steel;id=lights?7:5}
       else if(color===BRAKE){color=brake>.2?0xff321c:lights?red:brick;id=lights||brake>.2?7:5}
       else if(color===DISPLAY){color=rider&&hp>.24?aqua:ink;id=rider&&hp>.24?7:5}
       (p.disk?wheel:dyn).add(part.multiplyMatrices(p.branch?bar:root,p.m),color,id)
    }
    if(detail)GaragePlus.cycleParts(detail,root,bar,c,hp,paint);
    wheelSet(c,e,false,level,paint,travel);wheelSet(c,e,true,level,paint,travel);
    if(!e)cranks(s.angle,level);
    if(level<2){
       if(park){
          const x=e?-.295:-.242,z=e?.361:.367;
          span(root,e?-.129:-.053,e?.258:.312,e?.247:.204,x,.036,z,.028,.037,ink);
          model(root,x,.033,z,.066,.029,.101,iron)
       }
       if(brake>.19&&rider&&hp>.27){
          if(e)model(root,0,.693,.955,.373,.021,.021,0xffb153,7);
          else model(root,0,.651,.774,.123,.026,.021,0xff9934,7)
       }
       if(e){
          for(let k of sides){
             const active=turn*k<-.083&&sin(sim*9.411)>0&&hp>.22;
             if(active){
                model(bar,k*.214,.988,-.151,.083,.054,.041,gold,7);
                model(root,k*.243,.677,.911,.08,.06,.054,gold,7)
             }
          }
       }
       if(hp<.77){
          if(e)model(root,.278,.614,.313,.048,.041,.252,ink,4,0,-.243);
          else model(bar,-.177,.827,-.223,.028,.038,.219,iron,4,0,.347);
          if(hp<.53)model(root,e?.259:.086,e?.504:.664,e?.319:.562,.081,.072,.213,steel,4,0,.294);
          if(hp<.29)model(bar,0,e?1.047:.854,e?-.236:-.463,e?.256:.118,e?.116:.064,.027,coal,4,0,0,.073)
       }
    }
    if(rider)cyclist(rider,e,false,level,s,s.angle,turn,speed,first,park,brake);
    if(back&&!first)cyclist(back,true,true,level,s,s.angle,turn,speed,false,false,brake);
    return true
 }
 return {draw}
})();
function drawCycle(c){return CycleWorks.draw(c)}
// CYCLEWORKS END
