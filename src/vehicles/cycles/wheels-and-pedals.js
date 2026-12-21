 function wheelSet(c,e,front,level,paint,travel){
    const f=e?scooterSpec:cycleSpec,frame=front?bar:root;
    const z=front?-f.axle*.5-(e?scootPivot:bikePivot):f.axle*.5;
    const i=front?0:2,dy=c.susp?((c.susp[i]||0)+(c.susp[i+1]||0))*.5:0;
    const lift=clamp(dy,e?-.09:-.055,e?.066:.047);
    const r=f.r,thick=f.tyre,y=r+lift,rim=c.mods?.rim===1?0xf2b356:c.mods?.rim===2?0x8cceee:null;
    const spin=level===2?0:c===vehicle&&c.wheels?c.wheels[front?0:1].phase:travel;
    rotor.multiplyMatrices(frame,trs(aux,0,y,z,1,1,1,0,spin));
    if(!level&&typeof GaragePlus!=='undefined')GaragePlus.rimCycle(c,e,front,rotor,frame,y,z,paint);
    if(level===2||tread.mesh.count>=tread.cap-2){
       model(rotor,0,0,0,r*2,thick,r*2,rubber,4,0,0,HPI,wheel);
       if(level<2)model(rotor,0,0,0,r*1.26,thick+.01,r*1.26,alloy,5,0,0,HPI,wheel)
    }else{
       tread.add(part.multiplyMatrices(rotor,trs(aux,0,0,0,thick,r,r)),rubber,4);
       if(!level||e)tread.add(part.multiplyMatrices(rotor,trs(aux,0,0,0,thick*.718,r*.873,r*.873)),rim??(e?slate:alloy),5);
       const spokes=level?3:rim?(c.mods.rim===1?5:8):e?3:6;
       for(let j=0;j<spokes;j++){
          const a=PI*j/spokes;
          model(rotor,0,0,0,e?.066:.019,e?.047:.012,r*1.745,rim??(e?alloy:ice),5,0,a)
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
