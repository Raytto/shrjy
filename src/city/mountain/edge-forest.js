 let westGrove=null,eastGrove=null;
 function forestBuild({trees,fronds,branches,firstTree},toEast){
    const limit=seaStart,H=limit-horizonTop;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(trees,3));
    g.setAttribute('frond',new T.BufferAttribute(fronds,4));g.setIndex(new T.BufferAttribute(branches,1));
    const m=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
      vertexShader:`attribute vec4 frond;uniform vec4 cycle;uniform vec3 solar;
       varying vec3 tint;
       `+cityHaze+`
       void main(){
          vec3 v=position-cameraPosition;
          float d=length(v),k=1.-smoothstep(416.,784.,d);
          vec3 a=position+frond.xyz*k;
          float day=cycle.x;
          vec3 rgb=mix(vec3(.058,.193,.194),vec3(.262,.425,.351),frond.w);
          float frost=position.x<0.?smoothstep(107.,147.,position.y-.216*(${horizonWest.toFixed(1)}-position.x)):0.;
          rgb=mix(rgb,vec3(.667,.811,.892),frost*smoothstep(.57,.86,frond.w));
          rgb*=mix(vec3(.219,.328,.473),vec3(1.),day);
          rgb+=cycle.y*vec3(.169,.056,.022)*frond.w;
          float fog=1.-exp(-.000395*d-pow(d*.000689,1.49));
          tint=mix(rgb,hazeColor(normalize(v)),.732*fog);
          gl_Position=projectionMatrix*viewMatrix*vec4(a,1.);
       }`,
      fragmentShader:`varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}`});
    const mesh=new T.Mesh(g,m);
    mesh.frustumCulled=false;mesh.visible=false;
    mesh.name=toEast?'东岭 · 山麓林带':'西岭 · 峡谷杉林';
    scene.add(mesh);
    let active=false;
    function draw(cam,inView){
       const p=cam.position,r=794;
       const gap=toEast?horizonEast-p.x:p.x-horizonWest;
       active=inView&&gap<r&&p.z>horizonTop-r&&p.z<limit+r;
       if(!active)return;
       const low=clamp(floor(p.z-r)-horizonTop,0,H),high=clamp(ceil(p.z+r)-horizonTop,0,H+1);
       const start=firstTree[low],end=firstTree[high];
       g.setDrawRange(start*24,(end-start)*24)
    }
    return {
       draw,mesh,count:trees.length/30,
       pass(on){mesh.visible=!!(on&&active)},
       get visible(){return active?g.drawRange.count/24:0}
    }
 }
