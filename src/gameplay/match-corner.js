// People's Park n5103356422. All cards and pixel portraits are invented.
// The same street prop owns collision, destruction, repair and interaction.
const MatchCorner=(()=>{
 const boards=[],faces=[];
 let plane;
 const letters=[
  ['我妈写我有两套房。一套我租的，一套我给猫买的。','Mum says I have two homes. I rent one. I bought the other for my cat.'],
  ['娃儿说莫催。我来鹤鸣喝个茶，风一吹，简历就挂上去了。','I promised not to nag. I came to Heming for tea and the wind just pinned this up.'],
  ['在天府三街上班。愿意早高峰坐一号线去见你，不是顺路。','I work on Tianfu 3rd. For you I’d take Line 1 at rush hour. The long way.'],
  ['我家闺女拍照巴适。相中哪个，先教他拍，免得以后吵架。','My girl takes lovely photos. She’ll teach you how before the first holiday.'],
  ['从北京搬来成都，房租省下一截。你猜串串签子能接多长？','Rent’s cheaper here than in Beijing. Guess how many skewers that buys!'],
  ['娃儿会过日子。上回相亲带了保温杯，把没喝完的茶打包了。','My kid is thrifty. Last date, he took the leftover tea home in a flask.'],
  ['骑完天府绿道一百公里，想找个能陪我骑最后两公里去吃面的。','I rode the whole greenway. Join me for the last two kilometres to the noodle shop?'],
  ['我儿不打麻将。我们三缺一，他搬个板凳来指导，气人得很。','My son never plays mahjong. When we need a fourth he pulls up a chair to coach us.'],
  ['会做回锅肉。上回没回成锅，切一片尝一片，尝完了。','I cook twice-cooked pork. Last time I tasted every slice before the second stir-fry.'],
  ['娃儿说想找个有共同语言的。我把他电脑上的报错也抄来了。','He wants someone who speaks his language. I copied down his computer errors.']
 ];
 function portrait(i){
   const c=document.createElement('canvas');c.width=9;c.height=11;
   const g=c.getContext('2d');
   function band(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
   band(0,0,9,11,i%2?'#9ebed2':'#d2bbab');
   band(2,1,5,i%3?4:7,'#46383b');band(3,0,3,1,'#46383b');
   band(2+i%2,3,4,4,i%3?'#efbb8d':'#cd8860');band(3,7,3,1,'#dcaa83');
   const shirt=['#507888','#836479','#b25341','#436659'][i%4];
   band(1,8,7,1,shirt);band(0,9,9,2,shirt);
   return c
 }
 function face(k){
   if(faces[k])return faces[k];
   const c=document.createElement('canvas');c.width=960;c.height=576;
   const g=c.getContext('2d');
   function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
   box(0,0,960,576,'#713e32');box(0,0,960,103,'#a22c30');
   g.strokeStyle='#ffda96';g.lineWidth=3;g.strokeRect(9,9,942,85);
   g.font='bold 64px "Microsoft YaHei",sans-serif';g.fillStyle='#ffe5a9';g.textAlign='center';
   g.fillText(['相 亲 角','家 长 代 笔','本 人 手 书'][k],480,73);
   for(const x of [120,840])g.fillText('♥',x,74);
   g.imageSmoothingEnabled=false;
   const ids=Array.from({length:6},(_,i)=>portrait(i));
   for(let i=0;i<24;i++){
     const t=i*11+k*13;
     g.save();g.translate(72+i%8*117,129+floor(i/8)*154);
     g.rotate(.059*sin(t));box(-50,3,104,135,'#4e2d24');
     box(-52,0,104,134,['#fff9e3','#f7dcd2','#d6eced','#f9edc2','#e9e7d7'][t%5]);
     box(-6,-13,12,24,'#e9a054');
     g.drawImage(ids[t%6],-43,19,36,44);
     for(let j=0;j<8;j++)box(j<3?0:-42,22+j*13,(j<3?40:81)-(t*j)%16,4,j?'#89736a':'#ad4430');
     g.restore()
   }
   const map=new T.CanvasTexture(c);map.colorSpace=T.NoColorSpace;
   return faces[k]=new T.MeshBasicMaterial({map,toneMapped:false})
 }
 function board(x,z,y,a,k,i){
   const s=sin(a),c=cos(a),o=anchor(null,'trim',x,y+1.19,z,3.24*abs(c)+.22*abs(s),2.38,3.24*abs(s)+.22*abs(c),0x733a27);
   const beam=(u,v,w,h,d,color)=>form(o,x+c*u,y+v,z-s*u,w,h,d,color,0,a);
   beam(0,1.38,3.09,1.88,.16,0x733a27);
   for(const f of [-1.54,1.54]){
     beam(f,1.18,.15,2.36,.21,0x813b2c);
     beam(f,.15,.29,.3,.32,0x998981)
   }
   beam(0,2.34,3.34,.11,.42,0x373f42);beam(0,.43,3.24,.08,.23,0x502f23);
   const p=addStreetsideService(o,a,'match','相亲角');
   Object.assign(p,{y:y+1.88,reach:3.3,card:i,k});
   boards.push(p)
 }
 function build(){
   for(const p of boards)if(p.sign)scene.remove(p.sign);
   boards.length=0;
   for(const i of [0,-1,1,-2,2])board(-1782.64+.18*i*i,-12881.63-3.49*i,0,HPI+i*.087,i?i<0?1:2:0,boards.length*2);
   for(const {x,z,y,a} of CityLife.matchLawns())board(x,z,y,a,0,(boards.length*2+1)%letters.length)
 }
 function draw(){
   const v=camera.position;
   for(const p of boards){
     const {o,a}=p;
     if(!liveStop(p)||(v.x-o.x)**2+(v.z-o.z)**2>90**2){
       if(p.sign)p.sign.visible=false;
       continue
     }
     if(!p.sign){
       const m=p.sign=new T.Mesh(plane||(plane=new T.PlaneGeometry(3,1.8)),face(p.k));
       scene.add(m)
     }
     // Face either walk without adding a second draw or mirroring the type.
     const side=(v.x-o.x)*sin(a)+(v.z-o.z)*cos(a)<0?-1:1;
     if(p.side!==side){
       p.side=side;p.sign.rotation.y=a+(side<0?PI:0);
       p.sign.position.set(o.x+side*.09*sin(a),o.y+.19,o.z+side*.09*cos(a))
     }
     p.sign.visible=true;p.sign.material.color.setScalar(.51+.49*uniforms.cycle.value.x)
   }
 }
 function read(p){
   if(!liveStop(p))return;
   const en=window.parkLanguage.en,i=p.card+(p.k===1?1:p.k===2?-2:0),ids=[i,(i+(p.k?2:1))%letters.length];
   openSheet('match','<section translate="no" role="dialog" style="width:min(90vw,710px);background:#331e1af5;border-radius:16px;padding:clamp(9px,3vh,20px);box-shadow:0 5px 32px #160a0999;font-size:clamp(14px,3.9vh,20px);color:#502f23;text-align:center">'+
     '<strong style="color:#ffe4b1;font-size:1.12em">'+(en?'Matchmaking corner · Fictional notes':'相亲角　·　匿名纸条，故事纯属虚构')+'</strong>'+
     '<div style="display:flex;gap:2%;margin:1em 0">'+ids.map(i=>
       '<article style="position:relative;flex:1;background:'+(i%2?'#fce4da':'#fff5d8')+';padding:1em;border-radius:3px;box-shadow:0 6px 14px #0004;line-height:1.5;text-align:left">'+
       '<i style="position:absolute;top:-.5em;left:47%;width:.68em;height:1.2em;background:#ca8842;box-shadow:0 2px 3px #4326"></i>'+
       '<b style="display:flex;align-items:center;gap:.7em;color:#9c362d;padding-bottom:.45em;border-bottom:1px dashed #cc9c78;margin-bottom:.45em">'+
       (i%2?(en?'Parent’s note':'家长代笔'):(en?'In my own words':'本人手书'))+'</b>'+letters[i][+!!en]+'</article>').join('')+'</div>'+
       '<button data-go="resume" class="uiAction" style="margin:auto">'+(en?'Put back':'放回去')+'</button></section>');
   const close=$('sheet').querySelector('button');
   close.focus({preventScroll:true});
   close.onkeydown=e=>{
     if(e.code==='Escape'||e.code==='KeyE'){
       e.preventDefault();e.stopPropagation();if(!e.repeat)close.click()
     }
   };
   $('sheet').querySelectorAll('article b').forEach((b,j)=>{
     const c=portrait(ids[j]);c.style.cssText='width:2.4em;height:2.9em;image-rendering:pixelated;filter:blur(1.6px)';b.prepend(c)
   })
 }
 return {build,draw,read}
})();
