 // A street game is local. Only the release and the edges of a visit
 // travel over the wire. Each spectator animates its own mesh per shooter.
 const basket=(()=>{
   const games=new Map(),key=c=>round(c.x)+','+round(c.z);
   let local=null,n=0;
   function playing(){
     return me&&connected&&!inArena&&me.hp&&!me.ride&&!me.activity&&!document.hidden&&shootout?.c
   }
   function launch(c,b){
     if(playing()!==c)return;
     const rim=c.hoops.indexOf(b.h);
     if(rim<0)return;
     position(true);
     const d=[b.x,b.y,b.z,b.vx,b.vy,b.vz].map(v=>round(v*10000)/10000);
     if(send({t:'basket.throw',key:key(c),rim,n:++n,d}))local=c
   }
   function drop(id){
     const game=games.get(id);
     if(game?.mesh)scene.remove(game.mesh);
     games.delete(id)
   }
   function reset(){
     for(const id of games.keys())drop(id);
     local=null
   }
   function receive(m){
     if(!connected||inArena||!me||m.id===me.id)return;
     const p=bySlot.get(m.slot);
     if(!p||p.id!==m.id)return;
     if(m.t==='basket.leave')return drop(m.id);
     if(m.t!=='basket.hold'&&m.t!=='basket.throw')return;
     const now=netNow(),age=now-m.at,prior=games.get(m.id);
     if(!Number.isFinite(age)||age>1800||age< -1200||prior&&prior.at>m.at)return;
     const c=courts.find(c=>key(c)===m.key);
     if(!c||!c.hoops.some(liveHoop))return;
     let b=null;
     if(m.t==='basket.throw'){
       const h=c.hoops[m.rim];
       if(!Number.isInteger(m.rim)||!h||!liveHoop(h)||!Array.isArray(m.d)||m.d.length!==6||!m.d.every(Number.isFinite))return;
       const [x,y,z,vx,vy,vz]=m.d,g=10.74;
       if(hypot(x-c.x,z-c.z)>21||abs(y)>5||hypot(vx,vy,vz)>18.71||vy<=0)return;
       const target=(vy+sqrt(vy*vy+2*g*(1.863-.135)))/g;
       b={x,y,z,vx,vy,vz,g,h,target,elapsed:0,rim:0,board:0,hit:false,resolved:false}
     }
     games.set(m.id,{p,c,b,at:m.at,mesh:prior?.mesh})
   }
   function draw(){
     if(!connected||inArena||!me)return;
     const here=playing()||null;
     if(local!==here){
       if(local)send({t:'basket.leave',n:++n});
       local=here;
       if(here){position(true);send({t:'basket.hold',key:key(here),n:++n})}
     }
     if(!games.size)return;
     const now=netNow();
     for(const [id,game] of games){
       const {p,c,at}=game,age=max(0,(now-at)*.001);
       if(peers.get(id)!==p||p.offline||!p.hp||p.ride||p.activity||p.phone||
          age>45||!courts.includes(c)||!c.hoops.some(liveHoop)||
          age>.65&&!onCourt(c,p.x,p.z,2.5)){drop(id);continue}
       let b=game.b;
       if(b){
         if(!liveHoop(b.h)){drop(id);continue}
         if(age>b.target+1.03)b=game.b=null;
         else if(age>b.elapsed){
           // Account for transit time without changing the local turn or
           // letting one frame cross an entire board or rim.
           while(age-b.elapsed>1/60)stepBasket(c,b,1/60);
           if(age>b.elapsed)stepBasket(c,b,age-b.elapsed)
         }
       }
       if(hypot(camera.position.x-c.x,camera.position.z-c.z)>110||!basketModel.loose.length){
         if(game.mesh)game.mesh.visible=false;
         continue
       }
       if(!game.mesh){game.mesh=basketModel.loose[0].clone();scene.add(game.mesh)}
       const m=game.mesh;
       m.visible=true;m.scale.setScalar(.144);
       if(b)m.position.set(b.x,b.y,b.z);
       else m.position.set(p.x+sin(p.a)*.49,p.y+1.593,p.z-cos(p.a)*.49);
       m.rotation.set(.426,b?b.elapsed*3.15:.2,b?b.elapsed*8.86:.17)
     }
   }
   function pose(p){return games.get(p.id)}
   return {launch,draw,receive,pose,drop,reset}
 })();
