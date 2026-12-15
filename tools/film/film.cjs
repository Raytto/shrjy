'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
const read=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const tool=f=>read(path.join(__dirname,f));
const put=(name,s)=>fs.writeFileSync(name,s);
const [cut,orientation='p',input,action='reelAction9.js']=process.argv.slice(2).filter(v=>v!=='--stamp');
if(!input||!/^[a-z][a-z0-9_]+$/.test(cut)||!cut||['film','record9','contact'].includes(cut)||!['w','p'].includes(orientation))throw Error('output prefix or orientation');
const wide=orientation==='w';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const src=read(input),gameSha=sha(fs.readFileSync(input));
const must=(s,q,v)=>{if(!s.includes(q))throw Error('missing marker '+q.slice(0,64));return s.replace(q,()=>v)};
let base=must(src,'actors();status();MetroArt.draw(s)','actors();status();MetroArt.draw(window.subcam?{...s,...window.subcam}:s)');
base=must(base,'function viewCamera(t){','function viewCamera(t){if(director?.cinema&&vehicle?.wyrm){camera.position.copy(director.cam);camera.lookAt(director.tar);camera.fov=director.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);return}');
for(const [k,v] of [
 ["function tone(f,f2,len,gain,wave='sine',delay=0){","window.mix9?.('tone',f,f2,len,gain,wave,delay);"],
 ["function hiss(f,f2,len,gain,delay=0,hp=false){","window.mix9?.('hiss',f,f2,len,gain,delay,hp);"],
 ["function sfx(k,v=1){","window.mix9?.('sfx',k,v);"],
 ["function play(k,v,rate=1,pan=0,delay=0){","window.mix9?.('fx',k,v,rate,pan,delay);"]
])base=must(base,k,k+v);
const marker='})();</script>',idx=base.lastIndexOf(marker);if(idx<0)throw Error('tail');
const table=JSON.parse(tool('reel9.json')),trailer=tool(wide?'wideLook.js':'reelLook9.js');
// Read the shipped game symbol directly. Legacy builds used one 32-unit path.
function readBrandIcon(s){
  const node=s.match(/<symbol\b[^>]*id="i-wave"[^>]*>[\s\S]+?<\/symbol>/)?.[0];
  if(!node)throw Error("Game icon unavailable");
  const side=+node.match(/viewBox="0 0 (\d+) /)?.[1];
  const layers=Array.from(node.matchAll(/<(rect|path|circle)\b([^>]+)>/g),([all,tag,text])=>{
    const p=Object.fromEntries(Array.from(text.matchAll(/([a-z-]+)="(.*?)"/g),([m,k,v])=>[k,v]));
    return {tag,...p}
  });
  if(!side||!layers.length)throw Error("Empty game icon");
  return {side,layers};
}
function renderBrand(info){
 const shapes=info.layers.map(o=>{
    let path=new Path2D(o.d||'');
    if(o.tag==='circle')path.arc(+o.cx,+o.cy,+o.r,0,Math.PI*2);
    if(o.tag==='rect')path.roundRect(+(o.x||0),+(o.y||0),+o.width,+o.height,+(o.rx||0));
    return {path,fill:o.fill&&o.fill!=='currentColor'?o.fill:'#ffce45',rule:o['fill-rule']||'nonzero'}
 });
 return (ctx,x,y,side)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(side/info.side,side/info.side);
    for(const o of shapes){ctx.fillStyle=o.fill;ctx.fill(o.path,o.rule)}
    ctx.restore()
 }
}


const mask="M2 3 10 8 13 6 16 1 19 6 22 8 30 3 28 14 30 19 25 27 20 25 16 31 12 25 7 27 2 19 4 14Z M5 12 9 19 15 19 12 15Z M27 12 20 15 17 19 23 19Z M13 22 16 26 19 22Z";
const icon=readBrandIcon(src);
const branding='const paintLogo=('+renderBrand.toString()+')('+JSON.stringify(icon)+');\n'+
  'function stamp(ctx,x,y,d){ctx.save();ctx.globalAlpha=1;ctx.fillStyle="#ffce45";ctx.fillRect(x,y,d,d);paintLogo(ctx,x,y,d);ctx.restore()}\n'+
  'window.stampPNG=()=>{const t=document.createElement("canvas");t.width=t.height=144;stamp(t.getContext("2d"),0,0,144);return t.toDataURL("image/png").split(",")[1]}';

const look=trailer.replace('MASK9',mask).replace('const scene= i<8?',`document.body.classList.toggle('filmClean',!['small','challenge','reward'].includes(m));const scene= i<8?`).replace('body.underground #metroPanel','body.filmClean #hud,body.filmClean #battle,body.filmClean #marks,body.underground #metroPanel').replace('carDial(R.kmh','if(!R.cab)carDial(R.kmh').replace('body.underground #metroPanel','body #atlasQuick,body #mapTarget,body #postcard,body.underground #metroPanel').replace("进门左转","穿过西门").replace('D4   /   1F','D4    /    西侧入口');
const scripts=['qa.js','rallyPilot.js','stageSet.js','drive9shots.js','boss9shots.js','air9shots.js','rdxDragonShot.js','rdxFlyVertical.js','banner.js',action].map(tool);
base=must(base,'drawInvaders();drawFires();','drawInvaders();drawFires();window.poster?.filming();');
const code=[base.slice(0,base.lastIndexOf(marker)),'const ReelTable='+JSON.stringify(table),branding,...scripts,look,tool("reelLens9.js"),base.slice(base.lastIndexOf(marker))].join('\n;\n');
new vm.Script(code.slice(code.lastIndexOf('<script>')+8,code.lastIndexOf('</script>')));
const html=cut+'.html';
if(fs.existsSync(html)&&read(html)!==code)throw Error('Immutable film revision: '+html);
put(html,code);
if(process.argv.includes('--stamp')){
  const r=require('node:child_process');
  const steps=cut+'-stamp.steps';
  fs.writeFileSync(steps,'stampPNG()\n');
  const capture=r.spawnSync(process.env.FILM_HOST||path.join(process.cwd(),'previewHost.exe'),[html,steps,'768','432','stamp_view'],{windowsHide:true,encoding:'utf8',timeout:180000});
  if(capture.error||capture.status!==0||!capture.stdout.includes('Check [[],0]'))throw Error('Cannot render game stamp');
  const b64=capture.stdout.split(/\r?\n/).find(q=>q.startsWith('"iVBOR'));
  if(!b64)throw Error('Missing game stamp');
  put(cut+'-stamp.png',Buffer.from(JSON.parse(b64),'base64'));
}
const record=tool('record9.cjs')
 .replaceAll('reel9live.html',html)
 .replace("'take9_'","'"+orientation+"9_'")
 .replace("'1080','1920'",wide?"'1920','1080'":"'1080','1920'")
 .replace("'footage9-status.json'","'"+cut+"-status.json'")
 .replace('if(old.digest!==now.digest||old.sha!==sha)','if(old.digest!==now.digest||(!fs.existsSync(old.revision+".html"))||old.sha!==hash(fs.readFileSync(old.revision+".html")))')
 .replace("JSON.stringify(check)","JSON.stringify({...check,revision:'"+cut+"',game:'"+gameSha+"'})")
 .replace("timeout:600000","timeout:580000");
put(cut+'.cjs',record);
console.log(cut,gameSha.slice(0,16),sha(code).slice(0,16),Buffer.byteLength(code));
