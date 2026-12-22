// Small interactions live on real, currently open stalls and tea tables.
// They neither consume the order, occupy a shared seat nor mint an item.
{
 const gold=0xf5b930,ivory=0xfff4d2,cedar=0x804735,dark=0x283d46,blue=0x238292,red=0xd64529;
 const profile=(q,p)=>[(p.x-q.x)*cos(q.a)-(p.z-q.z)*sin(q.a),(p.x-q.x)*sin(q.a)+(p.z-q.z)*cos(q.a)];
 const safe=n=>n&&!n.dead&&!n.streetDown&&!n.captured&&!n.playAway;
 const ready=o=>o&&!o.gone&&!o.pack&&!o.entry&&!o.stop.o.dead&&!o.brokenSeats&&!o.tiles&&!o.full&&safe(o.host||o.people[0]);
 function disc(q,x,y,z,w,h,c,tilt=0){
   box(q,x,y,z,w,h,w,c,0,tilt,0,wheel)
 }
 function report(q,words,n=q.vendor){
   if(!safe(n)||!say(q,n,words))note(q,words)
 }
 function tray(q,color){
   box(q,0,.996,.737,1.46,.051,.511,cedar);
   box(q,0,1.032,.738,1.435,.024,.491,color);
   for(const s of [-1,1]){
     rod(q,[s*.59,.706,.418],[s*.59,.961,.894],.037,dark);
     box(q,s*.712,1.055,.737,.027,.045,.499,cedar)
   }
 }
 function releaseTable(q){
   q.active=q.first=false;q._until=-1;
   q.off?.(q)
 }
 function findHost(q,p){
   const close=q.object&&ready(q.object)&&blip(q,p)<q.range;
   if(close){
     q.ride=p.stool?.p===q.object.stop?p.stool:null;
     if(q.active&&!q.stay&&blip(q,p)>q.r+.4)releaseTable(q);
     if(q.active||sim<q.refresh)return
   }else if(q.object){
     releaseTable(q);q.object=q.ride=null;q.refresh=0
   }
   if(sim<q.refresh)return;
   q.refresh=sim+.263;
   if(abs(p.y)>3||vehicle)return;
   const list=q.dish===undefined?CityLife.playGroups():ChengduStalls.inspect();
   let best=null,d=q.range;
   for(const o of list){
     if(q.dish===undefined?!q.match(o):o.dish!==q.dish||!o.vendor)continue;
     const r=blip(o,p);
     if(r<d&&ready(o)){d=r;best=o}
   }
   if(best===q.object)return;
   if(q.object)releaseTable(q);
   q.object=best;if(!best)return;
   q.vendor=best.host||best.people[0];q.x=best.x;q.y=best.y;q.z=best.z;q.a=best.a;
   q.ride=p.stool?.p===best.stop?p.stool:null;
   q.arrive?.(q,best)
 }
 const hands=(s,m,a,style,lod)=>{
   const q=current?.q;
   if(!q?.active||s===-1&&q.id!=='sticks')return false;
   const h=q.id==='bottleTune'?.452:q.id==='sugar'?.35:q.id==='badge'?-.192:.124;
   a.arm(style,m,s,V(.354*s,.358,0),V(.389*s,.091,.184),V(.177*s,h,.485),lod);
   return true
 };
 function street(props){
   register({
     x:0,y:0,z:0,a:0,range:16,r:2.66,refresh:0,follow:findHost,pose:()=>hands,reset:releaseTable,
     inRound:q=>q.active&&!q.stay,endRound:releaseTable,
     enabled:q=>!!q.object&&ready(q.object),
     near(q,p){
       if(CityLife.playBusy()||player.stool&&!q.seated)return;
       const [x,z]=profile(q,p);
       if(!q.allowed(x,z,q))return;
       if(q.ride&&q.seated)return {e:['起身','Stand up'],f:['挪盖 · 按住喝茶','Tilt lid · hold to sip'],
         hint:q.title,hands:q.sipping>0};
       if(q.active)return {hands:!q.stay,space:!q.stay,...q.offer(q,p)};
       return {f:q.begin,hint:q.title}
     },
     act(q,k,p){
       if(q.seated&&q.ride&&k==='e'){q.first=true;standUp();return}
       if(!q.ride)focus(q,q.dish!=null?-.434:q.id==='badge'?-.459:q.id==='sugar'?-.284:-.334);
       if(!q.active){
         q.active=true;q.first=true;q.start(q,p);return
       }
       q.first=false;
       q.press?.(q,k,p)
     },
     release(q,k,p,t){
       if(q.first){q.first=false;return}
       if(!q.active||t<0)return;
       if(k==='f'&&t>.772&&!q.stay){releaseTable(q);return}
       q.finish?.(q,k,t,p)
     },
     update(q,dt,p){
       if(!q.active)return;
       if(!q.stay&&(CityLife.playBusy()||player.stool||vehicle||abs(q.y-p.y)>1.48)){
         releaseTable(q);return
       }
       q.advance?.(q,dt,p)
     },
     allowed:(x,z)=>abs(x)<1.31&&z>.624,
     ...props
   })
 }
 // Each skewer rests above the earlier ones it crosses. A single cover
 // can be levered up with the first loose skewer. Two still lock it down.
 const bamboo=[[-.47,.59,.44,.812],[-.46,.88,.413,.584],[-.38,.573,-.124,.913],
   [.194,.564,.472,.88],[-.407,.791,.358,.651],[-.041,.898,.258,.603],[-.364,.64,.254,.854],
   [-.338,.887,.353,.684],[.01,.574,-.261,.838]];
 const side=(p,x,z)=>(p[2]-p[0])*(z-p[1])-(p[3]-p[1])*(x-p[0]);
 function straddles(a,b){return side(a,b[0],b[1])*side(a,b[2],b[3])<0}
 function covered(q,i){
   const over=[];
   for(let j=i+1;j<q.total;j++)if(!q.out[j]&&straddles(bamboo[i],bamboo[j])&&straddles(bamboo[j],bamboo[i]))over.push(j);
   return over
 }
 function scatter(q){
   q.total=q.more?9:7;q.pick=q.total-1;q.out=[];q.pull=null;q.unsteady=0;q.count=0;
   for(let i=0;i<5;i++)tone(273+i*68,218,.037,.038,'triangle',i*.041)
 }
 function selectStick(q){
   for(let i=0;i<q.total;i++){
     q.pick=(q.pick+1)%q.total;if(!q.out[q.pick])return
   }
 }
 function pickStick(q,k,t){
   if(q.pull)return;
   if(q.count===q.total){
     if(k==='e')scatter(q);else releaseTable(q);
     return
   }
   if(k==='f'){q._until=0;selectStick(q);return}
   const over=covered(q,q.pick);
   if(over.length&&(q.count===0||over.length>1||t<.295)){
     q.bump=over;q.unsteady=.471;
     tone(627,357,.09,.073,'triangle');tone(385,242,.097,.069,'triangle',.067);
     note(q,over.length>1?['底下那根动了，先挑压住它的','More than one on top. Try another.']:
        ['用挑出的竹签撬一下，按住慢慢抽','Lever up the top one. Hold and pull slowly.'],1.72);
     return
   }
   q.pull={index:q.pick,above:over[0],age:0};q._until=0;
   hiss(1462,618,.166,.103)
 }
 function skewers(q,dt){
   q.unsteady=max(0,q.unsteady-dt);
   if(!q.pull)return;
   q.pull.age+=dt;
   if(q.pull.age<.436)return;
   q.out[q.pick]=++q.count;q.pull=null;
   tone(476+q.count*28,386,.081,.051,'triangle');
   if(q.count===1)report(q,['这根别放下，拿它撬下一根。','Keep it. Use it to pry up the next one.']);
   if(q.count===q.total){
     q.more=true;q.vendor.wave=.42;
     report(q,['来，隔壁桌还有一把！','Here’s another handful from next door!'])
   }else selectStick(q)
 }
 function skewersDraw(q,d){
   if(d>7)return;
   if(!q.active){
     for(let i=0;i<5;i++)
       rod(q,[-.233,1.019+i*.007,.475],[.332,1.019+i*.007,.426+i*.013],.012,0xdeb480);
     return
   }
   tray(q,0x334f4e);
   const u=q.pull?clamp(q.pull.age/.43):0;
   for(let i=0;i<q.total;i++){
     const v=bamboo[i],moving=i===q.pull?.index,lift=moving?u:q.out[i]?1:0;
     const pushed=q.unsteady&&q.bump.includes(i);
     const wiggle=pushed?.04*sin(sim*41)*q.unsteady/.471:0;
     const y=mix(1.058+i*.013,1.058+(q.out[i]||q.count+1)*.012,lift)+
       (moving?.211*sin(PI*u):i===q.pull?.above?.061*sin(PI*u):0);
     const x=mix(v[0],-.54,lift),z=mix(v[1]+wiggle,.956,lift);
     const ex=mix(v[2],.53,lift),ez=mix(v[3]-wiggle,.956,lift);
     const selected=q.pick===i&&!q.out[i];
     rod(q,[x,y,z],[ex,y,ez],selected?.021:.014,pushed?red:selected?0xffdd64:0xebca8a);
     rod(q,[x,y,z],[mix(x,ex,.106),y,mix(z,ez,.106)],.022,selected?0x69fff4:[red,blue,0x679846][i%3]);
     if(selected)box(q,x,y+.044+.01*sin(sim*6),z,.031,.031,.031,0x70fff2,.735,0,.75)
   }
   if(q.count&&q.count<q.total){
     const z=bamboo[q.pick][1];
     rod(q,[-.7,1.111,1.02],[bamboo[q.pick][0],1.058+q.pick*.013+.086*sin(PI*u),z],.015,0xeac374)
   }
 }
 // Two demonstrations, then the visitor supplies both the angle and
 // the impulse. Bounce, flour, cymbal and the dry impact have separate cues.
 const aimRice=[['送向簸箕','Toward the basket'],['直直往下','Straight down'],['擦着板面','Skim the board']];
 function pat(q,warm=false,strength=.73){
   q.throw={t:0,warm,strength,low:!warm&&(q.aimRice===2||strength<.245),back:!warm&&q.aimRice===1};
   q.rest=0;q._until=0;q.syrup=0
 }
 function riceStart(q){
   q.aimRice=q.balls=q.practice=q.chime=q.miss=0;q.spoon=false;q.palm=false;
   pat(q,true)
 }
 function riceOffer(q){
   const time=held(q,'e');
   if(q.throw?.warm||q.balls<2)return {space:false,e:['看师傅打两下','Watch two strikes'],f:['放下','Leave'],hint:q.title};
   if(q.spoon)return {e:['补一响','Ring the cymbal'],f:['放下','Leave'],hint:['师傅把勺子递给你了','The cook hands over his spoon']};
   return {e:['摔糍粑','Throw rice cake'],f:['调角度','Aim'],hint:time>.095&&q.palm?
     (time>.46?['松手，往前送！','Let go and send it forward!']:['蓄力中…','Building up…']):
     q.practice?aimRice[q.aimRice]:['第三颗给你，按住送劲，长按换角度可离开','Your turn. Hold to throw. Hold Aim to leave.']}
 }
 function bell(q){
   q.chime=.328;
   tone(1168,1077,.28,.062,'triangle');tone(1884,1640,.205,.038,'sine',.044);
   hiss(4190,862,.118,.046)
 }
 function ricePress(q,k,p){q.palm=k==='e'&&!q.throw&&q.balls>=2}
 function riceFinish(q,k,t){
   if(k==='f'&&q.balls<2)return releaseTable(q);
   if(q.throw)return;
   if(k==='f'){
     if(q.spoon)return releaseTable(q);
     q.aimRice=(q.aimRice+1)%3;note(q,aimRice[q.aimRice],1.34);return
   }
   if(!q.palm)return;
   q.palm=false;
   if(q.spoon){q.spoon=false;bell(q);report(q,['这下三声齐了！','That makes three!']);return}
   q.practice++;pat(q,false,clamp(t/.71,.124,1))
 }
 function riceStep(q,dt){
   q.chime=max(0,q.chime-dt);
   if(q.syrup)q.syrup=min(1,q.syrup+dt*1.16);
   const v=q.throw;
   if(!v){
     if(q.balls<2&&(q.rest-=dt)<=0)pat(q,true);
     return
   }
   v.t+=dt;
   if(!v.impact&&v.t>=.28){
     v.impact=true;
     if(v.low)hiss(410,132,.118,.123);
     else{
       tone(146+48*v.strength,52,.17,.157,'triangle');
       tone(364,214,.098,.086,'sine',.024);bell(q)
     }
   }
   if(v.t<1.048)return;
   q.throw=null;
   if(v.back){report(q,['响是响，怎么又弹回手里了？','Loud, but it came straight back!']);return}
   q.balls=min(q.balls+1,3);
   if(v.warm){
     q.rest=.083;
     if(q.balls===2){q.vendor.wave=.57;report(q,['接好了，第三颗你来！','Catch! You do the third one.'])}
   }else if(v.low){
     if(!q.miss++){
       bell(q);q.vendor.strike=.418;
       report(q,['当！我给你补上了。','Clang! I filled in for you.'])
     }else{
       q.spoon=true;
       report(q,['勺子给你，自己补这一响！','Here’s my spoon. Add that last clang!'])
     }
   }else{
     q.syrup=.001;
     report(q,['声音脆，裹了豆面再淋上红糖！','Nice crack! Soy flour, then brown sugar syrup.'])
   }
 }
 function dumpling(q,x,y,z,c,impact=0){
   box(q,x,y,z,.137+.049*impact,.147-.073*impact,.143+.036*impact,c,0,0,0,frag)
 }
 function riceDraw(q,d){
   if(d>8)return;
   if(!q.active){
     for(const x of [.762,.963])disc(q,x,1.028,.376,.162,.033,gold);
     return
   }
   tray(q,0xc9864c);
   const v=q.throw,t=v?.t||0,thump=v?clamp(1-abs(t-.28)*14):0;
   for(const s of [-1,1]){
     const x=-.426+s*.167;
     disc(q,x,1.09,.669,.205,.055,cedar);disc(q,x,1.126+.021*sin(84*sim)*q.chime,.663,.23,.027,gold);
     disc(q,x,1.154,.668,.073,.052,0xbf7823)
   }
   box(q,-.29,1.107-.021*thump,.845,.654,.088,.259,0xe1b36d);
   for(let i=0;i<6;i++)box(q,-.562+i*.111,1.155-.021*thump,.845,.008,.006,.257,0xb98852);
   // Woven sloping winnowing basket over the flour pan.
   for(let i=0;i<12;i++){
     const x=.133+i*.042;
     box(q,x,1.288,.61,.041,.023,.389,i%2?0xdfb155:0xffd581,0,.656)
   }
   for(const s of [-1,1])box(q,.365+s*.258,1.322,.621,.043,.075,.404,cedar,0,.656);
   for(let i=0;i<4;i++)box(q,.365,1.39-i*.058,.494+i*.074,.524,.029,.021,0xb47a40,0,.656);
   box(q,.374,1.074,.854,.571,.048,.239,0x804435);
   box(q,.374,1.104,.854,.543,.018,.215,0xedc067);
   const coating=0xe8b660;
   for(let i=0;i<q.balls;i++){
     const x=.199+i*.172;
     dumpling(q,x,1.181,.86,coating);
     if(q.syrup>(i+.18)/3){
       disc(q,x,1.244,.86,.091,.018,0x8f3915);
       rod(q,[x+.014,1.24,.883],[x+.057,1.192,.921],.019,0xbb4818)
     }
   }
   if(q.syrup>0&&q.syrup<1){
     const x=.14+q.syrup*.468;
     rod(q,[.023,1.514,.191],[x,1.49,.82],.022,cedar);
     disc(q,x,1.486,.822,.121,.049,0x973f1c,.69);
     rod(q,[x,1.463,.852],[x,1.237,.861],.013,0x9d3713)
   }
   if(q.chime||q.spoon){
     const y=1.274+sin(PI*q.chime/.328)*.107;
     rod(q,[-.489,y+.197,q.spoon?1.211:.394],[-.229,y,.641],.029,0xbc7b37);
     disc(q,-.23,y,.642,.117,.052,gold)
   }
   if(!v){
     if(q.balls>=2&&!q.spoon)dumpling(q,-.225,1.349+.279*clamp(held(q,'e')/.71),1.01,ivory);
     return
   }
   let x,y,z;
   if(t<.28){
     const a=t/.28;
     x=mix(v.warm?-.461:-.225,-.166,a);
     z=mix(v.warm?.188:1.016,.843,a);y=mix(1.517+v.strength*.19,1.187,a*a)
   }else if(t<.742||v.back){
     const a=clamp((t-.28)/(v.back?.768:.462));
     x=mix(-.166,v.back?-.225:.358,a);z=mix(.843,v.back?1.018:.553,a);
     y=mix(1.192,v.back?1.354:1.418,a)+4*a*(1-a)*(v.low?.108:.268+v.strength*.254)
   }else{
     const a=clamp((t-.742)/.306);
     x=mix(.358,.199+min(2,q.balls)*.172,a);z=mix(.553,.853,a);y=mix(1.418,1.178,a*a);
     if(a>.56)for(let i=0;i<7;i++){
       const r=(a-.56)*.32;
       box(q,x+r*sin(i*5),1.139+r*(1+(i%3)*.271),z+r*cos(i*5),.024,.021,.021,gold,i)
     }
   }
   dumpling(q,x,y,z,t>.984&&!v.back?coating:ivory,thump)
 }
 // Reuse the local confectioner's own brushwork. Thin whiskers and the
 // two-neck supports snap independently. Loose strokes fall onto a tray.
 const parts=[['龙尾','Tail'],['后爪','Hind claw'],['鬃毛','Mane'],['犄角','Horns'],['上须','Upper whisker'],
   ['下须','Lower whisker'],['龙头','Head'],['龙颈','Neck'],['龙身','Body']];
 const offsets=[[3.91,-3.12],[-4,-3.21],[-2.23,2.24],[.88,3.73],[4.56,3.28],[4.56,.63],[3.23,2.14],[-.71,.78],[-2.46,-1.45]];
 const falls=[[],[],[],[],[],[],[3,4,5],[2,3,4,5,6],[0,1,2,3,4,5,6,7]];
 function candyPart(x,y,w){
   if(w===.19&&y>2.32)return 4;
   if(w===.17&&x>3.24)return 5;
   if(w===.27||w===.31&&y>2.54)return 3;
   if(w===.43||w===.49||w===.19||w===.25&&x>1)return 6;
   if(w===.25)return 2;
   if(w===.29||w===.23)return 1;
   if(y<-.36&&x>1.88)return 0;
   return y>-.55?7:8
 }
 function newSample(q){
   if(!q.strokes){
     q.strokes=[];
     CityLife.dragon((x,y,l,w,a)=>q.strokes.push({x,y,l,w,a,k:candyPart(x,y,w)}))
   }
   q.eaten=[];q.crumbs=[];q.currentPart=0;q.bite=0;q.angle=q.target=0;
   q.left=9;q.whiskers=2
 }
 function turnSugar(q){
   if(!q.left)return;
   do{q.currentPart=(q.currentPart+1)%9}while(q.eaten[q.currentPart]);
   const [x,y]=offsets[q.currentPart];
   const angle=atan2(x,y);
   q.target=q.angle+atan2(sin(angle-q.angle),cos(angle-q.angle))
 }
 function eatSugar(q,k,t,p){
   if(!q.left){if(k==='e')newSample(q);else releaseTable(q);return}
   if(k==='f'){turnSugar(q);q._until=0;return}
   if(q.bite>0)return;
   const index=q.currentPart;
   q.bite=.316;q.eaten[index]=true;q.left--;
   hiss(3802,720,.09,.121,0,true);tone(1531,321,.056,.069,'triangle',.048);
   for(const j of falls[index])if(!q.eaten[j]){
     q.crumbs.push({k:j,t:sim,angle:q.angle});q.eaten[j]=true;q.left--
   }
   const now=(q.eaten[4]?0:1)+(q.eaten[5]?0:1);
   if(now===1&&now!==q.whiskers){
     q.vendor.wave=.36;
     report(q,['嘘……只剩这一根龙须了。','Shh… just one whisker left.'])
   }else if(falls[index].length){
     report(q,['支撑的糖线断咯，纸托接到起。','A support snapped! The tray caught it.'])
   }
   q.whiskers=now;turnSugar(q)
 }
 function sugarArt(q,d){
   if(d>6||!q.active)return;
   const a=q.angle,s=sin(a),c=cos(a),u=sin(q.bite/.316*PI),x0=.212,y0=1.373+u*.11,z0=.613+u*.154;
   box(q,.189,.96,.574,.851,.048,.554,ivory);
   for(const i of [-1,1])box(q,.189+i*.405,.992,.574,.037,.066,.543,0xf7d28e);
   rod(q,[x0,y0,z0-.03],[x0-.091,y0-.357,z0+.017],.021,cedar);
   for(const j of q.strokes){
     const {k,x,y,l,w}=j;
     if(q.eaten[k])continue;
     const X=x0+.061*(x*c-y*s),Y=y0+.061*(x*s+y*c);
     box(q,X,Y,z0,l*.061,w*.063,.014,0xb24b14,0,0,a+j.a);
     box(q,X,Y,z0+.01,l*.059,w*.032,.013,k===q.currentPart?0xffffb0:k===4||k===5?0xffb82e:0xff9421,0,0,a+j.a)
   }
   for(const part of q.crumbs){
     const v=clamp((sim-part.t)/.546),[x,y]=offsets[part.k];
     const X=mix(x0+(x*cos(part.angle)-y*sin(part.angle))*.061,.21+.296*sin(part.k*13),v);
     const Y=mix(y0+(x*sin(part.angle)+y*cos(part.angle))*.061,.998,v*v);
     for(let i=0;i<3;i++)box(q,X+.03*i,Y,z0-.02*i,.071,.019,.021,i?gold:0xce5b1f,.55*i,v*4,i+v*5.1)
   }
 }
 // A borrowed bottle and an enamel cup occupy opposite edges of the
 // table. The existing flip bottle, recycling deposit and seats stay live.
 const frequency=fill=>round(227/sqrt(1.09-fill));
 function sipWater(q){
   q.level=q.level<.05?.72:max(0,q.level-.12);
   q.sip=.592;
   tone(293,185,.106,.031,'sine');tone(254,136,.135,.036,'sine',.13);
   note(q,q.level>.7?['添满水，重新试','Refilled. Have another go.']:['喝一口，声音低一点','One sip, a little lower'],1.17)
 }
 // Looking too far up or down directs the air past the rim. Keep a
 // generous range around the standing and touch-camera defaults.
 const acrossRim=()=>abs(player.p+.24)<.566;
 function mouthTone(q,dt){
   q.sip=max(0,q.sip-dt);q.echo=max(0,q.echo-dt);
   const t=held(q,'e');
   if(t>.237&&t<1.14&&q.sip===0&&sim>q.next&&acrossRim()){
     q._until=0;
     const f=frequency(q.level);
     tone(f*.93,f,.158,.047,'sine');tone(f,f*.996,.263,.059,'sine',.127);
     hiss(2133,811,.21,.039,.081);
     q.pitch=f;q.notes++;q.next=sim+.372;q.reply=sim+.7
   }
   if(q.reply&&sim>=q.reply){
     const f=frequency(q.replyLevel);
     q.echo=.636;q.reply=0;q.answers++;
     tone(f*.92,f,.152,.048,'sine',.1);tone(f,f,.242,.058,'sine',.211);
     if(abs(q.pitch-f)<9){
       q.replyLevel=max(.064,q.replyLevel-.12);q.changes++;
       report(q,['调齐了？我再喝一口嘛。','In tune? Let me have another sip.'],q.object.people[2])
     }
   }
 }
 function breathEnd(q,k,t){
   if(k==='f'){sipWater(q);return}
   if(!acrossRim()){
      hiss(1960,414,.192,.093);
      note(q,player.p>0?['低头一点，气只蹭过瓶口','Look down a little to blow across the rim.']:
        ['抬头一点，贴着瓶口横吹','Look up a little and blow across the rim.'],1.63)
   }else if(t<.237||q.sip){
      hiss(2013,406,.229,.108);
      note(q,['偏了，顺着瓶口再吹久一点','Just air. Hold and blow across the rim.'],1.54)
   }
 }
 const flask=M(),partnerFrame=M();
 function shareBottle(q){
   Object.assign(q,{level:.72,replyLevel:.48,echo:0,sip:0,pitch:0,next:0,answers:0,notes:0,changes:0,reply:0});
   const n=q.object.people[2];
   if(!safe(n))return;
   q.partner=n;q.saved=n.playArms;
   n.playArms=q.arm=(side,m,art,style,lod)=>{
     if(!q.active||side>0||n.gathering?.pack)return false;
     const echo=sin(PI*q.echo/.636),grip=local(q,.913,.812+.291*echo,-.289);
     const hand=V(grip.x,grip.y,grip.z).applyMatrix4(partnerFrame.copy(m).invert());
     art.arm(style,m,side,V(-.354,.358,0),V(-.379,.042+.125*echo,.219),hand,lod);
     return true
   }
 }
 function returnBottle(q){
   if(q.partner&&q.partner.playArms===q.arm)q.partner.playArms=q.saved;
   q.partner=q.arm=q.saved=null
 }
 function bottle(q,x,y,z,pitch,ratio,c,grasp=false){
   const pos=local(q,x,y,z);
   const f=trs(flask,pos.x,pos.y,pos.z,1,1,1,q.a,pitch);
   const band=(h,w,d,color)=>model(f,0,h,0,w,d,w,color,0,0,0,0,wheel);
   band(0,.13,.254,0xb3d7cf);band(-.13,.139,.026,c);
   if(ratio>.01)band(-.117+ratio*.112,.135,.224*ratio,c);
   band(.133,.115,.041,0xc7ebe5);band(.167,.068,.046,0xb6dede);
   band(.197,.086,.022,ivory);band(.21,.05,.004,0x255363);
   for(let i=0;i<5;i++)model(f,.033,-.086+i*.037,.061,.035,.009,.008,ivory)
   if(grasp&&!modeCam){
     const grip=0x203543;
     model(f,.103,-.087,.044,.109,.141,.088,grip,0,.3);
     model(f,.204,-.17,.132,.156,.147,.242,0x36566b,0,.66,.512);
     for(let i=0;i<3;i++)model(f,.084,-.119+i*.041,.001,.053,.033,.105,dark,0,.173);
     model(f,.045,-.036,.08,.098,.049,.045,grip,0,0,0,.372)
   }
 }
 function tuneDraw(q,d){
   if(!q.active||d>6)return;
   const [u,v]=profile(q,player),h=sin(PI*q.sip/.592),t=held(q,'e'),a=t<0?0:clamp(t/.252);
   bottle(q,mix(-.22,u,.795),1.163+h*.197+a*.174,mix(.37,v,.616),.13+h*1.26+a*(.14+.42*(player.p+.24)),q.level,0x27a8c1,true);
   const echo=sin(PI*q.echo/.636);
   if(safe(q.object.people[2]))bottle(q,.94,.827+.288*echo,-.316,-.098-.183*echo,q.replyLevel,0x4c9c76);
   if(a>0)for(let i=0;i<3;i++){
      const k=(sim*3.76+i/3)%1;
      box(q,mix(-.22,u,.795)+.064*sin(k*4+i),1.394+.184*a+.094*k,mix(.37,v,.616)-.181*k,
        .017,.017,.056,ivory,-.11,.066)
   }
 }
 function badge(q,x,y,z,c,a=0){
   box(q,x,y,z,.162,.023,.209,ivory,a);
   box(q,x,y+.016,z-.073,.155,.014,.046,c,a);
   box(q,x-.035,y+.017,z+.01,.048,.017,.056,c,a);
   box(q,x-.034,y+.022,z+.009,.032,.019,.031,0xe9ae73,a);
   for(let i=0;i<3;i++)box(q,x+.034,y+.017,z-.014+.025*i,.047,.014,.009,dark,a);
   let u=x-.051,v=z+.089;
   for(let i=1;i<=10;i++){
     const U=x-.052*cos(i*PI/10),V=z+.089+.079*sin(i*PI/10);
     rod(q,[u,y,v],[U,y,V],.011,c);u=U;v=V
   }
 }
 function leaveTag(q){
   freeHand(q);
   q.tag=true;q.outing=false;q.borrowed=0;q.rack=sim;
   report(q,['碗盖上压张牌牌，给你留到。','Leave your badge on the lid. We’ll save the spot.'])
 }
 function takeTag(q){
   q.tag=false;q.outing=false;q.collect=sim;q.borrowed=floor(q.borrowed);
   report(q,q.borrowed?['人回去上班了！','Everybody went back to work!']:['牌牌拿好，莫忘了。','Don’t forget your badge.'])
 }
 function sipTea(q,t){
   if(t<.296){
     q.lid=(q.lid+1)%3;
     q.scrape=.37;sfx('click',.105,q);
     note(q,[['碗盖扣紧了','Lid closed'],['歪一点，拦住浮叶','Tilt the lid to hold the leaves'],['缝好像有点大','Quite a gap now']][q.lid],1.281);
     if(!q.cups&&q.lid===1)q.refill=.97;
     return
   }
   if(q.refill>0)return;
   if(q.lid===0||!q.cups){
     q.lesson=1.86;
     note(q,['斜一斜盖子嘛','Tip the lid a little']);return
   }
   q.cups--;q.sipping=.686;
   hiss(1201,616,.144,.058);
   if(q.lid===2){
     q.lesson=1.86;q.leaf=1.29;
     report(q,['嘴边粘了片茶叶！','There’s a tea leaf on your lip!'])
   }else if(!q.cups){
     q.topUp=sim+2.25;
     report(q,['碗盖斜起搁，给你掺水。','Leave the lid tipped for a refill.'])
   }
 }
 // The other three lids already belong to this table. Use the same
 // offsets as its live furnishings, including Heming's shorter table.
 const badgeX=[-.315,-.011,.32],badgeZ=[.035,-.065,.045],badgeColours=[red,0xffa516,0x298764];
 function tagPlace(q,i){
   const park=q.object.parkTea;
   const x=badgeX[i]-(park?.015:0),z=badgeZ[i]-(park?.229:0);
   const t=!q.tag&&i===q.borrowed-1?clamp((sim-q.collect)/.37):0;
   if(!t)return {x,y:.795,z};
   const n=q.object.people[i],k=t*t*(3-2*t),[u,v]=safe(n)?profile(q,n):[x,z-.52];
   return {x:mix(x,u,k*.76),y:.795+.194*sin(PI*.79*k),z:mix(z,v,k*.76)}
 }
 function drinkPlace(q){
   const x=.272,z=q.object.parkTea?.236:.407;
   if(!q.ride||!q.sipping)return {x,y:.603,z};
   const [u,v]=profile(q,player),t=sin(PI*q.sipping/.686);
   const k=clamp(1-.298/max(.01,hypot(u-x,v-z)))*t;
   return {x:mix(x,u,k),y:.603+.478*t,z:mix(z,v,k)}
 }
 function teaArm(q,target,side,m,art,style,lod){
   const spot=local(q,target.x,target.y,target.z);
   const palm=V(spot.x,spot.y,spot.z).applyMatrix4(partnerFrame.copy(m).invert());
   if(palm.distanceToSquared(V(.354*side,.358,0))>.89**2)return false;
   art.arm(style,m,side,V(.354*side,.358,0),V(.389*side,.053,.193),palm,lod);
   return true
 }
 function takeSip(side,m,art,style,lod){
   const q=current?.q;
   if(side!==1||!q?.ride||!q.sipping)return false;
   const cup=drinkPlace(q);cup.y+=.083;
   return teaArm(q,cup,side,m,art,style,lod)
 }
 function freeHand(q){
   const h=q.helping;
   if(h&&h.n.playArms===h.arm)h.n.playArms=h.saved;
   q.helping=null
 }
 function reachAcross(q){
   // Respect the bottle player, customers who have left and destroyed seats.
   const n=q.object.people[1];
   const retrieve=!q.tag&&q.borrowed===2;
   if(!safe(n)||!retrieve&&!q.lesson||q.tag||n.gathering?.pack)return freeHand(q);
   if(q.helping||n.playArms)return;
   const arm=(side,m,art,style,lod)=>{
     if(side>0||!q.active||!safe(n))return false;
     const target=tagPlace(q,1);
     target.z-=.079;
     if(q.lesson&&q.borrowed!==2){target.z-=.057;target.y+=.083}
     return teaArm(q,target,side,m,art,style,lod)
   };
   q.helping={n,saved:n.playArms,arm};n.playArms=arm
 }
 function teaStep(q,dt,p){
   q.sipping=max(0,q.sipping-dt);
   q.scrape=max(0,q.scrape-dt);q.leaf=max(0,q.leaf-dt);q.lesson=max(0,q.lesson-dt);
   q.slant=damp(q.slant,q.tag?0:q.lid,14,dt);
   if(!q.cups&&q.lid===1&&q.topUp>0&&sim>=q.topUp&&!q.refill&&q.ride)q.refill=.97;
   if(q.refill>0){
     q.refill=max(0,q.refill-dt);
     if(!q.refill){q.cups=3;q.topUp=0;hiss(1830,1074,.38,.085);note(q,['刚掺了热水','Fresh hot water'])}
   }
   if(!q.tag){
     if(q.borrowed>0&&sim>q.collect+.37){q.borrowed=max(0,q.borrowed-1);q.collect=sim}
     reachAcross(q);
     return
   }
   if(q.ride){takeTag(q);return}
   const distance=blip(q,p);
   if(distance>4.41){
     q.outing=true;
     q.borrowed=min(3,q.borrowed+dt*1.22)
   }else if(distance<2.63&&q.outing){
     q.outing=false;
     if(q.borrowed>=3)report(q,['你们部门牌牌都到齐了，人喃？','The whole team’s badges are here. Where are you all?'],q.object.people[1]);
     else if(q.borrowed>=1)report(q,['又多了个牌牌。','One more badge!'],q.object.people[1])
   }
 }
 function teaArt(q,d){
   if(d>9)return;
   const x=.272,{x:u,y,z}=drinkPlace(q);
   disc(q,x,.616,q.object.parkTea?.236:.407,.192,.026,blue);
   disc(q,u,y+.076,z,.149,.111,ivory);
   disc(q,u,y+.137,z,.174,.02,blue);
   if(q.active){
     if(q.cups>0)disc(q,u,y+.149,z,.162,.007,0xa36118);
     const edge=q.slant*.039;
     if(d<4.7&&(q.cups||q.sipping)&&edge>.004){
       const sweep=sin(PI*q.scrape/.37);
       for(let i=-1;i<=1;i++){
         const spread=.028+.021*sweep+.16*edge;
         const lip=!i&&q.leaf>0?sin(PI*q.leaf/1.29):0;
         box(q,u+.042+.011*lip,y+.157+.041*lip,z+spread*i+.009*sweep,.014,.008,.034,
           i?0x91a347:0x536a29,.41*i+.62*sweep)
       }
     }
     disc(q,u-edge,y+.159+edge*.67,z,.153,.018,ivory,edge*4);
     disc(q,u-edge,y+.177+edge*.67,z,.047,.027,red,edge*4);
     if(q.tag)badge(q,x,.817,z,blue);
     for(let i=0;i<floor(q.borrowed);i++){
       const card=tagPlace(q,i);
       badge(q,card.x,card.y,card.z,badgeColours[i],.081*i)
     }
     if(q.lesson&&!q.tag&&!q.borrowed&&q.helping){
       const lid=tagPlace(q,1),a=sin(PI*q.lesson/1.86);
       disc(q,lid.x-.046*a,lid.y+.06*a,lid.z-.042*a,.143,.021,ivory,.65*a);
       disc(q,lid.x-.046*a,lid.y+.078*a,lid.z-.042*a,.046,.02,red,.65*a)
     }
     if(q.refill){
       const t=sin(PI*q.refill/.97);
       disc(q,-.175,1.103,z+.01,.236,.196,cedar,-t);
       rod(q,[-.163,1.093,z+.011],[.185,1.054,z+.012],.044,cedar);
       rod(q,[.185,1.054,z+.012],[.273,.731,z],.013,0xbcd7bf)
     }
   }else disc(q,x,.761,z,.162,.022,ivory)
 }
 onReady(()=>{
   street({
     id:'sticks',dish:0,title:['挑签签','Pick-up sticks'],begin:['挑竹签','Try the skewers'],
     start:scatter,advance:skewers,finish:pickStick,draw:skewersDraw,
     offer:q=>q.count===q.total?{e:['再撒一把','Scatter again'],f:['收起','Leave']}:
       {e:['抽出来','Pull'],f:['换一根','Next stick'],hint:q.pull?['稳住，慢慢抽','Steady…']:
         ['挑最上面的一根，长按换签可收起','Pick one on top. Hold Next to leave.']}
   });
   street({
     id:'rice',dish:2,title:['少的那一响','One last clang'],begin:['打三大炮','Try Three Cannons'],
     start:riceStart,advance:riceStep,offer:riceOffer,press:ricePress,finish:riceFinish,draw:riceDraw
   });
   street({
     id:'sugar',match:o=>o.kind==='sugar',title:['留一根龙须','Save a whisker'],begin:['试吃糖龙','Try a sugar dragon'],
     start:newSample,advance(q,dt){q.bite=max(0,q.bite-dt);q.angle=damp(q.angle,q.target,11,dt)},
     offer:q=>q.left?{e:['咬'+parts[q.currentPart][0],'Bite '+parts[q.currentPart][1]],f:['转竹签','Rotate'],hint:q.whiskers===1?
         ['还剩一根龙须……','One whisker left…']:['留意支撑的糖线，长按转竹签可放下','Watch the support. Hold Rotate to leave.']}:
       {e:['再来一条','Try again'],f:['放下','Leave']},
     finish:eatSugar,draw:sugarArt
   });
   street({
     id:'bottleTune',match:o=>o.kind==='river',title:['喝一口，降个调','Sip and tune'],begin:['吹瓶子','Blow a bottle'],
     allowed:(x,z,q)=>x<(q.active?.16:0)&&z>.519,
     start:shareBottle,off:returnBottle,
     offer:q=>({e:['横吹','Blow across'],f:q.level>.01?['喝一口','Sip']:['添水','Refill'],
        hint:q.echo?['老哥也回了一声','He echoes your note']:['按住横吹，长按喝水可放下','Hold Blow to play. Hold Sip to leave.']}),
     advance:mouthTone,finish:breathEnd,draw:tuneDraw
   });
   street({
     id:'badge',match:o=>o.kind==='river'||o.parkTea&&o.x===-1624,range:37,r:2.87,stay:true,seated:true,
     title:['工牌先坐一哈','Save a spot'],begin:['放工牌留座','Leave badge'],
     allowed:(x,z,q)=>q.ride||z>.153&&(q.object.parkTea||x>=0),
     arrive(q){Object.assign(q,{sipping:0,lid:0,cups:3,refill:0,borrowed:0,tag:false,outing:false,
       slant:0,scrape:0,leaf:0,lesson:0,topUp:0,helping:null})},
     pose:()=>takeSip,off:freeHand,
     start(q){if(!q.ride)leaveTag(q);else q.first=false},
     offer:q=>({f:q.tag?['收回工牌','Take badge']:['放工牌留座','Leave badge'],hint:q.tag?['留了座，去河边走一圈','Badge down. Take a stroll.']:q.title}),
     finish(q,k,t){if(q.ride)sipTea(q,t);else if(q.tag)takeTag(q);else leaveTag(q)},
     advance:teaStep,draw:teaArt
   })
 })
}
