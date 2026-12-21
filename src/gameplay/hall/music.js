// Eight original two-bar phrases, with a 2-3 clave, a tumbao bass and
// syncopated keyboard answers. Advance the lamp clock with the same beat.
// Schedule only a fraction ahead, no background players or timers.
const roots=[0,5,7,0,8,5,7,0];
const riff=[12,15,19,22,19,15,14,12, 15,17,20,24,22,20,17,15,
  14,17,19,23,26,23,19,17, 19,15,12,10,12,15,19,24];
function bar(theme,i,level,delay){
 const k=i%16,m=Math.floor(i/16)%8,root=roots[m],v=level;
 const pitch=n=>theme.key*2**(n/12);
 const note=(n,t,g,w='triangle',after=0)=>{
   const f=pitch(n);tone(f,f,t,v*g,w,after+delay)
 };
 if(k%4===0)tone(136,48,.157,v*.122,'sine',delay);
 if(k===4||k===12)hiss(1700,660,.093,v*.055,delay,true);
 if(k%2===0)hiss(9400,6100,.043,v*(k%4?.025:.012),delay,true);
 if((m%2?[0,6,12]:[4,8]).includes(k))tone(1062,919,.069,v*.061,'sine',delay);
 if(k===3||k===10||k===14)tone(k===3?413:281,159,.094,v*.066,'sine',delay);
 if(k===0||k===6||k===12||k===15){
   note(root+(k===6?7:k===15?12:0),.355,.119,'sine');
   note(root+(k===6?19:k===15?24:12),.188,.026)
 }
 if([2,5,9,11,14].includes(k)){
   const voicing=root===7?[4,7,10]:root===8?[4,7,11]:[3,7,10];
   voicing.forEach((n,j)=>note(root+12+n,.193,.023,'triangle',j*.006))
 }
 if((m+theme.zone)%4!==1&&[0,3,6,8,11,14].includes(k)){
   const n=riff[(m*8+Math.floor(k/2)+theme.zone%3*8)%32]+12;
   note(n,k===0?.34:.208,.043,'sine');
   note(n+12,.13,.008,'triangle',.008)
 }
}
function music(q,dt,z){
 const theme=q.room.theme,bps=theme.tempo/60;
 const audible=soundOn&&ac?.state==='running'&&!document.hidden&&!paused&&!hudPause&&z<2;
 const now=audible?ac.currentTime:sim;
 let a=q.band;
 if(!a||a.audible!==audible||now<a.last||now-a.last>3){
   const beat=q.beat||0;
   a=q.band={audible,epoch:now-beat/bps,last:now,next:Math.ceil(beat*4),pulses:0}
 }
 a.last=now;
 const beat=max(0,(now-a.epoch)*bps);
 if(audible){
   const volume=.68*min(1,max(.01,(2-z)/4));
   // Skip expired subdivisions after slow frames. Never replay a backlog.
   a.next=max(a.next,Math.floor(beat*4));
   while(a.next/4<=beat+bps*.114){
     bar(theme,a.next,volume,max(0,(a.next/4-beat)/bps));a.next++;a.pulses++
   }
 }
 return beat
}
