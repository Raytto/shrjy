// The selection is local to this map. Never reuse an estimate across taps:
// two custom points may deliberately share a single AtlasPlaces identifier.
function atlasFare(chart,en,hiring,guideTo){
 const line=document.createElement('i'),button=document.createElement('button');
 line.id='atlasFareStem';line.setAttribute('aria-hidden','true');
 button.id='atlasFare';button.type='button';button.translate=false;
 button.setAttribute('aria-live','polite');line.hidden=button.hidden=true;
 chart.append(line,button);
 const controls=[...chart.querySelectorAll('.chartTools,#atlasClose,.mapNorth,.zoomKeys,.cdCredit,#mapLevels,#mapNote,#mapLayers')];
 let serial=0,cancel=null,point=null,quote=null,pending=false,rootView=null;
 const cash=n=>Online.money(n);
 function hide(){line.hidden=button.hidden=true}
 function reset(){
   serial++;cancel?.();cancel=null;point=quote=null;hide()
 }
 function place(view=rootView){
   rootView=view;
   if(!point||!view||!chart.isConnected)return hide();
   const {w,h,x,z,s}=view;
   const u=(point.x-x)*s+w/2,v=(point.z-z)*s+h/2;
   if(u<0||v<0||u>w||v>h)return hide();
   button.hidden=false;
   const width=button.offsetWidth,height=button.offsetHeight;
   const base=chart.getBoundingClientRect();
   const boxes=controls.filter(el=>!el.hidden&&el.offsetWidth).map(el=>{
     const r=el.getBoundingClientRect();
     return [r.left-base.left-5,r.top-base.top-5,r.right-base.left+5,r.bottom-base.top+5]
   });
   for(const [l,t,width,height] of view.edges||[])boxes.push([l-4,t-4,l+width+4,t+height+4]);
   for(const tip of document.querySelectorAll('#onToasts>div')){
     const r=tip.getBoundingClientRect();
     if(r.width&&r.height)boxes.push([r.left-base.left-4,r.top-base.top-4,r.right-base.left+4,r.bottom-base.top+4])
   }
   // Prefer an immediate neighbour of the chosen marker. If its label is
   // under a zoom key, a road-layer picker or a screen edge, use the next
   // closest free rectangle and keep the leader pointed at that same marker.
   let best=null,score=Infinity;
   function tryBox(left,top){
     left=round(clamp(left,6,w-width-6));top=round(clamp(top,6,h-height-6));
     if(boxes.some(([a,b,c,d])=>left<c&&left+width>a&&top<d&&top+height>b))return;
     const dx=clamp(u,left,left+width)-u,dy=clamp(v,top,top+height)-v;
     const gap=hypot(dx,dy),weight=gap+abs(left+width/2-u)*.18+(top>v?3:0);
     if(gap>16&&weight<score){score=weight;best={left,top,dx,dy,gap}}
   }
   tryBox(u-width/2,v-height-25);tryBox(u-width/2,v+25);
   tryBox(u+23,v-height/2);tryBox(u-width-23,v-height/2);
   if(!best){
     // The notch can constrain x while a completely different control
     // constrains y. Try their intersections only on a crowded chart.
     const xs=[u-width/2,u+24,u-width-24,6,w-width-6],ys=[v-height/2,v+24,v-24-height,6,h-height-6];
     for(const [l,t,r,b] of boxes){
       xs.push(floor(l-width),ceil(r));ys.push(floor(t-height),ceil(b))
     }
     for(const a of xs)for(const y of ys)tryBox(a,y)
   }
   if(!best)return hide();
   const {left,top,dx,dy,gap}=best;
   button.style.left=left+'px';button.style.top=top+'px';
   line.hidden=false;line.style.left=u+'px';line.style.top=v+'px';
   line.style.width=gap+'px';line.style.transform='rotate('+atan2(dy,dx)+'rad)';
   ItemPrice.refresh(button,(Online.me||Online.solo)?.cash,cash)
   return [left,top,width,height]
 }
 function redraw(){
   // The initial quote and the final fare have different widths. Reflow
   // landmark labels against the current bounds on each status change.
   if(button.isConnected&&gate==='map'&&atlasView?.fare)atlasView.draw();
   else place()
 }
 function status(mode,text,disabled=true){
   button.dataset.state=mode;button.disabled=disabled;button.textContent=text;
   redraw()
 }
 function fail(msg){
   quote=null;
   if(msg==='就在附近，步行更方便'||msg==="It's close enough to walk"){
     status('near',en?"It's close enough to walk":msg);
     return
   }
   status('retry',(msg?UI.text(msg):en?'Quote expired':'报价已失效')+(en?' · Retry':' · 重试'),false)
 }
 function select(p){
   if(pending)return;
   reset();
   if(!p||p.d.blocked&&!p.d.custom)return;
   point=p;
   if(vehicle&&!hiring){
     button.dataset.ride='navigation';
     status('navigation',p.d.blocked?(en?'Choose another point':'请重新选点'):en?'Navigate here':'导航到这里',!!p.d.blocked);
     return
   }
   delete button.dataset.ride;
   const ticket=serial;
   status('waiting',en?'Checking fare…':'计价中…');
   cancel=MotorNet.mapFare(BossAtlas.taxi(p.d),q=>present(ticket,q))
 }
 function present(ticket,q,updated=false){
     if(ticket!==serial||!button.isConnected||gate!=='map'||pending)return;
     if(!q||q.error||!Number.isFinite(q.price)||q.price<0||!Number.isInteger(q.token))return fail(q?.error);
     quote=q;button.dataset.state='ready';button.disabled=false;
     const tag=price=>ItemPrice.tag(price,(Online.me||Online.solo)?.cash,cash);
     const price=q.free?(en?'Free · Solo':'单机免费'):!q.change?tag(q.price):
       q.delta>0?(en?'Pay ':'补付 ')+tag(q.delta):q.delta<0?(en?'Refund ':'退回 ')+cash(-q.delta):(en?'No change':'车费不变');
     button.dataset.ride=q.change?'change':q.valet?'valet':q.street?'street':'taxi';
     const action=q.change?(en?'Change stop':'改到这里'):q.valet?(en?'Driver to pin':'代驾去这里'):(en?'Taxi here':'打车去这里');
     const info=[];
     if(updated)info.push(en?'Route updated · Confirm again':'线路已更新，请再次确认');
     if(q.change&&!q.free)info.push((en?'Paid ':'已付 ')+cash(q.paid)+(en?' → Total ':' → 新车费 ')+cash(q.price));
     if(q.reason)info.push(q.reason==='range'?(en?'Low range · Switch cars':'续航不足，停车换乘'):(en?'Park and switch cars':'车辆不可用，停车换乘'));
     if(q.adjusted)info.push((q.walk>=1000?(en?'Nearest road · ':'最近可达路段 · 距目标 '):
       (en?'Drop-off nearby · ':'附近落客 · 距目标 '))+StreetNav.metres(q.walk));
     const distance=Number.isFinite(q.distance)?StreetNav.metres(q.distance)+' · ':'';
     if(!q.free&&!q.change&&Number.isFinite(q.skip))info.push(distance+(en?'Skip +':'跳过另付 ')+cash(q.skip));
     button.innerHTML=q.street&&!q.change?(en?'Go here':'去这里')+'<br><small>'+price+'</small>':
       action+(en?' (':'（')+price+(en?')':'）');
     if(info.length){
       const sub=document.createElement('small');
       sub.style.cssText='display:block;margin-top:3px;color:#dcf1f9;font-size:11px;white-space:pre-line;font-weight:600';
       sub.textContent=info.join('\n');button.append(sub)
     }
     // 单机地图打车时同时提供一键呼叫赛博出租 · Cybercab（无方向盘无人驾驶出租车）！
     if(!Online.active&&button.dataset.ride==='taxi'){
       const cyb=document.createElement('span');
       cyb.dataset.cybercab='1';
       cyb.style.cssText='display:block;margin-top:6px;padding:5px 10px;border-radius:8px;background:linear-gradient(135deg,#e2b95c,#b88934);color:#121820;font-weight:800;font-size:12px;border:1px solid #ffe49e;text-align:center';
       cyb.innerHTML=(en?'Call Cybercab Robotaxi (':'呼叫 Cybercab 无人出租（')+price+(en?')':'）');
       button.append(cyb)
     }
     redraw()
 }
 button.onclick=e=>{
   e.preventDefault();e.stopPropagation();
   if(pending||button.disabled||button.hidden||!button.isConnected||gate!=='map'||!point||
     chart.querySelector('#roadSearch:not([hidden]),.cdCredit[open]'))return;
   if(!hiring&&!!vehicle!==(button.dataset.state==='navigation'))return select(point);
   if(button.dataset.state==='navigation')return guideTo(point);
   if(!quote)return select(point);
   const wantCyber=!!e.target.closest?.('[data-cybercab]');
   quote.cybercab=wantCyber;
   const ticket=serial;
   pending=true;status('booking',quote.change?(en?'Updating route…':'更新线路中…'):quote.street?(en?'Leaving…':'出发中…'):
     quote.valet?(en?'Calling driver…':'呼叫代驾中…'):wantCyber?(en?'Calling Cybercab…':'呼叫 Cybercab 中…'):(en?'Booking…':'叫车中…'));
   MotorNet.bookMap(quote,result=>{
     pending=false;
     if(ticket!==serial||!button.isConnected||gate!=='map'||result?.ok)return;
     if(result?.review)return present(ticket,result.review,true);
     fail(result?.error)
   })
 };
 return {place,select,reset,get busy(){return pending},get shown(){return !button.hidden}}
}
