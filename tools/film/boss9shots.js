// Gameplay-only capture helper for the QA build. No assets, UI, subtitles or video output.
// start(0..5), frame(k) absolute integer frames at 30 fps. Each start resets the game.
// Frames 0..59 leave space for the title. The caller draws the reticle when report().hand is true.
// Every chapter starts with preselected in-game gear and perks. No direct monster damage or stat override.
const boss9shots=(()=>{
 const plan=[
   // hero x, z, look, distance, time of day, camera distance (in heights), azimuth, equipment and timing
   [-75.55,172.6,.002,20.4,15.82,4.52,.255,'pulse',1,129,15],
   [-485.1,265.3,3.09,25.7,10.86,5.23,.916,'bolt',4,130,33],
   [-612.8,-1420.4,-.029,24.2,16.88,3.52,.354,'storm',6,131,5],
   [0,-4713.1,.011,41.4,13.88,4.71,-.192,'arc',8,133,7],
   [242.2,1865,3.151,52.7,17.34,4.68,.144,'orbit',10,126,18],
   [-751,-3113,-1.632,78,15.64,0,0,'rail',10,130,2]
 ];
 let id,at,N,key,turn,place,eye,aim,boss,hand,how,track,events,oldPhase,oldAttack,oldHit,kill,peak,hatch,frameShot,lastStrike;
 const ease=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
 function event(k,v){events.push([at,k,v??null])}
 function base(){
   let [x,z,a,d,h]=plan[id],y=max(.03,terrainDeck(x,z));
   setHour(h,true);
   Object.assign(player,{x,y,z,a,p:.137,vx:0,vy:0,vz:0,ground:true,fly:false,swim:false,speed:0});
   driveCam=a;modeCam=0;mutedUI=true;syncUI();
   const g=guard,wave=min(id+1,5);
   g.wave=wave;g.done=wave-1;g.activeChampion=id===5?Emberwing.def:captains[id];
   g.crowns=g.done;g.level=1+id*4;g.dragonWave=id===5;
   g.unlocked[key]=plan[id][8];
   const perksCount=[[0,0,0],[0,0,1],[0,1,1],[1,1,2],[5,1,2],[3,2,3]][id];
   const apply=(k,c)=>{for(let j=0;j<c;j++)perks[k][2](g)};
   apply('focus',perksCount[0]);apply('coil',perksCount[1]);apply('mag',perksCount[2]);apply('heart',id);
   equip(key);if(id===4)apply('surge',1);syncUI();
   place=V(x+sin(a)*d,0,z-cos(a)*d);place.y=terrainDeck(place.x,place.z);
   turn=atan2(x-place.x,z-place.z);
   peak=id===5?DragonArt.adult:fauna[g.activeChampion[0]][3]*g.activeChampion[2];
   hatch=id===1?2.43:0;
   guard.phase='alarm';guard.rest=12;guard.alarmTime=2;guard.alarm=guard.activeChampion[1]+' 即将出现';
   guard.bossPos=[place.x,place.z];guard.safe=2.24;
   guard.queue=[];guard.waveLoss=0;g.roll=833;
   eye=V();aim=V();
 }
 function start(i){
    if(!Number.isInteger(i)||!plan[i])throw Error('Expected a chapter from 0 to 5');
    qa.start(false);BasinRain.choose(1);qa.run(.4,false);cancelInput();freeCursor=false;
    id=i;at=-1;N=id===5?390:300;key=plan[i][7];
    boss=null;hand=false;how='title';track=0;events=[];oldPhase=1;oldAttack=0;oldHit=0;kill=-1;
    frameShot=-1;lastStrike=-1;
    base();return report()
 }
 function open(){
    releaseChampion();boss=guard.boss;
    event('enter',boss.name)
 }
 function aimAt(n,t){
    const h=n.height;
    let f=[.538,.514,.556,.533,.515,.633][id]+.019*sin(t*4.06+.17*id);
    if(id===5)f=.484+.156*ease(2.43,3.54,t)-.023*ease(5.46,5.91,t);
    const y=n.y+h*f;
    let dy=y-player.y-1.725;
    const x=n.x-player.x,z=player.z-n.z;
    if(kill>=0&&id!==4){
       const crown=cargo.find(p=>p.kind==='crown'||p.k==='crown');
       if(crown)dy=mix(dy,crown.y-player.y-1.42,ease(kill+12,kill+37,at))
    }
    const a=atan2(x,z)+.008*sin(3.01*t+id)*ease(4,4.9,t),p=atan2(dy,max(.4,hypot(x,z)));
    player.a=a;player.p=p
 }
 function updateInputs(){
    for(const k of ['KeyA','KeyD','KeyW','KeyS'])pressed.delete(k);
    if(!boss||boss.dead)return;
    if(id===0&&at>=190&&at<219)pressed.add('KeyS');
    if(id===1&&at>=143&&at<170)pressed.add('KeyD');
    if(id===2&&at>=204&&at<253)pressed.add('KeyD');
    if(id===3&&at>=163&&at<194)pressed.add('KeyD');
    if(id===4&&at>=162&&at<190)pressed.add('KeyA');
    if(id===5&&at>=154&&at<185)pressed.add('KeyS');
    if(id===5&&track&&at>=track+62&&at<track+114)pressed.add('KeyA')
 }
 function active(){
    if(!boss||boss.dead)return;
    viewCamera(1/30);
    // Briefly lower the light beam so the first flame arc can be read clearly.
    if(id===5&&at>=161&&at<178)return;
    if(at<plan[id][9]||at-frameShot<plan[id][10]||boss.molting>.145&&id===5)return;
    const n=guard.shots;
    fireGuard(W*.5,H*.5);
    if(n!==guard.shots){frameShot=at;event('shot',key)}
 }
 function tick(){
    at++;
    if(at===60)open();
    if(boss)aimAt(boss,at/30);
    updateInputs();
    if(boss)active();
    for(let j=0;j<2;j++){simulate(1/60);viewCamera(1/60)}
    if(!boss)return;
    if(boss.phase!==oldPhase){oldPhase=boss.phase;track=at;event('molt',oldPhase)}
    if(boss.atk!==oldAttack){event('attack',boss.atk);oldAttack=boss.atk}
    if(guard.hits!==oldHit){oldHit=guard.hits;lastStrike=at}
    if(boss.dead&&kill<0){kill=at;event('kill',boss.name)}
    aimAt(boss,at/30)
 }
 function intro(t){
    const r=plan[id];
    if(id===5){
       const x=player.x,z=player.z,s=ease(0,2,t),a=r[2];
       eye.set(x+cos(a)*6*(1-s),player.y+1.725+3.6*(1-s),z+sin(a)*6*(1-s));
       const q=40*s;
       aim.set(place.x,14+q,place.z);
       return 64
    }
    const t0=ease(0,2.21,t),u=ease(2.11,4.11,t),s=sin(t*1.84);
    const off=r[6]*(.38+.75*t0-1.22*u);
    const a=turn+off;
    const d=peak*r[5]*(1.19-.17*t0-.224*u);
    const b=boss||place;
    const y=place.y;
    eye.set(b.x+sin(a)*d,y+max(1.2,peak*(.325+.577*(1-t0)-.119*u)+hatch*.45+(id===4?6.72*ease(1.1,3,t):0)),b.z+cos(a)*d);
    aim.set(b.x,(boss?b.y:y+hatch)+peak*(.51+.226*(1-t0)+.013*s+.054*u),b.z);
    return 64
 }
 function cutaway(t){
    const n=boss;
    const s=ease(6.29,9.41,t);
    if(id===2){
       const x=n.x-12.9+15.8*s,z=n.z+28.4+2*s+3.8*cos(PI*ease(7.2,8.93,t));
       eye.set(x,7.81+5*s,z);
       aim.set(n.x,n.y+n.height*.55,n.z);
    }else if(id===5){
       const u=ease(kill+6,kill+42,at),dx=player.x-n.x,dz=player.z-n.z;
       eye.set(player.x-dx*u*.209,player.y+1.725+8.42*u,player.z-dz*u*.255);
       aim.set(n.x+dx*.032*u,n.y+n.height*(.617-.143*u),n.z+dz*.032*u)
    }else{
       const u=ease(track,track+54,at),a=turn-.44+u*.51,d=133.9-22.6*u;
       eye.set(n.x+sin(a)*d,22.1-16.4*u,n.z+cos(a)*d);
       aim.set(n.x,n.y+n.height*.55,n.z)
    }
    return 64
 }
 function paint(){
    const t=at/30;
    how=at<60?'title':at<(id===5?121:124)?'entry':kill>=0?'clear':boss?.molting>0?'molt':'duel';
    hand=how!=='title'&&how!=='entry';
    if(how==='clear'&&at>kill+16)hand=false;
    const aside=id===2&&at>=190||id===5&&kill>=0&&at>=kill+10||id===4&&kill<0&&track>0&&at>=track+3&&at<track+46;
    if(aside)hand=false;
    const cut=aside||how==='title'||how==='entry'&&id!==5;
    // An alternate camera is live for display only, never during the simulation.
    const old=director;
    if(cut){const fov=aside?cutaway(t):intro(t);director={cam:eye,tar:aim,fov,t:0,cinema:true}}
    try{
       mutedUI=true;display(1/30);
       if(hand){mutedUI=false;drawHand()}
    }finally{director=old;mutedUI=true}
 }
 function frame(k){
    if(!Number.isInteger(k)||k<at||k<0)throw Error('Frames must increase from zero');
    while(at<k&&at+1<N)tick();
    paint();return report()
 }
 function report(){
    return {i:id,k:at,frames:N,name:(id===5?Emberwing.def:captains[id])?.[1],part:how,hand,
       hp:boss?.hp??null,top:boss?.top??null,phase:boss?.phase??null,player:guard.hp,
       path:key,shots:guard.shots,hits:guard.hits,lastStrike,shot:frameShot,kill,attack:oldAttack,molt:track,stage:guard.phase}
 }
 return {start,frame,report,events:()=>events.slice()}
})();
