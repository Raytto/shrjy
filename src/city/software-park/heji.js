 // Buyers stay in the street. Movement interrupts the order through the
 // ordinary food action, including its online cancellation and receipt.
 const heji=(()=>{
   let shop,swufe,burger;
   const flavours=[
     ['肉松沙拉','Pork floss & mayo',0],['奶油肉松','Cream & pork floss',0],
     ['麻辣牛肉绍子','Spicy beef mince',3],['白糖芝麻','Sugar & sesame',4]
   ];
   const campus=[
     ['海苔肉松','Seaweed & pork floss',5],['草莓酱','Strawberry jam',1],
     ['巧克力','Chocolate',2],['麻辣大头菜','Spicy turnip',3]
   ];
   const steps=[
     ['摊面浆','Pouring batter','现烘的，等我一哈。','Just a moment. Fresh off the pan!'],
     ['小火慢烘','Baking','边边翘起来，就烘香咯。','Wait for the edges to curl.'],
     ['加馅','Adding filling','这勺给你舀冒尖。','One heaping spoonful.'],
     ['卷起来','Folding','对折一下，把馅包到。','Fold it over to tuck it all in.'],
     ['递给你','Serving','来，拿稳哈，烫哦！','Here you go. Mind the heat!'],
     ['正在进食','Eating','趁热吃，边边儿才脆。','Eat it hot while the edges are crisp.']
   ];
   function register(menu,english,visits,choices){
     const [x,z,a,dish,title,price,hp,energy]=menu.row;
     const counter={x,z,y:.56,get dead(){
       return !!CDPlaces.frontages.get(menu.wing)?.lots[0]?.down
     }};
     const s=sin(a),c=cos(a);
     return Object.assign(addOutdoorSeat(counter,a,title),{heji:true,swufe:menu===hejiMenu.swufe,mealId:menu.id,english,visits,choices,dish,price,hp,energy,kind:'food',
       x:x+s*.36,y:1.27,z:z+c*.36,px:x+s*1.55,pz:z+c*1.55,reach:2.48})
   }
   function install(){
     shop=register(hejiMenu,'Heji Egg Cake','hejiVisits',flavours);
     swufe=register(hejiMenu.swufe,'SWUFE East Gate Egg Cake','swufeVisits',campus);
     burger=register(hejiMenu.uestc,'McDonald’s','burgerVisits',[['双层牛肉堡','Double burger',0]]);
     burger.burger=true
   }
   const find=id=>id===hejiMenu.id?shop:id===hejiMenu.swufe.id?swufe:id===hejiMenu.uestc.id?burger:null;
   const lang=()=>Number(window.parkLanguage.en);
   const flavour=p=>p.choices[(guard?.[p.visits]||0)%p.choices.length];
   function offer(p){
     const en=lang(),cost=Online.active?'¥'+p.price:p.price+(en?' coins':' 金币');
     if(p.burger)return (en?'Double burger':'双层牛肉堡')+' · '+cost+(en?' · Fullness +8 · Energy +2':' · 饱腹 +8 精力 +2');
     return (en?p.english:p.title)+' · '+flavour(p)[en]+' · '+cost
   }
   function order(p){
     if(!liveStop(p)||p!==find(p.mealId)||blip(player,p)>p.reach+.2)return;
     if(Online.active){
       if(Online.me.cash<p.price)return toast('余额不足');
       return FieldNet.meal(p.mealId)
     }
     if(Mahjong.money(guard)<p.price)return toast('金币不足');
     const menu=p.burger?hejiMenu.uestc:hejiMenu;
     eating(p.mealId,null,menu.prepMs+menu.biteMs)
   }
   function begin(q){
     q.flavour=flavour(q.p);q.prep=(q.p.burger?hejiMenu.uestc:hejiMenu).prepMs/1000;
     update(q)
   }
   function update(q){
     if(q.p.burger){
       q.bites=clamp((q.age-q.prep)/(q.duration-q.prep));
       q.cooking=q.age<q.prep?(lang()?'Picking up':'取餐中'):'';
       q.line=lang()?'No. 404, your order is here!':'404 号！你的汉堡找到了。';
       return
     }
     const t=q.age,stage=t<.84?0:t<2.72?1:t<3.55?2:t<4.3?3:t<q.prep?4:5;
     q.bites=clamp((t-q.prep)/max(.1,q.duration-q.prep));
     if(q.stage===stage)return;
     const en=lang(),row=steps[stage];
     q.stage=stage;q.cooking=stage===5?'':row[en]+' · '+q.flavour[en];q.line=row[2+en];
     if(q.p===swufe&&stage===0)q.line=en?'Just out of class? This one is yours.':'下课了嗦？这锅给你烘。';
     if(q.p===swufe&&stage===2)q.line=en?'Extra filling. That’s your dividend.':'多舀一勺，算你分红哈。';
     if(stage===1)tone(510,250,.23,.023,'sine');
     if(stage===4)sfx('chime')
   }
   function reward(p,q,order,energy){
     if(order!=null){
       if(!Number.isSafeInteger(order)||order<=(guard.hejiPaid||0)||energy!==p.energy)return false;
       guard.hejiPaid=order
     }else if(q?.p!==p||q.resolved)return false;
     guard.energy=(guard.energy||0)+p.energy;
     if(p.burger)guard.fullness=(guard.fullness||0)+8;
     guard[p.visits]=(guard[p.visits]||0)+1;
     return true
   }
   function cooling(until){
     if(shop)shop.cooldown=until;
     if(burger)burger.cooldown=until;
     if(swufe)swufe.cooldown=until
   }
   function draw(){
     if(!shop||!guard||Online.arena||abs(camera.position.y)>27)return;
     const p=blip(camera.position,shop)<=50?shop:blip(camera.position,swufe)<=50?swufe:null;
     if(!liveStop(p))return;
     const q=player?.stool;
     CakeCart.drawShop(p,q?.p===p?q:null)
   }
   return {get burger(){return burger},get shop(){return shop},get swufe(){return swufe},install,find,order,offer,begin,update,reward,cooling,draw}
 })();
