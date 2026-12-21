// One row per confirmed impact. Keep both losses together so they cannot
// push each other off a moving target, or get clipped by the label budget.
function impactNumber(actor,hpLoss,armorLoss=0,options={}){
 if(!actor||![hpLoss,armorLoss].every(v=>Number.isFinite(v)&&v>=0)||!(hpLoss+armorLoss>0))return;
 const {person,helmet,down,crit,color,generic}=options;
 const head=person?(actor.ride?2.16:1.94):(actor.height||1.7)*1.09+.26;
 const y=actor.y+head;
 if(![actor.x,y,actor.z].every(Number.isFinite))return;
 floatLabel({x:actor.x,y:y-.33,z:actor.z},String(hpLoss+armorLoss),color,.96,crit);
 const label=labels[labels.length-1];
 // Keep the impact where the last hit landed on a lethal shot, teleport,
 // or arena hit. The arena must never expose a player's subsequent movement.
 const follow=!down&&!Online.arena?actor:null;
 label.impact={hpLoss,armorLoss,person,helmet,generic,head,follow,warp:actor.warp}
}
function drawImpacts(){
 if(!labels.length)return GameTips.clearHeadroom();
 const d=pen,en=window.parkLanguage.en,rows=[];
 d.save();d.lineJoin='round';d.lineWidth=3.8;d.strokeStyle='#0b1525';d.textAlign='left';d.textBaseline='middle';
 for(let i=labels.length-1;i>=0;i--){
   const l=labels[i],hit=l.impact;
   if(!hit)continue;
   const {hpLoss,armorLoss,person,helmet,generic,head,follow:o}=hit;
   if(o){
     if(o.dead||o.hp<=0||o.warp!==hit.warp||hypot(o.x-l.x,o.y+head-l.y,o.z-l.z)>12)hit.follow=null;
     else{l.x=o.x;l.y=o.y+head;l.z=o.z}
   }
   const p=projected(l.x,l.y,l.z);
   if(!p.in&&!(p.y<0&&projected(l.x,l.y-head*.52,l.z).in))continue;
   const size=(W<480||H<425?15:18)+(l.em?3:0);
   d.font='900 '+size+'px "Microsoft YaHei UI",Arial,sans-serif';
   const hp=hpLoss?((person&&!generic?(en?'HP ':'生命 '):'')+'−'+hpLoss+(l.em?'!':'')):'';
   const shield=armorLoss?((helmet?(en?'Helmet ':'头盔 '):(en?'Armor ':'护甲 '))+'−'+armorLoss):'';
   const lead=hp?d.measureText(hp).width+(shield?12:0):0;
   const half=(lead+(shield?d.measureText(shield).width:0))*.5;
   const x=clamp(p.x,half+4,W-half-4);
   let y=max(size*.7,p.y-(person&&!Online.arena?37:25)-l.age*39);
   // Draw the newest hit nearest the head. Lift older rows that would overlap.
   for(const prev of rows)if(abs(prev.x-x)<prev.half+half+5&&abs(prev.y-y)<prev.size+5)
     y=prev.y-prev.size-5;
   if(y<size*.55)continue;
   rows.push({x,y,size,half});
   d.globalAlpha=clamp((l.life-l.age)*3.8);
   if(hp){d.strokeText(hp,x-half,y);d.fillStyle=l.c||(person?'#ff9d8f':'#fff9cb');d.fillText(hp,x-half,y)}
   if(shield){d.strokeText(shield,x-half+lead,y);d.fillStyle='#87eaff';d.fillText(shield,x-half+lead,y)}
 }
 d.restore();GameTips.clearHeadroom(rows)
}
