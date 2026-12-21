// Real hosted menu, controller and keyboard keep Online as the default.
import assert from 'node:assert/strict';
export default async function({srv,sms,launch,snap,wait,at,click,until,sheet}){
 const check='(()=>{const f=document.querySelector(".modeSelect"),b=[...f.querySelectorAll("button")],ks=b.slice(0,3),dims=ks.map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return [r.width,r.height,s.fontSize].join("/")}),l=f.querySelector("[data-language]").getBoundingClientRect();return JSON.stringify({clean:b.length===5&&document.querySelectorAll("#sheet button").length===5&&!document.querySelector("#sheet .loadCredit")&&ks.every(k=>{const em=k.querySelector("span>em"),box=k.getBoundingClientRect(),text=em.getBoundingClientRect();return k.querySelector("svg")&&k.scrollWidth<=k.clientWidth&&k.scrollHeight<=k.clientHeight+1&&em.scrollWidth<=em.clientWidth+1&&text.left>=box.left&&text.right<=box.right&&text.bottom<=box.bottom})&&new Set(dims).size===1&&ks.map(e=>e.id).join(",")==="joinOnline,playNow,joinArena"&&getComputedStyle(ks[0]).background===getComputedStyle(ks[1]).background&&getComputedStyle(ks[2]).background!==getComputedStyle(ks[0]).background&&!ks[2].disabled&&ks[2].querySelector("small").innerText==="Beta"&&ks[2].querySelector("span").getBoundingClientRect().right<=ks[2].querySelector("small").getBoundingClientRect().left+3&&l.left>innerWidth*.47&&l.bottom<ks[0].getBoundingClientRect().top&&b.every(e=>{let r=e.getBoundingClientRect();return r.y>=0&&r.bottom<=innerHeight+1&&r.x>=0&&r.right<=innerWidth+1&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}),sz:dims[0],h:innerHeight})})()';
 for(const [id,w,h] of [['desk',1440,810],['reference',535,445],['vertical',375,730],['wide',780,360],['tight',568,320]]){
   const rotate=h>w||w<560?[until(at('#landscapeGate:not([hidden])')),snap('blocked-'+id),
     ':viewport '+(h>w?h:560)+' '+(h>w?w:h),until(at('#landscapeGate[hidden]'))]:[];
   const log=await launch('home'+id,[...rotate,until(at('.modeSelect')),wait(240),until('document.activeElement==='+at('#joinOnline')),sheet,check,snap('menu-'+id),click('#sheet [data-language]'),wait(300),sheet,check,snap('menu-en-'+id),
    click('#sheet [data-language]'),wait(250),click('[data-go="page-settings"]'),until(at('#ssRange')),click('[data-go="page-main"]'),until(at('#joinOnline')),
    click('#joinArena'),until(at('#onTel')),click('#onBack'),until(at('#joinOnline')),click('#joinOnline'),until(at('#onTel')),click('#onBack'),until(at('#joinArena')),
    click('#playNow'),...[82,93,96,100].map(n=>until('Number('+at('#loadTrack')+'.getAttribute("aria-valuenow"))>='+n)),until(at('#splash')+'.dataset.stage==="street"'),wait(420),
    // WebView can withhold mouse lock after an asynchronous city build.
    // Only dismiss the game's real cursor controls. Any other modal fails.
    at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(320),
    at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(120),
    until(at('#sheet')+'.hidden&&!'+at('#onMobile')+'.hidden'),snap('street-'+id),
    'document.getElementById("sheet").hidden?"in street":"unexpected menu"'],w,h);
   assert.equal((log.match(/clean[^:]*:true/g)||[]).length,2,id);
   assert(log.includes('模式选择\\nOnline\\n联机游玩，一起赛车、对战\\n单人爽打\\n单机游玩，打卡专用，可开作弊，无限弹药，直接解锁巨龙\\n吃鸡战场\\n战场单排（还没打磨）')&&log.includes('Beta\\n游戏设置'),id+' Chinese order');
   assert(log.includes('Choose a mode\\nOnline\\nRace and battle together online\\nSolo Rampage\\nSolo sightseeing · Cheats unlock infinite ammo and a dragon\\nSurvival Match\\nSolo battle (work in progress)')&&log.includes('Beta\\nSettings'),id+' English order');
   assert(log.includes('Survival Match')&&log.includes('单人爽打')&&log.includes('in street'));
 }
 assert.equal(sms.sent,0);assert.equal(srv.r.players.size,0)
}
