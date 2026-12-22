// World actors, drivers and preview share one wardrobe. No appearance state
// is generated from render time, position, or the current traffic authority.
const People=(()=>{
 const geometry=BModel.geometry();
 const buffers=geometry.map((g,i)=>new Batch(g,[2500,14336,4096,512][i],true));
 const art=BModel.render((i,m,c)=>buffers[i].add(m,c,0));
 const styles=new WeakMap(),labels=new WeakMap(),neutral=WardrobeB.identity();
 function shape(row){
   if(!row||!WardrobeB.valid(row))return neutral;
   if(!labels.has(row))labels.set(row,WardrobeB.decode(row));
   return labels.get(row)
 }
 function initial(i){
   const p=WardrobeB.looks[[1,4,2,3,0,5,2,1][i]??0][1];
   return WardrobeB.identity({...p,coat:[1,3,2,8,0,6,9,5][i]??0,skin:[1,3,1,0,0,5,0,1][i]??0})
 }
 function profile(row,i){
   const part=WardrobeB.valid(row)?shape(row):initial(i),s=BModel.style(part);
   return {character:row||null,characterId:i,palette:s.coat,skin:s.skin,hair:s.hair,pants:s.pants,variant:part.hat?3:part.hair===5?2:4}
 }
 const commuter=BModel.style(WardrobeB.identity({hat:0,hair:3,top:1,glasses:1,legs:1}),{coat:0x28bf98,bag:0x365475});
 Object.assign(commuter,{skin:0xf5b57e,hair:0x36263c,pants:0x18253c});
 // A leased pedestrian keeps its walkId when it changes owner. In solo
 // mode an object pool slot gets a different wardrobe on its next outing.
 // Both keys survive a round trip through the existing citizen portrait.
 function streetAnimal(o,s,key,stamp,job,r){
   if(o.type!=='citizen'||job!==-1||r||o.streetLook)return;
   const i=WardrobeB.seed('street-animal:'+(typeof key==='string'?key:stamp))(150);
   if(i<3)return {...s,hat:WardrobeB.costumes[i][0]}
 }
 // Check temporary duties only for the rare matching outfit. No changes
 // to saved clothing or simulation state when a walker takes a seat.
 function walking(o,look,covered){
   if(covered||o.seated||o.pooled||o.guest||o.mate||o.racket||o.courtPass||o.courtSit||
      o.streetTask||o.walkHome||o.walkFriend||o.gathering||o.playScale||o.role===6||
      o.streetDriver||o.driver||o.paidCab||o.student||o.uniform||o.police||o.medic||
      o.outfit||o.hat!=null||o.band||o.helmet||o.jobStyle!=null)return look.s;
   const native=o.partner?.native&&o.orbKey&&!o.orbEcho&&o.partner.id==='walker';
   if(!native&&(o.partner||o.styleId!=null||!(o.extra||o.roadWalk||o.walkKind)))return look.s;
   return look.animal
 }
 function citizen(o,covered){
   if(o.partner&&!o.partner.native&&o.partner.id==='coder')return {...commuter,bag:0};
   const key=o.styleId??o.walkId??o.id??0;
   const job=o.jobStyle??(o.courier?2:o.vendor?3:o.work?(o.role===0||o.role===3?0:1):-1);
   const r=typeof NeighTalk!=='undefined'?NeighTalk.role(o):'';
   const stamp=[key,job,o.role??0,o.variant??0,o.palette,o.hair,o.skin,o.pants].join('/')+(r?'/'+r:'')+(o.streetLook?'/'+o.streetLook:'');
   const old=styles.get(o);
   if(old?.stamp===stamp)return old.animal?walking(o,old,covered):old.s;
   const spec=WardrobeB.generate(stamp,job);
   if(o.courier||o.variant===3&&job!==9){spec.hat=1;spec.cap=0}
   if(o.variant===1&&!o.work&&!o.courier&&job!==9)spec.glasses=3;
   if(o.variant===2&&!o.courier){spec.hair=spec.sex?5:3;spec.hat=0}
   if(o.variant===5&&job===1)spec.hair=4;
   if(o.work&&o.role===0)spec.hat=0;
   if(r)NeighTalk.style(spec,o,r);
   if(o.playScale<.8){spec.glasses=0;spec.hair=2;spec.face=0;spec.hat=1}
   const s=BModel.style(spec);
   if(o.palette!=null)s.coat=o.palette;
   if(r)s.hair=NeighTalk.shade(r,NeighTalk.index(o));
   else if(o.hair!=null)s.hair=o.hair;
   if(o.skin!=null)s.skin=o.skin;
   if(o.pants!=null)s.pants=o.pants;
   if(!spec.cap)s.cap=s.coat;
   if(!r&&o.variant===2&&!o.courier&&!o.vendor)s.bag=1;
   if(o.partner&&!o.partner.native){
     s.hat=0;s.bag=0;
     if(o.partner.id==='courier'){s.hat=1;s.cap=0xffb63c;s.top=6}
     if(o.partner.id==='walker'){s.hat=2;s.cap=0xe2ab55}
   }
   if(o.streetLook&&typeof ChengduDress!=='undefined')ChengduDress.fit(s,o.streetLook);
   const look={stamp,s,animal:streetAnimal(o,s,key,stamp,job,r)};
   styles.set(o,look);return look.animal?walking(o,look,covered):s
 }
 // Apply shop pieces to the transient render style only. The saved
 // character, including its animal hat, must survive a fitting or a swap.
 function dressPlayer(s,wear){
   const stock=typeof OutfitData==='undefined'?null:OutfitData.catalog;
   if(wear.head){
     s.hat=stock?.[wear.head]?.cut==='bucket'?2:1;
     s.cap=OutfitTone[wear.head]??s.cap
   }
   const item=stock?.[wear.body],shirt=item?.cut;
   if(!wear.body){
     s.shirt='plain';s.top=1;s.trim=0xd9e2eb
   }else if(item?.suit){
     s.shirt=shirt;s.top=3;s.trim=0xffc253
   }else if(shirt==='schoolTop'){
     s.shirt=shirt;s.top=5;s.trim=0x2056ab
   }else if(shirt==='stripe'||shirt==='flower'){
     s.shirt=shirt;s.top=shirt==='stripe'?1:4;
     const c=s.coat;
     s.trim=(c>>16)*3+(c>>8&255)*6+(c&255)>1690?0x183d65:0xfff5dc
   }
   if(item?.suit){
     s.trousers=shirt;s.pants=s.coat;s.legs=0
   }else if(wear.legs){
     const cut=stock?.[wear.legs]?.cut;
     s.pants=OutfitTone[wear.legs]??s.pants;
     if(cut==='schoolLegs'||cut==='track'||cut==='cargo'){
       s.trousers=cut;s.legs=cut==='schoolLegs'?1:cut==='track'?2:0
     }
   }else{
     s.legs=3;s.pants=WardrobeB.basics.legs
   }
   if(stock?.[wear.feet]?.cut==='high')s.highTops=true
 }
 function of(o,hero=o===player,wear=hero?guard?.kit?.wear:o.outfit,arena=false){
   const human=hero||o.streetPeer||o.racket?.side===1||o.characterId!=null||o.character;
   let base;
   if(human){
      const raw=o.character?shape(o.character):o.characterId!=null?initial(o.characterId):neutral;
      // Resolve the tee before styling the hat. Cap colour 0 follows the top.
      const street=!arena&&(wear||hero||o.streetPeer);
      const coat=arena?o.palette:street&&!wear?.body?WardrobeB.basics.body:
        OutfitTone[wear?.body]??o.palette??WardrobeB.colour(raw,'coat');
      const shoe=arena?undefined:OutfitTone[wear?.feet];
      const pack=arena?0:OutfitTone[wear?.bag]||(!wear&&!o.character||o.fly?1:0);
      base=BModel.style(raw,{coat,shoe,bag:pack,glove:true});
      base.large=!arena&&wear?.bag==='trail';
      if(arena)base.hat=0;
      else if(street)dressPlayer(base,wear||{})
   }else base=citizen(o,arena||wear?.head);
   if(o.hitFlash)base={...base,coat:0xffb19b};
   return base
 }
 function detail(o,hero=false){
   if(hero)return 0;
   const d=(o.x-camera.position.x)**2+(o.z-camera.position.z)**2+(o.y+1-camera.position.y)**2;
   return d<(budget.tier>1?36:22)**2?0:d<(budget.tier>1?82:56)**2?1:2
 }
 // Vehicle assets face -Z. Place a local +Z model at the passenger's belt.
 function chair(o,root,x,y,z,options={}){
   if(!o)return;
   const scale=options.scale??.72;
   const f=BModel.frame(root,1000*x,1000*y-183*scale,1000*z,0,0,Math.PI);
   f.scale(measure.setScalar(scale));
   const e=f.elements,dist=(e[12]-camera.position.x)**2+(e[13]-camera.position.y)**2+(e[14]-camera.position.z)**2;
   const lod=Math.max(options.lod||0,dist>58*58?2:dist>22*22?1:0);
   const offset=Number.isFinite(o.id)?o.id*.44:options.driver?.11:1.4;
   if(o===player&&lod<2&&typeof HeroLook!=='undefined'&&HeroLook.phoneLift){
     const lift=HeroLook.phoneLift(o,true);
     if(lift)options={...options,nod:.34*lift,yaw:-.17*lift,rightArm:(chest,style,level)=>HeroLook.phoneArm(chest,style,level,lift)}
   }
   art.seated(of(o),f,sim,{offset,...options,lod})
 }
 const measure=V();
 function count(){return buffers.map(b=>b.mesh.count)}
 return {art,of,chair,commuter,detail,count,profile,initial,shape,geometry}
})();
