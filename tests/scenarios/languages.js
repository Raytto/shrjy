  function languages(){
    const lang=window.parkLanguage, titles=['守护软件园','Wreck Chengdu'];
    const sheet=$('sheet');
    const toggle=()=>click(point(sheet.querySelector('[data-language]')).el);
    const refresh=()=>{draw();UI.refresh(document.body)};
    const gym=k=>parkStops.find(p=>p.kind===k&&p.title.includes('D4'));
    const go=p=>{
      stand(p.px,p.py??.04,p.pz,atan2(p.x-p.px,p.pz-p.z));
      player.p=-.16;cool=0;viewCamera(.2);syncUI();refresh();
      expect(nearestStop()===p,'Exercise unavailable '+p.title)
    };
    expect(!lang.en&&document.title===titles[0],'A bare link must load Chinese');
    try{
      beginGame(false,0,true);closeSheet(false);leaveLook(false);entryMenu();draw();
      const g=guard,hero=player;
      toggle();
      expect(lang.en&&document.title===titles[1]&&document.documentElement.lang==='en','English language button');
      for(const text of ['精灵球 +10　·　瞄准路人投出精灵球，就能尝试收服','精灵球 +10　·　现有 20 个',
        '微光手枪子弹耗尽 · 所有枪已空，切换为拳头','微光手枪子弹耗尽 · 已切换到轻羽弩，请换弹',
        '微光手枪子弹耗尽 · 拾取并切换到 轻羽弩 · 装填中'])
        expect(!/[一-龥]/.test(UI.text(text)),'Equipment notice in English '+UI.text(text));
      expect($('pauseTitle').textContent===titles[1]&&!sheet.querySelector('.startLine'),'Single menu title');
      expect(document.querySelector('#splash .loadMark b').textContent===titles[1]&&document.querySelector('#splash .loadMark em').hidden,'Single loading title');
      expect(!/[一-龥]/.test($('playNow').textContent),'Play control in English');
      expect(sheet.querySelector('.pauseTop span[translate=no]').innerText.includes('软件园'),'Keep the address in Chinese');
      for(const place of ['红旗连锁','天府大道','龙泉山','浣溪茶府','软件园 D4','锦江','环球中心']){
        expect(UI.text(place)===place,'Translated landmark '+place+' -> '+UI.text(place));
      }
      for(const [name,id] of [['controls','Controls'],['settings','Settings'],['travel','Fast travel'],['street','City & gear']]){
        const btn=sheet.querySelector('[data-go="page-'+name+'"]');
        expect(btn.innerText.includes(id),'Navigation button '+btn.innerText);
        action('page-'+name);refresh();
        if(name==='travel'){
           expect(gate==='map'&&$('mapPick').innerText==='Drop pin','Fast travel map');
           for(const [id] of quickStops)expect(sheet.querySelector('[data-site="'+id+'"] strong').textContent===districts[id].name,'Local name '+id);
           click($('atlasClose'));continue
        }
        expect(gate==='pause'&&sheet.querySelector('[data-go="page-main"]'),'Submenu '+name);
        if(name==='street'){
          const about=sheet.querySelector('.districtIntro');
          expect(about.querySelector('h3').textContent===titles[1]&&about.querySelector('em').innerText==='Monsters defeated. Office destroyed. See you Monday.','English tagline');
          expect(about.innerText.includes('map data')&&about.innerText.includes('mahjong table')&&about.innerText.includes('金融城'),'Description in English with local place names');
          lang.set(false);expect(about.querySelector('em').innerText==='怪兽打完了，办公室也没了。周一照常上班。'&&about.innerText.includes('工位')&&about.innerText.includes('四川麻将')&&about.querySelector('h3').textContent===titles[0],'Chinese description');
          lang.set(true)
        }
        action('page-main')
      }
      mockLock(()=>{
        action('resume');go(gym('tread'));tap('KeyE');stepGame(.2);refresh();
        expect($('leisureName').textContent==='Treadmill'&&$('promptBar').textContent.includes('Space'),'English controls for treadmill '+$('promptBar').textContent);
        const stool=player.stool,t=g.time;
        openMenu();refresh();toggle();refresh();
        expect(!lang.en&&document.title===titles[0]&&$('playNow').innerText.includes('继续游戏'),'Back to Chinese');
        expect(g===guard&&hero===player&&player.stool===stool&&t===g.time,'Switching language must not restart the game');
        action('resume');stepGame(.08);refresh();
        expect($('leisureName').textContent==='跑步机','Previous language leaked into HUD');
        tap('KeyE');openMenu();refresh();toggle();action('resume');tap('KeyI');refresh();
        expect(gate==='pack'&&sheet.innerText.includes('Inventory'),'Inventory in English');
        tap('Escape');if(gate)closeSheet(false)
      });
      const note=document.createElement('textarea');
      note.value='成都，测试输入';note.placeholder='守护软件园';document.body.append(note);
      try{UI.refresh(note);expect(note.value==='成都，测试输入'&&note.placeholder===titles[1],'Preserve user text')}finally{note.remove()}
      return withPad({draw,expect},({packet,btn})=>{
        packet();btn(0);refresh();
        expect(padActive&&!gate&&!guard.awaitStart,'Start with controller in English');
        go(gym('spin'));btn(15);packet([],[],24,true);refresh();
        const q=player.stool,shots=guard.shots,slow=q?.speed;
        expect(q?.mode==='spin'&&$('promptBar').textContent.includes('RT')&&$('leisureName').textContent==='Spin bike','D-pad action');
        packet([7],[],80,true);refresh();
        expect(q.speed>slow*1.75&&guard.shots===shots,'Right trigger speeds up the bike');
        packet([],[],46,true);btn(15);refresh();
        expect(!player.stool&&!handFire&&guard.shots===shots,'Stop exercising without firing');
        btn(9);refresh();expect(gate==='pause'&&sheet.innerText.includes('Gamepad'),'Controller pause menu');
        return {title:titles[1],switching:true,pad:true,places:true}
      })
    }finally{lang.set(false);if(gate)closeSheet(false)}
  }
