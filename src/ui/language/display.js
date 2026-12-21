 // Translate changed nodes only. Keep their last source text in weak keys
 // so switching back works without replacing a form, player or paused run.
 const attrs=['aria-label','title','placeholder','data-fit','alt','aria-description'];
 const skip='script,style,[contenteditable],#splash,[translate=no],.loadCredit,#metroTrace,#placeTitle,.placeRow strong,#zone';
 function original(node){
   const n=node?.nodeType===1&&node.childNodes.length===1?node.firstChild:node;
   const value=source.get(n)?.value;
   return value&&value[1]===node.textContent?value[0]:node?.textContent
 }
 function write(node,raw){
   const v=text(raw);
   if(node.textContent===v&&(!language.en||original(node)===raw))return;
   node.textContent=v;
   const n=node.nodeType===3?node:node.firstChild;
   if(n&&v!==raw)source.set(n,{value:[raw,v]});
   else if(n)source.delete(n)
 }
 // Use the full title inside each app and for the button's accessible name.
 const appLabels={'游乐场':'Rides','划船':'Rowing','我的载具':'Garage','我的房子':'Homes','我的房产':'Homes','饿了爸':'Food','叠到天外':'Stack','道路救援':'Rescue','沙滩排球':'Volleyball','世界 Boss':'Bosses','约麻将':'Mahjong'};
 function tableText(raw,node){
   const el=node.parentElement;
   if(!language.en||!el)return;
   if(el.className==='ds-appname'&&appLabels[raw])return appLabels[raw];
   if(raw==='玩法'&&el.closest('#ddRoom,#teaTop'))return 'Rules';
   if((raw==='王'||raw==='大'||raw==='小')&&el.closest('.ddWild'))return raw==='王'?'★':raw==='大'?'HI':'LO';
   if(!/[张分局]/.test(raw)||!el.closest('#ddRoom'))return;
   let m;
   if((m=raw.match(/^(\d+) 分$/)))return 'Bid '+m[1];
   if((m=raw.match(/^轮到你，至少叫 (\d+) 分/)))return 'Bid '+m[1]+' or higher';
   if((m=raw.match(/^浣溪茶府\s*·\s*第 (\d+) 局$/)))return '浣溪茶府 · Round '+m[1];
   if((m=raw.match(/^(.*?)(\d+) 张$/))){
     const prefix=m[1].trim(),num=m[2],count=num+(num==='1'?' card':' cards');
     if(prefix==='剩')return count+' left';
     return (prefix?compose(prefix.replace(/^我/,'You'))+' · ':'')+count
   }
 }
 function update(n,key,v){
   if(!v)return;
   const prev=source.get(n)?.[key];
   const raw=prev?.[1]===v?prev[0]:v;
   if(!han.test(raw))return;
   const result=matchDisplay(raw,n,key)??(key==='value'?tableText(raw,n):undefined)??text(raw);
   if(result===v)return;
   const saved=source.get(n)||{};
   saved[key]=[raw,result];source.set(n,saved);
   if(key==='value')n.data=result;
   else n.setAttribute(key,result)
 }
 function refresh(node){
   if(!node||node.nodeType===1&&node.matches(skip))return;
   if(node.nodeType===3)return update(node,'value',node.data);
   if(node.nodeType!==1)return;
   if(node.hasAttributes())for(const key of attrs)if(node.hasAttribute(key))update(node,key,node.getAttribute(key));
   if(node.tagName!=='TEXTAREA')for(let n=node.firstChild;n;n=n.nextSibling)refresh(n)
 }
 const changes=new MutationObserver(list=>{
   for(const m of list){
     const el=m.target.nodeType===3?m.target.parentElement:m.target;
     if(!el?.isConnected||el.closest(skip)||el.tagName==='TEXTAREA'&&m.type!=='attributes')continue;
     if(m.type==='attributes')update(el,m.attributeName,el.getAttribute(m.attributeName));
     else if(m.type==='characterData')refresh(m.target);
     else for(const n of m.addedNodes)if(n.isConnected)refresh(n)
   }
 });
 function switchLanguage(){
   changes.disconnect();
   if(language.en)installMatchStyles();
   refresh(document.body);
   if(language.en)changes.observe(document.body,{childList:true,subtree:true,characterData:true,attributeFilter:attrs});
   document.getElementById('promptBar').hintLayout=''
 }
 if(language.en)switchLanguage();
 window.addEventListener('park-language',switchLanguage);
 // Only opt in the four UI canvases. The WebGL texture atlas and model
 // lettering keep their actual Chinese signs, labels and tile faces.
 const canvases=new WeakSet();
 function canvas(c){
   if(canvases.has(c))return c;
   canvases.add(c);
   for(const k of ['strokeText','fillText','measureText']){
     const fn=c[k].bind(c);
     c[k]=(s,...args)=>fn(text(s),...args)
   }
   return c
 }
 function matchDisplay(raw,n,key){
   if(!language.en)return;
   const el=key==='value'?n.parentElement:n;
   if(!el)return;
   // Never translate a name that happens to be a word in the UI.
   if(key==='value'&&el.matches('.arHero>b,.arPilot>b,#onNames>span,body.arMode .pauseTop>span'))return raw;
   // Circuit names stay Chinese on the map, but a sender label in Messages
   // uses the same localized club name as the race menu.
   if((raw==='乐狗卡丁车场'||raw==='十陵 · 超音速卡丁车场')&&
     el.matches('.ios-thread strong,.ios-letter #iosLink strong,.onPhone>header>strong,.onPhone'))return labels.get(raw);
   if(raw==='天府软件园'&&el.matches('#pfChart header span,#arScores header b'))return 'Software Park';
   if(raw.trim()==='人'&&el.matches('.onWait'))return ' ';
   if(matchLabels.has(raw.trim())&&el.closest('.arPanel,.onAuth,#akWindow,#akAmmo,#akBelt,#akLoading,#arRoof,#parkFlight,#alCue,#onToasts')){
     return raw.replace(raw.trim(),matchLabels.get(raw.trim()))
   }
 }
 // Match gamepad and touch hints are pseudo-elements rather than text
 // nodes. Keep their English variants beside the UI translations.
 function installMatchStyles(){
   if(document.getElementById('matchLocale'))return;
   const el=document.createElement('style');
   el.id='matchLocale';
   el.textContent=`
:root:lang(en) .padMode #sheet #arLocker footer::before{content:"D-pad move · A select · Y history · Menu join · B back"}
:root:lang(en) .padMode #sheet #arHistory footer::before{content:"LB / RB page · Right stick scroll · B back"}
:root:lang(en) .padMode #sheet #arScores footer::before{content:"A select · Y history · B back"}
:root:lang(en) .akLive #hud.touch #mobile #mobTalk::after{content:"Use"}
:root:lang(en) .akLive #hud.touch #mobile #mobBoard::after{content:"Lift"}
:root:lang(en) .akLive.akSeated #hud.touch #mobile #mobTalk::after{content:"Stand"}
:root:lang(en) #sheet #arLocker .arhat button{padding-inline:1px}
:root:lang(en) #sheet #arLocker .arGroup{min-width:0}
:root:lang(en) .arRank>div{flex-wrap:wrap;gap:2px 10px}
:root:lang(en) .arPanel header h2{letter-spacing:0;line-height:1.12}
:root:lang(en) .arPanel .arTiers{gap:4px}
:root:lang(en) .arPanel .arTiers span{padding-inline:4px}
:root:lang(en) .arPanel .arHero>b{overflow-wrap:anywhere}
:root:lang(en) #arHistory li{grid-template-columns:14% 28% 33% 25%}
:root:lang(en) #arScores .arMedal{gap:12px}
:root:lang(en) #pfChart header{flex-wrap:wrap;justify-content:center;column-gap:10px}
:root:lang(en) body.parkFlight #parkFlight .pfBar{max-width:calc(100vw - 16px)}
@media(max-width:580px){
 :root:lang(en) #sheet #arLocker .arhat button{font-size:11px!important}
 :root:lang(en) #sheet #arLocker .arGroup button{padding-inline:2px}
 :root:lang(en) #sheet #arScores footer button{padding-inline:6px}
 :root:lang(en) #sheet #arScores .arMedal strong{font-size:3em}
 :root:lang(en) #sheet #arHistory li:not(.arEmpty){grid-template-columns:18% 1fr 26%;gap:2px 0}
 :root:lang(en) #sheet #arHistory li>span+span{grid-column:2;grid-row:2}
 :root:lang(en) #sheet #arHistory li>strong{grid-column:3;grid-row:1/3}
 :root:lang(en) #sheet #arHistory li>span small{display:block;padding-left:0}
 :root:lang(en) #sheet #arHistory li>strong small{display:block}
 :root:lang(en) .arPanel .arTiers span{flex-basis:19%;font-size:11px}
}
@media(max-width:399px){
 :root:lang(en) body.arMode #battle #camToggle{font-size:0;min-width:34px;width:34px;padding-inline:0;letter-spacing:0}
 :root:lang(en) body.arMode #battle #camToggle:after{content:"View";font-size:11px}
 :root:lang(en) .arPanel header h2{font-size:15px}
 :root:lang(en) #sheet #arHistory header button,:root:lang(en) #sheet #arLocker header button{padding-inline:5px}
 :root:lang(en) #sheet #arScores footer{justify-content:stretch}
 :root:lang(en) #sheet #arScores footer button{flex:auto}
}
@media(max-width:399px) and (max-height:560px){
 :root:lang(en) #sheet #arLocker .arAvatar{height:74px;width:74px}
 :root:lang(en) #sheet #arLocker footer{margin-top:4px;padding-top:4px;row-gap:4px}
}
`;
   document.head.appendChild(el)
 }
