// A real hosted client with a local SMS test provider. Only starting health
// and the initial walk-up position are seeded outside the game.
import {strict as assert} from 'node:assert';
import {riverMenu} from '../hosting/online/river-menu.mjs';
export default async function({srv,auth,launch,wait,until,key,snap,exit}){
 const {r}=srv;
 let actor;
 const slot=Number(process.env.SHRJY_CART||3),[x,z,a,,title,price,health]=riverMenu[slot],purchases=[];
 const timer=setInterval(()=>{
   const p=[...r.players.values()][0];
   if(actor||!p?.started||p.reading)return;
   actor=p;p.nextSpawn=Date.now()+60000;p.hp=p.data.field.hp=48;
   r.ctx.send(p,{t:'field.heal',hp:p.hp});
   r.ctx.teleport(p,x+Math.sin(a)*2.16,.04,z+Math.cos(a)*2.16,-a);
   p.ws.on('message',(data,binary)=>{
      if(binary)return;
      const m=JSON.parse(data);
      if(m.t==='field.buy')purchases.push([m.kind,m.id,m.order,p.hp,p.cash])
   })
 },50);
 try{
   const visible=s=>'document.body.innerText.includes('+JSON.stringify(s)+')';
   const up='document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"KeyE",key:"e",bubbles:true,cancelable:true}))';
   const check='(()=>{const card=document.getElementById("leisureCard"),bar=document.getElementById("leisureFill"),quote=document.getElementById("mealQuote");return !card.hidden&&bar.getBoundingClientRect().width>3&&bar.getBoundingClientRect().width<card.clientWidth&&quote?.innerText.length>5?"eating in progress":"missing meal"})()';
   const log=await launch('market',[...auth(1),until(visible(title)),wait(360),snap('menu'),
     key('E'),up,wait(180),key('E'),up,until(visible('正在进食')),wait(330),check,snap('meal'),
     until(visible('精力 +1')),snap('done'),wait(650),...exit],Number(process.env.SHRJY_WIDTH||1110),760);
   assert.ok(log.includes('eating in progress'));
   console.log('RIVER',JSON.stringify(purchases),actor?.hp,actor?.cash);
   assert.equal(actor.hp,48+health);assert.equal(actor.cash,50-price);
   assert.equal(actor.data.field.order,1);
   assert.deepEqual(purchases[0].slice(0,3),['meal',slot,0]);
   assert.equal(purchases.length,1);
 }finally{clearInterval(timer)}
}
