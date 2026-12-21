// node tests/tianfu-drive.mjs [drive|map|refuges|road|aerial|yard|signals|garden|perf|film|check] [clip] [--snapshot SHA256]
// Use the project's offline WebView2 host. No live service, saved profile,
// desktop input or system audio device is required for the probes.
import {build,pack,unpack} from '../build.mjs';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync,readdirSync,lstatSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {Script} from 'node:vm';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const root=resolve(process.env.CWW_JOB_RUNTIME||tmpdir(),'avenue');
mkdirSync(root,{recursive:true});
const [action='drive',param='0',...extra]=process.argv.slice(2);
assert.ok(['map','refuges','road','aerial','yard','signals','garden','garden-before','perf','film','drive','check'].includes(action));
const clip=+param;
assert.ok(Number.isInteger(clip)&&clip>=0&&clip<9);
// Multiple independent takes must depict the same local build. Accept a
// content address in the capture directory only. Ordinary tests always build
// the working tree and cannot inherit a stale page from an earlier run.
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
function snapshot(){
  if(!extra.length)return build();
  assert.ok(['check','film','road','map','aerial'].includes(action));
  assert.equal(extra.length,2);assert.equal(extra[0],'--snapshot');
  const digest=extra[1];
  assert.match(digest,/^[a-f0-9]{64}$/);
  const file=join(root,'package-'+digest+'.html');
  assert.ok(lstatSync(file).isFile(),'Expected an ordinary offline game page');
  const bytes=readFileSync(file);
  assert.equal(sha(bytes),digest,'Offline page SHA-256 mismatch');
  return bytes.toString('utf8')
}
const game=snapshot();
const dir=mkdtempSync(join(root,action+'-'+clip+'-'));
console.log(dir);
const host=resolve(process.env.SHRJY_ROAD_HOST||join(root,'../host/previewHost.exe'));
const src=readFileSync(new URL('./tianfu-route.js',import.meta.url),'utf8');
// Current gardens extend every low shrub down to the pavement. The
// before/after views must locate the same shrubs in either geometry.
function gardenPass(body,mode){
  if(!mode.startsWith('garden'))return body;
  const old=mode==='garden-before';
  const code=body.replace(/const shoulderRing=h>r\|\|tianfuRange[^;]+;/,text=>old?'const shoulderRing=h>r;':text)
    .replace(/if\(h<=r\)g\.quad\(a,b,foot\(b\),foot\(a\),shadow,-20\);\s*else (g\.triangle\(a,b,base,shadow,-20\);)/,
      (text,cap)=>'if(h<=r&&j===1&&tianfuRange(z-r)&&tianfuRange(z+r)&&abs(x-tianfuX(z))+r<=260.00001)'+
        '(window.tfGround??=new Map()).set(x,[x,z,r]);'+(old?cap:text));
  assert.ok(code.includes('window.tfGround??='),'missing shrub capture hook');
  if(old)assert.ok(code.includes('const shoulderRing=h>r;'),'missing canopy comparison hook');
  return code
}
const body=unpack(game)
  .replace('return {init,nearLots,segments,surveyed,',
    'return {chengduSouthTrack,chengduSouthPlatforms,tianfuSlice,tianfuCross,signalStreet,signals,facePoint,along,init,nearLots,segments,surveyed,')
  .replace('return {reset,tick,owns,tour,restore,untrack,','return {create,advance,reset,tick,owns,tour,restore,untrack,');
const html=gardenPass(body,action)
  .replace(/\n\}\)\(\);<\/script>/,end=>'\n'+src+end);
const source=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
assert.ok(source.includes('window.tf='));
new Script(source);
if(extra.length){
  const receipt={sha256:sha(game),routeSha256:sha(src),action,clip};
  assert.equal(receipt.sha256,extra[1]);
  writeFileSync(join(dir,'snapshot.json'),JSON.stringify(receipt,null,2));
}
const sequence=['tf.boot()'];
const grab=name=>sequence.push(':wait 73',':grab '+join(dir,name+'.png'));
if(action==='check'){
  if(!extra.length)for(const mode of ['garden','garden-before'])new Script(gardenPass(source,mode));
  console.log('PASS game and test harness parse');process.exit(0)
}
if(action==='drive'){
  sequence.push('tf.drive(1,82)','tf.drive(-1,82)')
}else if(action==='map'){
  for(let id=1650;id<=1667;id++){
    sequence.push('tf.visit('+id+')');grab('site-'+id);
    if([1657,1661,1662,1664,1665].includes(id)){
      sequence.push('tf.visit('+id+',21.25)');grab('night-'+id)
    }
  }
  sequence.push('tf.aerial(-551,4137,7,-581,4137,8.5,62,14)');grab('colonnade-front');
  sequence.push('tf.aerial(-541,4160,8,-581,4136,9,63,21)');grab('colonnade-night');
  sequence.push('tf.atlas()');grab('atlas')
}else if(action==='refuges'){
  for(const z of [2524,4004,5076]){
    sequence.push('tf.refuge('+z+')');grab('width-'+z);
    for(const d of [1,-1]){
      sequence.push('tf.road('+[z-7*d,d,1,15.4,0,-.2]+')');grab('road-'+z+(d>0?'-s':'-n'));
      sequence.push('tf.road('+[z+4*d,d,1,15.4,0,-.13]+')')
    }
  }
}else if(action==='garden'||action==='garden-before'){
  sequence.push('tf.red(5,true)');grab('junction');
  for(const [z,positions] of [[4750,5],[11040,3],[15600,3]]){
    for(let i=0;i<positions;i++){sequence.push('tf.bush('+[z,i]+')');grab('bush-'+z+'-'+i)}
  }
}else if(action==='signals'){
  for(let j=0;j<12;j++){
    const capture=[1,5,10].includes(j);
    sequence.push('tf.red('+[j,capture]+')');if(capture)grab('red-'+j);
    sequence.push('tf.green('+[j,capture]+')');if(capture)grab('green-'+j)
  }
}else if(action==='yard'){
  sequence.push('tf.track()');
  for(const x of [-871,-701,-521])sequence.push('tf.yard('+x+')');
  for(const [name,params] of [
    ['under-bridge',[-941,-7312,2.12,-686,-7308,11,64,16.4]],
    ['platform',[-576,-7279,2.49,-838,-7334,23,68,17.1]],
    ['across-tracks',[-971,-7440,61,-720,-7277,28,62,17.4]],
    ['aerial',[-1042,-7074,106,-731,-7351,20,61,14.7]],
    ['evening',[-642,-7165,62,-783,-7324,32,64,20.2]]
  ]){sequence.push('tf.aerial('+params+')');grab(name)}
}else if(action==='road'){
  // All captures use the actual game camera, cockpit or chase mode.
  for(const [name,z,dir= -1,mode=1,hr=15.5,pan=0,pitch=-.09] of [
     ['tianfu-square',-12506],['renmin-south',-12086,1,1,15.2,0,-.13],
     ['huaxi',-11110,-1,1,13.5,-.24,-.064],['stadium',-9730],
     ['south-station',-7137,-1,1,15.8,0,-.109],['south-station-near',-7187,-1,1,15.8,0,.035],
     ['south-station-out',-7112,-1,0,16.3,0,-.063],['station-blue-hour',-7180,-1,1,19.65],
     ['overpass',-6550,-1,0,13.8,0,-.105],['finance',-5660,1,1,14.1,0,-.077],
     ['finance-night',-5530,1,0,20.1,0,-.086],['underpass',-3330,-1,1,13.8],
     ['park',-374,1,1,14.9],['huayang',3750,1,0,15.6,0,-.128],
     ['ocean',5490,-1,1,12.7,-.09,-.11],['muhua',5834,-1,1,12.8,.19,-.007],
     ['bay',7016,-1,1,14.3,-.125,-.053],['bay-side',6858,-1,0,16.7,-.45,-.045],
     ['luhu',8267,-1,1,15.2,-.86,-.073],['art',8264,-1,0,14.7,-.65,-.062],
     ['art-night',8285,-1,1,19.72,-.52,-.075],
     ['garden-city',11321,-1,1,16.1,-.39,.084],['qinhuang',11811,-1,0,14.9,0,-.124],
     ['guangzhou',13988,-1,1,15.3,.28,.127],['guangzhou-out',13876,-1,0,14.5,.186,.017],
     ['xinglong-north',15112,-1,1,15.6,.39,-.015],['xinglong',15537,-1,0,15.3,.036,-.164],
     ['xinglong-south',15987,-1,1,16.3,.24,-.08]
  ]){
    sequence.push('tf.road('+[z,dir,mode,hr,pan,pitch]+')');grab(name)
  }
}else if(action==='aerial'){
  // WGS-projected flight comparisons, matched to the supplied northbound
  // aerial sweep. These views are rendered live, not source video stills.
  for(const [name,pose] of [
    ['08-12-xinglong',[-304,15750,121,-64,14900,12,65,15.5]],
    ['08-43-guangzhou',[-304,13911,122,-304,13081,82,62,15.9]],
    ['09-25-cartier',[-305,11240,112,-393,10630,78,63,15.5]],
    ['10-34-luhu',[-360,8450,91,-384,7890,40,63,15.3]],
    ['10-49-bay',[-400,6972,76,-433,6454,34,62,14.5]],
    ['11-16-muhua',[-438,5900,86,-436,5430,51,61,15.1]],
    ['14-19-global',[-664,-1992,95,-708,-3250,24,63,15.6]],
    ['15-18-finance',[-716,-5449,48,-711,-5060,34,63,15.2]],
    ['16-07-flyover',[-757,-6616,51,-772,-7190,37,57,16.7]],
    ['16-20-station',[-774,-7098,50,-777,-7324,39,59,16.4]],
    ['16-20-station-night',[-774,-7050,55,-777,-7324,39,59,20.4]],
    ['16-36-renmin',[-782,-7516,70,-818,-8270,30,61,16.1]],
    ['18-32-huaxi',[-868,-11091,33,-879,-11350,21,56,15.7]],
    ['19-14-spine',[-909,-12275,57,-923,-12734,16,60,15.4]],
    ['19-34-square',[-917,-12619,103,-927,-12997,14,63,15.3]]
  ]){
    sequence.push('tf.aerial('+pose+')');grab(name)
  }
}else if(action==='perf'){
  for(const [z,d] of [[-6985,-1],[8702,-1],[13530,-1]]){
    sequence.push('tf.perf('+[z,d]+')',':until window.tfRate','window.tfRate');grab('fps-'+z)
  }
}else{
  const prefix=join(dir,'frames');
  sequence.push(':movie '+prefix+' '+clip+' 0 240 1 7',':until window.tfAudio','window.tfAudio','pv.pcm()')
}
const page=join(dir,'game.html'),steps=join(dir,'steps.txt');
writeFileSync(page,pack(html));writeFileSync(steps,sequence.join('\n')+'\n');
const w=+(process.env.CD_W||1600),h=+(process.env.CD_H||900);
const run=spawnSync(host,[page,steps,String(w),String(h),join(dir,'profile')],
  {encoding:'utf8',windowsHide:true,maxBuffer:32000000,timeout:605000,cwd:dir});
if(run.error)throw run.error;
const lines=run.stdout.trim().split(/\r?\n/);
writeFileSync(join(dir,'output.log'),lines.filter(l=>!l.includes('PCM=')).join('\n')+'\n'+run.stderr);
const error=lines.find(l=>l.includes('ERROR '));
assert.ok(!error,error?.slice(0,650));
assert.equal(run.status,0,run.stderr.slice(-300)+' '+lines.at(-1)?.slice(0,300));
assert.equal(lines.at(-1),'Check [[],0]');
// ExecuteScriptAsync serializes object keys alphabetically on some runtimes.
const data=lines.filter(l=>l.startsWith('{')).map(l=>JSON.parse(l)).filter(d=>d.mode);
writeFileSync(join(dir,'evidence.json'),JSON.stringify(data,null,2));
const first=data.shift();assert.equal(first.mode,'boot');
assert.equal(first.marks,18);assert.equal(first.gl,0);
assert.ok(data.every(m=>!m.gl&&m.mode!=='error'),JSON.stringify(data.filter(m=>m.gl||m.mode==='error')).slice(0,300));
if(action==='map'){
 const entries=data.filter(m=>m.mode==='site');
 const map=data.at(-1);
 assert.deepEqual(map.missing,[]);assert.equal(map.title,'麓湖 · 艺展中心');
 assert.equal(entries.length,23);
 assert.equal(entries.find(m=>m.id===1658).name,'华阳站西 · 檐廊广场');
 assert.equal(data.filter(m=>m.mode==='aerial').length,2);
 for(const m of entries)assert.ok(m.walkable&&m.outside&&m.path.filter(n=>n>6).length>=3&&m.drawn>0,JSON.stringify(m));
 console.log('PASS clickable atlas, day/night sites and walking clearance',entries.length)
}else if(action==='refuges'){
 const strips=data.filter(m=>m.mode==='refuge'),roads=data.filter(m=>m.mode==='road');
 assert.deepEqual(strips.map(m=>m.z),[2524,4004,5076]);
 for(const m of strips){
   assert.deepEqual(m.probes,[]);
   assert.ok(m.widths.length===10&&m.expected>74&&m.widths.every(v=>Math.abs(v-m.expected)<.03),JSON.stringify(m))
 }
 assert.equal(roads.length,12);
 for(const m of roads)assert.ok(m.clear&&m.drawn>0&&!m.wet&&!m.loss&&m.speed>35,JSON.stringify(m));
 console.log('PASS 30 foot crossings and 12 driving probes',strips.map(m=>[m.z,m.expected]))
}else if(action==='garden'||action==='garden-before'){
 const rows=data.filter(m=>m.mode==='bush');
 assert.equal(rows.length,11);assert.ok(rows.every(m=>m.options>0&&m.base<.03));
 console.log(action,rows.map(m=>[m.x,m.z,m.options]))
}else if(action==='signals'){
 const reds=data.filter(m=>m.mode==='red'),greens=data.filter(m=>m.mode==='green');
 assert.equal(reds.length,12);assert.equal(greens.length,12);
 for(const m of reds)assert.ok(m.gap>.22&&m.gap<1.41&&m.speed<.15&&m.time>19&&m.time<44,JSON.stringify(m));
 for(const m of greens)assert.ok(m.speed>5&&m.through>30&&m.time>=0&&m.time<16,JSON.stringify(m));
 console.log('PASS traffic signals',reds.map(m=>m.gap),greens.map(m=>m.through))
}else if(action==='yard'){
 const scan=data.find(m=>m.mode==='track');
 assert.ok(scan.probes>12000&&scan.clashes===0&&scan.wet===0,JSON.stringify(scan));console.log(scan);
 const crossings=data.filter(m=>m.mode==='yard');
 assert.equal(crossings.length,3);console.log(crossings);
 for(const m of crossings)assert.ok(m.walk>=98.99&&m.drive>=99&&!m.wet&&!m.air&&!m.loss&&m.maxDelta<.24);
 assert.equal(data.filter(m=>m.mode==='aerial').length,5);
}else if(action==='road'){
 assert.equal(data.length,28);
 for(const frame of data)assert.ok(frame.clear&&frame.drawn>0&&!frame.wet&&!frame.loss&&frame.speed>35,JSON.stringify(frame));
 console.log('PASS cockpit and chase views',data.length)
}else if(action==='aerial'){
 assert.equal(data.length,15);
 assert.equal(readdirSync(dir).filter(f=>f.endsWith('.png')).length,15);
 console.log('PASS aerial render sequence')
}else if(action==='perf'){
 const readings=data.filter(m=>m.mode==='fps');
 assert.equal(readings.length,3);console.log(readings);
 assert.ok(readings.every(m=>m.loss===0&&m.frames>=210&&Math.abs(m.end-m.origin)>55))
}else if(action==='drive'){
 assert.equal(data.length,2);
 for(const {samples,...d} of data){
   console.log(d);
   assert.ok(!d.fault&&d.metres>d.goal-5&&!d.wet&&!d.impacts&&!d.hpLoss&&d.grade<.66&&samples.length>54)
 }
}else{
 const info=JSON.parse(readFileSync(join(dir,'frames-events.json'),'utf8'));
 const stats=data.find(m=>m.mode==='audio');
 const pcm=JSON.parse(lines.find(l=>l.startsWith('"PCM=')));
 const bytes=Buffer.from(pcm.slice(4),'base64');
 assert.equal(bytes.length,stats.channels*stats.samples*2);
 const header=Buffer.alloc(44);header.write('RIFF');header.writeUInt32LE(36+bytes.length,4);
 header.write('WAVEfmt ',8);header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);
 header.writeUInt16LE(stats.channels,22);header.writeUInt32LE(stats.rate,24);
 header.writeUInt32LE(stats.rate*stats.channels*2,28);header.writeUInt16LE(stats.channels*2,32);header.writeUInt16LE(16,34);
 header.write('data',36);header.writeUInt32LE(bytes.length,40);
 writeFileSync(join(dir,'drive.wav'),Buffer.concat([header,bytes]));
 console.log(stats,{distance:info.distance,wet:info.wet,hpLoss:info.loss,visibleTraffic:info.actors});
 assert.ok(stats.peak>.002&&stats.rms>.0001&&stats.peak<1&&stats.samples===8*stats.rate);
 assert.equal(readdirSync(join(dir,'frames')).filter(f=>f.endsWith('.jpg')).length,240);
 assert.ok(info.distance>96&&!info.wet&&!info.loss&&!info.gl&&info.ticks===480)
}
console.log('PASS',action,first.size);
