// Short, local skits by the same neighbours who walk home from the market.
// They keep their street/impact IDs. A bottle, fish or pastry here is a
// hand prop, never a collectible, an order or a shared inventory item.
const StreetSayings=(()=>{
 const stories={
   fish:{
     label:['手板心煎鱼','Pan-fried promise','起个哄','Cheer them on'],
     lines:[
       [0,0,'这瓶瓶一甩就立起，我手板心煎鱼给你吃！','Land that bottle upright and I’ll fry a fish on my palm!'],
       [2.78,1,'立起了！鱼喃？','It’s up! Where’s my fish?'],
       [4.54,0,'翻个面……哎哟喂，烫！','One flip… Ouch! That’s hot!',
         '莫催，莫催！你看嘛，翻面了！','Easy, now! Here comes the flip!']
     ]
   },
   cat:{
     label:['猫儿抓糍粑','Sticky paws','喊雄起','Cheer Ginger'],
     lines:[
       [0,1,'橘子，爪爪莫往糍粑上头伸！','Ginger! Paws off that rice cake!'],
       [2.56,0,'猫儿抓糍粑，脱不倒爪爪！','Sticky rice, sticky paws. You’re stuck with it now!'],
       [5.28,1,'好嘛，糍粑都给你扯成面条了。','You’ve stretched it into noodles!',
         '好嘛，喊你来劝猫，你还给它喊雄起。','I said stop the cat, not cheer it on!']
     ]
   },
   peas:{
     label:['豌豆颠儿跳舞','Dancing pea shoots','夸两句','Applaud'],
     lines:[
       [0,1,'你这把豌豆颠儿还要跳舞嗦？','Did those pea shoots just start dancing?'],
       [2.46,0,'豌豆颠儿跳舞，牵须得很！','They’re just holding vines. Very modest!'],
       [4.72,1,'是够谦虚，跳完还要鞠个躬！','So modest. Look, they’re taking a bow!',
         '你一夸，它两个就谦虚了。','You made them blush. Look at that bow!']
     ]
   }
 };
 // The original old-city circle is over a kilometre inside even the
 // nearest Third Ring carriageway. Test the whole footprint, not the
 // player's district. Only clear, pavement-facing cells join the rotation.
 const inside=(x,z,r)=>(x+925)**2+(z+12911)**2<(5310-r)**2;
 const sites=[
   [-1926.62,-13506.34,.492,'fish'], // Kuan Alley, beside the east entrance
   [-2444.55,-11485.4,.76,'cat'],    // Jinli, beyond the grey gate
   [-1615.9,-12879.1,2.36,'peas']    // People's Park, north path to Heming
 ].map(([x,z,a,saying])=>({x,z,a,saying,sayingSpot:true,r:1.86,key:sector(floor(x/span),floor(z/span))}));
 const recent=new Map();
 const reset=()=>recent.clear();
 const open=stage=>stage==='sun'||stage==='mild';
 const reserved=(x,z,r)=>inside(x,z,0)&&sites.some(q=>(q.x-x)**2+(q.z-z)**2<(r+q.r+1)**2);
 function choose(at){
   const {key,x,z,r}=at;
   if(!at.nearStreet||at.bank||at.solo||!inside(x,z,r)||unit(key+60731)>.16||
      sites.some(q=>spotDistance(q,at)<104**2)||groups.some(g=>g.saying&&spotDistance(g,at)<97**2))return;
   return ['fish','cat','peas'][floor(unit(key+22357)*3)]
 }
 function place(p,stage){
   if(!open(stage)||abs(p.y)>3||!inside(p.x,p.z,0))return;
   for(const q of sites){
     const d=spotDistance(q,p),{x,z,r,key}=q;
     if(d>56**2||d<(r+.53)**2||!inside(x,z,r)||groups.some(g=>g.key===key||spotDistance(q,g)<(r+g.r+1)**2))continue;
     if(typeof StreetImpacts!=='undefined'&&StreetImpacts.waits(2,key))continue;
     // Handbuilt pedestrian precincts have a blanket landmark exclusion.
     // Sample the actual paving, approach and headroom at each named spot.
     if(curbReserved(x,z,r)||ChengduStalls.blocked(x,z,r)||typeof ClothesMarket!=='undefined'&&ClothesMarket.near(x,z,r)||
        typeof StreetPlay!=='undefined'&&StreetPlay.reserved(x,z,r)||RaceProtection.inside(q,r+1)||
        cars.some(c=>!c.dead&&abs(c.y)<2&&spotDistance(c,q)<(r+2.4)**2))continue;
     const y=floorAt(x,.34,z,.16);
     if(!Number.isFinite(y)||abs(y)>.17||overWater(x,z)||currentAt(x,z).h>y+.12||
        obAt(x,y+.013,z,r,2.06,.12)||polar.some(([u,v])=>abs(floorAt(x+u*r,.34,z+v*r,.16)-y)>.083))continue;
     return {...q,y:y+.018}
   }
 }
 function prepare(o){
   const fish=o.saying==='fish';
   o.people.forEach((n,i)=>{
     n.streetLook='';n.folk=i?'sis':fish?'uncle':'aunt';
     n.palette=i?0x217e89:fish?0xc35136:0xa03160;
     n.a=n.rest=o.a+(i?-.52:fish?.38:.2)
   });
   o.show=null;
   o.stop.reach=2.8
 }
 function label(o){
   const row=stories[o.saying].label,lang=english()?1:0;
   o.stop.title=row[lang];o.stop.verb=row[lang+2];
   // Let the viewer see both palms, even when the touch target wraps.
   o.stop.y=o.y+1.36-clamp((sqrt(spotDistance(player,o.stop))-.34)*.56,0,.79)
 }
 function ready(o){
   return alive()&&!vehicle&&!player.stool&&!player.swim&&!player.fly&&!gate&&!paused&&!mutedUI&&
     !aiming&&!race&&!shootout&&!busyScene&&!playing(guard)&&!(guard.alarmTime>0)&&
     !o.gone&&!o.stop.o.dead&&open(season)&&o.people.every(n=>able(n)&&!n.panic&&!n.alarm&&!(n.stayQuiet>sim))&&
     !(voice&&sim<voice.end&&(voice.priority>=3||voice.k==='recipient'||voice.priority>=2&&voice.n.gathering!==o))
 }
 function invites(o){
   const q=o.show;
   return (!q||q.cancelled||!q.joined&&sim-q.start<4.1||sim-q.start>15)&&ready(o)
 }
 function join(o){
   if(!invites(o)||near(.12)!==o.stop)return false;
   if(!o.show||o.show.cancelled||sim-o.show.start>15)begin(o,true);
   else o.show.joined=true;
   o.show.nod=sim;
   tone(476,654,.078,.035,'sine');
   return true
 }
 function line(o){
   const q=o.show,lines=stories[o.saying].lines;
   const row=lines[q.next];
   if(!row||sim-q.start<row[0])return;
   const index=q.joined&&row[4]?4:2;
   if(!speak(o.people[row[1]],[row[index],row[index+1]],'saying',2))return;
   q.next++;
   if(o.saying==='fish'){
     const gain=clamp(1-blip(o,player)/14);
     if(q.next===2)tone(282,147,.14,.1*gain,'triangle');
     if(q.next===3)hiss(4600,2800,.69,.13*gain,0,true)
   }
   // Keep the one street balloon aligned with the action. No extra HUD.
   voice.end=min(voice.end,q.start+(lines[q.next]?.[0]??8.02)-.07)
 }
 function begin(o,manual){
   recent.set(o.saying,sim);
   o.show={start:sim,next:0,joined:manual};
   line(o)
 }
 function update(p){
   for(const o of groups){
     if(!o.saying)continue;
     const q=o.show,d=spotDistance(o,p);
     if(q&&(q.cancelled||sim-q.start>8.2))continue;
     if(!ready(o)||d>19**2||abs(o.y-p.y)>1.9){
       if(q)q.cancelled=true;
       if(voice?.k==='saying'&&voice.n.gathering===o)voice.end=sim;
       continue
     }
     if(q){line(o);continue}
     if(sim-o.start<.82||d>12.8**2||sim-(recent.get(o.saying)??-200)<145||
        !nearView(o.x,o.z)||now<talkEnd+.33||TrikeCall.busy||voice&&sim<voice.end||answer||
        !o.people.every(n=>visibleFrom(p,n)))continue;
     begin(o,false)
   }
 }
 return {open,sites,reserved,choose,place,prepare,label,invites,join,update,reset}
})();
