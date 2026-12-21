   const signs={},blue=0x006bb5,ice=0x19b5ea,navy=0x14345b,ink=0x132737,white=0xecf2f3,steel=0xa4bdc6,silver=0xc7d8dd,yellow=0xffc336;
   const sides=[-1,1],doors=[-24,-16,-8,0,8,16,24],columns=[-20,-12,-4,4,12,20];
   function label(id,W,H){
      const node=document.createElement('canvas');node.width=W;node.height=H;
      const g=node.getContext('2d'),tex=keep(new T.CanvasTexture(node));
      // The city's linear target expects already encoded sign colours.
      tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
      const mat=keep(new T.MeshBasicMaterial({map:tex,toneMapped:false}));
      signs[id]={g,tex,mat,W,H};
   }
   for(let id of ['station','exit','go1','go-1','line1','line-1','front1','front-1','welcome'])label(id,1024,192);
   for(let d of sides)label('monitor'+d,768,384);
   label('name',256,768);label('city',768,512);label('note',512,96);label('tag',384,182);
   const bl='#006ab7',sky='#21c1f4',dk='#0a1c2b',yl='#ffd74a',wh='#ffffff';
   function board(id,bg){
     const {g,tex,W,H}=signs[id];tex.needsUpdate=true;
     const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
     const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
     const text=(str,x,y,size,col=wh,max=W-10,align='center')=>{
       g.font='bold '+size+'px "Microsoft YaHei UI","Microsoft YaHei",sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.fillText(str,x,y,max)
     };
     rect(0,0,W,H,bg);return {g,rect,dot,text}
   }
   let memo='';
   function paint(s){
      let names=s.names?.length?s.names:['孵化园','天府三街','华府大道'],i=Math.max(0,Math.min(names.length-1,s.i|0)),name=String(names[i]);
      const exit=MetroMap.stops[i]?.name===name?MetroMap.stops[i].exits[s.j??0]?.code:null;
      const key=names.join('|')+':'+i+':'+exit;if(key===memo)return;memo=key;
      let {rect,dot,text}=board('station',wh);
      rect(0,146,1024,46,bl);rect(0,0,20,138,bl);
      text(name,512,76,96,dk,888);text('CHENGDU METRO    /    LINE  1',512,169,29,wh);
      ({rect,dot,text}=board('name',bl));rect(0,0,256,16,sky);dot(128,96,65,wh);text('1',128,94,105,bl);
      const chars=[...name],size=Math.min(108,455/chars.length);
      chars.forEach((c,j)=>text(c,128,426+(j-(chars.length-1)/2)*size*1.11,size,wh,214));
      rect(30,677,196,3,sky);text('成都地铁',128,716,35,wh,202);
      ({rect,dot,text}=board('exit',dk));rect(0,0,1024,10,yl);
      text('↑',93,99,144,yl);text('出 口',331,90,100,yl,285);text('EXIT',598,95,59,yl);rect(736,35,3,117,'#536573');text(exit?exit+'口':'A   B',886,95,68,wh,243);
      ({rect,dot,text}=board('welcome',dk));rect(0,0,1024,11,sky);dot(99,99,71,bl);text('1',99,94,109);
      text(name,563,79,83,wh,690);text('CHENGDU METRO    •    LINE 1',563,150,32,'#c9f5ff',640);text('↓',949,86,101,yl,100);
      ({rect,dot,text}=board('note','#f1eabf'));text('请留意站台空隙   MIND THE GAP',256,49,41,dk,496);
      ({rect,dot,text}=board('tag',bl));text('成都地铁',192,62,66);text('CHENGDU METRO',192,133,32);
      for(let dir of sides){
        const term=String(dir>0?names.at(-1):names[0]),next=names[i+dir];
        ({rect,dot,text}=board('go'+dir,dk));
        rect(0,0,1024,12,bl);dot(93,101,70,bl);text('1',93,97,108);
        text('往 '+term,207,82,75,wh,647,'left');text(next?'下一站  '+next:'终点站',210,151,33,'#a6dffa',632,'left');
        text('→',921,91,117,wh,160);
        ({rect,dot,text}=board('front'+dir,'#051627'));text('1   '+term,512,96,126,'#ffd862',973);
        ({rect,dot,text}=board('line'+dir,wh));rect(0,0,1024,52,bl);
        text('1 号线    LINE 1',26,27,29,wh,338,'left');text('开往  '+term,994,27,29,wh,430,'right');
        const start=clamp(i-3,0,Math.max(0,names.length-7)),shown=names.slice(start,start+7);
        const gap=870/Math.max(1,shown.length-1);rect(77,94,870,11,bl);
        shown.forEach((n,j)=>{const x=77+(dir>0?j:shown.length-1-j)*gap,here=start+j===i;
          dot(x,100,20,here?'#ec583b':bl);dot(x,100,10,wh);text(n,x,153,32,here?'#db432e':dk,gap*.93)
        });
        if(dir>0?start:start+shown.length<names.length)text('…',25,96,28,bl);
        if(dir<0?start:start+shown.length<names.length)text('…',997,96,28,bl)
      }
      if(interior(name))return;
      const art=board('city','#12478c'),g=art.g;
      let grad=g.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#062f65');grad.addColorStop(.6,'#2e98cf');grad.addColorStop(1,'#afdedd');art.rect(0,0,768,512,grad);
      art.dot(596,192,75,'#ffda80');
      for(let j=0;j<3;j++){g.fillStyle=['#86c4d5','#407cab','#174e81'][j];g.beginPath();g.moveTo(0,512);
        for(let x=0;x<=768;x+=24)g.lineTo(x,267+j*55+Math.sin(x*.023+j)*26+Math.cos(x*.014-j)*34);
        g.lineTo(768,512);g.fill()}
      for(let j=0;j<27;j++){let h=22+(j*47)%89;art.rect(j*30,512-h,23,h,'#0c345c');for(let k=0;k<h-6;k+=17)art.rect(j*30+4,512-h+k+4,12,4,'#ffdb87')}
      art.text('雪 山 下 的 公 园 城 市',45,64,45,wh,665,'left');art.text('CHENGDU    /    01',45,123,27,'#a4e5fc',340,'left')
   }
   const states={};
   function screens(s){
     for(let dir of sides){
       const train=s.trains?.find(r=>r.dir===dir),z=train?train.z*dir:320;
       const status=abs(z)<.41&&train?.open>.64?'请先下后上':z>200?'等候列车':abs(z)<.41?'站台候车':z<0?'列车进站':'列车驶离';
       if(states[dir]===memo+status)continue;
       states[dir]=memo+status;
       const terminal=(dir===1?s.names?.at(-1):s.names?.[0])||'1 号线',next=s.names?.[s.i+dir];
       const {g,dot,text,rect}=board('monitor'+dir,'#071724');
       rect(0,0,768,64,'#003d73');text('成都地铁    CHENGDU METRO',22,33,29,wh,490,'left');
       text('LINE  1',736,33,26,'#8fe5ff',199,'right');
       dot(85,156,55,bl);text('1',85,151,84);text('往 '+terminal,172,154,64,wh,557,'left');
       rect(35,235,698,3,'#507485');
       text(status,35,297,48,status==='请先下后上'?'#60ffd5':yl,380,'left');
       text(next?'下一站  '+next:'终点站',729,296,30,'#b1e4f9',329,'right');
       rect(0,353,768,31,bl);for(let j=0;j<10;j++)rect(j*80,359,49,5,sky)
     }
   }
