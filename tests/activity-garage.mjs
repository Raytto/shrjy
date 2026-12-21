// A local account on foot owns one healthy car and two unusable ones.
// Exercise the rendered choices, affordability state and the service bill.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';

export default async function garageRace({srv,work,launch,auth,wait,snap,at,click,until,key,faults,exit}){
 const {ctx}=srv.r,motor=ctx.modules.motor,onJoin=motor.join,send=ctx.send;
 const charges=[],grid=[],mods={paint:4,stripe:2,wing:3,engine:2,spring:1,rim:2,rubber:2,brakes:3,bias:3};
 let driver;
 motor.join=p=>{
   driver=p;
   p.data.motor={garage:{24:{hp:0,fuel:50},25:{hp:65,fuel:0},28:{hp:80,fuel:66,revision:1,mods}}};
   onJoin(p);p.nextSpawn=Date.now()+140000
 };
 ctx.send=(p,m,...args)=>{
    if(m.t==='activity.race')grid.push([m.members[0].style,m.members[0].color,m.members[0].mods]);
    return send(p,m,...args)
 };
 const hit=s=>[until(at(s)+'&&!'+at(s)+'.disabled'),click(s),wait(165)];
 const press=id=>hit('[data-act="'+id+'"]');
 const quote=at('[data-act="create"]'),box=at('.heatGarage');
 const first=until(box+'?.firstElementChild?.matches("[data-act=garage28].active")&&'+
   box+'.children.length===4&&!'+at('[data-act="garage24"]')+'&&!'+at('[data-act="garage25"]')+
   '&&!'+quote+'.disabled&&'+quote+'.innerText.includes("¥20")');
 try{
    await launch('garageRace',[...auth(1),wait(500),key('P'),key('P').replace('keydown','keyup'),...hit('[data-app="race"]'),
      ...press('single'),...press('trackkart'),first,snap('own-first'),...press('style32'),
      until(quote+'.disabled&&'+quote+'.innerText.includes("¥120")&&'+at('.clubWarning')+'.innerText.includes("¥70")'),
      snap('rent-short'),...press('garage28'),...press('lap3'),first,...press('create'),
      until(at('#cupView')+'&&!'+at('#cupView')+'.hidden'),wait(600),snap('grid28'),
      key('U'),key('U').replace('keydown','keyup'),...hit('[data-netrace="leave"]'),
      until(at('#sheet')+'.hidden'),wait(500),faults,...exit],1120,727);
    const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
    try{
       const bills=db.prepare('SELECT delta,balance FROM balance_log ORDER BY seq').all();
       charges.push(...bills.map(o=>o.delta));assert.equal(bills.at(-1).balance,30)
    }finally{db.close()}
    assert.deepEqual(charges,[-20]);assert.deepEqual(grid[0],[28,driver.data.motor.garage[28].color,mods]);
    assert.equal(driver.cash,30);assert.equal(srv.r.players.size,0);
    console.log('GARAGE',JSON.stringify({charges,grid,balance:driver.cash}))
 }finally{motor.join=onJoin;ctx.send=send}
}
