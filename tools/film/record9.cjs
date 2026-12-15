'use strict';
// Captures a QA-instrumented build from the final release in private offscreen WebViews.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=n=>fs.readFileSync(n,'utf8');
const table=JSON.parse(read('reel9.json'));
const rate=30;
const order=JSON.parse(read('order.json'));
const dur=table.reduce((t,q)=>t+q[2],0);
const token=()=>hash(fs.readFileSync('reel9live.html'));
function entry(i){return 'take9_'+String(i).padStart(2,'0')}
function frame(i,k){return entry(i)+'/'+String(k).padStart(4,'0')+'.jpg'}
function stats(i,sha){
 const name=entry(i),[scene,idx,length]=table[i];
 let last='',run=1,top=0,dup=0,min=Infinity,max=0,sum=0,bad=[],mix=crypto.createHash('sha256');
 for(let j=0;j<length;j++){
    let n=frame(i,j),a=fs.readFileSync(n);
    if(a[0]!==255||a[1]!==216||a.at(-2)!==255||a.at(-1)!==217||a.length<7000)throw Error('incomplete '+n);
    let s=hash(a);
    if(s===last){dup++;run++;bad.push(j)}else run=1;
    top=Math.max(top,run);last=s;sum+=a.length;min=Math.min(min,a.length);max=Math.max(max,a.length);mix.update(a)
 }
 const sounds=JSON.parse(read(name+'-events.json'));
 if(!Array.isArray(sounds)||sounds.some(e=>e[0]<0||e[0]>=length))throw Error('invalid events in '+name);
 const log=read(name+'.log');
 if(log.includes('ERROR')||!log.includes('Check [[],0]')||!log.includes(name+' '+(length-1)+' '))throw Error('incomplete host run: '+name);
 const vals=log.split('\n').filter(a=>a.startsWith(name+' ')).map(v=>JSON.parse(v.slice(v.indexOf('['))));
 const final=vals.at(-1);
 if(final[1]!==length-1||final[0]!==i||final[2]!==scene||final[9]!==sounds.length)throw Error('wrong take '+name);
 return {i,sha,scene,idx,length,dup,run:top,min,max,bytes:sum,events:sounds.length,digest:mix.digest('hex'),bad,final,millis:+log.split('\n').filter(a=>a.startsWith(name+' ')).at(-1).split(' ')[2]}
}
function shoot(i,sha,p,pause,force){
 const name=entry(i);
 if(!force&&fs.existsSync(name+'.ok')){
   const ok=JSON.parse(read(name+'.ok'));
   if(ok.sha===sha&&ok.digest===stats(i,sha).digest){console.log('verified existing',name);return}
   throw Error('unmatched take '+name)
 }
 const script=':movie '+name+' '+i+' 0 '+table[i][2]+' 1 '+pause+'\npv.report()\n'+(table[i][0]==='drive'?'drive9shots.report()\n':'')+(table[i][0]==='air'?'air9shots.report()\n':'');
 fs.writeFileSync(name+'.steps',script);
 let log=fs.openSync(name+'.log','w');
 let r;
 try{r=cp.spawnSync(process.env.FILM_HOST||path.join(__dirname,'previewHost.exe'),['reel9live.html',name+'.steps','1080','1920','studio'+p+'9'],{windowsHide:true,timeout:600000,stdio:['ignore',log,log]})}
 finally{fs.closeSync(log)}
 if(r.status!==0||r.error)throw Error(name+' host exit '+r.status+' '+(r.error||'')+' '+read(name+'.log').slice(-367));
 const check=stats(i,sha);
 fs.writeFileSync(name+'.ok',JSON.stringify(check));
 console.log(JSON.stringify({...check,sha:undefined,digest:undefined,bad:check.bad.slice(0,8)}))
}
if(require.main===module){
 const [m='info',list='',b='',c='']=process.argv.slice(2);
 if(m==='info'){
    let frame=0;for(const i of order){const o=table[i];console.log(i,o[0],frame,+(frame/rate).toFixed(3),o[2]);frame+=o[2]}
    console.log('total frames',dur,'duration',dur/rate)
 }else if(m==='check'){
    const sha=token(),result=[],skip=[];
    for(let i=0;i<table.length;i++){
      const file=entry(i)+'.ok';
      if(!fs.existsSync(file)){skip.push(i);continue}
      const old=JSON.parse(read(file)),now=stats(i,sha);
      if(old.digest!==now.digest||old.sha!==sha)throw Error('take hash mismatch '+i);
      result.push(now)
    }
    fs.writeFileSync('footage9-status.json',JSON.stringify({sha,result,skip}));
    console.log(JSON.stringify({done:result.length,skip,bad:result.filter(v=>v.dup>1||v.run>2).map(f=>[f.i,f.dup,f.run]),total:result.reduce((s,v)=>s+v.length,0),events:result.reduce((s,v)=>s+v.events,0),bytes:result.reduce((s,v)=>s+v.bytes,0)}))
 }else if(/^[A-Z]$/.test(m)){
    const sha=token();
    const ids=list?list.split(',').map(Number):table.map((q,i)=>i).filter(i=>i%2===(m==='A'?0:1));
    if(!ids.length||ids.some(i=>!Number.isInteger(i)||!table[i]))throw Error('invalid shot list');
    const errors=[];
    console.log('studio',m,'movie',sha,'shots',ids);
    for(let i of ids){
       if(sha!==token())throw Error('frozen film changed');
       try{shoot(i,sha,m,Number(b)||23,c==='force')}
       catch(x){errors.push([i,x.message]);console.error(x.message)}
    }
    if(errors.length){console.error('shoot issues',JSON.stringify(errors));process.exitCode=1}
    else console.log('complete',m,ids.length)
 }else throw Error('unknown operation')
}
module.exports={table,dur,rate,entry,frame,stats,token};
