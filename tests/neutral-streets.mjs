// Check what the player actually sees in both languages, from CDR1 labels
// and authored names to the atlas, wayfinding UI and the building status HUD.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtempSync,mkdirSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {build,pack,unpack} from '../build.mjs';

const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'neutral');
mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'labels-'));
const forbidden=/政务|政府|市政|市级机关|公安|警察局|派出所|警校|交警|检察院|法院|党政|区委|市委|街道办|消防(?:队|局|中队|站)|领事馆|领馆|使馆|烈士|陵园|永垂不朽|government|public security|police station|fire station|city hall|consulate|municipal|martyrs?/i;
const names=['青荫里路','和风路二段','和风路三段','林溪路一段','林溪路二段','青梧街'];
const old=['领事馆路','公安路二段','公安路三段','警校路一段','警校路二段','政府街','成都烈士陵园','政务服务中心','市级机关','市民中心','领馆国际城','政务中心西街'];
const check=(en,roads,old,pattern)=>{
 const bad=new RegExp(pattern,'i');
 capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
 guard.touring=true;guard.nextIn=null;guard.learn=false;
 modeCam=0;mouseMode=false;window.parkLanguage.set(en);
 const expect=(yes,k)=>{if(!yes)throw Error(k)};
 const verify=(s,k)=>expect(!bad.test(String(s)),k);
 const labels=houses.filter(Boolean);
 const neutral=labels.filter(b=>b.unmarked);
 expect(neutral.length===17,'wrong count '+neutral.length);
 expect(neutral.filter(b=>b.framePlan?.office).length===12,'wrong office plans');
 expect(neutral.every(b=>b.framePlan&&b.kind==='outer'&&['办公楼','楼房'].includes(b.name)),'type');
 const screens=[...CDData.roads,...CDData.rivers,...labels,...CDPlaces.marks];
 for(const v of screens)verify([v.name,v.hint,v.title,v.short],'world');
 const labelled=CDData.roads.filter(r=>roads.includes(r.name));
 expect(labelled.length===18,'segments '+labelled.length);
 openAtlas(1645);
 const visible=AtlasPlaces.all.filter(AtlasPlaces.live);
 for(const p of visible)verify([p.d.name,p.d.short,p.d.hint],'atlas');
 const query=k=>{
   if($('roadSearch').hidden)$('mapSearch').click();
   const el=$('roadName');
   el.value=k;el.dispatchEvent(new Event('input',{bubbles:true}));
   const b=Array.from($('roadMatches').querySelectorAll('button'));
   for(const row of b)verify(row.textContent,'result');
   return b
 };
 for(const k of old)expect(!query(k).length,'legacy match');
 for(const k of roads)expect(query(k).some(b=>b.querySelector('span').textContent===k),'road '+k);
 window.neutralSelect=(key,expectID)=>{
   const btn=query(key)[0];
   expect(btn,'no result for '+key);btn.click();
   expect(atlasChoice===expectID,'bad landing '+atlasChoice);
   const msg=$('siteHint').textContent,title=$('placeTitle').textContent;
   verify($('sheet').innerText,'panel');
   expect(title.includes(key),'title '+title);
   return {title,msg,gl:renderer.getContext().getError()}
 };
 return {neutral:neutral.length,screenFields:screens.length,roads:labelled.length,atlas:visible.length,
   counts:roads.map(k=>labelled.filter(r=>r.name===k).length),gl:renderer.getContext().getError()}
};
const source=unpack(build()),hash=createHash('sha256').update(source).digest('hex'),tail='\n})();</script>';
console.log(dir,hash.slice(0,16));
const hit=source.match(forbidden);
assert.equal(hit?.[0],undefined,'unexpected institution label '+hit?.[0]);
const page=join(dir,'neutral.html');
writeFileSync(page,pack(source.replace(tail,()=>'\nwindow.checkNeutral='+check+';\n'+tail)));
for(const en of [false,true]){
 const key=en?'en':'zh',scripts=join(dir,key+'.txt');
 const q=['checkNeutral('+[en,JSON.stringify(names),JSON.stringify(old),JSON.stringify(forbidden.source)]+')'];
 for(const [label,id,tag] of [['柏影公园',1645,'garden'],['檐廊广场',1658,'arcade']]){
   q.push('neutralSelect('+JSON.stringify(label)+','+id+')',':wait 360',':grab '+key+'-'+tag+'.png')
 }
 writeFileSync(scripts,q.join('\n'));
 const r=spawnSync(resolve(process.argv[2]||'tools/film/previewHost.exe'),[page,scripts,'1600','900',join(dir,key)],{
   cwd:dir,windowsHide:true,encoding:'utf8',timeout:175000,maxBuffer:8e6});
 writeFileSync(join(dir,key+'.log'),r.stdout+'\n'+r.stderr);
 if(r.error)throw r.error;
 assert.equal(r.status,0,r.stderr);
 const lines=r.stdout.trim().split(/\r?\n/);
 assert.equal(lines.pop(),'Check [[],0]');
 assert(JSON.parse(lines.shift())[1]);
 const rows=lines.map(v=>JSON.parse(v));
 assert.equal(rows.length,3);assert.ok(rows.every(v=>v.gl===0));
 assert.deepEqual(rows[0].counts,[1,1,3,4,6,3]);
 assert.match(rows[1].msg,en?/cypress/i:/柏树/);
 assert.match(rows[2].msg,en?/arcade/i:/长廊/);
 console.log('PASS',key,rows[0].screenFields,'world rows,',rows[0].atlas,'atlas destinations, 17 buildings, 18 segments, 2 selections')
}
