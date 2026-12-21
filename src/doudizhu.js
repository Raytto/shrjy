// Local three-seat Dou Dizhu. Cards stay unique across turns, including the
// kitty. One classifier is shared by manual play, the two bots and hints.
const DouDizhu=(()=>{
 const ranks=['3','4','5','6','7','8','9','10','J','Q','K','A','2','小','大'];
 const rank=id=>id<52?id>>2:id-39;
 const sort=hand=>hand.sort((a,b)=>b-a);
 const valid=ids=>ids.length>0&&ids.length<=20&&new Set(ids).size===ids.length&&ids.every(id=>Number.isInteger(id)&&id>=0&&id<54);
 const bins=hand=>{
   const a=Array.from({length:15},()=>[]);
   for(const id of hand)a[rank(id)].push(id);
   return a
 };
 function read(ids){
   if(!valid(ids))return null;
   const n=ids.length,g=bins(ids).filter(a=>a.length),last=g.length-1,hi=rank(g[last][0]);
   const pack=(name,top=hi,power=0)=>({name,top,n,power});
   if(!last)return pack(['','单张','对子','三张','炸弹'][n],hi,n===4?1:0);
   if(n===2&&rank(g[0][0])===13)return pack('王炸',hi,2);
   const chain=a=>rank(a.at(-1)[0])<=11&&rank(a.at(-1)[0])-rank(a[0][0])===a.length-1;
   if(n>=5&&g.length===n&&chain(g))return pack('顺子');
   if(last>=2&&g.every(a=>a.length===2)&&chain(g))return pack('连对');
   const quad=g.find(a=>a.length===4);
   if(quad){
     if(n===6)return pack('四带二',rank(quad[0]));
     if(n===8&&last===2&&g.every(a=>a===quad||a.length===2))return pack('四带两对',rank(quad[0]));
     return null
   }
   const trips=g.filter(a=>a.length===3),count=trips.length;
   if(!count||count>1&&!chain(trips))return null;
   // The house variant requires distinct wing ranks. A quad is never
   // silently interpreted as a triple with one of its own wings.
   const top=rank(trips.at(-1)[0]);
   if(n===3*count)return pack('飞机',top);
   if(g.length!==count*2)return null;
   if(n===4*count)return pack(count>1?'飞机带单':'三带一',top);
   if(n===5*count)return pack(count>1?'飞机带对':'三带一对',top);
   return null
 }
 const beats=(a,b)=>!!a&&(!b||a.power>b.power||a.name===b.name&&a.n===b.n&&a.top>b.top);
 function deal(rng=Math.random,first=0){
   const deck=Array.from({length:54},(_,i)=>i);
   for(let i=53;i>0;i--){
     const j=Math.floor(rng()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]
   }
   return {phase:'bid',hands:[0,17,34].map(i=>sort(deck.slice(i,i+17))),kitty:deck.slice(51),
     marks:[],turn:first,owner:-1,bid:0,last:null,previous:null,passes:0,played:[],winner:-1,history:[]}
 }
 function call(s,points){
   if(s.phase!=='bid'||!Number.isInteger(points)||points<0||points>3||points&&points<=s.bid)return false;
   const i=s.turn;
   s.marks[i]=points;
   if(points){s.bid=points;s.owner=i}
   s.turn=(i+1)%3;
   if(points===3||s.marks[s.turn]!=null){
     if(s.owner===-1)s.phase='redeal';
     else{
       s.turn=s.owner;s.phase='play';
       s.hands[s.owner].push(...s.kitty);sort(s.hands[s.owner])
     }
   }
   return true
 }
 function play(s,ids){
   if(s.phase!=='play')return false;
   const i=s.turn,hand=s.hands[i],next=(i+1)%3;
   if(!ids.length){
     if(!s.last)return false;
     s.history[i]={pass:true};s.turn=next;
     if(++s.passes===2){s.previous=s.last;s.last=null;s.passes=0}
     return true
   }
   const move=read(ids);
   if(!beats(move,s.last)||!ids.every(id=>hand.includes(id)))return false;
   if(!s.last){s.previous=null;s.history=[]}
   s.passes=0;s.last={...move,i,ids:sort(ids.slice())};s.history[i]=s.last;
   s.hands[i]=hand.filter(id=>!ids.includes(id));s.played.push(...ids);
   if(!s.hands[i].length){s.phase='end';s.winner=i}
   else s.turn=next;
   return true
 }
 function bidAdvice(s){
   const hand=s.hands[s.turn],g=bins(hand);
   const power=g[14].length*3+g[13].length*2+g[12].length*1.3+g[11].length*.55+
      g.filter(a=>a.length===4).length*4+g[14].length*g[13].length*2;
   const bid=power>=8?3:power>=6?2:power>=4?1:0;
   return bid>s.bid?bid:0
 }
 function hint(s,partner=false){
   if(s.phase!=='play')return [];
   const i=s.turn,hand=s.hands[i],last=s.last,g=bins(hand);
   if(beats(read(hand),last))return hand.slice();
   if(partner&&last&&last.i!==s.owner&&i!==s.owner&&
     (last.top>=8||s.hands[last.i].length<=3||s.hands[s.owner].length>2))return [];
   let choice=[],best=-Infinity;
   const threat=s.hands.some((h,k)=>h.length===1&&(i===s.owner)!==(k===s.owner));
   const tryMove=ids=>{
     const move=read(ids);
     if(!beats(move,last))return;
     const v=move.n*(last?0:5)-move.power*60-move.top;
     let score=v+(threat&&move.n===1?(last?2*move.top:2*move.top-30):0);
     const used=new Set(ids.map(rank));
     for(const r of used)if(g[r].length>1&&g[r].some(id=>!ids.includes(id)))score-=g[r].length===4?44:g[r].length===3?8:4;
     if(g[13].length&&g[14].length&&used.has(13)!==used.has(14))score-=24;
     if(score>best){choice=ids;best=score}
   };
   // Scan runs, then attach the lowest complete singles or pairs available.
   // Different wings of the same size never change which play can be beaten.
   const wings=(lo,hi,size,n)=>{
     const opts=g.map((a,r)=>({a,r})).filter(p=>(p.r<lo||p.r>hi)&&p.a.length>=size);
     opts.sort((p,q)=>p.a.length-q.a.length||p.r-q.r);
     return opts.length<n?null:opts.slice(0,n).flatMap(p=>p.a.slice(0,size))
   };
   for(let lo=0;lo<15;lo++)for(let m=1;m<=g[lo].length;m++){
     let cards=[];
     for(let hi=lo;hi<15&&(hi===lo||hi<=11&&m<4)&&g[hi].length>=m;hi++){
       const n=hi-lo+1;
       cards.push(...g[hi].slice(0,m));
       if(n===1||n>=[0,5,3,2][m])tryMove(cards.slice());
       if(m<3)continue;
       for(const size of [1,2]){
          const extra=wings(lo,hi,size,m===3?n:2);
          if(extra)tryMove(cards.concat(extra))
       }
       if(m===4)for(let r=0;r<13;r++)if(r!==lo&&g[r].length>=2)tryMove(cards.concat(g[r].slice(0,2)))
     }
   }
   if(g[13].length&&g[14].length)tryMove([52,53]);
   return choice
 }
 return {rank,ranks,deal,read,beats,call,play,hint,bidAdvice}
})();
