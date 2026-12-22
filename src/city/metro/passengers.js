   const contact=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,
     vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*(modelViewMatrix*(instanceMatrix*vec4(position,1.)));}`,
     fragmentShader:`varying vec2 v;void main(){float m=1.-smoothstep(.08,.51,distance(v,vec2(.5)));gl_FragColor=vec4(.015,.051,.094,.43*m*m);}`}));
   const shadows=keep(new T.InstancedMesh(geo.panel,contact,180));
   shadows.frustumCulled=false;S.add(shadows);
   const people=keep(new T.InstancedMesh(geo.box,matt,48));
   people.frustumCulled=false;people.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(people);
   // This little crystal belongs to the platform scene so it is reflected in
   // the floor just like a passenger. Build it once, on the first toss.
   let crystal;
   function orb(q){
     if(!q?.t){if(crystal)crystal.visible=false;return}
     if(!crystal){
       const piece=(geo,color)=>new T.Mesh(geo,keep(new T.MeshBasicMaterial({color})));
       crystal=piece(keep(new T.IcosahedronGeometry(.112,1)),0x10827d);
       const band=keep(new T.TorusGeometry(.119,.009,5,20));
       const a=piece(band,0xffc654),b=piece(band,0x52ffde);a.rotation.x=1.14;b.rotation.y=-.82;
       const gem=piece(geo.box,0xfbe1a1);gem.rotation.z=.785;gem.position.z=.111;gem.scale.set(.085,.085,.022);
       const pin=piece(geo.box,0x25e7b3);pin.position.z=.728;pin.scale.set(.6,.6,.54);gem.add(pin);
       crystal.add(a,b,gem);crystal.traverse(o=>o.layers.enable(9));S.add(crystal)
     }
     crystal.visible=true;crystal.position.set(q.x,q.y,q.z);crystal.rotation.set(q.t*11,q.t*6,q.t*4.3);
     crystal.scale.setScalar(clamp((.8-q.t)*5))
   }
   // Keep the same person as the train moves past the doors.
   const riders=BModel.geometry().map((g,i)=>{
     const m=keep(new T.InstancedMesh(keep(g),matt,[1024,6144,1800,512][i]));
     m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(m);return m
   });
   const metroArt=BModel.render((i,m,c)=>{
     const g=riders[i],n=g.count++;
     g.setMatrixAt(n,m);g.setColorAt(n,tint(c,matt))
   });
   const styles=new Map();
   function passenger(id,coder){
     if(coder)return People.commuter;
     if(styles.has(id))return styles.get(id);
     const s=BModel.style(WardrobeB.generate('metro:'+id,id%4===1?1:6),{bag:id%3===0?1:0});
     styles.set(id,s);return s
   }
   function crowd(list,t,ball,eye,lower){
     let j=0,nShadow=0;
     const lens=floorUniforms.localEye.value,dx=eye.x-lens.x,dz=eye.z-lens.z;
     const size2=dx*dx+dz*dz;
     if(eye.world&&modeCam===1){
       shadows.setMatrixAt(nShadow++,xyz(eye.x,eye.y-1.65+.041,eye.z,.89,.69,1,0,-HPI))
     }
     for(const g of riders)g.count=0;
     for(const o of list||[]){
       if(!o||!Number.isFinite(o.x+o.y+o.z)||!lower&&o.y<4.8)continue;
       // A standing commuter between the boom and the player's shoulders
       // can fill the entire screen. Keep only the occluding extra out of
       // the camera corridor. Their schedule and gameplay never pause.
       if((!o.coder||eye.ride||eye.auto)&&modeCam===1&&size2>.04&&abs(o.y-eye.y+1.65)<1.4){
         const x=o.x-lens.x,z=o.z-lens.z,k=clamp((x*dx+z*dz)/size2);
         if((x-k*dx)**2+(z-k*dz)**2<.54)continue
       }
       const id=abs((o.id??0)|0),scale=o.coder?o.size:.924+(id*37%13)*.009;
       const d2=(o.x-eye.x)**2+(o.z-eye.z)**2,lod=o.coder||d2<8*8?0:d2<18*18?1:2;
       if(nShadow<shadows.instanceMatrix.count)shadows.setMatrixAt(nShadow++,xyz(o.x,.039+(o.coder?0:o.y),o.z,.93*scale,.746*scale,1,0,-HPI));
       const style=passenger(id,o.coder),step=o.walk?sin(o.walk):0;
       const phase=t*2.3+id,bob=29*abs(step)+4*sin(phase);
       const root=BModel.origin(o.x*1000,o.y*1000+18,o.z*1000,PI-(o.a||0),0,scale);
       const sit=o.sit||0,hip=BModel.frame(root,0,812+bob-193*sit);
       const upper=BModel.frame(hip,0,0,0,.04,step*.028,-step*.095);
       const head=BModel.frame(upper,0,695,0,.027*cos(phase)-.39*(o.glance||0),0,.156*sin(.37*phase));
       metroArt.torso(style,upper,hip,lod);
       if(style.bag)metroArt.backpack(style,upper,lod);
       metroArt.head(style,head,t,{lod,offset:id*.617,expression:o.wave?'wave':''});
       for(const q of sides){
          const gait=q*step,raise=o.walk?max(0,q*cos(o.walk)):0;
          const ankle=V(.134*q,.118+.101*raise,.261*gait+.365*sit);
          const knee=V(q*.134,.407+.087*raise+.088*sit,.064+.17*gait+.053*raise+.264*sit);
          const sole=BModel.frame(root,ankle.x*1000,ankle.y*1000,ankle.z*1000,raise*.23);
          metroArt.leg(style,root,q,V(.134*q,.697+bob*.001-.193*sit,0),knee,ankle,sole,lod);
          const greet=o.wave&&q===1;
          const shoulder=BModel.frame(upper,q*351,358,0,greet?-.32:.44*gait-.016,greet?o.wave:q*.085);
          const elbow=BModel.frame(shoulder,0,-263,0,greet?-.46:-.21);
          metroArt.upper(style,shoulder,lod);metroArt.lower(style,elbow,lod);
          metroArt.palm(style,BModel.frame(elbow,0,-250),q,lod)
       }
       if(!o.coder&&id%4===1){
          const b=metroArt.put(upper);
          b(36,332,199,25,227,24,navy);b(36,221,212,121,83,19,white)
       }
     }
     for(const g of riders){
       g.visible=!!g.count;
       if(g.count)for(const b of [g.instanceMatrix,g.instanceColor]){
         b.clearUpdateRanges();b.addUpdateRange(0,g.count*b.itemSize);b.needsUpdate=true
       }
     }
     if(ball?.t&&!ball.done){
       for(let i=1;i<6&&j<48;i++){
         const f=i*.031/ball.t,h=.065-i*.009;
         if(f>1)break;
         people.setMatrixAt(j,xyz(mix(ball.x,ball.a,f),mix(ball.y,ball.b,f)+.047*i*ball.t,mix(ball.z,ball.c,f),h,h,h,t+i,t));
         people.setColorAt(j++,tint(i%2?0x5affe2:yellow,matt))
       }
     }
     if(ball?.done){
       const u=clamp((ball.t-.38)/.42),r=ball.won?.68*(1-u)+.13:.4*u,h=.071*sin(u*PI);
       for(let i=0;i<20&&j<48;i++){
          const a=i*2.39996+ball.t*6,y=ball.y+sin(i*4.11)*r*.79;
          people.setMatrixAt(j,xyz(ball.x+r*cos(a),y,ball.z+r*sin(a),h,h*1.86,h,a,a+.73));
          people.setColorAt(j++,tint(i%3===0?white:i%2||!ball.won?yellow:0x3bf6cf,matt))
       }
     }
     shadows.count=nShadow;shadows.visible=nShadow>0;shadows.instanceMatrix.needsUpdate=true;
     people.count=j;people.visible=j>0;
     if(j){
       for(let b of [people.instanceMatrix,people.instanceColor]){
         b.clearUpdateRanges();b.addUpdateRange(0,j*b.itemSize);b.needsUpdate=true
       }
     }
   }
