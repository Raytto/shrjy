// SHRJY_FIXTURE=tests/street-life-ten-online.mjs node tests/online-game.mjs custom [touch]
// The fixture only teleports its disposable player to surveyed entry points.
// Gameplay, action labels, timers, original lift and room states are live.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {touchVisit} from './touch-visit.mjs';
export default async function ten({srv,work,origin,sms,auth,launch,wait,snap,until,at,click,sheet,faults,exit}){
  assert.equal(new URL(origin).hostname,'127.0.0.1');
  const touch=process.argv[3]==='touch';
  const {ctx}=srv.r;
  const begin=touch?touchVisit({srv,auth,until,at,click,wait},3):auth(3);
  const points={
    plane:[-128.84,8.26,208.72,Math.PI/2],
    bubble:[-135,.049,189.48,0],
    chair:[-129.75,8.26,213.118,Math.PI/2],
    week:[-125.339,8.26,215.874,-Math.PI/2],
    door:[-137.3,8.26,211.66,Math.PI],
    sticks:[-448.111,.04,-247.032,-3.1661363461959633],
    rice:[-342.156,.04,-356.173,-1.5953400194010667],
    terrace:[-1624,.046,-12789.8,0],
    tea:[-1624,.046,-12792.74,0]
  };
  const records=[];
  const [serve]=srv.http.listeners('request');
  srv.http.removeListener('request',serve);
  const fixture=(req,res)=>{
    const name=req.url.match(/^\/test-spot\/([a-z]+)$/)?.[1];
    if(!name||!Object.hasOwn(points,name))return serve(req,res);
    const [p]=ctx.players.values();
    records.push([name,p?.x,p?.y,p?.z,p?.cash,p?.data.field.kit.rev]);
    const ok=p&&ctx.teleport(p,...points[name]);
    res.writeHead(ok?200:400,{'Cache-Control':'no-store'});
    res.end(ok?name:'failed')
  };
  srv.http.on('request',fixture);
  const text=at('#streetPlay:not([hidden])')+'?.innerText';
  const seen=label=>until(text+'?.includes('+JSON.stringify(label)+')');
  const button=k=>'#streetPlay:not([hidden]) button[data-action="'+k.toLowerCase()+'"]:not([hidden])';
  const to=(name,label=null)=>[
    '(()=>{window.arrived="";fetch("/test-spot/'+name+'").then(s=>s.text()).then(s=>window.arrived=s);return true})()',
    until('window.arrived==="'+name+'"'),wait(360),...(label?[seen(label),text]:[])
  ];
  // E/F here name the two activity buttons. Read their displayed desktop
  // bindings, and keep the original physical key through a prompt change.
  function pcTap(action,d){
    const selector=action==='main'?
      '#streetAction:not([hidden])[data-action="main"] kbd,#nearbyActions:not([hidden]) [data-action="main"] kbd':
      button(action)+' > b';
    const shown='(()=>{const b='+at(selector)+';return b&&!b.hidden&&b.offsetHeight&&/^[EFRTG]$/.test(b.textContent)?b.textContent:""})()';
    const press='(()=>{const k=window.__tenCode='+shown+';if(!k)throw Error("lost '+action+' prompt");'+
      'document.body.dispatchEvent(new KeyboardEvent("keydown",{code:"Key"+k,key:k.toLowerCase(),bubbles:true,cancelable:true}));return k})()';
    const release='(()=>{const k=window.__tenCode;delete window.__tenCode;'+
      'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key"+k,key:k.toLowerCase(),bubbles:true,cancelable:true}));return k})()';
    return [until('!!'+shown),press,wait(d),release,wait(226)]
  }
  const finger=(k,phase)=>'(()=>{const b='+at(button(k))+',r=b.getBoundingClientRect();'+
    'b.dispatchEvent(new PointerEvent("pointer'+phase+'",{pointerId:7,pointerType:"touch",button:0,'+
    'bubbles:true,cancelable:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2}));return true})()';
  const tap=(k,d=96)=>!touch?pcTap(k,d):
    d===96?[until(at(button(k))),click(button(k)),wait(226)]:
    [until(at(button(k))),finger(k,'down'),wait(d),finger(k,'up'),wait(226)];
  const size='(()=>[...document.querySelectorAll("#streetPlay button:not([hidden])")].every(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&r.height>=42&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest("button")===b}))()';
  const assay=touch?[until(size)]:[];
  const office=[
    ...to('plane','折纸飞机'),...tap('F'),seen('投出去'),...assay,...tap('E'),
    seen('整体没问题'),snap('review'),seen('红批退回'),snap('mark'),...tap('F'),...tap('E'),
    seen('折纸船'),snap('approved'),
    ...to('bubble','按泡泡'),...assay,...tap('E'),...tap('F'),seen('递给'),...tap('F'),seen('拆另一张'),snap('bubble'),
    ...to('chair','坐上滑椅'),...tap('F'),seen('蹬一下'),...tap('F'),wait(1165),snap('riding'),...tap('E'),seen('坐上滑椅'),
    wait(5200), // Let the ordinary five-second city checkpoint report the new position.
    ...to('week','立起桌牌'),...tap('F'),...tap('E'),seen('再推一把'),...tap('F'),...tap('E'),
    seen('全立起来'),...tap('E'),...tap('F'),...tap('E'),seen('安稳'),snap('week'),
    ...to('door','按住开门'),...tap('F',2610),seen('我按到起'),snap('runner'),
    ...(touch?[click('#mobTalk')]:pcTap('main',144)),
    until(at('#sheet.parkLift:not([hidden]) [data-elev]:not([disabled])')),sheet,snap('lift'),
    click('#sheet.parkLift [data-elev]:not([disabled])'),wait(648),until('!'+at('#sheet.parkLift:not([hidden])')),
    wait(2130),snap('liftDown')
  ];
  const snack=[
    ...to('sticks','挑竹签'),wait(724),...tap('F'),seen('抽出来'),wait(348),snap('tray'),
    ...tap('E'),wait(720),...tap('E'),seen('先挑'),snap('sticks'),
    ...to('rice','打三大炮'),...tap('F'),seen('摔糍粑'),...tap('E',536),seen('调角度'),wait(920),snap('rice'),
    ...to('terrace'),wait(925),...to('tea','放工牌'),...tap('F'),seen('收回工牌'),snap('tea'),...tap('F'),seen('放工牌')
  ];
  const steps=[...begin.filter(s=>!s.startsWith(':grab ')),...office,...snack,faults,...exit];
  try{
    const log=await launch('street-life',steps,...(touch?[852,393]:[1260,710]));
    assert(log.includes('电梯选层')&&records.find(a=>a[0]==='sticks')?.[2]<0,'real B1 stop');
    assert.equal(records.length,Object.keys(points).length);
    const after=records.find(a=>a[0]==='week');
    assert(after[1]-points.chair[0]>1.73&&Math.abs(after[2]-8.25)<.24&&Math.abs(after[3]-points.chair[2])<.16,'room saw the rolling chair');
    assert.equal(new Set(records.map(a=>a[4])).size,1,'no debit or credit');
    assert.equal(new Set(records.map(a=>a[5])).size,1,'unchanged kit');
    assert.equal(srv.r.players.size,0);assert.equal(sms.sent,1);
    console.log('PASS real loopback interactions',JSON.stringify({touch,movement:after[1]-points.chair[0],placements:records.length}))
  }finally{
    srv.http.removeListener('request',fixture);srv.http.on('request',serve);
    writeFileSync(join(work,'positions.json'),JSON.stringify(records,null,2))
  }
}
