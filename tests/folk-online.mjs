// Real WebView2 + local room + stock resident. Only the player's
// arrival position and the absence of monster waves are staged.
import assert from 'node:assert/strict';

export default async function({srv,origin,auth,launch,wait,snap,until,at,key,click,faults,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const {field}=srv.r.ctx.modules,{prepare}=field;
 field.prepare=p=>{
   prepare(p);
   // nsfriend1, the stationary courier at the software park.
   Object.assign(p,{x:-160.97,z:181.29,y:.055,a:0,nextSpawn:Infinity})
 };
 const offer='(!'+at('#streetAction')+'.hidden&&'+at('#streetVerb')+'.innerText.includes("打招呼"))';
 const shown='!'+at('#speech')+'.hidden';
 const read='["greeting",'+at('#streetVerb')+'.innerText,'+offer+','+shown+','+at('#speech')+'.innerText]';
 const check='(()=>{const a=document.getElementById("speech"),b=document.getElementById("streetVoice"),'+
   'sa=getComputedStyle(a),sb=getComputedStyle(b),mark=getComputedStyle(a,"::before"),ref=getComputedStyle(b.querySelector("span"),"::before");'+
   'const mismatch=["fontSize","fontWeight","padding","lineHeight","borderRadius","boxShadow","whiteSpace","maxWidth","textAlign"].filter(k=>sa[k]!==sb[k]);'+
   'if(a.hidden||!a.innerText||mismatch.length||mark.content!==ref.content||mark.backgroundColor!==ref.backgroundColor||'+offer+')throw Error("balloon "+mismatch.join(",")+" "+mark.content);'+
   'const r=a.getBoundingClientRect();if(r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight)throw Error("offscreen");'+
   'return ["normal-bubble",sa.fontSize,sa.lineHeight,mark.backgroundColor,a.innerText]})()';
 try{
   const steps=[...auth(1).filter(s=>!s.startsWith(':grab ')),wait(1370),read,snap('before-greeting')];
   for(let i=0;i<3;i++){
     steps.push(until(offer),read,click('#streetAction'),until(shown),wait(230),read,check,snap('reply-'+(i+1)),wait(480),
       'document.querySelector("#streetAction").click()',read);
   }
   steps.push(wait(5150),read,snap('after-greeting'),key('E'),wait(350),read,
     '(()=>{if('+offer+'||'+shown+')throw Error("repeated greeting");return "exhausted"})()',faults,...exit);
   const log=await launch('talk',steps,1280,720);
   assert.equal(log.match(/normal-bubble/g)?.length,3);
   assert(log.includes('exhausted'));
   console.log('PASS real courier greeted three times, same DOM style, no fourth prompt or response')
 }finally{field.prepare=prepare}
}
