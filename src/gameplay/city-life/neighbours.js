// A form of address belongs to the listener. Read it at speech time so a
// new outfit or a reused walker cannot inherit a previous listener's title.
// Neither choosing a speaker nor drawing a senior advances the map RNG.
const NeighTalk=(()=>{
 const titles={uncle:'大爷',aunt:'嬢嬢',sis:'大姐'},keys=new WeakMap();
 const shop=['aunt','sis','aunt','','aunt','sis','uncle','aunt','aunt',''];
 const lane=['uncle','aunt','sis','','','','','','',''];
 function index(o){
   const key=o.walkId??o.styleId??o.id??0;
   if(typeof key==='number')return Math.abs(key);
   const last=keys.get(o);if(last?.key===key)return last.i;
   let h=13;
   for(const c of String(key))h=Math.imul(31,h)+c.charCodeAt(0)|0;
   const i=Math.abs(h);keys.set(o,{key,i});return i
 }
 function role(o){
   if(!o||o.streetPeer||o.characterId!=null)return '';
   if(o.folk)return o.folk;
   if(o.vendor&&Number.isInteger(o.vendor.mealId))return shop[o.vendor.mealId%shop.length];
   const g=o.gathering;
   if(g){
     if(g.vendor&&o.jobStyle===3)return shop[index(o)%shop.length];
     if(g.kind==='sun'||g.kind==='river'){
       if(o.index===0)return 'uncle';
       if(o.index===1)return ['aunt','sis','uncle',''][index(o)%4];
       return index(o)%3===1?'aunt':'uncle'
     }
     if(g.kind==='bench'||g.kind==='stroll'||g.kind==='tea'&&!g.tiles)
       return ['aunt','uncle','sis','',''][index(o)%5];
     return ''
   }
   if(o.type==='citizen'&&(o.extra||o.roadWalk||o.walkKind)&&!o.vendor&&!o.partner&&!o.work&&
      !o.courier&&!o.guest&&!o.streetTask&&!o.courtPass&&!o.walkFriend&&o.role!==6)
     return lane[index(o)%lane.length];
   return ''
 }
 function nickname(n){
   const r=role(n);
   if(!r||window.parkLanguage.en)return n.name;
   return '黄陈邓钟罗李杨唐何彭肖郭周'[index(n)%13]+titles[r]
 }
 function style(s,o,r){
   if(!r)return;
   const i=index(o),man=r==='uncle',elder=r!=='sis',cook=o.vendor||o.jobStyle===3;
   Object.assign(s,{sex:man?0:1,face:man?(i%2?3:5):r==='aunt'?5:1,hat:0,
     hair:man?(i%2?2:0):r==='aunt'?(i%2?8:4):i%2?6:5,
     glasses:i%3===0?(man?1:2):0,top:cook?2:man?4:5,legs:1,shoes:i%2});
   s.elder=elder
 }
 const shade=(r,i)=>r==='uncle'?[0xb7b5ae,0x797878,0xd4d0c6,0x686465][i%4]:
    r==='aunt'?[0x766963,0x413438,0x9b9490,0x655354][i%4]:i%2?0x412425:0x2c2327;
 function title(o){
   if(!o)return '';
   if(o!==player){
     const label=titles[role(o)];if(label)return label
   }
   if(typeof People==='undefined')return '';
   // of() is the same path that builds the on-screen body, including legacy
   // avatar presets. Never infer sex from clothes, nickname or profession.
   const s=People.of(o);
   return s?.sex===1?'美女':s?.sex===0?'帅哥':''
 }
 let turns=new WeakMap(),sequence=0;
 const reset=()=>{turns=new WeakMap();sequence=0};
 const marked=/^(?:哎[，、]?|我说|喂[，、]?)*(?:帅哥|美女|大爷|大姐|嬢嬢|师傅|老板|娃儿|小伙子|龙师傅|各位|你们|大家)/;
 function address(body,o,n,peer=false){
   if(!body||window.parkLanguage.en||!n||marked.test(body)||body.length>26)return body;
   const name=title(o);if(!name)return body;
   const k=n.walkId??n.styleId??n.id,old=turns.get(n),uses=old&&old.key===k?old.uses:0;
   turns.set(n,{key:k,uses:uses+1});
   if(!peer&&uses%4===2)return body;
   const z=(index(n)+sequence++)%6;
   if(body.length>20||z===0||z===4)return name+'，'+body;
   if(z===1)return '哎，'+name+'，'+body;
   if(z===2)return name+'哦，'+body;
   if(z===3)return '我说'+name+'，'+body;
   return '哎，我说'+name+'哦，'+body
 }
 const toPlayer=(body,n)=>address(body,player,n);
 function addressed(pair,n,to=player){
   if(!pair||window.parkLanguage.en)return pair;
   const line=address(pair[0],to,n,to!==player);
   return line===pair[0]?pair:[line,...pair.slice(1)]
 }
 // Only an actual two-person exchange has a target. With no one listening
 // the same line, including its English alternative, stays unchanged.
 function exchange(pair,n,mate){
   if(!pair?.[2]||!mate||window.parkLanguage.en)return pair;
   if(!/你|您|帮我|问哈|给我|拿来|借我|过来|尝哈|莫慌|挪一哈|坐嘛|来一口|对了|等一哈|看到没/.test(pair[0]))return pair;
   return addressed(pair,n,mate)
 }
 return {role,index,nickname,style,shade,title,toPlayer,addressed,exchange,reset}
})();
