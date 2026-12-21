// SHRJY_FIXTURE=tests/bounty-atlas.mjs node tests/online-game.mjs custom desktop
import {strict as assert} from 'node:assert';

export default async function({srv,auth,launch,wait,snap,until,at,click,key,faults}){
 const mode=process.argv[3]||'desktop';
 const [w,h]=({desktop:[1300,800],portrait:[390,844],short:[844,390],narrow:[320,568],tiny:[568,320],en:[568,320]})[mode];
 // Observe the actual badges drawn on the ordinary city canvas, in CSS pixels.
 const watch=`(()=>{
   const el=document.querySelector('#atlasCanvas'),g=el.getContext('2d'),text=g.fillText,fill=g.fillRect;
   window.pins=[];window.words=[];
   window.exposed=()=>{const b=el.getBoundingClientRect();return pins.every(([l,x,y])=>[-14,14].every(dx=>[-13,13].every(dy=>document.elementFromPoint(b.left+x+dx,b.top+y+dy)===el)))};
   g.fillRect=function(...a){if(a[0]===0&&a[1]===0&&a[2]>=el.clientWidth-1){pins=[];words=[]}return fill.apply(this,a)};
   g.fillText=function(...a){
     const t=this.getTransform();
     if(/^L[1-6]$/.test(a[0]))pins.push([a[0],t.e/t.a,t.f/t.d]);
     words.push(a[0]);return text.apply(this,a)
   };
   return true
 })()`.replaceAll('\n',' ');
 const tap=level=>`(()=>{
   const el=document.querySelector('#atlasCanvas'),b=el.getBoundingClientRect();
   const point=pins.find(a=>a[0]==='L${level}');
   if(!point)return false;
   for(const type of ['pointerdown','pointerup'])el.dispatchEvent(new PointerEvent(type,{clientX:b.left+point[1],clientY:b.top+point[2],bubbles:true,button:0,pointerId:3}));
   return true
 })()`.replaceAll('\n',' ');
 const check=(expr,k)=>'(('+expr+')?"OK-'+k+'":"BAD-'+k+'")';
 const nine='pins.map(p=>p[0]).sort().join("")==="L1L1L2L2L3L3L4L5L6"&&[10,45,80,180,300,450,600,850,1000].every(n=>words.includes("¥"+n))&&pins.every(([l,x,y],i)=>pins.slice(i+1).every(([k,u,v])=>Math.max(Math.abs(x-u),Math.abs(y-v))>=34))';
 // Send the same state frames as a kill and subsequent respawn in the
 // isolated test room. Keep the map open across both transitions.
 srv.http.prependListener('request',req=>{
   if(!['/?camp-down','/?camp-up'].includes(req.url))return;
   const down=req.url.endsWith('down'),now=Date.now();
   srv.r.ctx.broadcast({t:'field.boss',states:[[5,down?3:0,now,down?now+600000:0,0,2]]})
 });
 const en=mode==='en',portrait=w<h;
 const text=s=>at(s)+'.innerText';
 const word=(sel,zh,english)=>text(sel)+'.includes('+JSON.stringify(en?english:zh)+')';
 const after=at('#siteHint .bossDefeated');
 const message=word('#siteHint','已被击杀','Defeated')+'&&'+word('#siteHint','后重生','Respawns in')+'&&'+word('#siteHint','下轮赏金','Next bounty')+'&&'+word('#siteHint','下轮掉落','Next drop');
 const visible='(()=>{const a='+after+',b=a?.getBoundingClientRect();return !!b&&b.width>100&&b.left>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1&&a.scrollWidth<=a.clientWidth+1&&Array.from(a.children).every(e=>{const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e})})()';
 const list=at('#bossWait5');
 const browse='document.querySelector("#guideList:not([hidden]),#guideOpen:not([hidden])")?.click();true';
 const back=until('!'+at('#atlasCanvas'));
 const live=word('#siteHint','赏金','Bounty')+'&&'+word('#siteHint','掉落','Drops')+'&&!'+after+'&&'+at('#travelBtn')+'.hidden&&'+list+'.hidden';
 const log=await launch('danger-'+mode,[
   ...(portrait?[until(at('#landscapeGate:not([hidden])')),snap('rotate'),':viewport '+h+' '+w,until(at('#landscapeGate[hidden]'))]:[]),
   ...auth(1),wait(1050),...(en?['window.parkLanguage.set(true)',wait(330)]:[]),click('#atlasQuick'),until(at('#atlasCanvas')),wait(300),watch,
   click('#mapOverview'),wait(350),'pins',check(nine+'&&exposed()','all'),snap('overview'),
   click('#mapPlus'),wait(200),click('#mapMinus'),wait(300),check(nine,'zoom'),
   tap(6),wait(520),text('#siteHint'),snap('details'),
   check(at('#placeTitle')+'.innerText.includes("LV.6")&&'+live+'&&'+text('#siteHint')+'.includes("1,000")'+'&&!'+at('#atlasFare')+'.hidden','detail'),
   browse,click('[data-site="955"]'),wait(300),click('#mapPlus'),wait(400),snap('close'),
   check('pins.some(p=>p[0]==="L6")&&words.some(s=>String(s).includes("¥"))','close'),
   'void fetch("/?camp-down")',until(after),'window.startWait='+after+'.innerText',check('/10:00|09:59/.test(startWait)','ten'),wait(2150),text('#siteHint'),snap('defeated'),
   check('words.some(s=>/^09:5\\d$/.test(s))&&!words.includes("¥1000")&&'+message+'&&'+after+'.innerText!==startWait&&'+visible,'cooldown'),
   click('#atlasClose'),back,click('#atlasQuick'),until(at('#atlasCanvas')),watch,click('#mapOverview'),wait(430),
   tap(6),wait(450),check(message+'&&'+visible,'tap-dead'),snap('tap-dead'),
   click('#atlasClose'),back,key('P'),until(at('[data-app="boss"]')),click('[data-app="boss"]'),until(list),wait(300),
   click('[data-hunt="1"]'),list+'.scrollIntoView({block:"nearest"})',wait(280),snap('boss-list'),
   check('!'+list+'.hidden&&'+list+'.offsetWidth>0&&'+word('#bossWait5','已被击杀','Defeated')+'&&'+list+'.nextElementSibling.offsetWidth===0','list'),
   click('[data-site="955"]'),wait(370),check(message+'&&'+visible,'phone'),watch,wait(300),'words.slice(-25)',
   'void fetch("/?camp-up")',until('!'+after),wait(1280),'words.slice(-25)',text('#siteHint'),check('words.includes("¥1000")','price-back'),check(live,'respawn'),snap('again'),
   click('#pinBtn'),back,wait(320),click('#atlasQuick'),until(at('#atlasCanvas')),wait(400),
   check(text('#placeTitle')+'.includes("LV.6")&&'+word('#pinBtn','清除','Clear'),'nav'),faults],w,h);
 assert(!log.includes('BAD-')&&log.includes('OK-nav'))
}
