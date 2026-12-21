// node tests/night-window-hours.mjs [path to local previewHost.exe]
// Compare actual city frames under identical illumination, then survey stable
// facade cells via the production GLSL and capture natural-light camera pairs.
import {build,pack,unpack} from '../build.mjs';
import {writeFileSync,mkdtempSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function testHours(){
  capturing=true;soundOn=false;
  beginGame(false,0,true);closeSheet(false);leaveLook(false);resumeUnlocked();
  guard.touring=true;guard.nextIn=null;guard.learn=false;guard.slot=4;guard.orbMode=false;tool=3;
  paused=hudPause=mutedUI=false;syncUI();adjustBudget(3,'facade clocks',true);
  const gl=renderer.getContext(),clock=uniforms.dialTime;
  const places={
    yulin:[-1151.12,-9529.38,-1.9145,.213],
    huayang:[-1956.8,3210.64,-.6418,.295],
    fangcao:[-1937.94,-9300.36,-.9194,.185],
    hongxing:[577.45,-12799.09,.3629,.298],
    homes:[-1672,-753,0,-.025,55],
    office:[-1251,-619,.093,-.018,69]
  };
  let previous='';
  function cameraAt(name,hour){
    const [x,z,a,p,y]=places[name];
    modeCam=0;vehicle=null;pressed.clear();
    setHour(hour,true);BasinRain.choose(1);
    Object.assign(player,{x,z,a,p,y:y??floorAt(x,.4,z,.28),vx:0,vy:0,vz:0,swim:false,fly:!!y,ground:!y,stool:null});
    shadowDirty=reflectDirty=true;
    if(previous!==name){
      display(.04);
      for(let j=0;j<180&&CDRoads.stats().queued;j++)CDRoads.update(x,z,player.y);
      CDPlaces.update(x,z,player.y);
      previous=name;
    }
    syncUI();display(.19);display(.016);
    const bad=renderer.info.programs.filter(q=>q.diagnostics&&!q.diagnostics.runnable).length;
    return {kind:'view',name,hour,dial:clock.value,dark:uniforms.cycle.value.z,
      pos:camera.position.toArray(),gl:gl.getError(),bad,draws:renderer.info.render.calls,blocks:CDRoads.stats().buildings}
  }
  function delta(name){
    cameraAt(name,22.75);
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
    function read(hour){
      clock.value=hour;render();
      const out=new Uint8Array(w*h*4);
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,out);
      return out
    }
    function count(a,b){
      let n=0,rise=0,fall=0,peak=0;
      for(let i=0;i<a.length;i+=4){
        const d=b[i]+b[i+1]+b[i+2]-a[i]-a[i+1]-a[i+2];
        if(abs(d)>20){n++;if(d>0)rise++;else fall++}
        peak=max(peak,abs(d))
      }
      return {n,rise,fall,peak}
    }
    read(22.75);
    const first=read(22.75),repeat=count(first,read(22.75)),short=count(first,read(22.8));
    const later=read(2.5),sleep=count(first,later),early=count(later,read(5.1));
    const restore=count(first,read(22.75));clock.value=22.75;
    return {kind:'difference',name,repeat,short,sleep,early,restore,size:[w,h],gl:gl.getError()}
  }
  function census(){
    const W=256,H=128,n=W*H;
    const target=new T.WebGLRenderTarget(W,H,{depthBuffer:false});
    const mat=new T.ShaderMaterial({uniforms:{dialTime:clock},depthTest:false,
      vertexShader:`
        flat varying vec4 lot;
        flat varying vec2 span;
        void main(){
          lot=vec4(0.,0.,.5,3.);span=vec2(1.);gl_Position=vec4(2.*position.xy,0.,1.);
        }`,
      fragmentShader:glnoise+nightWindows+`
        void main(){
          vec2 address=floor(gl_FragCoord.xy);
          float seed=hash(address+vec2(13.2,81.47));
          vec2 centre=address*vec2(11.,-13.);
          vec3 a=roomPlan(vec4(centre,.5,-3.),centre,8.);
          vec3 b=roomPlan(vec4(centre,.5,3.),centre,8.);
          gl_FragColor=vec4(facadeOccupancy(seed,true),facadeOccupancy(seed,false),
            step(.004,a.r),step(.004,b.r));
        }`});
    const scene=new T.Scene(),quad=cube.clone(),cam=new T.PerspectiveCamera();
    const probe=new T.Mesh(quad,mat);probe.frustumCulled=false;scene.add(probe);
    const pixels=new Uint8Array(n*4),rows=[];
    renderer.setRenderTarget(target);
    for(const hour of [19.5,20,20.5,21,21.5,22,22.25,22.5,22.75,23,23.25,23.5,23.75,23.999,0,.25,.5,.75,1,1.5,2,2.5,3,3.5,4,4.5,5,5.5,6,22]){
      clock.value=hour;renderer.clear();renderer.render(scene,cam);
      renderer.readRenderTargetPixels(target,0,0,W,H,pixels);
      const lit=[0,0,0,0],fading=[0,0];
      let digest=2166136261;
      for(let i=0;i<pixels.length;i++){
        let c=i%4,v=pixels[i];if(v>=128)lit[c]++;
        if(c<2&&v>0&&v<255)fading[c]++;
        digest=Math.imul(digest^v,16777619)>>>0
      }
      rows.push({hour,lit,fading,digest})
    }
    renderer.setRenderTarget(null);target.dispose();quad.dispose();mat.dispose();
    return {kind:'gpu',n,rows,gl:gl.getError(),failed:renderer.info.programs.filter(q=>q.diagnostics&&!q.diagnostics.runnable).length}
  }
  // In timing mode the real solver runs between camera samples. Do no
  // texture readbacks or image captures inside the measured interval.
  function sweep(name,hour){
    window.hourSweep=null;
    const start=cameraAt(name,hour),a=player.a,dt=[],cpu=[],draw=[],faces=[];
    const pct=(arr,p)=>Number(arr.slice().sort((a,b)=>a-b)[floor((arr.length-1)*p)].toFixed(2));
    let last=null,warm=24;
    function frame(stamp){
      try{
        const t=performance.now();
        player.a=a+.19*sin((dt.length-warm)*.031);
        stepGame(1/60,true);
        if(warm>0){warm--;last=stamp;requestAnimationFrame(frame);return}
        dt.push(stamp-last);last=stamp;cpu.push(performance.now()-t);
        draw.push(renderer.info.render.calls);faces.push(renderer.info.render.triangles);
        if(dt.length<120){requestAnimationFrame(frame);return}
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
        window.hourSweep={...start,kind:'timing',frames:dt.length,
          hz:+(dt.length*1e3/dt.reduce((a,b)=>a+b,0)).toFixed(2),
          median:pct(dt,.5),p95:pct(dt,.95),long:dt.filter(v=>v>=33).length,
          cpu95:pct(cpu,.95),draws:pct(draw,.5),faces:pct(faces,.5),endDial:clock.value,
          endGL:gl.getError(),tier:budget.tier,size:[gl.drawingBufferWidth,gl.drawingBufferHeight],
          pending:CDRoads.stats().queued}
      }catch(e){window.hourSweep={error:e.stack}}
    }
    requestAnimationFrame(frame);return null
  }
  window.windowHours={cameraAt,delta,census,sweep}
}

const root=process.env.CWW_JOB_RUNTIME||tmpdir();
const host=resolve(process.argv[2]||join(root,'host','sizerHost.exe'));
const home=join(root,'night-hours');mkdirSync(home,{recursive:true});
const dir=mkdtempSync(join(home,'qa-'));
console.log('Evidence',dir);
const body=unpack(build()),end=body.lastIndexOf('})();</script>');
if(process.argv[3]==='timing'){
  // Compare against this same assembled game with only the two occupation
  // calculations made constant. This is a cost control, not a previous release.
  const same=body.replace(/float roomPower\(float seed,bool home\)\{[\s\S]*?\n\}/,
      'float roomPower(float seed,bool home){return 1.;}')
    .replace(/float skylinePower\(bool home\)\{[\s\S]*?\n\}/,
      'float skylinePower(bool home){return 1.;}');
  assert.ok(same.includes('roomPower(float seed,bool home){return 1.;}')&&
    same.includes('skylinePower(bool home){return 1.;}'));
  const rows=[];
  for(const [label,game] of [['dynamic',body],['static',same]]){
    const cut=game.lastIndexOf('})();</script>');assert.ok(cut>0);
    const steps=[];
    for(const name of ['office','huayang','yulin'])for(const h of [22,2.5,5]){
      steps.push('windowHours.sweep("'+name+'",'+h+')',':until window.hourSweep','window.hourSweep')
    }
    writeFileSync(join(dir,label+'.html'),pack(game.slice(0,cut)+'\n('+testHours.toString()+')();\n'+game.slice(cut)));
    writeFileSync(join(dir,label+'.txt'),steps.join('\n'));
    const r=spawnSync(host,[label+'.html',label+'.txt','1600','900','profile-'+label],
      {cwd:dir,encoding:'utf8',windowsHide:true,maxBuffer:8e6,timeout:180000});
    writeFileSync(join(dir,label+'.log'),r.stdout+'\n'+r.stderr);
    assert.equal(r.status,0,r.error?.message||r.stderr||r.stdout.slice(-350));
    const lines=r.stdout.trim().split(/\r?\n/);
    assert.equal(lines.pop(),'Check [[],0]');
    const group=lines.filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
    assert.equal(group.length,9);
    for(const q of group){
      assert.ok(!q.error&&!q.bad&&!q.gl&&!q.endGL&&q.frames===120&&q.hz>0,JSON.stringify(q));
      assert.ok(Math.abs(q.endDial-q.hour)<.001);
      rows.push({...q,label});console.log(label,q.name,q.hour,q.hz,q.p95,q.cpu95,q.draws,q.faces,q.tier)
    }
    writeFileSync(join(dir,'timing.json'),JSON.stringify(rows,null,2));
  }
  process.exit(0)
}
assert.ok(end>0);
writeFileSync(join(dir,'world.html'),pack(body.slice(0,end)+'\n('+testHours.toString()+')();\n'+body.slice(end)));
const steps=['windowHours.census()'];
for(const name of ['homes','office','yulin','huayang','hongxing']){
  steps.push('windowHours.delta("'+name+'")');
  for(const hour of [22,2.5,5]){
    steps.push('windowHours.cameraAt("'+name+'",'+hour+')',':wait 132',':grab '+name+'-'+hour+'.png');
  }
}
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
const p=spawnSync(host,['world.html','steps.txt','1600','900','profile'],{cwd:dir,encoding:'utf8',windowsHide:true,maxBuffer:10e6,timeout:189000});
writeFileSync(join(dir,'proof.log'),p.stdout+'\n'+p.stderr);
assert.equal(p.status,0,p.error?.message||p.stderr||p.stdout.slice(-440));
const lines=p.stdout.trim().split(/\r?\n/);
assert.equal(lines.pop(),'Check [[],0]');
const records=lines.filter(q=>q.startsWith('{')).map(q=>JSON.parse(q));
writeFileSync(join(dir,'window-hours.json'),JSON.stringify(records,null,2));
const [survey,...sample]=records,by=h=>survey.rows.find(q=>q.hour===h);
assert.equal(survey.kind,'gpu');assert.ok(!survey.gl&&!survey.failed);
assert.deepEqual(survey.rows.at(-1),by(22));
for(const h of [21,22,23,0,1,2.5,4,5])console.log(h,by(h).lit.map(x=>+(x/survey.n*100).toFixed(2)),by(h).fading);
for(let i=0;i<4;i++){
  const light=h=>by(h).lit[i];
  assert.ok(light(21)>light(0)&&light(0)>light(2.5));
  assert.ok(light(5)>light(4)&&light(4)>light(2.5));
  assert.ok(light(5)>light(2.5)*3.5&&light(2.5)>80);
  assert.ok(Math.abs(light(23.999)-light(0))<30);
  if(i<2){
    assert.ok(by(22).fading[i]>60&&by(4).fading[i]>60);
    for(const h of [22,22.25,22.5,22.75,23,23.25,23.5]){
      const d=light(h)-light(h+.25);
      assert.ok(d>70&&d<survey.n*.055,'step '+h+' '+d)
    }
  }
}
assert.equal(sample.length,20);
for(const q of sample){
  assert.equal(q.gl,0);
  if(q.kind==='view'){
    assert.equal(q.bad,0);assert.ok(q.draws>0&&Math.abs(q.dial-q.hour)<.0001);continue
  }
  console.log(q.name,q.repeat.n,q.short.n,q.sleep.n,q.early.n,q.restore.n);
  assert.ok(q.repeat.n<30&&q.restore.n<30);
  assert.ok(q.short.n<q.sleep.n*.25&&q.sleep.fall>200&&q.early.rise>200);
}
console.log('PASS',records.length);
