// One public, clock-driven heat. Use the real wall clock and no simulated inputs
// to start the race. Pass pair for two WebView players, otherwise one.
import assert from 'node:assert/strict';
export default async function timed({srv,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
 // Local fixture funds one full rental. The production starter wallet stays at ¥50.
 const activityFixture=srv.r.ctx.modules.activity,joinFixture=activityFixture.join;
 activityFixture.join=p=>{srv.r.ctx.earn(p,100,'本地租车测试');joinFixture(p)};

 const pair=process.argv.includes('pair'),portrait=process.argv.includes('portrait'),n=pair?2:1;
 const hudRoles=extended=>'('+function checkRoles(extended){
    const hud=document.getElementById('heatCountdown');
    const wait=hud.querySelector('[data-heatextend]'),leave=hud.querySelector('[data-heatleave]'),note=hud.querySelector('output');
    const hit=e=>{
      const r=e.getBoundingClientRect();
      return !e.disabled&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
        e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
    };
    if(!hit(leave))return 'exit covered';
    if(!extended)return hit(wait)&&note.hidden&&getComputedStyle(wait).background!==getComputedStyle(leave).background?'actions distinct':'bad actions';
    return wait.hidden&&wait.disabled&&!note.hidden&&note.tabIndex<0&&getComputedStyle(note).pointerEvents==='none'&&
      getComputedStyle(note).boxShadow==='none'&&note.getBoundingClientRect().bottom<leave.getBoundingClientRect().top?'passive note':'bad note'
 }.toString().replace(/\s+/g,' ')+')('+extended+')';
 const ctx=srv.r.ctx,stats={debit:[],launch:[],signup:[],events:[],shots:0},send=ctx.send,pay=ctx.pay;
 const field=ctx.modules.field,handle=field.handle;
 field.handle=(p,m)=>{if(p.activity==='race'&&m.t==='field.shot')stats.shots++;return handle(p,m)};
 ctx.pay=(p,n,...args)=>{stats.debit.push([n,Date.now()]);return pay(p,n,...args)};
 ctx.send=(p,m,...args)=>{
   if(m.t==='activity.rooms'&&m.rooms[0]?.scheduled&&!m.rooms[0].playing){
     p.nextSpawn=Date.now()+180000;
     stats.signup.push([m.rooms[0].left,Date.now(),m.rooms[0].members[0].ready,!!m.rooms[0].extended])
   }
   if(m.t==='activity.race'){
     stats.events.push([m.elapsed,m.members.filter(v=>!v.ai).map(v=>v.name)]);
     stats.launch.push([m.solo,m.members.length,m.members.filter(v=>v.ai).length])
   }
   return send(p,m,...args)
 };
 const hit=s=>[until(at(s)+'&&!'+at(s)+'.disabled'),click(s)];
 const press=k=>hit('[data-act="'+k+'"]');
 const start=at('#cupView')+'&&!'+at('#cupView')+'.hidden';
 try{
   const hud=at('#heatCountdown'),count=at('#heatCountdown b'),cue=at('.cp-start [data-ref=count]');
   const fire=key('K'),release=fire.replace('keydown','keyup');
   const restart=pair?[]:[
     until(hud+'&&!'+hud+'.hidden'),wait(1700),key('P').replace('keydown','keyup'),key('P'),...hit('[data-club-open]'),
     until(at('[data-act="leave"]')+'.textContent.includes("退出匹配")'),snap('timed-cancel'),...press('leave'),
     until(at('[data-act="trackkart"]')),wait(400),...press('trackkart'),...press('lap1'),...press('scheduled')];
   const run=i=>[...auth(i),wait(i===1?500:4600),key('P'),...hit('[data-app="race"]'),...press('team'),...press('trackkart'),
     ...(i===1?[...press('lap1'),sheet,snap('timed-choice'),...press('scheduled'),...restart]:[until(at('[data-act="join"]')),sheet,snap('timed-join'),...press('join')]),
     until(hud+'&&!'+hud+'.hidden&&Number('+count+'.textContent)>0'),wait(600),
     '(()=>{const e='+count+',r=e.getBoundingClientRect();return [Math.abs(r.left+r.width/2-innerWidth/2)<2,r.top>0&&r.bottom<innerHeight*.5,["onMobile","onWalletHud"].every(id=>{const b=document.getElementById(id).getBoundingClientRect(),q=e.parentElement.getBoundingClientRect();return b.width===0||b.bottom<=q.top||b.right<=q.left||b.left>=q.right||b.top>=q.bottom}),r.height>=42,getComputedStyle(e).animationName!=="none"].every(Boolean)?"matched center":"bad hud"})()',
     ...(i===1?[hudRoles(false)]:[]),snap('timed-room'+i),
     ...(pair?[
       until(at('#heatCountdown span')+'.textContent.startsWith("2 /")'),
       ...(i===1?hit('[data-heatextend]'):[]),
       until(at('[data-heatextend]')+'.disabled&&Number('+count+'.textContent)>50'),
       until(at('[data-heatextend]')+'.hidden&&'+at('#heatCountdown output')+'.innerText.includes("已延长")'),hudRoles(true),snap('waited'+i),key('T'),wait(200),key('T').replace('keydown','keyup')
     ]:[]),'window.gridWait=Date.now()',
     ...Array.from({length:6},(_,k)=>until('Number('+count+'.textContent)<=9||Date.now()-window.gridWait>'+((k+1)*11000))),
     until('Number('+count+'.textContent)<=9'),snap('timed-last'+i),
     until(start),until(cue+'&&'+cue+'.textContent==="3"'),snap('timed-three'+i),
     until(cue+'.textContent==="2"'),
     '(()=>{const t=document.querySelector("#onToasts").getBoundingClientRect(),r=document.querySelector(".cp-start").getBoundingClientRect();return !t.height||t.bottom<r.top||t.top>r.bottom?"clear countdown":"obscured countdown"})()',
     until(cue+'.textContent==="1"'),
     until(cue+'.textContent==="GO!"'),fire,wait(550),release,
     '(()=>{const e=document.getElementById("cross");return e.hidden||!e.getClientRects().length?"sight off":"sight on"})()',
     snap('timed-race'+i),key('U'),until(at('#clubStandings')),sheet,snap('timed-rows'+i),
     ...hit('[data-netrace="leave"]'),until(at('#sheet')+'.hidden'),wait(600),faults,...exit];
   const logs=await Promise.all(Array.from({length:n},(_,i)=>launch('timed'+(i+1),run(i+1),...(portrait!==!!i?[414,830]:[1280,760]))));
   assert(logs[0].includes('开始匹配')&&logs[0].includes('10 秒')&&logs[0].includes('60 秒'));
   for(const log of logs)assert(log.includes('matched center')&&log.includes('clear countdown')&&log.includes('sight off'));
   assert(logs[0].includes('actions distinct'));
   if(pair)for(const log of logs)assert(log.includes('passive note'));
   assert.equal(stats.shots,0);
   assert.deepEqual(stats.launch,Array.from({length:n},()=>[!pair,7,7-n]));
   assert.equal(stats.debit.length,n);
   if(!pair)assert(stats.signup.length===2&&stats.signup[1][1]>stats.signup[0][1]+1500);
   const [remaining,stamp,ready]=stats.signup[pair?0:1];
   assert(ready&&remaining>9850&&remaining<=10000);
   assert.equal(!!stats.signup.find(v=>v[3]),pair);
   for(const [elapsed,names] of stats.events){
     assert(elapsed>=-3000&&elapsed< -2780);
     assert.deepEqual(names,pair?['街坊1','街坊2']:['街坊1'])
   }
   for(const [fee,paid] of stats.debit){assert.equal(fee,120);assert(Math.abs(paid-(stamp+remaining+(pair?60000:0)))<600)}
   assert.equal(ctx.players.size,0)
 }finally{field.handle=handle;ctx.send=send;ctx.pay=pay;console.log('Timed race',JSON.stringify(stats))}
}
