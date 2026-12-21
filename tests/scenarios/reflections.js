  function reflections(){
    beginGame(false,0,true);closeSheet(false);leaveLook(false);
    const previous=budget.tier,mode=modeCam,oldSky={...skyTime},oldSensitivity=sensitivity,oldArmed=armed,oldChoice=unlockedChoice;
    const x=-119,z=295,h=channelLevel(z);
    modeCam=0;stand(x,1.64,z,-1.28);player.p=-.27;
    const fixed=V(x-11,h,z-2.8);
    let error=0;
    try{
      expect(isRiver(x,z)&&h<-.2,'Use an actual below-grade river');
      function checkSampler(){
        const gl=renderer.getContext(),old=gl.getParameter(gl.TEXTURE_BINDING_2D);
        const texture=renderer.properties.get(refl.texture).__webglTexture;
        expect(texture&&refl.texture.generateMipmaps,'Missing reflection mip chain');
        try{
          gl.bindTexture(gl.TEXTURE_2D,texture);
          expect(gl.getTexParameter(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER)===gl.LINEAR_MIPMAP_LINEAR,
            'Reflection mip levels were skipped')
        }finally{gl.bindTexture(gl.TEXTURE_2D,old)}
      }
      // Both eyes must agree on where the same point crosses the water,
      // including the extra border left by the reflected camera.
      for(const tier of [2,5]){
        adjustBudget(tier,'reflection regression',true);
        for(const turn of [0,51,93,-317,152,-69]){
          pan(turn,turn*.063);draw();
          if(turn===0)checkSampler();
          const a=fixed.clone().project(camera),b=fixed.clone().project(mirror);
          const border=camera.zoom/mirror.zoom;
          error=max(error,abs(a.x-b.x*border),abs(a.y+b.y*border));
          const water=uniforms.mirrorLevel.value;
          expect(abs(water-h)<.002&&uniforms.mirrorOn.value===1,'Stale level after turn');
          expect(abs(mirror.position.y+camera.position.y-2*h)<.0001,'Mirror eye left the river plane');
          const above=fixed.clone(),below=fixed.clone();above.y+=.61;below.y-=.61;
          expect(above.project(mirror).z> -1&&below.project(mirror).z< -1,'Submerged objects in mirror');
          expect(error<.0001,'Pinned reflection moved during a pan '+error);
        }
      }
      adjustBudget(1,'low detail',true);draw();
      expect(uniforms.mirrorOn.value===0,'Disabled reflection retained old frame');
      adjustBudget(3,'river',true);
      stand(x,h-2.3,z);draw();expect(uniforms.mirrorOn.value===0,'Mirror visible underwater');
      stand(x,1.64,z,-1.28);player.p=-.25;draw();
      expect(uniforms.mirrorOn.value===1&&uniforms.reflMap.value===refl.texture,'Resurface refresh');
      stand(-57,seaDatum+1.25,seaStart+153,0);player.p=-.26;draw();
      expect(CDTerrain.sea(-57,seaStart+153)&&seaDatum<0&&abs(uniforms.mirrorLevel.value-seaDatum)<.001,'Bay still using the river height');
      // Keep capturing moving objects while the mouse turns. A small
      // rotation must not move the sampling grids relative to the world.
      setHour(14.17,true);draw();draw();
      const grid=uniforms.mirrorM.value.clone(),sunGrid=lightM.clone(),movingGrid=motionM.clone();
      const matches=(a,b)=>a.elements.every((v,i)=>abs(v-b.elements[i])<1e-6);
      const mouse=(dx,dy=0)=>canvas.dispatchEvent(new MouseEvent('mousemove',{
        clientX:400+dx,clientY:250+dy,bubbles:true
      }));
      const start=player.a;
      // This pass exercises client-coordinate deltas. Choose the explicit
      // free-pointer fallback, not a stale lock (which must block input).
      resetMouseDelta();unlockedChoice=armed=true;sensitivity=1;mouse(0);
      for(let i=0;i<6;i++){
        mouse(i+1);shadowDirty=reflectDirty=true;draw();
        expect(abs(player.a-start-.0028*(i+1))<1e-6,'Mouse event did not change yaw');
        expect(matches(grid,uniforms.mirrorM.value),'Small mouse pan dragged the reflection grid');
        expect(matches(sunGrid,lightM)&&matches(movingGrid,motionM),'Mouse pan dragged a shadow grid');
      }
      mouse(164,-13);shadowDirty=true;draw();
      expect(!matches(grid,uniforms.mirrorM.value),'Large turn did not refresh the mirror');
      expect(matches(sunGrid,lightM)&&matches(movingGrid,motionM),'Large turn dragged a shadow grid');

      // A large radius used to be decoded as a building cut face, hiding
      // three entire ponds. Check rendered pixels, not just instance data.
      const pool=groups.find(b=>b.drawn?.material?.uniforms?.ngColumns);
      expect(pool?.size>0,'Missing city ponds');
      const centres=new Map(),data=pool.a.array;
      for(let i=0;i<4*pool.size;i+=4)centres.set(data[i+1]+','+data[i+2],[data[i+1],data[i+2]]);
      expect(centres.size===4,'Expect plaza, SKP and both lagoons');
      const pixels=[],gl=renderer.getContext(),mat=pool.drawn.material;
      function sample(){
        draw();
        const a=new Uint8Array(32*32*4);
        gl.readPixels(floor(canvas.width/2)-16,floor(canvas.height/2)-16,32,32,gl.RGBA,gl.UNSIGNED_BYTE,a);
        return a
      }
      for(const [u,v] of centres.values()){
        stand(u,7.27,v+19);player.p=-.44;shadowDirty=reflectDirty=true;draw();
        expect(abs(uniforms.mirrorLevel.value-Angling.pondY)<.001,'Wrong pond level at '+[u,v]);
        const wet=sample();let dry;
        try{mat.visible=false;dry=sample()}finally{mat.visible=true}
        let changed=0;
        for(let i=0;i<wet.length;i+=4){
          if(abs(wet[i]-dry[i])+abs(wet[i+1]-dry[i+1])+abs(wet[i+2]-dry[i+2])>18)changed++;
        }
        pixels.push(changed);
        expect(changed>160,'Pond not visible at '+[u,v,changed]);
      }
      expect(!renderer.info.programs.some(p=>p.diagnostics?.runnable===false),'Surface shader failed');
      return {projectionError:error,pondPixels:pixels}
    }finally{
      unlockedChoice=oldChoice;armed=oldArmed;sensitivity=oldSensitivity;resetMouseDelta();
      Object.assign(skyTime,oldSky);shadowDirty=reflectDirty=true;
      adjustBudget(previous,'restore',true);modeCam=mode
    }
  }
