// SHRJY_FIXTURE=tests/longquan-signup.mjs node tests/online-game.mjs custom
// Look at real menu strings and button geometry in five landscape sizes.
// Only the loopback room and one funded account are provided by the test.
import assert from 'node:assert/strict';
function describe(state){
  const panel=document.querySelector('.raceSignup .clubNet');
  const dock=panel.querySelector('.heatDock');
  const button=dock.querySelector('button');
  const box=button.getBoundingClientRect();
  const price=dock.querySelector('button [data-cost]')||dock.querySelector('strong [data-cost]');
  const rect=price.getBoundingClientRect();
  const body=panel.closest('#onContent'),view=body.getBoundingClientRect();
  const map=panel.querySelector('.heatCourse .clubLayout').getBoundingClientRect();
  const first=panel.querySelector('.heatGarage .heatCar'),car=first.getBoundingClientRect(),edge=dock.getBoundingClientRect();
  const inset=Math.min(...[...panel.querySelectorAll('.heatGarage .heatCar')].map(card=>
    card.getBoundingClientRect().bottom-card.querySelector('small').getBoundingClientRect().bottom));
  const hit=el=>{const q=el.getBoundingClientRect();return el.contains(document.elementFromPoint(q.left+q.width/2,q.top+q.height/2))};
  const grip=[...document.querySelectorAll('#sheet .ds-grip')].some(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden'&&getComputedStyle(el).opacity!=='0');
  return {step:state,width:innerWidth,height:innerHeight,copy:panel.innerText,dock:dock.innerText,
    selected:panel.querySelector('.heatGarage .heatCar.active')?.dataset.act,
    grip,inset,scroll:body.scrollTop,remaining:body.scrollHeight-body.scrollTop-body.clientHeight,
    excess:body.scrollWidth-body.clientWidth,flush:view.bottom-edge.bottom,clear:edge.top-Math.max(map.bottom,car.bottom),
    carHit:hit(first),actionHit:hit(button),
    action:button.dataset.act,blocked:!!panel.querySelector('[data-act="create"]')?.disabled,
    cost:price.dataset.cost,state:price.dataset.costState,
    visible:!!rect.width&&rect.left>=0&&rect.right<=innerWidth&&rect.top>=0&&rect.bottom<=innerHeight,
    bounds:[Math.round(box.left),Math.round(box.top),Math.round(box.right),Math.round(box.bottom)]}
}
export default async function({srv,launch,auth,key,at,click,fill,until,wait,snap,faults,exit}) {
 const motor=srv.r.ctx.modules.motor,enter=motor.join;
 const tap=k=>[key(k),key(k).replace('keydown','keyup')],hit=s=>[until(at(s)+'&&!'+at(s)+'.disabled'),click(s)];
 const read=(state='top')=>'('+describe.toString().replaceAll('\n',' ')+')('+JSON.stringify(state)+')';
 try{
   const sessions=[];
   for(const up of [true,false]){
     const id=up?'up':'down',route=up?'欧鹏大道山口':'山泉镇折返场';
     motor.join=p=>{enter(p);if(up)srv.r.ctx.earn(p,500,'本地山路测试')};
     const row='[...document.querySelectorAll("#roadMatches button")].find(e=>e.innerText.includes("'+route+'"))';
     const actions=[...auth(up?1:2), 'window.parkLanguage.set('+up+')',wait(320), ...tap('M'), ...hit('#mapSearch'),
       fill('#roadName',up?'Longquan uphill':'G318下山赛'),until(row),row+'.click()',wait(290),
       snap(id+'-atlas'),'({hint:'+at('#siteHint')+'.innerText})',
       ...hit('[data-race-signup="'+id+'"]'), ...hit('[data-act="single"]'),wait(350),read(),snap(id+'-price'),
       ':viewport 844 390',wait(440),read(),snap(id+'-small'),':viewport 640 360',wait(400),read(),
       ':viewport 568 320',wait(440),read(),snap(id+'-tiny'),':viewport 560 320',wait(440),read(),snap(id+'-short'),
       ...hit('.heatGarage .heatCar:nth-child(2)'),wait(350),read('changed'),
       at('#onContent')+'.scrollTop='+at('#onContent')+'.scrollHeight',wait(340),read('bottom'),snap(id+'-bill'),
       at('#onContent')+'.scrollTop=0',wait(240),...hit('.heatSwap'),...hit('[data-act="trackgp"]'),wait(350),read('gp'),
       ...hit('.heatSwap'),...hit('[data-act="trackkart"]'),wait(350),read('kart'),snap(id+'-kart'),
       ':viewport 1366 768',wait(350),click('#onHang'),wait(580),faults,...exit];
     const log=await launch(id+'-signup',actions,1366,768);
     const data=log.split(/\r?\n/).filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
     const {hint}=data.find(o=>o.hint),checks=data.filter(o=>o.dock);
     console.log('SIGNUP',hint,checks.map(c=>[c.width,c.step,c.action,c.state,c.clear,c.flush,c.excess]));
     sessions.push({hint,checks,up});
     assert.equal(srv.r.players.size,0)
   }
   for(const {hint,checks,up} of sessions){
     assert.match(hint,up?/G318.*Uphill.*7\.53 km.*\+305 m/:/G318.*下山.*7\.53 km.*−305 m/);
     assert.deepEqual(checks.map(c=>c.width),[1366,844,640,568,560,560,560,560,560]);
     assert.deepEqual(checks.slice(-4).map(c=>c.step),['changed','bottom','gp','kart']);
     assert.ok(checks[5].selected&&checks[4].selected!==checks[5].selected);
     assert.equal(checks[6].selected,checks[5].selected);
     for(const c of checks){
       assert.ok(!c.grip&&c.actionHit&&c.excess<=1,JSON.stringify(c));
       if(c.width<=960){
         assert.ok(Math.abs(c.flush)<1.5&&c.inset>=2,JSON.stringify(c));
         if(c.step==='bottom')assert.ok(c.scroll>0&&Math.abs(c.remaining)<1.5,'missing final price information');
         else assert.ok(c.carHit&&c.clear>=0,JSON.stringify(c))
       }
       if(c.step==='gp'||c.step==='kart'){
         assert.ok(c.visible&&c.selected&&Number(c.cost)>0);
         continue
       }
       assert.equal(c.cost,'120');assert.equal(c.state,up?'ok':'low');
       assert.equal(c.action,up?'create':'earn');assert.equal(c.blocked,!up);
       assert.equal(c.dock.match(/¥120/g)?.length,1);
       assert.match(c.copy,up?/Cars can collide/:/赛车之间会碰撞/);
       assert.ok(c.visible&&c.bounds[0]>=0&&c.bounds[1]>=0&&c.bounds[2]<=c.width&&c.bounds[3]<=c.height,JSON.stringify(c));
       if(up){
         for(const label of ['Longquan uphill','Fee ¥20','Balance ¥550','Rental ¥100/race','Total ¥120','Race now'])
           assert.ok(c.copy.includes(label),label);
         assert.doesNotMatch(c.copy,/租Cars|合计|场租|Car collisions are off|Ready ¥|Sign up ¥/)
       }else{
         assert.match(c.dock,/差 ¥70/);assert.match(c.dock,/去跑腿/);
         assert.doesNotMatch(c.copy,/互不碰撞/)
       }
     }
   }
 }finally{motor.join=enter}
}
