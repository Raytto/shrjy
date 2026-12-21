  function trafficShadows(){
    // Exercise the real draws. A camera moving at 50 m/s covers 1.67 m each
    // 30 Hz frame, much farther than a texel in either map.
    const oldTier=budget.tier,original=renderer.render,oldPlayer={...player};
    let statics=0,mobiles=0;
    const previous=motionM.clone();let previousSize=0;
    const canSee=(b,lens)=>{const mesh=b.drawn||b.mesh;return mesh.visible&&lens.layers.test(mesh.layers)};
    renderer.render=function(stage,lens){
      if(stage===scene&&lens===sunCam){
        statics++;
        expect(renderer.getRenderTarget()===shadows&&canSee(stat,lens),'Missing static shadow geometry');
        expect(!moving.some(b=>canSee(b,lens)),'Moving traffic leaked into a cached shadow frame')
      }
      if(stage===scene&&lens===motionCam){
        mobiles++;
        expect(renderer.getRenderTarget()===motionShadows,'Wrong dynamic shadow target');
        expect(groups.every(b=>canSee(b,lens)===!!(b.dynamic&&b.cast)),'Wrong live caster set');
        expect(uniforms.motionSize.value===motionShadows.width&&motionShadows.depthTexture===uniforms.motionMap.value,'Wrong depth map after resize');
        // Rotation about the local anchor, not an arbitrary map origin.
        const e=motionM.elements,a=previous.elements,p=sunAnchor;
        for(let i=0;i<2;i++){
          const delta=((e[i]-a[i])*p.x+(e[i+4]-a[i+4])*p.y+(e[i+8]-a[i+8])*p.z+e[i+12]-a[i+12])*motionShadows.width*.5;
          if(previousSize===motionShadows.width)expect(abs(delta-round(delta))<1e-5,'Sub-texel camera jitter')
        }
        previous.copy(motionM);previousSize=motionShadows.width
      }
      return original.call(this,stage,lens)
    };
    try {
      for(const tier of [0,6]){
        adjustBudget(tier,'test',true);
        shadowDirty=true;
        for(let i=0;i<5;i++){
          const z=155-i*50/30;
          stand(RoadReal.avenueX(z)+7.935,.1,z);
          draw()
        }
        expect(renderer.getContext().getError()===0,'WebGL error on shadow tier '+tier)
      }
      expect(mobiles===10&&statics>=2&&statics<10,'Shadow cadence is coupled');
      return {statics,mobiles}
    } finally {
      renderer.render=original;
      Object.assign(player,oldPlayer);adjustBudget(oldTier,'test',true);shadowDirty=reflectDirty=true
    }
  }
