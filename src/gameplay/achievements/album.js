 const skyline='<svg id="stArt" viewBox="0 0 370 102" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><circle cx="233" cy="55" r="31" fill="#ffca5c" opacity=".85"/><path fill="#0e2334" d="M0 102 36 70h16V41h16v24h9V28l20-8v45h10V42h22V22h10V8h20v40h13V25l17 4v34h14V47h10v18h46V37h14V15l8-5 7 5v47h7V30h10v30h17l48 42Z"/><path fill="#173343" d="M7 101v-14l30-24h34v14h26V64h34l30 15h31q38-4 54-21 21 21 68 23l41 21z"/><path fill="none" stroke="#77dec9" stroke-width="1.2" d="m8 87 30-24h33v14h25V64h36l29 15h32q38-4 53-21 21 21 68 23"/><path stroke="#8dcfcb" opacity=".69" stroke-dasharray="2 4" stroke-width="4" d="M84 33v26M89 33v26M143 20v36M151 20v36M180 35v20M280 23v47"/><path stroke="#ffc34c" stroke-width="3" stroke-dasharray="4 5" d="M32 82h42M115 83h29M207 87h110"/></svg>';
 const fmt=(a,n)=>a.id==='air'?(n/100).toFixed(2):n;
 const bar=(v,m)=>'<span class="stFill"><i style="width:'+100*v/m+'%"></i></span>';
 const two=n=>String(n).padStart(2,'0');
 const data=(a)=>{
   const won=!!a.ord,hidden=!won&&a.clue,show=views.has(a.id);
   const text=hidden?(show?a.clue:'找到这枚隐藏勋章的解锁方式。'):a.desc;
   const right=hidden?'<button class="stTip" data-st="hint-'+a.id+'" aria-expanded="'+show+'">'+(show?'收起提示':'看提示')+'</button>':
      won&&a.ord>fresh?'<span class="stRecent">新达成</span>':'<span>'+groups[a.g][0]+'</span>';
   const status=won?'<small>第 '+a.ord+' 枚　·　'+two(floor(a.minute/60))+':'+two(a.minute%60)+' 达成</small>':
      a.maxVal===1?'<small>尚未达成</small>':bar(a.value,a.maxVal)+'<small>'+fmt(a,a.value)+' / '+fmt(a,a.maxVal)+' '+a.unit+'</small>';
   return '<article class="stCard'+(won?' stWon':'')+'" data-medal="'+a.id+'"><span class="stCoin">'+svg(hidden?'secret':a.id)+(won?'<i>'+svg('check')+'</i>':'')+'</span><div class="stCopy"><div>'+(hidden?'隐藏成就 '+(a.n-total+4):a.title)+right+'</div><p>'+text+'</p><div class="stProgress">'+status+'</div></div></article>'
 };
 function select(k=tab,which=filter){
   tab=(k+groups.length)%groups.length;filter=which;
   const list=tab?cards.filter(c=>c.g===tab):cards.slice();
   const n=list.reduce((acc,c)=>acc+Number(!!c.ord),0);
   put('stSection',tab?groups[tab][0]:'全部成就');put('stTotal',n+' / '+list.length);
   for(const b of $('stRail').children)b.setAttribute('aria-pressed',String(Number(b.dataset.cg)===tab));
   for(const b of $('stScope').children)b.setAttribute('aria-pressed',String(b.dataset.st==='f'+filter));
   const chosen=list.filter(c=>!filter||(filter===1?!c.ord:c.ord));
   if(!tab)chosen.sort((a,b)=>b.ord-a.ord||b.value/b.maxVal-a.value/a.maxVal||a.n-b.n);
   const empty=filter===2?
      ['还没有勋章',tab===7?'在隐藏分类里点「看提示」试试。':tab?'试试「'+list[0].title+'」　'+list[0].desc:'去 D 区打卡，或到球场投进一球。']:
      ['这一页已集齐',count===total?'本局已集齐全部 '+total+' 枚勋章。':'看看其他街区还有什么新发现。'];
   $('stPages').innerHTML=chosen.length?chosen.map(data).join(''):'<div class="stEmpty">'+svg(filter===2?'pin':'star')+'<strong>'+empty[0]+'</strong>'+empty[1]+'</div>';
   $('stPages').scrollTop=0
 }
 function open(){
    if(!guard||director||viewer||gate&&gate!=='pause')return;
    sample(guard);
    fromPause=gate==='pause';fresh=openedAt;openedAt=count;views.clear();
    if(flash)flash.hidden=true;
    pending.length=0;hold=null;
    style();
    const nav=groups.map(([label,ic],i)=>{
       const n=i?cards.reduce((sum,a)=>sum+Number(a.g===i&&a.ord>0),0):count,size=i?rows[i-1].length:total;
       return '<button data-cg="'+i+'" class="'+(n===size?'stFull':'')+'">'+svg(ic)+label+'<small>'+n+'/'+size+'</small></button>'
    }).join('');
    const buttons=['全部','进行中','已达成'].map((label,i)=>'<button data-st="f'+i+'">'+label+'</button>').join('');
    const out=fromPause?'返回暂停':'返回游戏';
    openSheet('trophy','<section id="stAlbum" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="stTitle">'+
      '<header id="stHeader">'+skyline+medal+
      '<div><h2 id="stTitle">街区成就</h2><p><span class="stLong">本局收集 · </span>复活保留，重开清空</p></div>'+
      '<div id="stHeadCount"><div><small>'+(count===total?'全部集齐':'已收集')+'</small><b>'+count+'</b><span>/ '+total+'</span></div>'+bar(count,total)+'</div>'+
      '<button class="stExit" data-st="back" aria-label="'+out+'" title="'+out+'">'+svg('x')+'</button></header>'+
      '<div id="stBody"><nav id="stRail" aria-label="成就分类">'+nav+'</nav><div id="stShelf">'+
      '<div id="stFilters"><div id="stCaption" aria-live="polite"><span id="stSection"></span><b id="stTotal"></b></div><div id="stScope">'+buttons+'</div></div>'+
      '<div id="stPages" tabindex="0" aria-label="本局成就列表"></div></div></div>'+
      '<footer id="stFooter"><p>'+(touchUI||guard.rushMode?'火力全开期间不计守城进度':'<span class="stLong">← → 切换分类　·　</span>火力全开期间不计守城进度')+'</p>'+
      (fromPause?'<button data-st="back">返回暂停'+(touchUI?'':' <kbd>Esc</kbd>')+'</button>':'')+
      '<button class="stContinue" data-st="play">继续游玩'+(touchUI?'':' <kbd>'+(fromPause?'H':'F4')+'</kbd>')+'</button></footer></section>');
    select(0,0);
    const root=$('stAlbum');
    root.onclick=e=>{
       const b=e.target.closest('button');
       if(!b||!root.contains(b)||gate!=='trophy')return;
       e.preventDefault();e.stopPropagation();sfx('click');
       if(b.dataset.cg!==undefined){select(Number(b.dataset.cg),filter);return}
       const v=b.dataset.st;
       if(v==='play')resumeGame();
       else if(v==='back')leave();
       else if(v&&v.startsWith('hint-')){
          const id=v.slice(5),el=b.closest('.stCard');
          if(views.has(id))views.delete(id);else views.add(id);
          el.outerHTML=data(index[id]);
          root.querySelector('[data-st="'+v+'"]')?.focus({preventScroll:true})
       }
       else if(v&&/^f[012]$/.test(v))select(tab,Number(v[1]))
    };
    root.focus({preventScroll:true})
 }
 function leave(){
   if(fromPause)openMenu(pauseParent||'main','trophy');else closeSheet()
 }
 function key(e,k){
   if(gate==='trophy'){
      if(k==='Tab'){
         const focus=$('stAlbum').querySelectorAll('button,[tabindex="0"]');
         const first=focus[0],last=focus[focus.length-1],el=document.activeElement;
         if(e.shiftKey&&(el===first||el===$('stAlbum'))||!e.shiftKey&&el===last){
            e.preventDefault();(e.shiftKey?last:first).focus()
         }
         return true
      }
      if((k==='Enter'||k==='Space'||k==='NumpadEnter')&&e.target?.tagName==='BUTTON')return true;
      if(k==='ArrowUp'||k==='ArrowDown'||k==='PageUp'||k==='PageDown'||k==='Home'||k==='End'){
         e.preventDefault();
         const el=$('stPages');
         el.scrollTop+=k==='Home'?-el.scrollHeight:k==='End'?el.scrollHeight:
            (k==='PageUp'||k==='ArrowUp'?-1:1)*(k.startsWith('Page')?el.clientHeight*.91:79);
         return true
      }
      e.preventDefault();if(e.repeat)return true;
      if(k==='Escape'||k==='F4')leave();
      else if(k==='KeyH'||k==='KeyP')resumeGame();
      else if(k==='ArrowRight'||k==='ArrowLeft'){
         select(tab+(k==='ArrowRight'?1:-1),filter);$('stRail').children[tab].scrollIntoView({block:'nearest'})
      }
      return true
   }
   if(k!=='F4'||e.altKey||e.ctrlKey||e.metaKey||!guard||viewer||director||gate&&gate!=='pause')return false;
   e.preventDefault();
   if(!e.repeat)open();
   return true
 }
