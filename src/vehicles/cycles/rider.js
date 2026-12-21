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
   const hero=o===player,style=People.of(o,hero),art=People.art;
   const variant=o.variant??3;
   const activity=e||park?0:clamp(speed*.252)*s.load;
   const lift=clamp((speed-5.7)/4.27)*activity;
   const cadence=sin(angle)*activity,osc=cos(2*angle)*activity;
   const idle=sin(sim*2.27+(Number(o.id)||0)*.71)*.009*(1-clamp(speed/4));
   const lean=e?(back?.101:.153+.092*clamp(speed/12)):.312+.131*lift+.017*osc+.087*brake;
   const sway=-.021*cadence+(e?.026:.058)*turn;
   const X=.013*cadence-(first?0:.021*turn),Y=(back?.918:e?.896:.984)+lift*.049+.009*osc;
   const Z=(back?.574:e?.018:.228)-lift*.045+brake*.014;
   const a=turn*(back?.13:e?.185:.128);
   torso.multiplyMatrices(root,trs(posture,X,Y,Z,1,1,1,a,-lean,sway));
   if(!first){
      const rider=BModel.frame(torso,0,63,0,0,0,PI).scale(V(.839,.91,.878));
      art.torso(style,rider,rider,level,true);
      if(style.bag&&!back)art.backpack(style,rider,level);
      local.set(0,.681+idle,-.043).applyMatrix4(torso);
      head.copy(root);
      head.elements[12]=local.x;head.elements[13]=local.y;head.elements[14]=local.z;
      head.multiply(trs(aux,0,0,0,1,1,1,turn*.462+(back?.178:.054)*sin(sim*1.262+variant),.059+idle,-sway*.55));
      const pivot=BModel.frame(head,0,0,0,0,0,PI).scale(V(.856,.88,.856));
      art.head(style,pivot,sim,{lod:level,covered:e,cap:e?0:style.hat,offset:variant*.41});
      if(e){
         const shell=back?cream:style.cap;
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
      const hinge=bend(ax,ay,az,hx,hy,hz,k*.439,-1,.19,back?.276:e?.281:.301);
      art.arm(style,root,-k,V(ax,ay,az),hinge,V(hx,hy,hz),level,false,PI);
      art.palm(style,BModel.frame(root,hx*1000,hy*1000,hz*1000,0,0,PI+(back?0:turn)).scale(V(.8,.8,.8)),-k,level);
      if(first)continue;
      const brace=k<0&&!back?s.rest:0;
      const py=e?back?.437:.371:.332+k*cos(angle)*.151+.018;
      const pz=e?back?.35:-.25:.022-k*sin(angle)*.151;
      const fx=k*mix(e?back?.29:.179:.165,.305,brace);
      const fy=mix(py+.061,.074,brace),fz=mix(pz+.018,e?.047:.153,brace);
      const boot=e?0:-.108*k*sin(angle)*(1-brace);
      const ankleY=fy+.043,ankleZ=fz+.067,hip=X+k*(back?.169:.125);
      const q=bend(hip,Y,Z,fx,ankleY,ankleZ,k*(back?.615:e?.293:.144),.054,-1,back?.321:e?.322:.378);
      const sole=BModel.frame(root,fx*1000,fy*1000+30,(fz+.035)*1000,-boot,0,PI).scale(V(.78,.78,.78));
      art.leg(style,root,-k,V(hip,Y,Z),q,V(fx,ankleY,ankleZ),sole,level,PI)
   }
 }
