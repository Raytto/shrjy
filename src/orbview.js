// Carry slots share the inventory's visual language, but do not take up
// any of its forty draggable cells or change their keyboard assignments.
const OrbView=(()=>{
 const azure='#5bf5da',amber='#ffc459',ink='#11283b',ivory='#fff1d3';
 const art={};
 const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 const line=(d,c,w=3)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const mirror=s=>s+'<g transform="translate(64) scale(-1 1)">'+s+'</g>';
 const eyes=(x,y,r,c=ink)=>dot(x,y,r,c)+dot(64-x,y,r,c);
 const svg=body=>'<svg class="glyph orbGlyph" aria-hidden="true" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
 const gem=path('M32 3 49 9 60 24 59 42 47 56 28 61 11 53 4 37 7 19 18 8Z','#057e7b')+
   path('M32 3 49 9 60 24 38 18 7 19 18 8Z','#99ffe8')+path('M7 19 38 18 23 39 4 37Z','#35ddbf')+
   path('M4 37 23 39 28 61 11 53Z','#139d94')+path('M60 24 59 42 47 56 28 61 45 37Z','#0b485f')+
   line('M8 39C-3 26 4 19 16 16M16 16C41 10 70 39 59 45S16 40 9 31','#0d4959',7)+
   line('M8 39C-3 26 4 19 16 16M16 16C41 10 70 39 59 45S16 40 9 31',amber,4)+
   path('M32 9 50 32 32 56 14 32Z',ink)+path('M32 13 46 32 32 51 18 32Z',amber)+
   path('M32 20 41 32 32 44 23 32Z','#06857d')+path('M32 20 41 32H23Z',ivory)+
   path('M32 32H23L32 44Z',azure)+path('M13 7 15 12 21 14 15 16 13 22 11 16 5 14 11 12Z','#fff');
 art.orb=art.blade=svg(gem);
 // Portraits keep the identifying prop visible even at the smallest scale.
 function person(shirt,hair,gear){
   return path('M5 60 8 43 22 35H42L56 43 59 60Z',shirt)+
     path('M25 31H39V42L32 48 25 42Z','#e6a765')+
     path('M16 16Q32-1 48 16V32L40 40H24L16 32Z','#ffc88f')+
     eyes(25,27,2.4)+line('M29 34Q32 36 35 34','#ae6349',2)+
     path('M14 27V13L21 5 40 4 50 14V26H45L42 18 25 19 20 15 18 27Z',hair)+gear
 }
 const straps=mirror(path('M14 40 21 37 25 60H16Z','#263346')+path('M17 47H24V52H17Z',amber));
 art.coder=svg(person('#4adaac','#342743',straps+
   mirror(line('M20 24H30V31H20Z',ink,3))+line('M30 26H34',ink,2)+
   line('M29 51 26 54 29 57M35 51 38 54 35 57','#fff',2.5)));
 art.courier=svg(person('#7086ee',ink,path('M10 20 15 9 24 4H39L49 10 53 20Z',amber)+
   path('M8 20H54L47 15H13Z','#ec7c37')+line('M26 12H37','#fff',3)+
   path('M27 40 44 36 60 40V58L44 62 27 58Z','#e39346')+
   path('M27 40 44 36 60 40 44 46Z','#ffdd92')+path('M41 44H47V60H41Z',ivory)));
 art.walker=svg(person('#fc9555','#68432d',straps+
   path('M10 20 21 11 23 6 43 6 47 14 56 20Z','#ffe18f')+
   line('M20 14H46','#3d8867',4)+line('M12 21H54','#f6be60',4)+
   path('M26 49H38V59H26Z',ink)+dot(32,54,3,azure)));
 art.vendor=svg(person('#f98265','#65372a',path('M20 45H44V60H20Z',ivory)+
   path('M10 57H54V62H10Z','#de944c')+dot(20,54,6,'#90d550')+dot(33,54,6,'#fa6453')+dot(46,54,6,amber))+
   path('M3 15 12 4H52L61 15V21H3Z',ivory)+[0,1,2].map(i=>path('M'+(4+i*23)+' 14l4-10h7v17h-11Z','#ff6847')).join(''));
 art.slime=svg(path('M8 50Q1 42 14 27L31 5 47 22Q67 44 54 52Q31 65 8 50Z','#20c5a6')+
   path('M8 45Q28 56 58 41Q57 62 31 58Q9 58 8 45Z','#099887')+
   line('M17 30 24 20','#c5fff3',5)+eyes(24,37,3.5)+line('M29 44Q32 47 35 44',ink,2.5));
 art.spider=svg(mirror(line('M20 26 12 14 6 23M20 32 8 28 3 38M20 38 9 40 5 52M23 42 15 50 14 59','#dd93ff',4))+
   dot(32,22,16,'#9c53c0')+path('M32 10 39 19 32 25 25 19Z','#ff83d8')+
   dot(32,37,17,'#5d3877')+eyes(25,36,5,'#ff8bd9')+eyes(17,31,2,ivory)+eyes(30,45,2.5,amber));
 art.bee=svg(mirror(path('M27 20Q2-4 2 22Q2 36 26 33Q1 35 9 45Q19 52 26 40Z','#9bf9ff')+line('M27 21 21 8',ivory,3))+
   path('M32 62 18 45V25H46V45Z',amber)+path('M18 35H46V41H18ZM20 47H44L39 53H25Z',ink)+
   dot(32,25,16,amber)+eyes(23,25,6,ink)+eyes(23,24,3,azure));
 function fish(body,fin){
   return svg(path('M11 30 3 14 21 22 26 12 37 6 41 17 46 19 57 23 62 31 53 41 42 45 34 56 27 47 19 41 4 50Z',fin)+
    path('M12 31Q38 2 61 31Q39 58 12 31Z',body)+path('M20 35Q38 47 57 35Q39 53 20 35Z',ivory)+
    line('M39 21Q32 30 39 40',fin,4)+dot(48,28,5,ivory)+dot(49,28,2.7,ink)+
    path('M27 29 16 26 24 36Z',fin))
 }
 art.fish1=svg(line('M31 38Q48 50 26 60','#67d9ff',4)+
   path('M3 9 20 19Q32 6 44 19L61 9Q58 37 32 49Q5 37 3 9Z','#3c97dd')+
   path('M8 17 27 26 32 19 37 26 56 17 32 44Z','#9ef9fa')+
   path('M18 28 24 17 40 17 46 28 32 43Z','#68d9ff')+eyes(25,25,3.3)+
   dot(46,47,4,'#96f9ff')+dot(55,41,2.7,ivory));
 art.fish2=svg(line('M39 17Q44 2 27 6','#ffe06d',3)+dot(26,7,5,'#fff495')+
   path('M6 24 20 31 5 44 23 43 35 56 49 45 61 49 55 34 62 23 48 24 26 12Z','#e34e47')+
   dot(34,34,21,'#ffac47')+dot(37,39,15,'#ffe06d')+eyes(27,32,3.4)+
   line('M20 21 25 18','#fff',4)+dot(50,28,3,ivory));
 art.fish3=fish('#ecc5ff','#9b50ee');
 art.car=svg(path('M3 48V34L10 29 18 14H47L55 29 61 34V48Z','#54c8fd')+
   path('M15 29 22 18H43L49 29Z',ink)+mirror(path('M7 36H20L22 42H9Z',ivory)+path('M7 48H17V55H7Z',ink))+
   path('M24 41H40V46H24Z',ink));
 art.bike=svg([14,49].map(x=>dot(x,43,12,'#d9f5ff')+dot(x,43,8,ink)+dot(x,43,3,'#99bace')).join('')+
   line('M14 43 25 26 33 43H14M33 43 43 25M49 43 40 14H32','#ffad42',4)+line('M16 24H26','#8cd7ef',5)+
   path('M22 25 38 19 46 29 30 36Z','#ff6948'));
 art.dragon=svg(mirror(path('M25 24 5 4 9 24 3 18 7 39 20 46Z','#e65339')+
    path('M22 26 8 14 19 40Z',amber)+path('M21 24 16 4 30 18Z',ivory))+
   path('M32 8 47 23 44 43 38 56H26L20 43 17 23Z','#e77335')+
   mirror(path('M19 27 30 32 28 37 21 34Z',ink)+path('M22 30 28 33 25 34Z','#fff')+
    path('M22 44 26 49 25 59 19 51Z',ivory))+
   path('M32 12 37 20 32 27 27 20Z','#ffe27c')+eyes(28,44,2));
 art.crab=svg(mirror(path('M17 10 10 20 4 13 2 30 14 38 22 27Z','#ff9274')+
   line('M17 33 23 41 9 45M25 45 14 53','#ed6736',4))+
   dot(32,36,16,'#e95a42')+eyes(26,32,4,ivory)+eyes(26,32,2)+dot(32,42,3,amber));
 art.pup=svg(mirror(path('M32 19 9 5 10 29 16 48 32 59Z','#18af8e')+path('M12 13 22 20 15 26Z','#c8ff67'))+
   eyes(23,32,4)+dot(32,45,10,ivory)+dot(32,42,5,ink));
 art.ram=svg(mirror(path('M32 11 17 18 5 11 9 27 17 33 12 46 32 56Z','#d95737')+
   path('M27 28 14 22 19 31 27 33Z',ink))+path('M24 36 32 3 40 36Z',ivory)+
   path('M18 37H46L51 48 43 56H21L13 48Z','#673044')+eyes(24,46,4,ink));
 art.glob=svg(dot(12,44,9,'#34cfbc')+dot(49,49,11,'#34cfbc')+dot(38,16,11,'#34cfbc')+
   dot(31,34,22,'#33d5c3')+dot(27,34,14,'#20465c')+dot(27,34,8,'#fffd9f')+
   dot(43,22,4,ivory)+dot(50,8,4,azure));
 art.seer=svg(mirror(line('M15 32Q9 41 18 47L12 55M26 31 22 44 27 58','#51eeff',4))+
   path('M6 32Q9 8 32 5Q55 8 58 32L48 39H16Z','#7154de')+
   line('M11 32H53','#51eeff',4)+dot(32,20,7,'#281d52')+dot(32,20,4,'#51eeff'));
 art.pet=svg(eyes(13,26,6,amber)+eyes(25,15,6,amber)+path('M11 48Q31 8 53 48Q55 58 42 56L32 53 22 56Q9 58 11 48Z',azure));
 function icon(id){
    if(Object.hasOwn(art,id))return art[id];
    if(/^fish/.test(id))return art.fish3;
    return ({web:art.spider,moth:art.bee,shell:art.crab,boat:art.car,van:art.car,moto:art.bike})[id]||art.pet
 }
 let tray,inventory,watches,layoutKey='',layoutDirty=true,signature='';
 const style=`
#battle.withCompanions #belt{
 --beltSize:var(--orbSize);left:var(--orbMid);padding:var(--orbPad);gap:var(--orbGap)}
#battle.withCompanions #orbSlots{
 position:absolute;left:var(--orbStart);bottom:var(--beltBase);padding:var(--orbPad);
 border:1px solid #79f9da69;border-radius:10px;box-shadow:0 5px 16px #0413294d,inset 0 1px #afeede21;
 background:linear-gradient(#103643e8,#071827ef)}
#battle .orbRoster,#sheet .orbRoster{display:flex;gap:var(--orbGap);align-items:center;pointer-events:none}
#battle .orbRoster button,#sheet .orbRoster button{
 position:relative;display:grid;place-items:center;flex:none;width:var(--orbSize);height:var(--orbSize);min-height:0;padding:0;
 border:1px solid #80ebdc4f;border-radius:6px;color:#d5fff4;
 background:radial-gradient(ellipse at bottom,color-mix(in srgb,var(--glow) 35%,#081929),#112939 84%);
 box-shadow:inset 0 -3px #0b162c73;cursor:pointer;pointer-events:auto}
#battle .orbRoster .orbGlyph,#sheet .orbRoster .orbGlyph{
 width:89%;height:89%;fill:none;stroke:none;filter:drop-shadow(0 2px 1px #030d199c);pointer-events:none}
#battle .orbRoster button[aria-pressed=true],#sheet .orbRoster button[aria-pressed=true]{
 border-color:#c8ffec;outline:2px solid #53ffdd;background:linear-gradient(165deg,#2d686b,#12655a);
 box-shadow:0 0 11px #5affd871,inset 0 -3px #54f4cf;transform:translateY(-3px)}
#battle .orbRoster button:disabled,#sheet .orbRoster button:disabled{
 background:#07162570;border:1px dashed #9cece04a;box-shadow:none;cursor:default;pointer-events:none;opacity:1}
#battle .orbRoster button:not(:disabled):hover,#sheet .orbRoster button:not(:disabled):hover{border-color:#dcfff7;background:#22726f}
#battle .orbRoster b,#sheet .orbRoster b{position:absolute;left:2px;top:2px;color:#cbfff3;font:900 11px/1 var(--num);text-shadow:0 1px 3px #000,0 0 3px #000;pointer-events:none}
#battle.handheld .orbRoster b,#sheet .orbRoster b,.orbRoster button:disabled b{display:none}
#battle.withCompanions.racing #orbSlots,#battle.withCompanions #orbSlots[hidden]{display:none}
#battle.orbChosen #belt button[data-item="slot-4"].active{box-shadow:none;outline:none;transform:none;border-color:#b5d4cf45;background:#193444}
#sheet .packWindow header .orbRoster{--orbSize:clamp(30px,5.25vmin,46px);--orbGap:4px;margin-left:auto}
#sheet .orbRoster::before{content:"携带";color:#97ead9;margin-right:4px;font-size:13px;font-weight:800}
@media(max-width:480px){
 #sheet .packWindow header:has(.orbRoster){flex-wrap:wrap;gap:6px}
 #sheet .packWindow header .orbRoster{order:5;flex:1 0 100%;--orbGap:6px}
 #sheet .packWindow header .orbRoster::before{content:"精灵携带格"}
}
@media(max-height:360px) and (min-width:481px){
 #sheet .packWindow header .orbRoster{--orbSize:26px}
}
`;
 function roster(id){
   const box=document.createElement('div');
   box.id=id;box.className='orbRoster';box.setAttribute('role','group');
   box.setAttribute('aria-label','精灵携带格');
   for(let i=0;i<3;i++){
     const btn=document.createElement('button');
     btn.type='button';btn.dataset.orbSlot=i;
     btn.onclick=e=>{
       e.preventDefault();e.stopPropagation();
       if(!OrbTeam.slots[i])return;
       btn.blur();
       if(gate==='pack')closeSheet(true);
       OrbTeam.select(i);paint()
     };
     box.appendChild(btn)
   }
   return box
 }
 function update(box,active){
   const slots=OrbTeam.slots;
   for(let i=0;i<3;i++){
     const btn=box.children[i],item=slots[i],key='Shift+'+(i+1);
     btn.disabled=!item;
     btn.setAttribute('aria-pressed',String(!!item&&active===i));
     btn.title=(touchUI?'':key+'　')+(item?item.name:'空携带格');
     btn.setAttribute('aria-label',btn.title);
     btn.innerHTML=item?icon(item.id)+'<b>⇧'+(i+1)+'</b>':'';
     const tint=item?.color;
     btn.style.setProperty('--glow',typeof tint==='number'?'#'+(tint&0xffffff).toString(16).padStart(6,'0'):tint||azure)
   }
 }
 // The inventory pauses the game, so its copies cannot depend on a later
 // render tick. Observe the sheet itself, never the draggable grid.
 function packOpened(){
   inventory=null;
   if($('sheet').hidden)return;
   const close=$('packClose');
   if(!close||!close.closest('.packWindow'))return;
   inventory=$('orbPackSlots')||roster('orbPackSlots');
   if(!inventory.isConnected)close.before(inventory);
   update(inventory,OrbTeam.held()?OrbTeam.selection:-1)
 }
 function init(){
    const css=document.createElement('style');
    css.textContent=style;document.head.appendChild(css);
    tray=roster('orbSlots');$('belt').after(tray);
    watches=new MutationObserver(packOpened);
    watches.observe($('sheet'),{childList:true,attributes:true,attributeFilter:['hidden','class']});
    const watcher=new ResizeObserver(()=>{layoutDirty=true});
    for(const id of ['heroTray','armory','mobile','stick','battle'])watcher.observe($(id));
    packOpened()
 }
 // Fit thirteen targets between the actual controls. Keep ten elements
 // in the original belt so inventory drag, number keys and order stay intact.
 function layout(){
   const battle=$('battle'),belt=$('belt'),w=innerWidth;
   battle.classList.remove('withCompanions');
   const b=belt.getBoundingClientRect();
   if(!b.width){layoutDirty=true;return}
   const edge=w<520?3:9;
   let left=edge,right=w-edge;
   for(const id of ['heroTray','armory','stick','mobBoard','mobTalk','fireTouch','leap','descend']){
     const r=$(id).getBoundingClientRect();
     if(!r.width||r.bottom<b.top+1||r.top>b.bottom)continue;
     if(r.right<w*.5)left=Math.max(left,r.right+6);
     else if(r.left>w*.5)right=Math.min(right,r.left-6)
   }
   const room=right-left,compact=room<540,tiny=room<386;
   const pad=tiny?2:compact?3:5,gap=tiny?1:compact?2:3,space=tiny?3:5;
   const target=Math.min(62,Math.max(28,Math.round(belt.firstElementChild?.getBoundingClientRect().width||42)));
   const size=Math.min(target,Math.floor((room-4*pad-4-gap*11-space)/13));
   const bw=size*10+9*gap+2*pad+2,ow=size*3+2*gap+2*pad+2;
   const start=Math.round(left+(room-bw-space-ow)*.5);
   const vars={orbSize:size,orbPad:pad,orbGap:gap,orbMid:start+bw*.5,orbStart:start+bw+space};
   for(const [k,v] of Object.entries(vars))battle.style.setProperty('--'+k,v+'px');
   battle.classList.add('withCompanions');
   layoutDirty=false
 }
 function paint(){
   if(!guard||race||viewer||mutedUI||gate==='home'){
     if(tray)tray.hidden=true;
     return
   }
   if(!tray)init();
   if(tray.hidden){tray.hidden=false;layoutDirty=true}
   const key=[innerWidth,innerHeight,touchUI,!!vehicle,!!vehicle?.rig,guard.free].join('/');
   if(layoutDirty||layoutKey!==key){layoutKey=key;layout()}
   const active=OrbTeam.held()?OrbTeam.selection:-1;
   const sig=[active,touchUI,...OrbTeam.slots.map(t=>t?t.id+'/'+t.name+'/'+t.color:'-')].join('|');
   if(signature!==sig){
     signature=sig;update(tray,active);
     $('battle').classList.toggle('orbChosen',active>=0);
     if(inventory?.isConnected)update(inventory,active)
   }
 }
 function clear(){
   if(!tray)return;
   signature=layoutKey='';layoutDirty=true;
   tray.hidden=true;inventory=null;
   $('battle').classList.remove('withCompanions','orbChosen')
 }
 const sea=0x1db7a5,glint=0x64ffdf,gold=0xffb23d,pale=0xfff2cf,shade=0x102334;
 const grip=M(),shell=M(),part=M(),pose=M(),piece=M(),joint=M();
 let facets,rims,handTypes,airTypes;
 function materialise(){
   if(facets)return;
   facets=new T.IcosahedronGeometry(.5,1);
   rims=new T.TorusGeometry(.5,.028,6,32)
 }
 function add(b,base,x,y,z,w,h,d,c,a=0,p=0,r=0,lit=false){
   piece.multiplyMatrices(base,trs(part,x,y,z,w,h,d,a,p,r));
   if(b instanceof Batch)b.add(piece,c,lit?7:0);
   else{
      b.setMatrixAt(b.count,piece);
      b.setColorAt(b.count++,col.setHex(c))
   }
 }
 // The same cut crystal, crossing brass meridians and diamond clasp are
 // used at arm's length and in flight. The jewel can inherit a companion's hue.
 function sphere(b,mat,t,tint){
   const [facet,band,glass,plate,lum]=b;
   add(facet,mat,0,0,0,1,1,1,sea,.21,.05,.06);
   add(band,mat,0,0,0,1.037,1.037,1.037,gold,.09,1.17,.087);
   add(band,mat,0,0,0,1.049,1.049,1.049,shade,-.76,.14,.47);
   add(glass,mat,0,0,0,1.102,1.102,1.102,glint,-.77,.128,.47,true);
   for(let j=0;j<3;j++){
     const a=j*TAU/3+t*.7,x=sin(a)*.495,y=cos(a)*.495;
     add(plate,mat,x,y,0,.135,.098,.145,gold,0,0,-a);
     add(lum,mat,x*1.083,y*1.083,0,.082,.041,.076,pale,0,0,-a,true)
   }
   add(plate,mat,0,0,.454,.481,.481,.122,shade,0,0,.785);
   add(plate,mat,0,0,.523,.393,.393,.056,gold,0,0,.785);
   add(plate,mat,0,0,.556,.271,.271,.054,0x10585c,0,0,.785);
   add(lum,mat,0,0,.584,.204,.204,.044,tint,0,0,.785,true);
   add(lum,mat,0,0,.609,.088,.088,.018,pale,0,0,.785,true)
 }
 function tint(item,fallback=glint){
   const color=item?.color;
   if(typeof color==='number')return color;
   return typeof color==='string'&&/^#[\da-f]{6}$/i.test(color)?parseInt(color.slice(1),16):fallback
 }
 function hand(){
   if(typeof handBall==='function')basketModel.held.visible=false;
   if(viewer||gate==='home'||vehicle||modeCam!==0||mutedUI||director?.cinema||director?.t>3.68||player.fly&&player.p<-.87)return;
   if(!handTypes){
     materialise();
     handTypes=[handBatch(facets),handBatch(rims),ringHand,hard,bright];
     handTypes[0].material.flatShading=true
   }
   for(const b of handMeshes)b.count=0;
   hcam.aspect=W/H;hcam.updateProjectionMatrix();
   const item=OrbTeam.slots[OrbTeam.selection],hue=tint(item);
   const t=sim,bob=clamp(player.speed*.132);
   const flight=OrbTeam.fx.find(q=>q.kind==='ball'&&q.age<.39);
   const swing=flight?sin(PI*clamp(flight.age/.39)):0;
   // In portrait mode the right edge is occupied by the action buttons.
   // Lower the wrist under the reticle instead of hiding the jewel behind it.
   const narrow=clamp((1.17-hcam.aspect)*1.7);
   const s=clamp(hcam.aspect*.5,.278,.672);
   const x=mix(clamp(hcam.aspect*.146,.086,.308),.016,narrow)+sin(player.step)*bob*.008-.051*swing;
   const y=-.183+.059*narrow+.006*cos(2*player.step)*bob+.004*sin(t*2.22)-.061*lifting+.039*swing;
   trs(grip,x,y,-.516-.108*swing,s,s,s,-.257,.071-.186*swing,-.183+.14*swing);
   const body=(x,y,z,w,h,d,c,a=0,p=0,r=0)=>add(hard,grip,x,y,z,w,h,d,c,a,p,r);
   const glove=0x293b4a,cuff=0x136661;
   body(.009,-.064,.174,.156,.149,.321,shade,0,.33);
   for(let j=0;j<3;j++)body(.009,-.044-j*.011,.119+j*.03,.167,.154,.024,j===0?gold:cuff,0,.33);
   body(0,-.018,.069,.169,.118,.097,glove,0,.227);
   body(0,-.018,-.017,.159,.079,.157,shade);
   body(0,.009,-.01,.173,.041,.119,cuff);
   body(.066,.008,.071,.039,.088,.061,glove,0,.13);
   for(let j=0;j<3;j++)add(bright,grip,.017+j*.016,.046,.082,.009,.008,.034,glint,-.21);
   for(let i=0;i<4;i++){
     const q=(i-1.5)*.038,h=1-abs(i-1.3)*.118;
     joint.multiplyMatrices(grip,trs(pose,q,0,-.089,1,h,h,-q*2.7,.35-.176*swing,0));
     add(hard,joint,0,0,-.03,.036,.047,.077,glove);
     add(hard,joint,0,.023,-.084,.035,.081,.047,shade,0,-.29);
     add(hard,joint,0,.069,-.092,.038,.054,.044,cuff);
     add(hard,joint,0,.106,-.081,.035,.043,.045,i===0?gold:glove,0,.62)
   }
   body(-.081,.035,.003,.06,.064,.093,glove,.29,.37);
   body(-.099,.071,-.019,.048,.069,.058,cuff,.14,.26,.16);
   body(-.099,.106,-.036,.048,.042,.055,glove,.09,.19,.06);
   body(-.101,.114,-.023,.032,.021,.037,gold,.11,.16);
   const radius=.191*(1-swing),lift=.131+.005*sin(t*3.12);
   shell.multiplyMatrices(grip,trs(pose,-.006,lift,-.049,radius,radius,radius,-.07+.061*sin(t*1.51),-.165,.153+.056*cos(t)));
   if(!flight||swing<.39)sphere(handTypes,shell,t,hue);
   glowHand.color.setHex(hue);glowHand.position.set(-.043,lift,-.018).applyMatrix4(grip);
   glowHand.intensity=.016+.005*sin(t*3.12);
   for(const b of handMeshes){
     if(!b.count)continue;
     b.instanceMatrix.needsUpdate=true;
     if(b.instanceColor)b.instanceColor.needsUpdate=true
   }
   renderer.clearDepth();renderer.render(hands,hcam)
 }
 const trails=new WeakMap();
 function trail(q,color){
   let dots=trails.get(q);
   if(!dots){dots=[];trails.set(q,dots)}
   if(!dots.length||q.age-dots[0].at>.022){
     if(dots.length>6)dots.pop();
     dots.unshift({x:q.x,y:q.y,z:q.z,at:q.age})
   }
   for(let i=1;i<dots.length;i++){
     const p=dots[i],fade=clamp(1-(q.age-p.at)/.218);
     if(!fade)continue;
     const size=.065*fade;
     frag.add(trs(pose,p.x,p.y,p.z,size,size,size,sim),i%2?color:gold,7);
     billboard(p.x,p.y,p.z,.32*fade,color,.53*fade,3)
   }
 }
 function draw(){
   if(!OrbTeam.fx.length)return;
   if(!airTypes){
     materialise();
     const edge=new Batch(rims,128,true,false,false);
     airTypes=[new Batch(facets,64,true,true,false),edge,edge,dyn,drops]
   }
   for(const q of OrbTeam.fx){
     const {x,y,z,age}=q,color=tint(q),u=clamp(age/Math.max(.01,q.life));
     if(q.kind==='ball'){
       const d=clamp(camera.position.distanceTo(q)*.019,.234,.468);
       trs(shell,x,y,z,d,d,d,age*6,age*11,age*4.3);
       sphere(airTypes,shell,age,color);
       billboard(x,y,z,d*2.14,color,.47,3);trail(q,color);
       continue
     }
     const miss=q.kind==='miss',out=q.kind==='out';
     const a=miss?0xff985a:out?gold:color;
     const wave=sin(u*PI),span=miss?.32:out?1.12:.903;
     const h=out?1-(1-u)**3:(1-u)**1.37;
     const radius=span*(miss?u:h);
     const ring=airTypes[1];
     const n=miss?7:18;
     for(let i=0;i<n;i++){
       const angle=i*2.39996+age*(out?-4:6),d=radius*(.61+.39*(i%3)/2);
       const dx=x+cos(angle)*d,dz=z+sin(angle)*d;
       const dy=y+sin(i*4.11)*d*.66+u*(out?.79:miss?-.2:.163);
       const size=(miss?.057:.094)*wave;
       const c=miss?gold:i%3===0?pale:i%3===1?a:glint;
       frag.add(trs(pose,dx,dy,dz,size*.69,size*1.71,size*.69,angle,angle+.73),c,7)
     }
     if(!miss){
       for(let j=0;j<2;j++){
         const w=(.146+radius*1.85)*(1-j*.14);
         ring.add(trs(pose,x,y+(out?u:.5-u)*(.38+j*.235),z,w,w,w,age*2,HPI+.28*cos(age*5+j*PI),.26*sin(j*PI+age*6)),j?glint:gold,7)
       }
       const d=.216*(out?1-u:wave);
       trs(shell,x,y+u*.14,z,d,d,d,sim*4,sim*2);
       sphere(airTypes,shell,age,color)
     }
     billboard(x,y,z,(.4+radius*2.6),a,.67*wave,4);
     billboard(x,y,z,miss?.62:2.8,a,.88*wave,3)
   }
 }
 return {paint,clear,hand,draw,icon}
})();
