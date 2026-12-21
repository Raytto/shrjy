// Runs only inside the temporary test page. Sample the real WebGL draws:
// a car heading alone cannot reveal a dashboard stuck to the screen.
function checkCockpit({draw, expect, stand, tap}) {
  const q = () => new T.Quaternion();
  const axis = () => V(0,0,-1);
  const heading = v => atan2(v.x,-v.z);
  const round4 = n => +n.toFixed(4);
  const rain = BasinRain.mode();
  const samples = [], render = renderer.render;
  let c, cab, eye;

  function frame() {
    cab = eye = null;
    renderer.render = function (world, lens) {
      const result = render.call(this,world,lens);
      if (lens !== camera && lens.isPerspectiveCamera &&
          world.children.some(m => m.material?.uniforms?.atlas && m.geometry?.attributes?.detail)) {
        cab = world;
        eye = lens;
      }
      return result;
    };
    try { draw(); } finally { renderer.render = render; }
  }

  function instance(mesh,i) {
    const matrix = M();
    mesh.getMatrixAt(i,matrix);
    return matrix.premultiply(mesh.matrixWorld);
  }

  // Use the actual paint batch emitted by bonnetPass. Unlike road cars,
  // the city bus uses the fallback seat without a separate bonnet mesh.
  function bonnet() {
    const batch = moving.find(b => {
      if (b.cap !== 1 || b.mesh.count !== 1 || b.a.getW(0) !== 5) return false;
      const p = V().setFromMatrixPosition(instance(b.mesh,0));
      return blip(p,c) < .005;
    });
    expect(batch, 'Missing rendered bonnet for style ' + c.style);
    const matrix = instance(batch.mesh,0), geom = batch.mesh.geometry;
    const local = V(), point = V();
    let best = Infinity;
    for (let i=0; i<geom.index.count; i++) {
      local.fromBufferAttribute(geom.attributes.position,geom.index.getX(i));
      const score = local.z + abs(local.x)*.24 - local.y*.16;
      if (score < best) { best=score; point.copy(local); }
    }
    expect(point.z < 0, 'No forward bonnet vertex');
    return {body:q().setFromRotationMatrix(matrix).normalize(), nose:point.applyMatrix4(matrix).project(camera)};
  }

  // A blade has a custom vertex shader. Render one of its real instances
  // in isolation and read the pixel centroid so a clip-space overlay fails.
  function blade() {
    const pane=cab.children.find(m => m.visible && m.count && m.geometry?.attributes?.film);
    expect(pane && rainPower()>.05, 'No live wet windshield');
    const {shape,film}=pane.geometry.attributes;
    let i=0;
    while (i<pane.count && film.getZ(i)!==2) i++;
    expect(i<pane.count, 'Wiper missing in rain');
    const w=256, h=144, pixels=new Uint8Array(w*h*4);
    const target=new T.WebGLRenderTarget(w,h), isolated=new T.Scene();
    const geometry=pane.geometry.clone();
    for (const [name,attr] of Object.entries({shape,film}))
      geometry.setAttribute(name,new T.InstancedBufferAttribute(attr.array.slice(4*i,4*i+4),4));
    const item = new T.InstancedMesh(geometry,pane.material,1);
    item.frustumCulled=false;
    isolated.add(item);
    const saved=renderer.getRenderTarget(), color=renderer.getClearColor(new T.Color());
    const alpha=renderer.getClearAlpha();
    try {
      renderer.setRenderTarget(target); renderer.setClearColor(0,0); renderer.clear();
      renderer.render(isolated,eye);
      renderer.readRenderTargetPixels(target,0,0,w,h,pixels);
      let x=0, y=0, count=0;
      for (let j=0; j<w*h; j++) if (pixels[4*j+3]>24) {
        x+=j%w+.5; y+=floor(j/w)+.5; count++;
      }
      expect(count>5, 'Wiper absent from render target');
      return V(2*x/(count*w)-1,2*y/(count*h)-1,0);
    } finally {
      renderer.setRenderTarget(saved); renderer.setClearColor(color,alpha);
      item.dispose(); geometry.dispose(); target.dispose();
    }
  }

  function read(label,wet=false) {
    frame();
    const name=c.style+' '+label;
    expect(eye && modeCam===1 && vehicle===c, name+' missing cabin draw');
    const heavy=c.style===8;
    const {body,nose}=heavy
      ? {body:q().setFromEuler(new T.Euler(c.pitch,-c.a,c.roll,'YXZ'))}
      : bonnet();
    const mount=q().setFromAxisAngle(V(1,0,0),heavy?-.086:-.068);
    const basis=body.clone().multiply(mount);
    const forward=eye.getWorldDirection(V()).applyQuaternion(basis), main=camera.getWorldDirection(V());
    const up=V(0,1,0).transformDirection(eye.matrixWorld).applyQuaternion(basis);
    const error=forward.angleTo(main);
    expect(error<.001 && up.angleTo(V(0,1,0).transformDirection(camera.matrixWorld))<.001,
      name+' cabin/world direction mismatch (radians) '+round4(error));
    expect(abs(eye.fov-camera.fov)<.01 && abs(eye.aspect-camera.aspect)<.001, name+' lens mismatch');

    const tile=cab.children.find(m => m.geometry?.type==='PlaneGeometry' && m.detail);
    const frameBox=cab.children.find(m => m.geometry?.type==='BoxGeometry' && m.count);
    // Atlas tile reserved for the speedometer. The first solid is the left windshield pillar.
    let i=0;
    while (tile && i<tile.count && !(tile.detail.getZ(i)===331 && tile.detail.getW(i)===127)) i++;
    expect(tile && i<tile.count && frameBox, name+' missing dashboard or pillar');
    const mark=(m,index)=>V().setFromMatrixPosition(instance(m,index)).project(eye);
    const marks={dial:mark(tile,i),pillar:mark(frameBox,0)};
    if (nose) marks.nose=nose;
    if (wet) marks.blade=blade();
    const rays={};
    for (const [k,p] of Object.entries(marks)) {
      rays[k]=p.clone().unproject(camera).sub(camera.position).normalize().applyQuaternion(body.clone().invert());
    }
    return {name, marks, rays, yaw:heading(main), pitch:Math.asin(main.y),
      bodyYaw:heading(axis().applyQuaternion(body)), body};
  }

  function checkPan(start,next,dim,sign) {
    const delta=dim==='x'?ang(start.yaw,next.yaw):next.pitch-start.pitch;
    expect(sign*delta>.11 && abs(ang(start.bodyYaw,next.bodyYaw))<.001, next.name+' head or car did not stay independent');
    for (const [k,point] of Object.entries(next.marks)) {
      // Reproject the original body-relative ray through the CURRENT world camera.
      const expected=start.rays[k].clone().applyQuaternion(next.body).add(camera.position).project(camera);
      const diff=hypot(point.x-expected.x,point.y-expected.y);
      const drift=point[dim]-start.marks[k][dim];
      expect(-sign*drift>.07 && diff<(k==='blade'?.13:.01),
        next.name+' '+k+' drift '+round4(drift)+' projection error '+round4(diff));
    }
  }

  function leave() {
    if (vehicle===c) board();
    if (c && cars.includes(c)) cars.splice(cars.indexOf(c),1);
    c=null;
  }

  try {
    BasinRain.choose(2);
    for (const style of [1,3,5,8]) {
      if (followBack) tap('KeyX');
      c=addCar(courtStart.x-1.2,courtStart.z,1.03,0xf7db31,style,false,false);
      stand(c.x+1.3,c.y,c.z,-HPI);
      closestActors();draw();tap('Key'+SceneKeys.label('ride','F'));
      expect(vehicle===c && modeCam===1, 'Board style '+style);
      c.door=0;
      for (let i=0; i<24; i++) viewCamera(1/30);
      const wet=style===1, start=read('front',wet);
      const steer=(dx,dy)=>{driveCam=player.a=c.a; player.p=-.214; pan(dx,dy);};
      for (const [name,dx,dy] of [['left',-82,0],['right',82,0],['up',0,-54],['down',0,54]]) {
        steer(dx,dy);
        const pose=read(name,wet);
        checkPan(start,pose,dx?'x':'y',Math.sign(dx||-dy));
        if (name==='right') samples.push({style,dialPx:round((pose.marks.dial.x-start.marks.dial.x)*W/2)});
      }
      steer(-56,0);
      const before=read('turn-in');
      c.grounded=true; c.sp=8;
      pressed.add('KeyW'); pressed.add('KeyD');
      // Give all four wet tyre models time to build lateral force. Verify
      // the same minimum body rotation and relative head angle afterwards.
      stepGame(.5,false);
      pressed.clear();
      const after=read('turn-out');
      const turn=ang(before.bodyYaw,after.bodyYaw), look=ang(before.yaw,after.yaw);
      expect(abs(turn)>.04 && abs(turn-look)<.004, 'Turn lost free-look: '+[style,round4(turn),round4(look)]);
      c.pitch=.12; c.roll=-.087;
      read('slope');
      tap('KeyX'); frame();
      expect(modeCam===0 && !cab && vehicle===c, 'Cabin visible in chase mode');
      tap('KeyX'); frame();
      expect(modeCam===1 && cab && vehicle===c, 'Cabin missing after X');
      tap('Key'+SceneKeys.label('ride','F')); frame();
      expect(!vehicle && !cab && modeCam===0, 'Cabin still visible after exit');
      leave();
    }
    return {samples};
  } finally {
    pressed.clear(); leave(); BasinRain.choose(rain);
    if (followBack) tap('KeyX');
    stand(courtStart.x,.08,courtStart.z,courtStart.a);
    player.p=courtStart.p;
  }
}
