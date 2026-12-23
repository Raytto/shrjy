 // Phone booking & drive-in use one authoritative quote. Edits stay on the
 // stand until the server approves the entire order and broadcasts the car.
 function visitShop(style){
   const spec=catalog.get(style),shop=sites.filter(o=>o.kind==='shop').sort(nearby)[0],current=activeRecord(style);
   if(spec?.fixedSpec)return showIssue('该车型不支持改装');
   if(!shop||!spec||!current||spec.flight)return showIssue('该载具暂时无法进店');
   const driving=mine()?.data,local=driving?.owner===self()&&driving.style===style&&closest()?.kind==='shop';
   const where=local?closest():shop;
   const text=local?'停好车了，进店看看配件。':'你和这辆车会一起到店。预览免费，确认安装后才扣款。';
   let html=banner({...spec,color:current.color??spec.color})+card(
     item('改装店',safe(where.name))+item('距离',StreetNav.metres(blip(actor(),where)))+tip(text));
   if(!current.hp)html+=tip('车辆已损坏，请先在车库选择送修。');
   html+=btn('visit',local?'进入改装店':'前往最近的改装店',true,'',!current.hp);
   if(!local)html+=btn('pin','标记路线，自己开过去',false,where.id);
   html+=btn('garage','返回车库');
   page('车辆改装',html,cmd=>{
     if(cmd==='visit')wait('workshop',{style,id:local?driving.id:null,site:local?where.id:null})
   })
 }
 const Atelier=(()=>{
   const categories=[
      ['外观','paint','stripe','wing'],['动力','engine','exhaust','spring'],['车轮','rim','rubber'],
      ['制动','brakes','bias'],['维修','repair'],['车体','wide','front','rear']
   ];
   const options={
     paint:['喷漆','原车漆','云母白','炭黑','雾银','石榴红','琥珀黄','锦江青','夜航蓝','藤紫','藕粉','青苔绿','柿橙'],
     stripe:['贴花','素车','象牙白双线','墨黑双线','金色冲刺','青白竞速'],
     wing:['尾翼','原车','短尾唇','街道尾翼','赛道高翼'],
     wide:['宽体','原车','街道轮眉','宽体套件'],
     front:['前保险杠','原车','运动前唇','竞技前杠'],
     rear:['后保险杠','原车','扰流后杠','扩散后杠'],
     exhaust:['排气','原厂排气','静音单出','运动双出','高流量四出'],
     engine:['动力调校','原厂','一阶响应','二阶运动','三阶性能'],
     spring:['悬挂','原厂悬挂','运动 · 降低 32 mm','低趴 · 降低 59 mm'],
     rim:['轮毂','原车轮毂','轻量轮毂','锻造轮毂','复古轮毂','竞技轮毂'],
     rubber:['轮胎','原厂胎','公路胎','雨地胎','半热熔胎','全地形胎'],
     brakes:['刹车套件','原厂制动','街道套件','运动套件','赛道套件'],
     bias:['前后刹车分配','原厂分配','前 55% · 后 45%','前 60% · 后 40%','前 70% · 后 30%','前 75% · 后 25%'],
     repair:['车况','暂不维修','修复全部损伤']
   };
   const explain={
     paint:'转动车身，看看漆面在灯光下的变化。',stripe:'贴花贴合车身，保留已选的车漆。',wing:'按 100 km/h 显示后轮下压力。尾翼也会增大风阻。',
     wide:'加宽轮眉和胎面，过弯抓地更强，风阻略增。',front:'前唇增加前轴下压力，高速入弯更稳。',rear:'尾部扩散器增加后轴下压力，改善高速循迹。',
     engine:'动力影响加速，极速还受空气阻力影响。',spring:'降低重心，减少过弯时的侧倾。',
     rim:'转动惯量越低，车轮加减速响应越快。',brakes:'提升制动力。轮胎的抓地力决定实际刹停距离。',
     bias:'前轮比重越大，重刹时越稳。偏向后轮时，车尾更容易滑动。',repair:'只修复损伤，保留当前油量或电量。'
   };
   const soundNotes=['原厂 · 均衡，保留原车声线','轻声 · 柔和低频，收敛高转音量','中响 · 低沉饱满，加速时更有脉冲感','响亮 · 高频明亮，高转有颗粒感'];
   const tyres=['保持出厂的抓地表现。','干湿路面都略有提升。','雨天更稳，干地抓地略有降低。','干地抓地更强，湿滑路面要当心。','碎石和泥地表现更好，铺装干路抓地略低。'];
   let offer=null,draft=null,repair=false,group=0,slot='paint',busyNow=false,lastCash=0,lastMessage='',didFit=false;
   const el=id=>$('bay'+id);
   const button=(id,t,picked=false,off=false,attr='')=>'<button type="button" data-bay="'+id+'"'+(picked?' aria-pressed="true"':'')+(off?' disabled':'')+attr+'>'+t+'</button>';
   const current=id=>id==='repair'?0:offer.mods?.[id]||0;
   const selected=id=>id==='repair'?+repair:draft[id]||0;
   const active=id=>id==='repair'||!!offer.parts[id];
   const label=(id,n)=>options[id][n+1];
   const paintColor=n=>offer.finishes[n]??offer.baseColor??catalog.get(offer.style).color;
   const changed=()=>Object.keys(offer.parts).filter(id=>current(id)!==selected(id));
   const value=()=>changed().reduce((total,id)=>total+offer.parts[id][selected(id)],repair?offer.repair:0);
   const asColor=n=>'#'+n.toString(16).padStart(6,'0');
   function figures(f){
     const dry=(f.gripDry||1)*f.mu*1.054,wet=(f.gripRain||1)*f.mu*1.054*.737;
     return {
       power:['动力',f.specificPower*f.kg/1000,'kW',f.kg<200?2:0],top:['极速',f.top*3.6,'km/h',1],
       dry:['干地抓地',dry,'',2],wet:['湿地抓地',wet,'',2],
       brakes:['制动力',(f.brakeGain||1)*100,'%',0],bias:['前轮制动',f.bias*100,'%',0],
       nose:['前轴下压力',(f.frontAero||0)*f.kg*9.81*(100/216)**2,'N',0],
       aero:['尾部下压力',(f.rearAero||0)*f.kg*9.81*(100/216)**2,'N',0],
       cg:['重心高度',f.cg*1000,'mm',0],rim:['轮组惯量',f.wheelI,'kg·m²',f.wheelI<.1?4:2],
       dirt:['松软路抓地',(f.gripDirt||1)*100,'%',0]
     }
   }
   function metrics(){
     const before=figures(Tyres.tuned(offer.style,offer.mods)),after=figures(Tyres.tuned(offer.style,draft));
     const keys=slot==='front'?['nose','top','aero','dry']:slot==='wing'||slot==='rear'?['power','top','aero','dry']:slot==='spring'?['power','top','cg','dry']:
       slot==='rim'?['power','rim','dry','wet']:slot==='rubber'&&draft.rubber===4?['dirt','top','dry','wet']:
       slot==='brakes'||slot==='bias'?['brakes','bias','dry','wet']:['power','top','dry','wet'];
     return keys.map(k=>{
       const [title,n,u,dp]=after[k],v=n.toFixed(dp),old=before[k][1].toFixed(dp);
       const change=v!==old,up=n>before[k][1],tone=k==='bias'?'neutral':up!==['cg','rim'].includes(k)?'positive':'negative';
       return '<div><small>'+title+'</small><strong>'+v+'<em>'+u+'</em></strong>'+
           (change?'<span class="'+tone+'">'+(old.length+v.length>9?(up?'+':'')+(n-before[k][1]).toFixed(dp):old+' → '+v)+'</span>':'<span>维持</span>')+'</div>'
     }).join('')
   }
   function car(){
     ServiceBay.fit(draft,paintColor(selected('paint')),repair?100:offer.hp);
     el('Stats').innerHTML=metrics();
     el('View').querySelector('[data-bay="listen"]').hidden=!offer.parts.exhaust;
     const gauge=el('Split');
     gauge.hidden=slot!=='bias';
     if(!gauge.hidden){
       const front=round(Tyres.tuned(offer.style,draft).bias*100);
       gauge.firstElementChild.textContent='前轮 '+front+'%';
       gauge.lastElementChild.textContent='后轮 '+(100-front)+'%';
       gauge.style.setProperty('--front',front+'%')
     }
   }
   function tabs(){
     el('Segments').innerHTML=categories.map(([title,...slots],i)=>slots.some(active)?
       button('tab-'+i,title+(slots.some(id=>active(id)&&selected(id)!==current(id))?'<i></i>':''),i===group):'').join('');
     el('Parts').innerHTML=categories[group].slice(1).filter(active).map(id=>button('part-'+id,options[id][0],slot===id)).join('')
   }
   function renderPicks(reset=false){
     const list=el('Choices'),sy=reset?0:list.scrollTop;
     const choices=slot==='repair'?[0,offer.repair]:offer.parts[slot];
     list.className=slot==='paint'?'bayColors':'';
     list.innerHTML=choices.map((price,n)=>{
        const isStock=n===current(slot),picked=n===selected(slot),paint=slot==='paint',off=slot==='repair'&&n===1&&!price;
        const amount=off?'车况完好':isStock?slot==='repair'?'当前':'已装':price?quote(price):'免费';
        const mark=paint?'<i style="--paint:'+asColor(paintColor(n))+'"></i>':'';
        const text=label(slot,n);
        return button('pick-'+n,mark+'<b>'+text+'</b><span>'+amount+'</span>',picked,off,
          ' aria-label="'+text+'　'+(isStock?'当前':money(price))+'"')
     }).join('');
     list.scrollTop=sy;
     el('Tips').textContent=slot==='repair'?'车况 '+Math.floor(offer.hp)+'%　'+explain.repair:slot==='rubber'?tyres[selected(slot)]:slot==='exhaust'?soundNotes[selected(slot)]:explain[slot];
     if(reset)list.querySelector('[aria-pressed]')?.scrollIntoView({block:'nearest',inline:'nearest'})
   }
   function footer(){
     const n=value(),items=changed(),count=items.length+(repair?1:0),insufficient=n>lastCash;
     const changes=count?items.map(id=>options[id][0]).concat(repair?['维修']:[]).join(' · '):'预览免费，确认安装后扣款';
     const temp=offer.street;
     const en=window.parkLanguage.en;
     const warn=en?'Temporary car · May be lost at logout':'临时车 · 下线后可能丢失';
     const low=insufficient?(en?'Need ':'还差 ')+money(n-lastCash):'';
     el('Message').textContent=lastMessage||(temp?warn+(low?' · '+low:''):low||changes);
     el('Message').classList.toggle('bayTemporary',!!temp);
     el('Total').innerHTML='<span>合计 '+quote(n)+'</span><small>可用 '+money(lastCash)+'</small>';
     el('Actions').innerHTML=button('clear','还原',false,!count||busyNow)+
       button('pay',busyNow?'安装中…':insufficient?'余额不足':temp?(en?'Fit once':'仅装本车'):count?'确认安装 · '+count:'确认安装',true,busyNow||!count||insufficient)
   }
   function refresh(reset=false){
     lastCash=(Online.me||Online.solo).cash;tabs();renderPicks(reset);car();footer()
   }
   function seed(m){
     offer=m;draft={...(m.mods||{})};repair=false;busyNow=false;lastMessage=''
   }
   function open(m){
     if(!mine()?.c||mine().data.id!==m.id||!m.parts||!catalog.has(m.style)||!sites[m.site])return;
     if(Online.page)Online.close();
     if(gate&&gate!=='workshop')return;
     seed(m);didFit=false;group=0;slot='paint';
     const name=titleOf(catalog.get(m.style));
     openSheet('workshop','<div id="bayRoom" role="dialog" aria-label="车辆改装">'+
       '<section id="bayShow"><header><div><small>天府车研　/　'+safe(sites[m.site].name)+'</small><strong>'+safe(name)+'</strong></div>'+
       button('exit','离店 ×')+'</header>'+
       '<div id="bayFrame" aria-label="拖动旋转车辆">'+
       '<div id="baySplit" hidden><b></b><i></i><b></b></div><div id="bayView">'+button('listen','W 轰油门',false,false,' hidden')+button('left','↶',false,false,' aria-label="向左旋转"')+button('zoom','放大')+button('right','↷',false,false,' aria-label="向右旋转"')+'</div></div>'+
       '<section id="bayStats" aria-label="车辆参数变化"></section></section>'+
       '<section id="bayDeck"><nav id="baySegments"></nav><div id="bayParts"></div>'+
       '<div id="bayChoices"></div><p id="bayTips"></p>'+
       '<footer><div id="bayMessage" role="status"></div><div id="bayBuy"><div id="bayTotal"></div><div id="bayActions"></div></div></footer></section></div>');
     ServiceBay.make(el('Frame'),m);
     el('Room').onclick=e=>{
       const button=e.target.closest('button[data-bay]');if(!button||button.disabled)return;
       const [cmd,arg]=button.dataset.bay.split('-');
       e.stopPropagation();
       if(cmd==='exit')return leave();
       if(cmd==='listen')return DriveTone.preview(offer.style,draft);
       if(cmd==='left'||cmd==='right'){ServiceBay.turn(cmd==='left'?.583:-.583);return}
       if(cmd==='zoom'){button.textContent=ServiceBay.magnify()>1?'缩小':'放大';return}
       if(busyNow||pending)return;
       lastMessage='';
       if(cmd==='tab'){
          group=+arg;slot=categories[group].slice(1).find(active);ServiceBay.framePart(slot);refresh(true)
       }else if(cmd==='part'){
          slot=arg;ServiceBay.framePart(slot);refresh(true)
       }else if(cmd==='pick'){
          if(slot==='repair')repair=!!+arg;
          else if(+arg)draft[slot]=+arg;
          else delete draft[slot];
          refresh();
          if(slot==='exhaust')DriveTone.preview(offer.style,draft)
       }else if(cmd==='clear'){
          seed(offer);refresh(true)
       }else if(cmd==='pay'&&value()<=(Online.me||Online.solo).cash){
          wait('tune',{id:m.id,site:m.site,style:m.style,mods:{...draft},repair,price:value(),revision:offer.revision||0});
          busyNow=pending?.cmd==='tune';
          lastMessage=busyNow?'正在核对配件和金额…':'连接恢复后再试';
          footer()
       }
     };
     refresh(true)
   }
   function throttle(down){
     if(gate!=='workshop'||!offer?.parts.exhaust)return;
     const b=el('View')?.querySelector('[data-bay="listen"]');
     if(b)b.classList.toggle('revving',down);
     if(down)DriveTone.preview(offer.style,draft,true);
     else DriveTone.releasePreview()
   }
   function issue(text){
     if(gate!=='workshop'||!offer)return false;
     busyNow=false;lastMessage=text;footer();return true
   }
   function fitted(m){
     if(Online.me&&Number.isSafeInteger(m.cash)&&m.cash>=0)Online.me.cash=m.cash;
     if(!offer||gate!=='workshop'||offer.id!==m.id){note('车辆改装已完成');return}
     seed({...offer,...m,mods:m.mods||{}});
     didFit=true;
     const en=window.parkLanguage.en;
     lastMessage=offer.street?(en?'Fitted · May be lost at logout':'已装临时车 · 下线后可能丢失')+' · '+money(m.price):
       '安装完成　'+(m.price?'实付 '+money(m.price):'未扣款')+(Online.solo&&!Online.active?' · 本局保留':' · 已存入车库');
     el('Show').querySelector('[data-bay="exit"]').textContent='开车离店';
     refresh()
   }
   function leave(){
     if(gate!=='workshop')return;
     const temporary=offer?.street;
     DriveTone.stopPreview();ServiceBay.dispose();offer=null;draft=null;
     resumeGame();
     if(didFit)note(temporary?'临时车改装完成，下线后可能丢失':'改装已保存，祝一路顺风')
   }
   function step(){
     if(!offer||!(Online.active?Online.connected:Online.solo)||downed()||offer.id!==mine()?.data.id){leave();return}
     if(lastCash!==(Online.me||Online.solo).cash){lastCash=(Online.me||Online.solo).cash;renderPicks();footer()}
     if(busyNow&&!pending)issue('请核对车库记录，再次进店可刷新报价。');
     ServiceBay.paint()
   }
   // A wash is a single service, not a repair. The paid pass belongs to
   // the wash pad, even if the owner immediately drives away.
   const spray=M();
   function wash(m){
     const spec=catalog.get(m.style),site=sites[m.site];
     if(!spec||site?.kind!=='wash'||!Number.isSafeInteger(m.wash))return;
     const html=banner({...spec,color:m.color})+card(account()+item('车身冲洗',quote(m.wash))+
       tip('停稳后冲洗车身和轮胎，约 5 秒。保持当前车况和油电量。'))+
       btn('wash','开始洗车　'+quote(m.wash),true,'',false,m.wash)+btn('services','其他服务点');
     page(siteName(site),html,op=>{
       if(op==='wash')wait('service',{site:m.site,id:m.id,action:op,style:m.style,price:m.wash})
     })
   }
   function drawWash(){
     const now=motorTime();
     for(const s of (Online.active?fleet:Solo.washes).values()){
       const w=s.data.wash;
       if(!w||!s.c||now-w.at>=5000||now<w.at||blip(camera.position,w)>55)continue;
       const f=s.c.def,t=(now-w.at)/5000,travel=sin((t*2-.5)*PI);
       const h=f.h+.42,side=f.w*.5+.2,fade=clamp(min(t,1-t)*11);
       trs(spray,w.x,w.y,w.z,1,1,1,-w.a);
       const n=budget.tier<2?16:32;
       for(let i=0;i<n;i++){
         const q=i%2?1:-1,j=(i*13.753+t*10.3)%1;
         const x=q*side*(.28+.84*j),z=travel*f.d*.5+.42*sin(i*681+j*3);
         const y=.08+(1-j*j)*h,width=fade*(.04+.045*j);
         const tint=i%3?0xbbe5ec:0xf3fbff;
         model(spray,x,y,z,width,.15*fade,width,tint,5,0,0,.62*q);
         model(spray,q*side*(.98+.41*j),.075+.19*sin(j*PI),z,width*1.6,width,width*1.6,tint,5,0,0,0,wheel)
       }
     }
   }
   return {open,fitted,issue,leave,step,wash,drawWash,throttle}
 })();
