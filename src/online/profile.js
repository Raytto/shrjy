// The picker reads only a display name and avatar. Do not enter the
// waiting room (or create an admission ticket) until a mode is chosen.
async function accountMenu(){
 const sheet=$('sheet');
 if(!hosted||!sheet.querySelector('.modeSelect'))return;
 const host=document.createElement('div');
 host.id='streetAccount';host.hidden=true;sheet.append(host);
 const data=await window.parkOnline.request('recall',{profile:'read'});
 if(!host.isConnected||!data.profile)return;
 let profile=data.profile,busy=false;
 host.hidden=false;
 host.innerHTML='<button id="profileBadge" type="button" aria-expanded="false" aria-controls="profileMenu"></button><div id="profileMenu" hidden></div>';
 const badge=$('profileBadge'),box=$('profileMenu');
 const button=(id,label)=>'<button type="button" data-account="'+id+'">'+label+'</button>';
 function badgeText(){
   badge.innerHTML=avatar(profile.avatar)+'<b translate="no">'+esc(profile.name)+'</b><span aria-hidden="true">⌄</span>';
 }
 function closeCard(){
   if(busy)return;
   box.hidden=true;badge.setAttribute('aria-expanded','false');box.replaceChildren()
 }
 function draw(view,warning=''){
   if(!host.isConnected)return;
   box.hidden=false;badge.setAttribute('aria-expanded','true');
   const back=button('back','返回');
   let html=button('avatar','更换头像')+button('name','改名')+button('leave','退出账号');
   if(view==='avatar'){
     html='<strong>更换头像</strong><div class="onAvatars">'+colors.map((_,i)=>'<button type="button" data-pick="'+i+'" aria-label="头像 '+(i+1)+'" aria-pressed="'+(profile.avatar===i)+'">'+avatar(i)+'</button>').join('')+'</div>'+back
   }else if(view==='name'){
     html='<label for="profileName">改名</label><input id="profileName" maxlength="24" value="'+esc(profile.name)+'" autocomplete="off"><small>2 至 12 个汉字、字母、数字或下划线</small><div>'+back+button('save','保存')+'</div>'
   }
   box.innerHTML=html+'<small id="profileError" role="alert"></small>';
   if(window.parkLanguage.en)UI.refresh(box);
   put('profileError',warning);
   if(view==='name'){$('profileName').focus();$('profileName').select()}
 }
 async function save(op,i){
   if(busy)return;
   busy=true;host.setAttribute('aria-busy','true');
   const leave=op==='leave';
   const result=await window.parkOnline.request(leave?'forget':'recall',leave?{}:{
     profile:op==='save'?'name':'avatar',name:$('profileName')?.value,avatar:i,current:profile.name
   });
   busy=false;host.removeAttribute('aria-busy');
   if(!host.isConnected)return;
   if(result.error){put('profileError',result.error);return}
   if(leave||!result.profile){
     host.remove();notice(leave?'已退出账号':'请重新登录');return
   }
   profile=result.profile;badgeText();closeCard();badge.focus({preventScroll:true})
 }
 badgeText();
 badge.onclick=()=>box.hidden?draw():closeCard();
 box.onclick=e=>{
   const el=e.target.closest('button');if(!el||busy)return;
   if(el.hasAttribute('data-pick'))return save('avatar',+el.dataset.pick);
   const op=el.dataset.account;
   if(op==='save'||op==='leave')save(op);else draw(op)
 };
 host.onkeydown=e=>{
   if(e.code==='Escape'){e.preventDefault();e.stopPropagation();closeCard();badge.focus();return}
   if(e.target.id==='profileName'){
     e.stopPropagation();
     if(!e.isComposing&&e.code==='Enter'){e.preventDefault();save('save')}
   }
 };
 // Attach to the transient panel instead of accumulating document listeners.
 sheet.onpointerdown=e=>{if(host.isConnected&&!host.contains(e.target))closeCard()};
}
