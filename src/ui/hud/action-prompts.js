// Format the final line, including overrides from activities. Recalculate
// only on a text or layout change; the pulse runs entirely on the compositor.
function fitActionPrompt(){
 const box=$('promptBar'),battle=$('battle'),belt=$('belt'),text=box.textContent;
 const key=[text,$('packToggle')?.classList.contains('packExtra'),innerWidth,innerHeight,touchUI,padActive,touchUI&&$('aimTouch').hidden,!!vehicle,modeCam,!!race,paused,hudPause,freeCursor,!!$('centerTip').textContent].join('|');
 if(key===box.hintLayout&&(!text||box.firstElementChild||!box.classList.contains('actionHint')))return;
 box.hintLayout=key;
 box.classList.remove('actionHint','hintHidden','hintStill');
 box.style.removeProperty('left');
 if(!text||battle.classList.contains('racing'))return;
 if(touchUI&&/(?:^|\s)(?:[A-Z]{1,4}\d?|Shift|空格|鼠标|左键|右键)(?:\s|$)/.test(text)){
   box.classList.add('hintHidden');return
 }
 const rect=belt.getBoundingClientRect();
 if(!rect.height){box.hintLayout='';return}
 // A landscape cockpit has a narrow clear strip between the reticle and
 // the instruments. Leave approach prompts and the exterior HUD at full size.
 const compactCab=vehicle?.rig&&modeCam===1&&!vehicle.wyrm&&innerHeight<=540&&innerWidth>innerHeight;
 const short=!compactCab&&text.length<=15,cx=(rect.left+rect.right)*.5;
 const shortPad=padActive&&innerHeight<=430&&innerWidth<=760;
 const h=compactCab||shortPad?clamp(round(innerHeight*.067),19,29):round(rect.height*(short ? .76 : 2/3));
 const base=compactCab?round(innerHeight*.552):rect.top-(touchUI?7:11)-h;
 // Consider only rows adjacent to HUD panels. A phone can fit a short
 // instruction alongside a control even if the centred position is blocked.
 const panels=[],rows=[base];
 if(!touchUI&&innerWidth<740&&!short)rows.push(innerHeight*.5-h-20);
 for(const id of ['heroTray','wearOpen','onMobile','armory','stick','aimTouch','streetChat','roadBrake','roadGas','fireTouch','leap','descend','mobBoard','mobTalk','centerTip','packToggle']){
    const el=$(id);if(!el||el.hidden||id==='packToggle'&&!el.classList.contains('packExtra'))continue;
    const r=el.getBoundingClientRect();
    if(!r.width||!r.height||r.top>=base+h+4)continue;
    panels.push(r);rows.push(r.top-h-7)
 }
 let top=base,room=0,left=cx,best=-Infinity;
 const wanted=min(rect.width,h*(short?6.6:touchUI||shortPad?9.2:13.5));
 for(const y of rows){
    if(y>base||y<innerHeight*.535&&(touchUI||y+h>innerHeight*.5-18))continue;
    let a=9,b=innerWidth-9;
    for(const r of panels){
       if(r.bottom<=y-3||r.top>=y+h+3)continue;
       if(r.left<cx&&r.right>cx){a=b;break}
       if(r.right<=cx)a=max(a,r.right+6);else b=min(b,r.left-6)
    }
    const w=min(rect.width,b-a);
    if(w<94)continue;
    const x=clamp(cx,a+min(w,wanted)/2,b-min(w,wanted)/2);
    const value=min(w,wanted)-(base-y)*.26-abs(x-cx)*.33;
    if(value>best){best=value;top=y;left=x;room=min(w,2*min(x-a,b-x))}
 }
 if(!room){box.classList.add('hintHidden');return}
 const span=document.createElement('span');
 let end=0;
 for(const m of text.matchAll(/(?:^|\s)([A-Z]{1,4}\d?|[←→↑↓]|View|Menu|Shift|Space|空格|左键|右键)(?=\s|$)/g)){
    const i=m.index+m[0].length-m[1].length;
    span.append(text.slice(end,i));
    const tag=document.createElement('strong');tag.textContent=m[1];
    if(short&&!i)tag.className='actionKey';
    span.append(tag);end=i+m[1].length
 }
 span.append(text.slice(end));box.replaceChildren(span);
 battle.style.setProperty('--hintHeight',h+'px');
 battle.style.setProperty('--hintLift',round(rect.bottom-top-h)+'px');
 box.style.left=round(left)+'px';
 box.style.setProperty('--hintWidth',floor(room*.956)+'px');
 const size=compactCab?clamp(round(h*.555),12,15):clamp(floor(h*(short ? .64 : .467)),12,short?32:21);
 box.style.setProperty('--hintSize',size+'px');
 box.classList.add('actionHint');
 box.classList.toggle('hintStill',paused||hudPause||freeCursor);
 const width=box.clientWidth-2*parseFloat(getComputedStyle(box).paddingLeft)-2;
 const fit=floor(size*width/max(1,span.scrollWidth)*10)/10;
 if(fit<size){
    if(fit<10.5&&touchUI){box.classList.add('hintHidden');return}
    box.style.setProperty('--hintSize',fit+'px')
 }
}
