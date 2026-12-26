 // Phone apps share a single shell with the rest of Online.
 const flyers={heli:'阿帕奇直升机',jet:'隼翼战斗机',dragon:'烬羽 · 天龙'};
 const titleOf=spec=>flyers[spec.flight]||carNames[spec.style]||'城市座驾';
 const money=n=>'¥'+n.toLocaleString('zh-CN');
 const power=s=>({gas:'燃油',dual:'油电',pedal:'脚踏',ev:'纯电',air:'飞行',pact:'骑乘'})[s.power];
 const band=s=>s.flight?5:s.style===15||s.style===16||s.style===20||s.style===21||(s.style>=40&&s.style<=44)?1:
   [3,4,7,11,26,30,35].includes(s.style)?3:[2,5,6,29].includes(s.style)?4:2;
 const badge=s=>power(s)+' · '+s.seats+' 座'+(s.range?' · 满'+(s.power==='ev'?'电':'箱')+' '+(s.range/1000).toFixed(1)+' km':'');
 const energy=s=>s.power==='ev'?'电量':s.power==='dual'?'能源':'油量';
 const item=(k,v)=>'<div class="mn-item"><span>'+k+'</span><strong>'+v+'</strong></div>';
 const btn=(action,label,primary=false,id='',disabled=false,cost=null)=>'<button class="onBtn mn-btn'+(primary?' primary':'')+'" data-mn="'+action+'" data-ref="'+id+'"'+(cost===null?'':' data-charge="'+cost+'"')+(disabled||cost!==null&&(Online.me||Online.solo).cash<cost?' disabled':'')+'>'+label+'</button>';
 const tip=text=>'<div class="onNote mn-note">'+text+'</div>';
 const card=s=>'<section class="onCard mn-card">'+s+'</section>';
 const account=()=>item('可用余额','<b data-wallet>'+money((Online.me||Online.solo).cash)+'</b>');
 const quote=n=>ItemPrice.tag(n,(Online.me||Online.solo).cash,money);
 const carGrade=s=>ItemGrade.vehicle(s.style);
 const carName=s=>'<strong data-grade="'+carGrade(s)+'" title="'+ItemGrade.name(carGrade(s))+'" style="color:'+ItemGrade.hud(carGrade(s))+'">'+safe(titleOf(s))+'</strong>';
 const bar=(label,n)=>'<div class="mn-meter'+(n<20?' mn-low':'')+'">'+item(label,Math.floor(n)+'%')+'<i><b style="width:'+n+'%"></b></i></div>';
 const status=(s,record)=>'<div class="mn-bars">'+bar(s.flight?'状态':'车况',record.hp)+(s.range?bar(energy(s),record.fuel):'')+'</div>';
 const nearby=(p,q)=>blip(actor(),p)-blip(actor(),q);
 const routeTo=s=>btn('pin',s.name+'　'+StreetNav.metres(blip(actor(),s)),false,s.id);
 const safe=s=>Online.esc(String(s??''));
 let picker=0,body=null;
 function artwork(s,large=false){
   const kind=band(s),colour='#'+s.color.toString(16).padStart(6,'0');
   const cx=kind===1?41:32,rx=kind===1?14:12;
   let svg='<svg data-art="vehicle-'+s.style+'" data-grade="'+carGrade(s)+'" class="mn-car'+(large?' mn-full':'')+'" viewBox="0 0 164 75" aria-hidden="true">'+
     '<ellipse cx="82" cy="60" rx="77" ry="6" fill="#05090f" opacity=".45"/>'+
     '<path d="M26 66h112" stroke="'+ItemGrade.hud(carGrade(s))+'" stroke-width="3" stroke-linecap="round" opacity=".84"/>';
   if(s.style===11)return svg+
     '<g stroke-linejoin="round"><path d="M25 39h118v10l-15 10H39L25 49Z" fill="#0b1825" stroke="#89a5b6" stroke-width="3"/>'+
     [42,59,76,93,110,127].map(x=>'<circle cx="'+x+'" cy="49" r="6.6" fill="#314251" stroke="#7996aa" stroke-width="2"/><circle cx="'+x+'" cy="49" r="2" fill="#e6bb71"/>').join('')+
     '<path d="M6 21h52v5H6zM76 19v-7h17v7Z" fill="#a2bbca"/><path d="M4 19h12v9H4z" fill="#71899e"/>'+
     '<path d="M52 31l5-12 36-2 14 4 9 11H52ZM18 42l18-11h96l15 11H18Z" fill="'+colour+'" stroke="#b4dbed" stroke-width="1.6"/>'+
     '<path d="m75 21 14-1 7 7H75Z" fill="#1a313e"/><path d="M31 39h13m63 0h27" stroke="#ffdb8c" stroke-width="3"/>'+
     '<path d="M49 39h10m4 0h10m4 0h10m4 0h10" stroke="#132536" stroke-width="4"/></g></svg>';
   if(s.flight==='heli')return svg+
     '<g stroke-linejoin="round"><path d="M47 51v9h46l5-4M81 51v9" stroke="#c3d7e2" stroke-width="3"/>'+
     '<path d="m91 36 48 1 4-17h7l1 23-62 5z" fill="#659080" stroke="#a5beac"/>'+
     '<path d="M62 24V12h5v12M12 12l42-2h73l-9 3-52 1z" fill="#d1e4de"/>'+
     '<path d="M12 45 29 32l22-8 37 2 16 16-12 9-49 3-32-3z" fill="'+colour+'" stroke="#9dd6c1"/>'+
     '<path d="m24 39 9-7 18-5v13H24zm31-12h15l5 13H55z" fill="#143349" stroke="#87d6fe"/>'+
     '<path d="M36 46h15m30-15v15m-5-13h13m51 9 12-12m-1 14-11-16" stroke="#ffe592" stroke-width="2.6"/>'+
     '<circle cx="146" cy="36" r="3.5" fill="#d1e4de"/></g></svg>';
   if(s.flight==='jet')return svg+
     '<path d="m65 39 35-25h16l-11 26 17-2 14-18h9l-2 22 14 3-3 6-97 1Z" fill="#617b94" stroke="#adc8d8"/>'+
     '<path d="m8 48 40-12 18-1 20 5h54l7 10-28 4H52Z" fill="'+colour+'" stroke="#dff7f8"/>'+
     '<path d="m46 36 11-7 12 1 14 9-31-1z" fill="#173950" stroke="#96deff" stroke-width="2"/>'+
     '<path d="m63 47 62-1 12 8-48 4z" fill="#3c536c"/><path d="m135 29 7-7m-4 10 4-4" stroke="#ffdb72" stroke-width="3"/>'+
     '<path d="m145 44 15 4-15 2" fill="#fb9e58"/></svg>';
   if(s.flight==='dragon')return svg+
     '<g stroke-linejoin="round"><path d="M62 38 70 6l26 7 26 23-24-9 6 13-18-9-4 16Z" fill="#b94332" stroke="#ffb160" stroke-width="2"/>'+
     '<path d="M59 42q27-8 49 4t39-13l-4-6 12-6q0 45-46 34L87 53l10 9H87L73 52l-15-2-6 12H39l10-14L33 35l-7 3-16-6 5-6 13-3 12-13-1 11 14-2-10 9Z" fill="#ce5236" stroke="#ff9659" stroke-width="2"/>'+
     '<path d="m62 43 9-35 12 23m-12-22 28 20m-76 7 13-3 18 12 15 3" stroke="#ffd589" stroke-width="2"/>'+
     '<path d="M13 29 6 24l4 6-7 5 13-3Z" fill="#ffad3a"/><path d="m24 26 8 2-5 3Z" fill="#fef0a2"/></g></svg>';
   if([22,23,32,33].includes(s.style)){
     svg+='<path d="M16 44h36l-6-21h10l11 15h20l9-15 4 2-6 14h37l15 13H9Z" fill="#122234" stroke="#95b2be" stroke-width="1.6"/>'+
       '<path d="M14 35h32l12 7H85l22-10 40 13v9H15Z" fill="'+colour+'" stroke="#a4c0d8"/>'+
       '<path d="M20 41h23l10 9h41l12-11 29 4-30 2-6 9H16Z" fill="#051529" opacity=".66"/>'+
       '<path d="M68 40l-8-10h14l12 6 11-8" stroke="#f1f8fe" stroke-linecap="round" stroke-width="3" fill="none"/>'+
       '<path d="M57 30q-3-13 10-14t13 13v3H59Z" fill="#f3f4f6"/><path d="M67 22h13v6H67Z" fill="#0a3a57"/>'+
       (s.style===22?'<path d="M8 16h26v7H8Zm11 5h5v16h-5Zm124 21h15v12h-15z" fill="'+colour+'"/>':
        '<path d="M17 42h-7q-6 0-6 6v6h156v-6q0-6-9-6" stroke="#aac0d1" fill="none" stroke-width="3"/>')+
       '<path d="M58 46h7l-4 6h-7zm10 0h3l-4 6h-3z" fill="#e5f2f9"/>'
   }else if(s.style===35){
     svg+='<path d="M8 50L11 17Q12 10 21 10H98Q104 10 109 15L129 33L149 36L156 43V54H7Z" fill="'+colour+'" stroke="#e2e8ea"/>'+
       '<path d="M15 16H44V31H14ZM48 16H77V31H48ZM81 16H101L121 32H81Z" fill="#193445"/>'+
       '<path d="M10 46H148M80 33V51M40 33V43" fill="none" stroke="#263a46" opacity=".65"/>'+
       '<path d="M50 36H58M84 36H92M117 32h8" stroke="#14252d" stroke-width="3"/>'+
       '<path d="M8 28H14V41H8Z" fill="#f45133"/><path d="M136 36L152 38L155 43L142 42Z" fill="#fff6cf"/>'+
       '<path d="M47 54H114M8 52H14M149 52H157" stroke="#33424b" stroke-width="4"/>'
   }else if(kind===1){
     svg+='<path d="M41 49L64 24H110L87 49H41L81 50L61 18H46M122 49L105 13H94" fill="none" stroke="'+colour+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/>';
     if(s.style!==15)svg+='<path d="M31 35Q42 23 68 24L94 18L108 22L88 45H67L58 33Z" fill="'+colour+'"/>';
   }else{
     const roof=kind===3?13:kind===4?25:18,back=kind===3?31:kind===4?68:52;
     svg+='<path d="M10 43L13 31L26 29L'+back+' '+roof+'Q75 '+(roof-4)+' 93 '+roof+'L121 31L146 35L155 44V54H7V45Z" fill="'+colour+'" stroke="#f0faff" stroke-width=".65"/>'+
       '<path d="M36 30L'+(back+3)+' '+(roof+2)+'L77 '+(roof+1)+'L76 30ZM81 30V'+(roof+1)+'L92 '+(roof+2)+'L113 30Z" fill="#102232"/>'+
       '<path d="M45 34H120M82 34V50M55 50H106" stroke="#102232" opacity=".55"/>'+
       '<path d="M8 50H154V54H8Z" fill="#142232"/><path d="M141 38L152 40L154 44L144 43Z" fill="#fff9d9"/><path d="M13 34H22L19 38H12Z" fill="#ed6542"/>';
   }
   for(const x of [cx,164-cx])svg+='<circle cx="'+x+'" cy="50" r="'+rx+'" fill="#16212e" stroke="#0f141e" stroke-width="2"/><circle cx="'+x+'" cy="50" r="'+(rx-4)+'" fill="#8297ac"/><circle cx="'+x+'" cy="50" r="4" fill="#304354"/>';
   return svg+'</svg>'
 }
 function banner(s){
   return '<div class="mn-banner">'+artwork(s,true)+carName(s)+tip(badge(s))+'</div>'
 }
 function page(title,content,action){
   const shell=Online.phone(title,'<div class="mn-app">'+content+'<div class="mn-issue" role="status"></div></div>');
   body=shell.querySelector('.mn-app');
   body.onclick=e=>{
     const b=e.target.closest('[data-mn]');
     if(!b||b.disabled||pending||downed())return;
     const cmd=b.dataset.mn,id=+b.dataset.ref;
     if(cmd==='pin')return navigate(sites[id]);
     if(cmd==='map')return map(b.dataset.ref!=='services');
     if(cmd==='shop')return showShop();
     if(cmd==='current')return showCurrent();
     if(cmd==='garage')return showGarage();
     if(cmd==='workshop')return visitShop(id);
     if(cmd==='services')return showService();
     if(cmd==='cancel'){send('cancel');Online.close();note('已取消，未扣款');return}
     if(cmd==='skip')return confirmSkip();
     action?.(cmd,id)
   }
 }
 const orderBalance=price=>(Online.me||Online.solo).cash<price?tip('还差 '+money(price-(Online.me||Online.solo).cash)+'，可通过比赛和打怪攒钱。'):item('交易后余额',money((Online.me||Online.solo).cash-price));
 const skipNote=()=>(Online.me||Online.solo).cash<skipFee?'余额不足，可以继续乘坐。':'同车乘客将一起到达，不再向乘客收费。';
 function walletChanged(){
   if(typeof Roadside!=='undefined')Roadside.refresh();
   // Keep the existing page, scroll position, focus and pending transaction.
   if(!Online.page||!body?.isConnected)return;
   const cash=(Online.me||Online.solo).cash;
   ItemPrice.refresh(body,cash,money);
   for(const b of body.querySelectorAll('button[data-charge]')){
     const price=+b.dataset.charge,poor=cash<price,op=b.dataset.mn;
     let locked=false;
     if(op==='order'){
       const record=garage[+b.dataset.ref];
       locked=blocked()||!!record&&!record.hp;
       body.querySelector('[data-order-balance]').innerHTML=orderBalance(price)
     }else if(op==='book')b.querySelector('[data-tier-label]').textContent=poor?' · 余额不足':' · 叫车';
     else if(op==='pay')body.querySelector('[data-skip-note]').textContent=skipNote();
     else if(op==='rescue')locked=!!mine()?.data.coasting||!vehicle||abs(vehicle.sp)>1.6;
     b.disabled=poor||locked
   }
   const warning=body.querySelector('[data-rates-note]');
   if(warning)warning.hidden=!body.querySelector('button[data-charge]:disabled')
   const issue=body.querySelector('.mn-issue[data-funds]');
   if(issue&&+issue.dataset.funds!==cash){issue.textContent='';delete issue.dataset.funds}
 }
 function showIssue(text){
   if(Online.page&&body?.isConnected){
     const box=body.querySelector('.mn-issue');box.textContent=text;
     if(text.includes('余额不足'))box.dataset.funds=(Online.me||Online.solo).cash;
     else delete box.dataset.funds;
     box.scrollIntoView({block:'nearest'})
   }
 }
 function open(app){
   if(!Online.active&&(!Online.solo||!Solo.prepare())||!ready){note('车辆服务正在连接');return}
   if(downed()){note('复活后再使用车辆服务');return}
   if(busy()){note('活动结束后再使用车辆服务');return}
   if(app==='shop'){picker=0;showShop()}
   if(app==='garage'){if(mine()?.c===vehicle&&vehicle)showCurrent();else showGarage()}
   if(app==='service')showService();
   if(app==='driver')DriverDesk.open();
   if(app==='taxi')showTaxi()
 }
 function carTabs(shop){
   return '<div class="ios-tabs mn-tabs" role="group" aria-label="我的载具">'+btn('current','当前载具',shop===null)+
     btn('garage','已拥有的车',shop===false)+btn('shop','可购买的车',shop===true)+'</div>'
 }
 function showCurrent(){
   const d=mine()?.data,s=d&&catalog.get(d.style);
   let html=carTabs(null)+account();
   if(!s||!vehicle)return page('我的载具',html+tip('当前没有乘坐载具。先上车，即可查看车况与服务。')+btn('garage','查看我的车'),()=>{});
   const own=d.owner===self(),driver=rideInfo.seat===0;
   html+=banner({...s,color:d.color})+card(item(driver?'正在驾驶':'正在乘坐',own?'自有车辆':d.cab?'乘客行程':'街区车辆')+status(s,d));
   if(d.valet)html+=card(Valet.hint(d)+tip('师傅接手后支付 '+money(d.valet.fee)+'，下车取消接驾。'));
   else if(d.cab?.valet)html+=card(item(d.cab.escort?'电动车随行':'代驾途中',safe(d.cab.name))+item('剩余',StreetNav.metres(d.cab.remaining))+
      btn('skip','跳过行驶过程　+'+quote(skipFee)));
   else if(driver){
     if(s.fixedSpec)html+=tip('该车型不支持改装');
     else if(!s.flight){
       const site=sites.filter(a=>a.kind==='shop').sort(nearby)[0];
       html+=Valet.actions(d,s,site);
       if(!own)html+=tip(d.weekend?'活动借用车辆不能改装。':d.owner!=null?'这辆车由其他车主保管。':'临时车可以改装，不能存入车库，下线后可能丢失。');
       if(site)html+=btn('pin','导航改装店 · '+site.name+'　'+StreetNav.metres(blip(actor(),site)),false,site.id);
     }
     html+=Roadside.phone(d);
     if(!s.flight){
       const wash=sites.filter(a=>a.kind==='wash').sort(nearby)[0];
       if(wash)html+=btn('pin','导航洗车店 · '+wash.name+'　'+StreetNav.metres(blip(actor(),wash)),false,wash.id);
       html+=btn('services',Online.active?'道路救援与服务点':'车辆养护与服务点')
     }
     if(own)html+=btn('rates','上门养护',false,d.style)
   }
   if(Online.solo&&!Online.active)html+=tip('单人车库仅在本局保留。');
   page('我的载具',html,(cmd,id)=>{
     if(cmd==='valetPlan')return Valet.call(d,sites[id]);
     if(cmd==='atShop')return wait('workshop',{style:d.style,id:d.id,site:id});
     if(cmd==='rates')rates(s,null);
     if(cmd==='rescue')Roadside.call(+body.querySelector('[data-mn="rescue"]').dataset.charge)
   })
 }
 function showShop(){
   const choices=['全部','两轮','轿车','多用途','跑车'];if(Online.active)choices.push('飞行');
   let html=carTabs(true)+account()+'<div class="mn-tags">'+choices.map((name,i)=>btn('pick',name,picker===i,i)).join('')+'</div>';
   html+=tip(picker===5?'请在户外空地召唤。首次免费，之后每次 ¥150。':'首次送车已包含。购买后可在已拥有的车里呼叫和养护。');
   let count=0;
   for(const spec of catalog.values()){
     if(!spec.price||garage[spec.style]||picker&&band(spec)!==picker)continue;
     count++;
     html+='<button data-mn="inspect" data-ref="'+spec.style+'" class="mn-choice" data-grade="'+carGrade(spec)+'" style="--item-tint:'+ItemGrade.hud(carGrade(spec))+'">'+artwork(spec)+
       '<span>'+carName(spec)+'<small>'+power(spec)+' · '+spec.seats+' 座</small><b>'+quote(spec.price)+'</b></span></button>'
   }
   if(!count)html+=card('这一栏没有待购车型');
   page('我的载具',html,(cmd,id)=>{
     if(cmd==='pick'){picker=id;showShop()}
     if(cmd==='inspect')inspect(id)
   })
 }
 function inspect(style){
   const s=catalog.get(style),record=garage[style];
   if(orbOwned.has(style))return page('我的载具',banner({...s,color:record?.color??s.color})+
     tip(orbStoredText()),()=>{});
   const price=record?s.delivery:s.price;
   const air=!!s.flight;
   let html=banner(record?{...s,color:activeRecord(style).color??s.color}:s)+card(account()+(record?status(s,activeRecord(style)):'')+
     item(record?air?'召唤费':'送车费':'购入价',quote(price))+(record?'':item(air?'首次召唤':'首次送车','已包含'))+
     '<div data-order-balance>'+orderBalance(price)+'</div>');
   if(air)html+=tip(({heli:'垂直起飞，松开前进键可悬停。',jet:'向前滑跑起飞，也可直接按上升键跃升。',dragon:'振翅升空，向前俯冲可滑翔。'})[s.flight]+'需在开阔处召唤，仅限本人使用。');
   if(blocked())html+=tip(air?'请先下车，再到户外空地召唤。':'请下车并站在路边接车。');
   html+=btn('order',air?(record?'确认召唤':'确认购买并召唤'):(record?'确认送车':'确认购买并送车'),true,style,blocked()||!!record&&!record.hp,price);
   if(style===35)html+=tip('前两排共四座 · 五挡后驱 · 50 L');
   if(style===11)html+=tip(window.parkLanguage?.en?'Release the pedals and steer left or right to pivot on the spot.':
     '松开油门和刹车，'+(touchUI?'左右滑动方向盘':'按 A / D 或左右推摇杆')+'，双履带反向驱动，原地转向。');
   if(record)html+=btn('rates',air?'上门养护':'上门维修与补能',false,style);
   html+=btn(record?'garage':'shop',record?'返回车库':'返回车型列表');
   page(air?titleOf(s):record?'我的爱车':'确认购车',html,cmd=>{
     if(cmd==='rates')return rates(s,null);
     if(cmd==='order'){
       const point=pickup(s.style);
       if(!point)return showIssue(air?'附近没有足够的起飞空间。请到广场或空旷路面再试，未扣款。':'附近没有可停车的位置，请到开阔路面再试。');
       wait(record?'deliver':'buy',{...point,style})
     }
   })
 }
 function activeRecord(style){
   return [...fleet.values()].find(s=>s.data.owner===self()&&s.data.style===style)?.data||garage[style]
 }
 function showGarage(){
   let html=carTabs(false)+account(),n=0;
   if(Online.solo&&!Online.active)html+=tip('单人车库仅在本局保留。');
   for(const s of catalog.values()){
     const o=activeRecord(s.style);if(!o)continue;
     n++;
     if(orbOwned.has(s.style)){
       html+=card('<div class="mn-preview">'+artwork({...s,color:o.color??s.color})+carName(s)+'</div>'+
         status(s,o)+tip(orbStoredText()));
       continue
     }
     html+=card('<div class="mn-preview">'+artwork({...s,color:o.color??s.color})+carName(s)+'</div>'+
       status(s,o)+'<div class="mn-two">'+btn('inspect',(s.flight?'召唤 ':'呼叫送车 ')+quote(s.delivery),true,s.style)+btn('rates',s.flight?'养护':'送修 / 补能',false,s.style)+'</div>'+
       (s.flight||s.fixedSpec?'':btn('workshop',o.mods&&Object.keys(o.mods).length?'改装 · 已安装 '+Object.keys(o.mods).length+' 项':'改装',false,s.style)))
   }
   if(!n)html+=card('<strong>车库还没有车</strong>'+tip('先在街上接管车辆也能出发。攒够 ¥699，就可以拥有第一辆单车。'));
   html+=btn('shop','逛逛天府车行',!n)+tip('车况和剩余能源会保留。叫新车时，之前停放的私家车会送回车库。');
   page('我的载具',html,(cmd,id)=>{
     if(cmd==='rates')rates(catalog.get(id),null);
     if(cmd==='inspect')inspect(id)
   })
 }
 function rates(spec,site){
   wait('rates',{style:spec.style,site:site?.id??null})
 }
 function showRates(m){
   if(m.kind==='wash')return Atelier.wash(m);
   const s=catalog.get(m.style),site=sites[m.site];
   let html=banner({...s,color:activeRecord(s.style)?.color??s.color})+card(account()+status(s,m));
   if(site?.kind==='shop'&&Valet.available(mine()?.data)&&!s.flight&&!s.fixedSpec&&m.hp)
      html+=btn('bay','进入改装店',true);
   const service=m.kind==='charge'?'充电':'加油';
   if(!site)html+=tip(s.flight?'按损伤计费，最高 ¥5,000。飞行不消耗燃油。':'上门维修按车价和损伤计费，最高 ¥5,000。上门补能含 ¥35 跑腿费。');
   if(m.repair)html+=btn('repair','修复全部损伤　'+quote(m.repair),true,'',false,m.repair);
   else html+=tip(s.flight?'状态良好，随时可以起飞。':'车况完好，无需维修。');
   if(m.fill)html+=btn('fill',service+'至 100%　'+quote(m.fill),true,'',false,m.fill);
   if(m.top)html+=btn('top',service+' 25%　'+quote(m.top),false,'',false,m.top);
   if(s.range&&!m.fill&&m.fuel<100)html+=tip('此处无法补充对应能源，可在服务地图查找。');
   html+='<div class="onNote mn-note" data-rates-note'+([m.repair,m.fill,m.top].some(n=>n>(Online.me||Online.solo).cash)?'':' hidden')+'>余额不足的选项暂不可用。</div>';
   html+=btn(site?'services':'garage',site?'其他服务点':'返回车库');
   page(site?siteName(site):'上门养护',html,action=>{
     if(action==='bay')return wait('workshop',{style:m.style,id:m.id,site:m.site});
     if(['repair','fill','top'].includes(action))
       wait('service',{site:m.site,id:m.id,action,style:m.style,price:m[action]})
   })
 }
 function showService(){
   const car=mine(),spot=closest(),spec=car&&catalog.get(car.data.style);
   let html=account();
   if(car)html+=card(carName(spec)+status(spec,car.data));
   if(car)html+=Roadside.phone(car.data);
   if(spot&&spot.kind!=='dealer'&&car&&!rideInfo.seat)html+=btn('near','到店养护 · '+siteName(spot),true);
   if(car?.data.owner===self())html+=btn('door','呼叫上门养护');
   html+=tip(spec?.fixedSpec?'该车型不支持改装':'点服务点开启路线。停稳后在车内办理。临时车改装后下线可能丢失。');
   for(const k of ['fuel','charge','shop','wash','dealer']){
     const list=sites.filter(o=>o.kind===k).sort(nearby);
     if(list.length)html+=card('<strong>'+AtlasPlaces.label(k)+'</strong>'+list.slice(0,2).map(routeTo).join(''))
   }
   html+=btn('map','打开完整服务地图',false,'services');
   page('道路救援',html,cmd=>{
     if(cmd==='rescue')Roadside.call(+body.querySelector('[data-mn="rescue"]').dataset.charge);
     if(cmd==='near')rates(spec,spot);
     if(cmd==='door')rates(spec,null)
   })
 }
 function showTaxi(){
   const taxi=booked();
   if(mine()?.data.valet||taxi?.data.cab?.valet)return showCurrent();
   let html=account();
   const active=changingTaxi();
   if(active){
     const current=taxi?.data;
     const title=current&&!current.cab.street?taxiKinds[active.tier].name:'乘客行程';
     html+=card((current?artwork(catalog.get(current.style),true):'')+item(title,safe(active.name))+
       item('已付车费',active.free?'单机免费':money(active.fee))+item('剩余路程',StreetNav.metres(active.left)));
     if(!active.free)html+=tip('按已行驶里程和新路线计价，确认后多退少补。');
     html+=btn('map','在地图上改终点',true);
     if(current)html+=btn('skip','跳过行驶过程　+'+quote(skipFee));
     else html+=btn('backRide','返回行程');
     return page('蓉城打车',html,()=>Online.close())
   }
   if(taxi?.data.cab.street){
     return page('蓉城打车',html+tip('正在乘坐街边车辆，下车后可预约下一段行程。')+
       btn('backRide','返回行程',true),()=>Online.close())
   }
   if(taxi){
     const v=taxi.data.cab;
     html+=card(artwork(catalog.get(taxi.data.style),true)+item(taxiKinds[v.tier].name,safe(v.name))+
       item(v.paid?'已付车费':'上车支付',v.paid?money(v.fee):quote(v.fee))+item(v.paid?'剩余路程':'距接客点',StreetNav.metres(v.paid?v.remaining:blip(actor(),taxi.data))));
     if(v.paid)html+=btn('skip','跳过行驶过程　+'+quote(skipFee),true);
     else html+=btn('find','看向接我的车',true)+btn('cancel','取消订单 · 免费')
   }else{
     html+=card('<strong>想去哪儿？</strong>'+tip('在地图点选地点或任意空地，按道路里程预估车费。上车后可以额外付费跳过行程。'));
     const seated=!!(vehicle&&!vehicle.rig&&!busy()&&rideInfo?.seat===0&&!vehicle.motorRemote);
     const unavailable=blocked()&&!seated;
     if(unavailable)html+=tip('先下车，再预约下一段行程。');
     if(seated)html+=tip(window.parkLanguage.en?'Stop to book a driver. If range is low, park here and take a taxi.':
       '停稳后选点可预约代驾。续航不足时，原车停在这里，换乘出租车。');
     html+=btn('map','在地图上选终点',true,'',unavailable);
     const current=getMapPin();
     if(current)html+=btn('pinTaxi','去 '+safe(current.short),false,'',unavailable);
     for(const [i,tier] of taxiKinds.entries())html+='<div class="mn-preview">'+artwork(catalog.get(tier.style))+
       '<span><strong>'+tier.name+'　'+money(tier.base)+' 起</strong>'+tip(['日常出行','安静舒适','长轴礼宾'][i]+' · '+safe(titleOf(catalog.get(tier.style))))+'</span></div>'
   }
   page('蓉城打车',html,cmd=>{
     if(cmd==='find'){Online.close();focusRide(taxi)}
     if(cmd==='pinTaxi'){
       Online.close();
       if(vehicle)return openAtlas(pin,false,false,true);
       destination(BossAtlas.taxi(getMapPin()))
     }
   })
 }
 function showFares(m){
   const eta=m.eta<60?m.eta+' 秒':Math.ceil(m.eta/60)+' 分钟';
   let html=account()+card('<strong>'+safe(m.name)+'</strong>'+item('路程',StreetNav.metres(m.distance)+' · 约 '+eta)+
     (requestedStop?.walk>=16?item('下车后步行','约 '+StreetNav.metres(requestedStop.walk)):'')+
     tip('上车时一次扣款，沿途不加价。跳过行驶过程另付 '+quote(skipFee)+'。'+
       (m.eta>540?'长途请保持页面在前台，实际行车期间最多延长 30 分钟。':'')));
   for(const [i,tier] of taxiKinds.entries()){
     const lacks=(Online.me||Online.solo).cash<m.fares[i];
     html+='<button data-mn="book" data-ref="'+i+'" data-charge="'+m.fares[i]+'" class="mn-choice"'+(lacks?' disabled':'')+'>'+artwork(catalog.get(tier.style))+
       '<span><strong>'+tier.name+'</strong><small>'+safe(titleOf(catalog.get(tier.style)))+'</small><b>'+quote(m.fares[i])+'<span data-tier-label>'+(lacks?' · 余额不足':' · 叫车')+'</span></b></span></button>'
   }
   html+=btn('map','重新选点');
   page('选择车型',html,(cmd,id)=>{if(cmd==='book')wait('book',{tier:id,token:m.token})})
 }
 function offerDriver(c){
   const v=fleet.get(c.motorId).data.cab;
   page('驾驶席',card('<strong>你站在司机门边</strong>'+tip('坐车将按订单送你前往 '+safe(v.name)+'。抢车将取消本次行程，不扣车费。'))+
     btn('sit','坐车　'+quote(v.fee),true,'',false,v.fee)+btn('take','抢车'),cmd=>{
       Online.close();wait('board',{id:c.motorId,driver:cmd==='take'})
     });
   return true
 }
 function confirmSkip(){
   const cab=booked()?.data.cab;
   if(!cab?.paid)return;
   page('跳过行驶过程',card('<strong>'+safe(cab.name)+'</strong>'+account()+item('额外支付',quote(skipFee))+
     tip('<span data-skip-note>'+skipNote()+'</span>'))+
     btn('pay','确认跳过',true,'',false,skipFee)+btn('resume','继续乘车'),cmd=>{
       if(cmd==='pay')wait('skip');
       else Online.close()
     })
 }
 function stylePhone(){
   const css=document.createElement('style');
   css.textContent=`
    .mn-app{display:grid;gap:9px;text-align:left;color:#ecf3fb;line-height:1.4;min-width:0}
    .mn-app .mn-tabs{grid-template-columns:repeat(3,minmax(0,1fr))}
    #sheet .mn-app .mn-tabs button{padding:7px 2px;white-space:normal;font-size:12px}
    .mn-app .mn-card{display:grid;gap:7px;padding:12px;min-width:0}
    .mn-app .mn-note{font-size:12px;line-height:1.55;color:#b0c1d4}
    .mn-app .mn-btn{white-space:normal;line-height:1.38;min-height:40px;text-align:center;padding:9px 8px;width:100%}
    .mn-app .mn-btn:disabled,.mn-choice:disabled{opacity:.5;cursor:not-allowed}
    #sheet .mn-app button[data-charge]:disabled{opacity:1;color:#9badc0;background:#203347;border-color:#415669}
    .mn-app .mn-choice:disabled :is(svg,strong,small){opacity:.66}
    .mn-app .mn-choice:disabled [data-tier-label]{color:#bccbd9}
    .mn-item{display:flex;gap:9px;justify-content:space-between;font-size:13px;align-items:baseline}
    .mn-item span{color:#b8c9dc}
    .mn-item strong,.mn-choice b{font-variant-numeric:tabular-nums;color:#8cf5d6}
    .mn-app>.mn-item{padding:4px 2px}
    .mn-app>.mn-item strong{font-size:17px}
    .mn-bars,.mn-two{display:flex;gap:11px}
    .mn-bars>*,.mn-two>*{flex:1 1 0;min-width:0}
    .mn-meter i{display:block;background:#1d344b;height:5px;border-radius:8px;overflow:hidden;margin:4px 0 3px}
    .mn-meter b{background:#56ddbc;display:block;height:100%}
    .mn-low b{background:#ffac76}.mn-low strong,.mn-alert{color:#ffb380}
    .mn-tags{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) minmax(0,1.43fr) repeat(2,minmax(0,1fr));gap:3px}
    html:lang(en) .mn-tags{grid-template-columns:repeat(3,minmax(0,1fr))}
    .mn-tags button.mn-btn{padding:5px 1px;font-size:12px;min-height:32px;min-width:0;border-radius:10px}
    #onContent svg.mn-car{display:block;width:40%;height:auto;max-width:118px;flex-shrink:0;overflow:visible;stroke:none;fill:none}
    .mn-preview,.mn-choice{display:flex;align-items:center;gap:13px;text-align:left;min-width:0}
    .mn-choice{border-radius:15px;border:1px solid #88accc3b;padding:10px;background:linear-gradient(135deg,#213d53,#14263b);color:inherit;font-size:14px;line-height:1.42;width:100%;white-space:normal}
    .mn-choice:hover,.mn-choice:focus-visible{border-color:#62e6c3;background:linear-gradient(120deg,#23495d,#193347)}
    .mn-choice>span{min-width:0;display:grid;gap:2px}
    .mn-choice small{font-size:11px;font-weight:500;color:#acbfd4}
    .mn-banner{text-align:center;font-size:17px;border:1px solid #7cb5e733;border-radius:16px;padding:7px 12px 12px;background:radial-gradient(ellipse 160px 80px at 50% 40%,#385e78,transparent),#10253a}
    #onContent svg.mn-car.mn-full{width:76%;max-width:198px;margin:auto}
    .mn-issue{font-size:12px;color:#ffcb99;background:#ffc36b15;border-radius:9px;padding:9px}
    .mn-issue:empty{display:none}
    .onStreet:has(#mn-dash:not([hidden])) #promptBar{visibility:hidden}
    #mn-dash:not([hidden]){display:flex;align-items:center;gap:8px;position:fixed;left:55%;bottom:calc(88px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#071728da;box-shadow:0 4px 18px #06132347;backdrop-filter:blur(7px);border:1px solid #87b2ce47;border-radius:16px;z-index:34;color:#f1f7ff;max-width:min(41vw,500px);padding:7px 11px;pointer-events:none;font-size:13px;font-weight:600;text-shadow:0 1px 2px #10161e}
    #mn-dash .mn-btn{min-height:30px;padding:6px 12px;pointer-events:auto;white-space:nowrap;font-size:12px;color:#d8fff5;border:1px solid #83efce4f;border-radius:9px;background:#26726888}
    #mn-dash .mn-btn:hover{background:#307f73}
    #mn-dash>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #mn-dash .mn-alert{font-weight:700}
    @media(min-width:701px) and (max-width:1020px){
      #mn-dash:not([hidden]){font-size:11px;padding:6px 9px}
    }
    @media(max-width:700px),(max-height:530px){
      #mn-dash:not([hidden]){left:50%;max-width:88vw;bottom:calc(76px + env(safe-area-inset-bottom));font-size:11px;padding:6px 9px}
    }
    @media(max-width:470px) and (orientation:portrait){
      #mn-dash:not([hidden]){bottom:calc(193px + env(safe-area-inset-bottom));width:clamp(122px,calc(100vw - 244px),225px);max-width:none;flex-direction:column;gap:4px;padding:7px;border-radius:13px}
      #mn-dash>span{max-width:100%;text-align:center;line-height:1.45;white-space:normal;overflow-wrap:anywhere}
      #mn-dash .mn-btn{min-height:36px;width:100%;padding:5px 2px;max-width:100%;overflow:hidden;text-overflow:ellipsis}
    }
    #mn-dash:not([hidden]):has(>button[data-mn="skip"]){left:50%;width:max-content;max-width:88vw}
    /* Clear the raised desktop inventory (72px base, 61px slots and 12px frame). */
    body:has(#battle:not(.handheld)) :is(#mn-dash:not([hidden]):has(>button[data-mn="skip"]),#streetRide:not([hidden])[data-mode=local]){
      bottom:calc(155px + env(safe-area-inset-bottom))
    }
    #mn-dash:not([hidden])>button[data-mn="skip"],#streetRide:not([hidden])>button[data-curb="skip"]{
      position:absolute;bottom:calc(100% + 10px);left:50%;transform:translateX(-50%);
      display:flex;align-items:center;justify-content:center;gap:7px;
      min-height:48px;width:max-content;max-width:92vw;padding:8px 18px;border-radius:15px;
      background:linear-gradient(#ffe19a,#ffbc50);color:#15273c;border:2px solid #fff1c0;
      font:850 17px/1.3 system-ui;white-space:nowrap;text-shadow:none;cursor:pointer;
      box-shadow:0 3px 0 #995f26,0 6px 15px #0615286b;pointer-events:auto;touch-action:manipulation
    }
    #mn-dash button[data-mn="skip"] kbd,#streetRide button[data-curb="skip"] kbd{
      display:grid;place-items:center;color:#fff6de;background:#192f47;border-radius:7px;
      font:900 17px/1 system-ui;height:28px;min-width:28px;box-shadow:0 2px 0 #fff5
    }
    #mn-dash button[data-mn="skip"]:hover,#streetRide button[data-curb="skip"]:hover{filter:brightness(1.08)}
    #mn-dash button[data-mn="skip"] [data-cost-state=ok],#streetRide button[data-curb="skip"] [data-cost-state=ok]{color:#074a34}
    #mn-dash button[data-mn="skip"] [data-cost-state=low],#streetRide button[data-curb="skip"] [data-cost-state=low]{color:#7e1724}
    #mn-dash button[data-mn="skip"]:active,#streetRide button[data-curb="skip"]:active{filter:brightness(.93)}
    body:has(#streetRide[data-mode="confirm"]:not([hidden])) #mn-dash{visibility:hidden}
   `;
   document.head.append(css)
 }
