// Pure UI state. Selecting colours, randomising and turning the model do
// not send traffic or grant any equipment. Only the caller commits a draft.
function mountCharacter(host,initial,english=false){
 const {fields,identity,looks,generate,encode}=WardrobeB;
 const tr=(cn,en)=>english?en:cn;
 const en={
   sex:'Gender|Male|Female',face:'Face|Bright|Kind|Delicate|Bold|Focused|Round',skin:'Skin tone|Apricot|Peach|Sand|Honey|Chestnut|Umber',
   glasses:'Glasses|None|Square|Thin|Shades',hair:'Hair|Side part|Wavy|Crop|Curtains|Bob|Long|Ponytail|Bun|Twin tails',
   dye:'Hair colour|Jet|Cocoa|Auburn|Flax|Navy|Silver|Plum|Walnut',hat:'Headwear|None|Cap|Bucket|Beanie',
   cap:'Hat colour|Match|Navy|Cream|Gold|Teal|Brick|Blue|Rose',
   top:'Top|Zip top|T-shirt|Polo|Hoodie|Shirt|Varsity|Workwear',
   coat:'Top colour|Gold|Jade|Coral|Blue|Cream|Charcoal|Violet|Sky|Lime|Rose|Khaki|Pine',
   legs:'Bottoms|Cargo|Straight|Joggers|Shorts|Jeans',
   pants:'Bottom colour|Navy|Black|Denim|Grey|Sand|Pine|Ivory|Coffee|Lilac|Slate',
   shoes:'Shoes|Black|Cream|Amber|Red|Blue|Green|Grey|Brown|Pink|Lilac'
 };
 const groups=[[],['face','skin','glasses'],['hair','dye'],['hat','cap'],['top','coat'],['legs','pants','shoes']];
 const tabs=tr(['搭配','脸部','发型','帽子','上衣','裤鞋'],['Looks','Face','Hair','Hats','Top','Legs']);
 let s=identity(initial),page=0,turn=-.38,action=0,zoom=false,stop=false,dirty=true,drag=null,last=0,token=0;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const actions=tr(['站立','走路','挥手'],['Idle','Walk','Wave']);
 const prop=(key,i)=>{
   const f=fields[key];return english?en[key].split('|')[i+1]:i<0?f.title:f.values[i]
 };
 const button=(key,val,text,selected,id='',attrs='')=>'<button type="button" '+(id?'id="'+id+'" ':'')+'data-pick-key="'+key+'" data-index="'+val+'" '+(selected==null?'':'aria-pressed="'+selected+'" ')+attrs+'>'+text+'</button>';
 let thumbnails=[];
 const mini='<b class="bMini" aria-hidden="true"><i></i></b>';
 function paintMini(){
    // Spread small previews over a few frames. A new tab cancels queued
    // thumbnails, and cached renders are reused after any further edits.
    for(let i=0;i<2&&thumbnails.length&&!CharacterView.full;i++){
       const icon=thumbnails.shift(),b=icon.closest('button');
       const k=b.dataset.pickKey,index=Number(b.dataset.index);
       const raw=k==='template'?identity({...looks[index][1],sex:s.sex}):{...s,[k]:index};
       if(k==='face')raw.glasses=0;
       if(k==='hair')raw.hat=0;
       const style=BModel.style(raw,{glove:true}),angle=k==='hair'?(index>=5?-1.08:-.59):-.23;
       CharacterView.prefetch(style,angle).then(src=>{
         if(!stop&&icon.isConnected)icon.style.backgroundImage='url("'+(src||CharacterView.portrait(style,true,angle))+'")'
       })
    }
 }
 const options=key=>{
   const f=fields[key],swatches=f.colors;
   let html='<div class="bField" data-field-key="'+key+'"><div class="bCaption">'+prop(key,-1)+(swatches?'<b>'+prop(key,s[key])+'</b>':key==='hair'&&s.hat?'<b>'+tr('小图为摘帽效果','Without hats below')+'</b>':'')+'</div>';
   html+='<div class="'+(swatches?'bSwatches':'bChoices')+'" role="group" aria-label="'+prop(key,-1)+'">';
   for(let i=0;i<f.values.length;i++){
     const label=prop(key,i),color=swatches&&swatches[i];
     const a='aria-label="'+label+'" title="'+label+'"'+(color?' style="--hue:#'+color.toString(16).padStart(6,'0')+'"':'');
     html+=button(key,i,color?'<i></i>':['face','hair','hat'].includes(key)?mini+label:label,s[key]===i,'bOpt-'+key+'-'+i,a)
   }
   return html+'</div></div>'
 };
 host.translate=false;host.classList.add('bStudio');
 host.innerHTML='<div class="bStage"><canvas aria-label="'+tr('三维形象，拖动旋转','3D model. Drag to rotate.')+'"></canvas>'+
   '<div class="bLens">'+button('zoom',0,tr('看脸','Face'),false,'bZoom')+button('pose',0,actions[0],null,'bPose')+'</div>'+
   '<div class="bTurn">'+button('rotate',-1,'‹',null,'bLeft','aria-label="'+tr('向左转','Turn left')+'"')+
   '<span>'+tr('拖动旋转','Drag to turn')+'</span>'+button('rotate',1,'›',null,'bRight','aria-label="'+tr('向右转','Turn right')+'"')+'</div></div>'+
   '<div class="bOptions"><div class="bBar"><nav>'+tabs.map((v,i)=>button('tab',i,v,i===0,'bTab-'+i)).join('')+'</nav></div>'+
   '<div class="bScroll"></div><div class="bMix">'+button('random',0,tr('随机搭配','Shuffle'),null,'bRandom')+button('reset',0,tr('还原','Reset'),null,'bReset')+'</div></div>';
 const root=host.querySelector('.bScroll'),canvas=host.querySelector('canvas'),ctx=canvas.getContext('2d'),live=CharacterView.fitting(ctx);
 const lens=host.querySelector('#bZoom'),pose=host.querySelector('#bPose');
 function redraw(reset=false){
   const y=reset?0:root.scrollTop;
   const prev=document.activeElement;
   const focus=prev&&root.contains(prev)?prev.id:'';
   const code=encode(s).join('.');
   root.innerHTML=page?groups[page].filter(k=>k!=='cap'||s.hat).map(options).join(''):
     options('sex')+'<div class="bCaption">'+tr('快速搭配','Starter looks')+'</div><div class="bPresets">'+looks.map(([name,values],i)=>{
       const spec=identity(values);
       const mark=code===encode({...spec,sex:s.sex}).join('.');
       const stripes=['coat','pants','shoes'].map(k=>'<i style="background:#'+fields[k].colors[spec[k]].toString(16).padStart(6,'0')+'"></i>').join('');
       return button('template',i,mini+'<b class="bSetName">'+tr(name,['Guardian','Developer','Commuter','Runner','Skater','Explorer'][i])+'<span>'+stripes+'</span></b>',mark,'bSet-'+i)
     }).join('')+'</div><p>'+tr('搭配保留当前性别。各部位都能单独调整。','Looks keep your gender. Customise every part in the tabs.')+'</p>';
   thumbnails=Array.from(root.querySelectorAll('.bMini>i'));
   root.scrollTop=y;
   if(focus)host.querySelector('#'+focus)?.focus({preventScroll:true});
   host.querySelectorAll('[data-pick-key=tab]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===page)));
   lens.textContent=zoom?tr('全身','Full'):tr('看脸','Face');lens.setAttribute('aria-pressed',String(zoom));
   pose.textContent=actions[action];dirty=true;
 }
 function handle(event){
   const b=event.target.closest('button');if(!b||!host.contains(b)||b.disabled)return;
   const k=b.dataset.pickKey,i=Number(b.dataset.index);
   switch(k){
    case 'tab':page=i;zoom=i>0&&i<4;redraw(true);return;
    case 'zoom':zoom=!zoom;break;
    case 'pose':action=(action+1)%3;zoom=false;break;
    case 'rotate':turn+=i*Math.PI/4;break;
    case 'random':s={...generate(Math.floor(Math.random()*2147483647)),sex:s.sex};break;
    case 'template':s=identity({...looks[i][1],sex:s.sex});break;
    case 'reset':s=identity(initial);turn=-.38;action=0;zoom=page>0&&page<4;break;
    default:if(!Object.hasOwn(fields,k))return;s[k]=i
   }
   redraw()
 }
 host.addEventListener('click',handle);
 canvas.onpointerdown=e=>{drag={id:e.pointerId,x:e.clientX,turn};if(e.isTrusted)canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag?.id===e.pointerId){turn=drag.turn+(e.clientX-drag.x)*.017;dirty=true}};
 canvas.onpointercancel=canvas.onpointerup=canvas.onlostpointercapture=()=>{drag=null};
 let w=0,h=0;
 function paint(t){
   if(stop||!host.isConnected)return;
   token=requestAnimationFrame(paint);
   // Once a look has been accepted, keep the confirmed pose. The
   // progress strip can resize the editor again just before it closes.
   // A late GPU read then stalls the first street or phone frame.
   if(document.hidden||(!dirty&&t-last<33))return;
   if(thumbnails.length)paintMini();
   if(host.inert&&!dirty)return;
   const ratio=Math.min(2,window.devicePixelRatio||1,Math.sqrt(720000/Math.max(1,canvas.clientWidth*canvas.clientHeight)));
   const width=Math.round(canvas.clientWidth*ratio),height=Math.round(canvas.clientHeight*ratio);
   if(!(width&&height))return;
   if(width!==w||height!==h){canvas.width=w=width;canvas.height=h=height;dirty=true}
   if(reduced&&!dirty&&action===0)return;
   const time=reduced&&!action ? .18 : t*.001;
   if(!live.draw(w,h,BModel.style(s,{glove:true}),turn,zoom,time,['idle','walk','wave'][action]))return;
   dirty=false;last=t
 }
 redraw(true);token=requestAnimationFrame(paint);
 return {parts:()=>encode(s),lock(value){host.inert=value},
    stop(){stop=true;live.stop();cancelAnimationFrame(token);host.removeEventListener('click',handle)}}
}
