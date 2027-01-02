/* @include ui/browser-compat.js */
// Display language is a view of the same game. World signage, coordinates,
// saved inputs, gameplay ids and the original names in the credits stay intact.
const UI=(()=>{
 const language=window.parkLanguage;
 const labels=new Map(),cache=new Map(),source=new WeakMap(),fallback=new Map();
 const han=/[\u3400-\u9fff]/;
 function lex(table){
   for(const row of table.trim().split(/\r?\n/)){
     const split=row.indexOf('|');
     if(split<1)continue;
     labels.set(row.slice(0,split),row.slice(split+1))
   }
 }
 /* @include ui/language/interface.js */
 /* @include ui/language/actions.js */
 /* @include ui/language/places.js */
 /* @include ui/language/transport.js */
 /* @include ui/language/games.js */
 /* @include ui/language/campus.js */
 /* @include ui/language/gear.js */
 /* @include ui/language/scenarios.js */
 /* @include ui/language/terms.js */
 /* @include ui/language/life.js */
 /* @include ui/language/patterns.js */
 for(const [phrase,value] of labels){
   const start=phrase[0];
   if(!fallback.has(start))fallback.set(start,[]);
   fallback.get(start).push([phrase,value])
 }
 for(const list of fallback.values())list.sort((a,b)=>b[0].length-a[0].length);
 /* @include ui/language/locations.js */
 // Prefer complete sentences and templates. Compound labels combine a place,
 // action, controller button, number and unit in a variety of orders.
 function compose(s){
   let out='',tail=false;
   for(let i=0;i<s.length;){
     const at=s[i],row=fallback.get(at)?.find(([w])=>s.startsWith(w,i));
     if(row){
       if(/[\w)\]]$/.test(out)&&/^[\w(]/.test(row[1]))out+=' ';
       out+=row[1];i+=row[0].length;tail=true
     }else{
       if(tail&&/\w/.test(at)&&/\w$/.test(out))out+=' ';
       out+=at;i++;tail=false
     }
   }
   return out.replace(/，/g,', ').replace(/。/g,'. ').replace(/！/g,'! ').replace(/？/g,'? ')
     .replace(/、/g,', ').replace(/[「」]/g,'"').replace(/：/g,' · ').replace(/（/g,' (').replace(/）/g,')')
     .replace(/　/g,'  ').replace(/ {3,}/g,'  ').replace(/ +([,.)!?])/g,'$1').trim()
 }
 function en(t){
   if(typeof t!=='string'||!han.test(t)||addresses.has(t))return t;
   if(cache.has(t))return cache.get(t);
   const core=t.trim(),v=lifeExact.get(core)??labels.get(core)??campusPhrase(core)??phrase(core)??lifePhrase(core)??compose(core);
   const text=t.slice(0,t.indexOf(core))+v+t.slice(t.trimEnd().length);
   if(cache.size>1800)cache.clear();
   cache.set(t,text);return text
 }
 function swunText(t){
   if(!language.en||typeof t!=='string'||!han.test(t))return t;
   const core=t.trim(),v=labels.get(core);
   if(v)return t.slice(0,t.indexOf(core))+v+t.slice(t.trimEnd().length);
   return en(t)
 }
 function swunRoad(t){
   if(!language.en||typeof t!=='string')return t;
   const core=t.trim();
   return labels.get('swun:'+core)??swunText(t)
 }
 const text=s=>language.en?en(s):s;
 /* @include ui/language/display.js */
 return {text,swunText,swunRoad,canvas,write,refresh,original,place,locations}
})();
