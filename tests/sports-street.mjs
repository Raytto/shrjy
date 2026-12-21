// SHRJY_FIXTURE=tests/sports-street.mjs node tests/online-game.mjs fixture
// Seed two isolated players beside the fixtures. Interaction, match and return
// are the same public controls used in a live street, with no scripted rewards.
import assert from 'node:assert/strict';
export default async function({srv,auth,launch,wait,snap,until,at,click,key,faults,exit}){
 const {ctx}=srv.r,service=ctx.modules.motor,join=service.join;
 let pose,guest;
 service.join=p=>{join(p);guest=p;assert(ctx.teleport(p,...pose))};
 const cases=[
   ['pool',[-1736.272,3.688,-1841.948,Math.PI/2],'028台球','出杆','走球中'],
   ['ping',[-177.06,.056,145,-Math.PI/2],'D 区西路','点击发球','第 1 拍']
 ];
 for(const [i,[mode,start,title,ready,playing]] of cases.entries()){
   pose=start;
   const table=mode==='ping',go=at(table?'#tcSolo':'#clubGo'),check=until(go+(table?'':'&&'+go+'.textContent==='+JSON.stringify(ready)));
   const interact=[key('E'),key('E').replace('keydown','keyup'),check];
   const leave=[click(table?'#tcExit':'#clubExit'),until('!'+go),wait(475)];
   const play=table?[at('#tcMenu')+'.textContent',click('#tcSolo'),until(at('#tcTip')+'.textContent.includes("发球")'),
     click('#tcHit'),until(at('#tcTip')+'.textContent.includes("第 1 拍")'),at('#tcTip')+'.textContent']:
     [at('.cL h2')+'.textContent',click('#clubGo'),wait(85),go+'.textContent'];
   const log=await launch('sports-'+mode,[...auth(i+1),wait(450),snap(mode+'-approach'),...interact,
     ...play,snap(mode+'-playing'),
     ...leave,...interact,...leave,snap(mode+'-returned'),faults,...exit],896,448);
   assert(log.includes(title)&&log.includes(playing));
   assert.equal(guest.cash,50);
   assert(Math.hypot(start[0]-guest.x,start[2]-guest.z)<1&&Math.abs(start[1]-guest.y)<.1);
   console.log('Sport returned',mode,[guest.x,guest.y,guest.z],guest.cash)
 }
}
