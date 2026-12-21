// Local carriage coordinates survive the tunnel wrap. There is no button,
// no wager and no seat reservation. The exit controls remain untouched.
const SeatGuess=(()=>{
 const say=(zh,en)=>globalThis.parkLanguage?.en?en:zh;
 function step(m,dt,walk){
   const t=m.ride;
   if(!t||t.dir!==1||m.auto){m.seatGame=null;return}
   if(!m.seatGame&&m.i===2&&t.q<mid){
     const door=doorAt(m.local),side=door<=0?1:-1;
     m.seatGame={door,side,mid:door+side*2.39,chosen:-2,dip:0,age:0,done:false}
   }
   const g=m.seatGame;if(!g)return;
   if(m.i!==2&&m.i!==3||m.i===3&&t.q>=dwell&&t.q<mid){m.seatGame=null;return}
   g.age+=dt;
   const z=(m.local-g.mid)*g.side;
   g.at=abs(z)<.87&&m.x>=5.95?clamp(round(z/.522),-1,1):null;
   const arrival=m.i===3?t.q<dwell?t.q+span:t.q:0;
   if(g.done)return;
   if(arrival>=18.62&&g.chosen===-2){
     // No guess from the doorway. Standing in the aisle isn't consent.
     if(g.at==null){g.done=true;return}
     g.chosen=g.at;g.found=g.chosen===1;g.release=m.elapsed+.32
   }
   if(g.chosen!==-2&&walk&&m.elapsed>g.release)g.stood=true;
   if(arrival>=19.36&&g.found&&!g.stood&&!m.skip&&!m.leave)g.sitting=true;
   if(g.stood||m.skip||m.leave)g.sitting=false;
   g.dip=mix(g.dip,g.sitting?1:0,clamp(dt*6.5));m.y-=.384*g.dip;
   if(g.sitting&&arrival>22.15)g.neighbor=soft((arrival-22.15)*1.3)
 }
 function passengers(m){
   const g=m.seatGame,t=m.ride;if(!g||!t||m.auto)return;
   const arrival=m.i===3?t.q<dwell?t.q+span:t.q:0;
   const rise=soft((arrival-18.68)/.73),leave=soft((arrival-20.55)/2.4);
   // Clear the three native standing extras from just this bench.
   for(let i=m.actors.length-1;i>=0;i--){
     const n=m.actors[i];
     if(n.x>6.83&&abs(n.z-t.z-g.mid)<1.24)m.actors.splice(i,1)
   }
   for(let i=-1;i<=1;i++){
     const right=i===1;
     if(right&&leave>=1)continue;
     const z=g.mid+g.side*(i*.54+(i===0?(g.neighbor||0)*.21:0));
     const u=right?rise:0;
     const x=7.68-.57*u-3.91*(right?leave:0);
     const at=(right?mix(z,g.door,clamp((arrival-19.3)*.79)):z)+t.z;
     if(hypot(x-m.x,at-m.z)<.46)continue;
     const phase=t.q<dwell?0:soft((t.q-9.18)/.91);
     m.actors.push({id:[157,159,161][i+1],x,y:0,z:at,a:-HPI,walk:u>.78?m.t*7.1:0,
       sit:1-u,glance:right?phase:i===0?-.33:0,
       wave:i<0?1.97+.19*sin(g.age*3):i===0?.91+.34*phase:0})
   }
 }
 function hint(m){
   const g=m.seatGame,t=m.ride;
   if(!g||!t||m.auto||m.skip||m.leave||g.done||g.stood)return '';
   if(g.neighbor)return say('旁边的人挪了挪。「我也是上一站该下。」','“I missed my stop too.” Your neighbor makes room.');
   if(g.sitting)return say('才坐稳。天府三街，到了。挪步就起身。','Just sat down. Tianfu 3rd Street! Move to stand.');
   if(g.chosen===-1)return say('摘耳机那位接起了电话。「我不下，继续讲。」','Headphones off. “I’m staying on. Go ahead.”');
   if(g.chosen===0)return say('背包那位腾出手，回了个「收到」。','Bag on. Hands free. One text: “Noted.”');
   if(g.found)return say('抬头看站名那位真的起身了！','The passenger checking the stop is getting up!');
   if(t.q<dwell)return '';
   const position=g.at==null?say('沿车厢挪到三人面前，猜哪个要下。','Walk up to the three seats. Who gets off?'):
     [say('你站在摘耳机的人面前','By the headphones'),say('你站在背包的人面前','By the backpack'),say('你站在看站名的人面前','By the passenger checking the stop')][g.at+1];
   return position+' · '+Math.max(1,ceil(18.62-t.q))+' s'
 }
 return {step,passengers,hint}
})();
