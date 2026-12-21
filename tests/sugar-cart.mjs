// Run the actual street encounter in the unpacked game. The same street
// test driver handles normal input, one hand-off and one bite.
import {build,unpack,pack} from '../build.mjs';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const low=process.argv.includes('--low');
const host=resolve(process.argv[2]),root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'street');
mkdirSync(root,{recursive:true});
const folder=mkdtempSync(join(root,'sugar-cart-'));
const file=process.argv.find(a=>a.startsWith('--html='))?.slice(7);
const html=file?readFileSync(file,'utf8'):build(),raw=unpack(html),end=raw.lastIndexOf('})();</script>');
const sha=createHash('sha256').update(html).digest('hex');
const expected=process.argv.find(a=>a.startsWith('--sha256='))?.slice(9);
if(expected)assert.equal(sha,expected.toLowerCase(),'frozen source hash');
assert(end>0);
function seek(low){
 const q=streetLab;
 if(low){adjustBudget(0,'sugar cart',true);touchUI=true;syncUI()}
 const home=CDData.xy(104.0680,30.5627);
 // Start at the reference intersection, then try nearby public stalls
 // when the rotating vendor roster assigns it a different activity.
 for(const [x,z] of [home,[-2103.78,-14001.95],[-1130.2,-9528.9],[-531,-2589],[-961,-4468],[-2051,-13966],[-2131,-13927],[-182,-271],[-289,454]]){
   q.jump(x,z,0);q.run(2.23);
   const group=q.find('sugar');
   if(!group)continue;
   // Local vendors physically unload the cargo trike before taking orders.
   for(let i=0;i<26&&group.entry&&!group.gone;i++)q.run(.42,false);
   if(group.entry||group.pack||group.gone||group.stop.o.dead)continue;
   q.view(group,2.476,.017,-.214);q.run(.22);
   if(nearestStop()?.streetScene!==group)continue;
   window.cartSite=group;
   q.view(group,2.61,.048,-.248);q.run(.39);
   const row=q.state('cart');
   row.samples=[[-1.163,1.564],[1.167,1.509]].map(([u,h])=>{
     const p=V(group.x+u*group.c-.349*group.s,group.y+h,group.z-u*group.s-.349*group.c).project(camera);
     if(abs(p.x)>.92||abs(p.y)>.92||abs(p.z)>=1)throw Error('display sample outside frame');
     return [round(W*(p.x+1)*.5),round(H*(1-p.y)*.5)]
   });
   return {home,row,geo:CDData.lonlat(player.x,player.z),budget:budget.tier}
 }
 throw Error('no live sugar stand')
}
function order(phase){
 const q=streetLab,o=window.cartSite;
 function turn(){
   // Trying the sugar dragon and ordering at the cart are different actions.
   // The primary action can move again while holding the finished candy.
   if(nearestStop()?.streetScene!==o)throw Error('lost sugar cart before '+phase);
   const key=touchUI||padActive?'E':SceneKeys.label('main');
   if(!/^[EFRTG]$/.test(key))throw Error('no sugar cart shortcut for '+phase);
   if(!touchUI&&!padActive){
     const prompt=$('streetAction');
     if(phase==='spin'&&(prompt.hidden||prompt.dataset.action!=='main'))throw Error('missing sugar cart prompt');
     if(!prompt.hidden&&prompt.dataset.action==='main'&&
       (prompt.dataset.key!==key||$('streetButton').textContent!==key))throw Error('wrong sugar cart shortcut');
   }
   q.tap('Key'+key)
 }
 if(phase==='spin'){
   q.view(o,2.476,.017,-.214);q.run(.19);turn();q.run(.74);
   if(!q.read().sugar.pending)throw Error('no active order for '+o.kind)
 }
 const s=o.spin,answer=s.index;
 const goal={line:s.end+.041,trace:s.pour+.83,complete:s.lift-.034,pass:s.take-.07,hand:s.done+.55};
 if(phase in goal)q.run(max(.017,goal[phase]-sim));
 const row=q.state('order-'+phase);
 if(phase==='spin'){
   const face=scene.children.find(m=>m.name==='成都糖画 · 转盘');
   if(!face||!face.count)throw Error('missing dial');
   let edge=0,bottom=0;
   const caption=$('streetSugar').getBoundingClientRect();
   for(let j=0;j<32;j++){
     const a=j*TAU/32,u=-.667+.436*cos(a),v=.012+.436*sin(a);
     const p=V(o.x+u*o.c+v*o.s,o.y+1.011,o.z-u*o.s+v*o.c).project(camera);
     edge=max(edge,abs(p.x),abs(p.y),abs(p.z)>1?2:0)
     bottom=max(bottom,(1-p.y)*H*.5)
   }
   if(!(edge<1))throw Error('wheel clipped '+edge);
   if(bottom+2>caption.top)throw Error('wheel behind caption '+[bottom,caption.top]);
   Object.assign(row,{edge,clearance:caption.top-bottom,dials:face.count,blocks:dyn.mesh.count})
 }
 if(phase==='line'&&(!s.ready||q.read().voice?.k!=='sugar'))throw Error('no reveal');
 if(phase==='hand'){
   const b=$('streetSugar').querySelector('button'),r=b.getBoundingClientRect();
   if(q.read().sugar.held!==answer||b.disabled||r.width<44||r.height<44||
      r.left<0||r.top<0||r.right>W||r.bottom>H)throw Error('wrong hand or unreachable button');
   turn();q.run(.06);
   if(o.spin!==s||q.read().sugar.pending)throw Error('duplicate order')
 }
 if(phase==='follow'){
   q.tap('KeyX');q.run(.42);
   if(modeCam!==1||q.read().sugar.held!==answer)throw Error('third-person hand lost')
 }
 return {...row,answer}
}
const stage=readFileSync(new URL('./city-life-stage.js',import.meta.url),'utf8');
const src=raw.slice(0,end)+stage+'\nwindow.seek='+seek+';\nwindow.orderCart='+order+';\n'+raw.slice(end);
const steps=['streetLab.start()'],photos=[];
function shot(call,name){steps.push(call,':wait 120',':grab '+name+'.png');photos.push(name)}
shot('seek('+low+')','cart');
for(const phase of ['spin','line','trace','complete','pass','hand','follow'])shot("orderCart('"+phase+"')",phase);
shot('streetLab.sugarEat()','eaten');steps.push('streetLab.result()');
writeFileSync(join(folder,'game.html'),pack(src));writeFileSync(join(folder,'steps.txt'),steps.join('\n'));
console.log(folder,sha);
const [w,h]=low?[844,390]:[1600,900];
const p=spawnSync(host,['game.html','steps.txt',String(w),String(h),'profile'],
 {cwd:folder,windowsHide:true,encoding:'utf8',timeout:180000,maxBuffer:3e6});
const output=p.stdout+'\n'+p.stderr;
writeFileSync(join(folder,'host.log'),output);
if(file)assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'),sha);
assert.equal(p.status,0,p.error?.message||output.slice(0,450));
const lines=output.trim().split(/\r?\n/);
assert.equal(lines.at(-1),'Check [[],0]');
assert.deepEqual(lines.filter(x=>x.includes('ERROR')).slice(0,2),[]);
const data=lines.filter(x=>x.startsWith('{')).map(JSON.parse),result=data.at(-1);
assert(result.end&&!result.gl&&!result.gate&&!result.paused);
assert.deepEqual(result.wallet,result.final);
assert.equal(new Set(data.filter(x=>x.answer!==undefined).map(x=>x.answer)).size,1);
assert.equal(result.shots.at(-1).gl,0);
for(const name of photos){
 const png=readFileSync(join(folder,name+'.png'));
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[w,h])
}
writeFileSync(join(folder,'report.json'),JSON.stringify({sha,data},null,1));
console.log('PASS sugar',data.find(x=>x.geo)?.geo,w,h,photos.join(','));
