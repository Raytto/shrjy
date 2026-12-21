// node tests/street-life-discovery.mjs
// Real dynamic tables depend on weather, daylight, valid ground, occupancy,
// and the server's current lease. Inspect the actual visitors to approach
// an active table. No forced guest, clock, action result or menu state.
import {inspectedRoom} from './homes-hosted.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
function scout(){
  const bridge=window.streetScout={status:'',route:[]};
  const wait=t=>new Promise(resolve=>setTimeout(resolve,t));
  const go=async(x,y,z,a)=>{
    const res=await fetch('/qa/tea-visit',{method:'POST',body:JSON.stringify([x,y,z,a])});
    if(!res.ok)throw Error('test placement');
    await wait(320)
  };
  bridge.state=id=>{
    const q=StreetPlay.site(id);
    return [q?.active,q?.left,q?.whiskers,q?.pitch,q?.notes,q?.answers,q?.crumbs?.length,
      q?.tag,q?.borrowed,CityLife.sugar.focused()]
  };
  const face=(o,u,d)=>go(o.x+cos(o.a)*u+sin(o.a)*d,o.y+.02,o.z+cos(o.a)*d-sin(o.a)*u,-o.a);
  bridge.find=async(kind,places)=>{
    bridge.status='search';
    try{
      for(const [x,z] of places){
        await go(x,.059,z,0);
        await wait(985);
        const list=CityLife.playGroups().filter(o=>!o.gone);
        bridge.route.push([x,z,list.map(o=>o.kind).join(','),inGameTime()]);
        const valid=list.filter(o=>o.kind===kind&&!o.tiles&&!o.pack&&!o.brokenSeats&&
          (!o.marketUntil||o.marketUntil>Online.serverNow*.001+19));
        const candidate=valid.sort((a,b)=>blip(a,player)-blip(b,player))[0];
        if(!candidate)continue;
        bridge.near=(u,d)=>face(candidate,u,d);
        await bridge.near(kind==='sugar'?.246:-.397,2.137);
        bridge.status='found';return
      }
      bridge.status='no active '+kind
    }catch(e){bridge.status=String(e)}
  }
}
await inspectedRoom(import.meta.url,scout);
export default async function fixture({srv,origin,auth,work,launch,wait,snap,until,at,key,faults,exit}){
  assert.equal(new URL(origin).hostname,'127.0.0.1');
  const {ctx}=srv.r,records=[];
  const [serve]=srv.http.listeners('request');
  srv.http.removeListener('request',serve);
  const fixture=(req,res)=>{
    if(req.url!=='/qa/tea-visit'||req.method!=='POST')return serve(req,res);
    let raw='';req.setEncoding('utf8');req.on('data',s=>raw+=s);
    req.on('end',()=>{
      let ok=false;
      try{
        const [p]=ctx.players.values(),point=JSON.parse(raw);
        if(p&&point.length===4&&point.every(Number.isFinite)&&Math.abs(point[1])<1){
          records.push({point,cash:p.cash,kit:p.data.field.kit.rev});
          ok=ctx.teleport(p,...point)
        }
      }catch{}
      res.writeHead(ok?200:400);res.end()
    })
  };
  srv.http.on('request',fixture);
  const state=k=>'streetScout.state("'+k+'")';
  const pressed=(k,t=156)=>[key(k),wait(t),
    'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",bubbles:true}))',wait(221)];
  const ready=label=>until(at('#streetPlay:not([hidden])')+'?.innerText?.includes("'+label+'")');
  const discover=(kind,samples,label)=>[
    'streetScout.find("'+kind+'",'+JSON.stringify(samples)+')||true',
    until('streetScout.status!=="search"'),'[streetScout.status,streetScout.route]',
    until('streetScout.status==="found"'),ready(label)
  ];
  const tune=state('bottleTune'),badge=state('badge'),sugar=state('sugar');
  const flow=[...auth(2).filter(q=>!q.startsWith(':grab ')),
    ...discover('river',[[-242,340],[-169,298],[-261,341],[-287,378],[168,15913],[-208,315],[-253,368],[-313,426]],'吹瓶子'),
    ...pressed('F'),ready('横吹'),...pressed('E',489),until(tune+'[5]===1'),
    'window.oldPitch='+tune+'[3]',snap('answer'),...pressed('F'),wait(810),...pressed('E',472),
    until(tune+'[3]<oldPitch&&'+tune+'[5]===2'),tune,snap('lower'),
    ...pressed('F',1212),until('!'+tune+'[0]'),
    'streetScout.near(.452,2.19)||true',ready('放工牌'),...pressed('F'),until(badge+'[7]'),
    'streetScout.near(.243,5.64)||true',until(badge+'[8]===3'),'streetScout.near(.446,2.06)||true',
    ready('收回工牌'),snap('river-tags'),...pressed('F'),until('!'+badge+'[7]'),badge,
    ...discover('sugar',[[-2103.78,-14001.95],[-1130.2,-9528.9],[-531,-2589],[-961,-4468],[-2051,-13966],[-2131,-13927],[-182,-271],[-289,454]],'试吃糖龙'),
    ...pressed('F'),ready('咬龙尾'),snap('dragon'),
    ...Array.from({length:4},()=>pressed('F')).flat(),ready('咬上须'),...pressed('E'),until(sugar+'[2]===1'),sugar,snap('whisker'),
    ...pressed('F'),ready('咬龙头'),...pressed('E'),until(sugar+'[6]>0'),sugar,
    ...pressed('F',1318),until('!'+sugar+'[0]'),...pressed('E'),until(sugar+'[9]'),snap('wheel'),
    until('!'+sugar+'[9]&&'+at('#streetSugar')+'?.dataset.mode==="hold"'),snap('original-sugar'),
    ...pressed('C'),wait(830),faults,...exit
  ];
  try{
    await launch('discovery',flow,1180,690);
    assert.equal(new Set(records.map(q=>q.cash)).size,1);
    assert.equal(new Set(records.map(q=>q.kit)).size,1);
    assert.equal(srv.r.players.size,0);
    console.log('PASS dynamic riverside and sugar encounters in loopback')
  }finally{
    srv.http.removeListener('request',fixture);srv.http.on('request',serve);
    writeFileSync(join(work,'route.json'),JSON.stringify(records,null,2))
  }
}
