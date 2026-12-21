import {publicSite} from './site-origin.mjs';
// Anonymous only. Exercise the visible map controls on localhost or the
// independent site. The game receives no test hooks or account credentials.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const at=s=>'document.querySelector('+JSON.stringify(s)+')';
const until=s=>':until '+s,click=s=>at(s)+'.click()';
const press=ev=>'document.body.dispatchEvent(new KeyboardEvent("'+ev+'",{key:"m",code:"KeyM",bubbles:true,cancelable:true}))';
const open=[press('keydown'),press('keyup'),until(at('#atlasTabs'))];
const places=process.argv[3]==='schools'?[
 ['四中','成都石室中学 · 文庙校区','石室中学（四中）','1647'],
 ['十四中','石室联合中学蜀华分校 · 原成都十四中','石室蜀华（十四中）','1646']
]:[
 ['香奈广场','花样年香年广场','香年广场','1803'],
 ['OGC','易上·OCG国际中心','OCG国际中心','1804']
];
async function probe(launch,snap,fingerprint){
 for(const lang of ['zh','en']){
   const en=lang==='en';
   const steps=[until(at('#joinOnline')),'({build:'+at('meta[name="park-build"]')+'.content})',
      ...en?[click('#sheet [data-language]'),':wait 400']:[],
      click('#playNow'),until(at('#splash')+'.dataset.stage==="street"'),':wait 1150',at('[data-go=unlocked]')+'?.click()',':wait 240',...open];
   for(const [alias,title,short,id] of places){
     for(const term of [title,alias]){
       steps.push(click('#mapSearch'),until('!'+at('#roadSearch')+'.hidden'),
        '(()=>{const a='+at('#roadName')+';a.focus();a.value='+JSON.stringify(term)+';a.dispatchEvent(new Event("input",{bubbles:true}));return a.value})()',
        until(at('#roadMatches button')) ,':wait 230',
        '({term:'+at('#roadName')+'.value,name:'+at('#roadMatches button span')+'.textContent,kind:'+at('#roadMatches button small')+'.textContent})');
       if(term===alias)steps.push(snap(lang+'-'+id+'-search'));
       steps.push(click('#roadMatches button'),until(at('#roadSearch')+'.hidden'),':wait 270',
        '({selected:'+at('#siteRows button.picked')+'?.dataset.site,name:'+at('#placeTitle')+'.textContent,route:'+at('#placeDist')+'.textContent,travel:'+at('#travelBtn')+'.textContent,enabled:!'+at('#travelBtn')+'.disabled&&!'+at('#pinBtn')+'.disabled})');
     }
     steps.push(snap(lang+'-'+id+'-route'),click('#pinBtn'),until(at('#sheet')+'.hidden'),':wait 440',...open,
       '({marked:'+at('#placeTitle')+'.textContent,pin:'+at('#pinBtn')+'.textContent})',
       click('#travelBtn'),until(at('#sheet')+'.hidden'),':wait 440',
       '({arrival:'+at('#onToasts')+'?.textContent||""})',snap(lang+'-'+id+'-arrival'));
     if(id===places[0][3])steps.push(...open)
   }
   const log=await launch('landmarks-'+lang,steps,1420,810);
   const data=log.split(/\r?\n/).map(s=>s.trim()).filter(s=>s.startsWith('{')).map(JSON.parse);
   const build=data.shift().build;
   if(fingerprint)assert.equal(build,fingerprint);
   for(const [alias,title,short,id] of places){
     let baseline;
     for(const term of [title,alias]){
       const hit=data.shift(),result=data.shift();
       assert.equal(hit.term,term);assert.equal(hit.name,title);
       assert(hit.kind.startsWith((en?'Landmarks':'地标')+' · '),JSON.stringify(hit));
       assert.equal(result.name,title);assert.equal(result.selected,id);
       assert(result.enabled&&result.travel.includes(short)&&/\d/.test(result.route),JSON.stringify(result));
       if(!baseline)baseline={hit,result};
       else{
         assert.equal(hit.kind,baseline.hit.kind);
         assert.deepEqual(result,baseline.result)
       }
     }
     const mark=data.shift();
     assert.equal(mark.marked,title,JSON.stringify(mark));
     assert(/清除标记|Clear|Remove/i.test(mark.pin),JSON.stringify(mark));
     const arrived=data.shift();
     assert(arrived.arrival.includes(title),JSON.stringify(arrived));
     console.log('PASS',lang,build,alias,title,baseline.hit.kind,baseline.result.route,mark.pin)
   }
   assert.equal(data.length,0)
 }
}
export default async function({launch,snap}){await probe(launch,snap)}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const meta=JSON.parse(readFileSync(process.argv[2],'utf8')),root=process.env.CWW_JOB_RUNTIME;
 const dir=mkdtempSync(join(root,'site-landmarks-'));
 const snap=n=>':grab '+join(dir,n+'.png');
 const host=process.env.SHRJY_QA_HOST||join(root,'host','qaHost.exe');
 console.log('Screens',dir);
 await probe(async(name,steps,w,h)=>{
   const file=join(dir,name+'.txt'),profile=join(dir,name);
   writeFileSync(file,steps.join('\n'),{flag:'wx'});
   try{
     const r=spawnSync(host,[publicSite()+'/?qa=1',file,String(w),String(h),profile],
       {encoding:'utf8',windowsHide:true,timeout:180000});
     const log=r.stdout+r.stderr;
     writeFileSync(join(dir,name+'.log'),log);
     assert.equal(r.status,0,r.error?.message||log.slice(-550));
     assert.match(log,/Check \[\[\],\d+\]/);
     assert(!log.includes('ERROR '));
     return log
   }finally{await rm(profile,{recursive:true,force:true,maxRetries:8,retryDelay:220})}
 },snap,meta.fingerprint)
}
