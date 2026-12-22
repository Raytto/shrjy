// The short-screen HUD moves the map above the HP tray. Reserve the live
// rectangles instead of guessing the tray height from the aspect ratio.
function avoidHUD(state,x,y,w,h,edge,pad){
 const feed=$('onToasts'),count=feed?.childElementCount||0,last=feed?.lastElementChild;
 const sight=$('cross')?.hidden===false,thumb=$('aimTouch')?.hidden===false;
 const event=$('satHud')?.hidden===false,shore=$('shoreChoices')?.hidden===false;
 const seat=!!player.stool,ride=vehicle?($('energyWarning')?.hidden===false?2:1):0,wide=W>1010&&H>580&&!seat&&!thumb;
 const play=$('streetPlay'),action=$('streetAction'),prompt=$('promptBar');
 const alt=$('flipExtra'),flip=alt&&!alt.hidden,game=play&&!play.hidden;
 const button=(action&&!action.hidden?(action.style?.transform||'on')+(action.streetMeasure||''):'')+
    (game?'|play':'')+(flip?'|flip':'');
 const hint=prompt&&!prompt.hidden&&prompt.textContent;
 state.avoidJump=false;
 // Pick-ups can post a tip while a driver or pedestrian is already
 // talking. Re-read only when the stack or its position changes.
 if(wide&&!count&&!sight&&!event&&!shore&&!button&&!hint){state.panels=null;return [x,y]}
 const anchor=count?feed.style?.getPropertyValue?.('--tip-y'):'';
 if(!state.panels||state.w0!==W||state.h0!==H||state.seat!==seat||state.ride!==ride||state.touch!==touchUI||state.shore!==shore||sim>state.readBy||
    state.button!==button||state.hint!==hint||state.sight!==sight||state.event!==event||
    state.thumb!==thumb||state.tipCount!==count||state.lastTip!==last||state.tipAnchor!==anchor){
   state.button=button;state.hint=hint;
   state.sight=sight;state.thumb=thumb;state.event=event;state.shore=shore;
   state.w0=W;state.h0=H;state.seat=seat;state.ride=ride;state.touch=touchUI;state.readBy=sim+.52;
   state.tipCount=count;state.lastTip=last;state.tipAnchor=anchor;
   state.panels=[];
   // A side bubble can be wider than half a tall phone's viewport. Reserve
   // the reticle immediately, including its short visual assist after a shot.
   if(sight)state.panels.push({l:W*.5-w-25,r:W*.5+w+25,t:H*.5-h*.5-27,b:H*.5+h*.5+27,sight:true});
   const hud=wide?[]:['heroTray','wearOpen','armory','atlasQuick','leisureCard','belt','streetPan',
       'waveBadge','raidNav','onWalletHud','nextWave','fireTouch','aimTouch','roadBrake','roadGas','leap','mobTalk','stick','streetTask',
       'mobBoard','boss','warning'];
   // The picnic E and secondary bottle control can appear together.
   // The latter is directly over a seated player's head on short screens.
   if(button)hud.push('streetAction');
   if(game)hud.push('streetPlay');
   if(flip)hud.push('flipExtra');
   if(hint)hud.push('promptBar');
   if(count)hud.push('onToasts');
   if(event)hud.push('satHud');
   if(shore)hud.push('shoreChoices');
   for(const id of hud){
     const el=$(id);
     if(!el||el.hidden||!el.getBoundingClientRect)continue;
     const b=el.getBoundingClientRect();
     if(b.width>2&&b.height>2&&b.height<H*.59&&b.width<W){
       // Only the visible rows cover the road. The flex box can be
       // substantially wider than its contents.
       const half=id==='onToasts'?max(...Array.from(el.children,row=>row.offsetWidth))/2:b.width*.5;
       const cx=(b.left+b.right)*.5;
       state.panels.push({l:cx-half-w-7,r:cx+half+w+7,t:b.top-h/2-8,b:b.bottom+h/2+12,
         tray:id==='heroTray'||id==='wearOpen',
         tip:id==='onToasts'||id==='streetAction'||id==='streetPlay'||id==='promptBar'||id==='flipExtra'})
     }
   }
 }
 if(state.x!=null)state.avoidJump=state.panels.some(r=>(r.tip||r.tray)&&state.x>r.l&&state.x<r.r&&state.y>r.t&&state.y<r.b);
 function finish(a,b){
   if(sight&&state.x!=null){
     const r=state.panels[0];
     // Skip interpolation only if it might sweep through the line of fire.
     if(min(a,state.x)<r.r-2&&max(a,state.x)>r.l+2&&min(b,state.y)<r.b-2&&max(b,state.y)>r.t+2)
       state.avoidJump=true
   }
   return [a,b]
 }
 if(!state.panels.some(r=>x>r.l&&x<r.r&&y>r.t&&y<r.b))return finish(x,y);
 const side=edge==='left'||edge==='right',cap=edge==='top'||edge==='bottom';
 let X=x,Y=y,best=Infinity;
 function consider(a,b){
   a=clamp(a,w+pad,W-w-pad);b=clamp(b,h*.5+10,H-h*.5-12);
   let score=abs(x-a)*1.15+abs(y-b);
   if(!edge&&b>y+h*.41&&abs(x-a)<w+12)score+=min(218,H*.32);
   if(abs(a-W*.5)<w+16&&abs(b-H*.5)<h*.5+12)score+=34;
   if(score>=best)return;
   for(const r of state.panels)if(a>r.l&&a<r.r&&b>r.t&&b<r.b)
     score+=r.sight?1e5:500+22*min(a-r.l,r.r-a,b-r.t,r.b-b);
   if(score<best){best=score;X=a;Y=b}
 }
 consider(x,y);
 for(const r of state.panels){
   if(!side){consider(r.l,y);consider(r.r,y)}
   if(!cap){consider(x,r.t);consider(x,r.b)}
 }
 // A low-fuel warning can fill the entire gap between the radar and wheel.
 // If sliding along the edge failed, keep the arrow on the speaker's side
 // and try just inside the tray before allowing it to cover the gauges.
 if(side&&best>=500)for(const r of state.panels)if(r.tray){
   const a=edge==='left'?r.r:r.l;
   if(edge==='left'?a<W*.5:a>W*.5){
     consider(a,y);
     for(const p of state.panels){consider(a,p.t);consider(a,p.b)}
   }
 }
 // A tall viewport may have controls above *and* beside the speaker.
 // Try the nearest free corner before settling for a one-axis move.
 if(!edge&&best>55)for(const r of state.panels){
   consider(r.l,r.b);consider(r.r,r.b);consider(r.l,r.t);consider(r.r,r.t)
 }
 return finish(X,Y)
}
