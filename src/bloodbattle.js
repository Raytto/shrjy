// Four-handed Sichuan mahjong. Physical tile ids are stable for the whole
// round so that changing ownership never creates a second tile in the scene.
const BloodBattle=(()=>{
 const seats=[0,1,2,3],base=[1,2,5,10,20],suits=['万','筒','条'];
 const type=id=>Math.floor(id/4),suit=id=>Math.floor(id/36);
 const label=id=>(type(id)%9+1)+suits[suit(id)];
 const sorted=a=>a.sort((x,y)=>x-y);
 const by=(p,t)=>p.hand.filter(id=>type(id)===t);
 const bins=ids=>{const a=Array(27).fill(0);for(const id of ids)a[type(id)]++;return a};
 function groups(a){
   const i=a.findIndex(v=>v>0);
   if(i<0)return true;
   if(a[i]>=3){
     a[i]-=3;const ok=groups(a);a[i]+=3;
     if(ok)return true
   }
   if(i%9<7&&a[i+1]&&a[i+2]){
     a[i]--;a[i+1]--;a[i+2]--;
     const ok=groups(a);a[i]++;a[i+1]++;a[i+2]++;
     return ok
   }
   return false
 }
 // Returns null for an illegal hand, including a missing-suit violation.
 function value(p,id=null,extra=[]){
   const ids=id===null?p.hand:p.hand.concat(id);
   if(ids.length!==14-3*p.melds.length||ids.some(i=>suit(i)===p.missing))return null;
   const a=bins(ids);
   const all=ids.concat(...p.melds.map(m=>m.tiles)),tot=bins(all);
   if(tot.some(n=>n>4))return null;
   const pairs=!p.melds.length&&a.every(n=>!(n%2));
   let valid=pairs;
   for(let i=0;!valid&&i<a.length;i++)if(a[i]>=2){
     a[i]-=2;valid=groups(a);a[i]+=2
   }
   if(!valid)return null;
   const flags=[];
   let fan=0;
   if(pairs){fan=2;flags.push('七对')}
   else if(a.every(n=>n!==1&&n!==4)&&a.filter(n=>n===2).length===1){
      if(ids.length===2){fan=2;flags.push('金钩钓')}
      else{fan++;flags.push('碰碰胡')}
   }
   if(all.every(i=>suit(i)===suit(all[0]))){fan+=2;flags.push('清一色')}
   const roots=tot.filter(n=>n===4).length;
   if(roots){fan+=roots;flags.push(roots+'根')}
   if(!flags.length)flags.push('平胡');
   fan=Math.min(4,fan+extra.length);
   return {fan,mult:2**fan,pattern:flags.concat(extra).join(' · ')}
 }
 function newRound(unit=1,rng=Math.random){
   if(!base.includes(unit))throw Error('invalid stake');
   const wall=Array.from({length:108},(_,i)=>i);
   for(let i=107;i>0;--i){
     const j=Math.floor((i+1)*rng());[wall[i],wall[j]]=[wall[j],wall[i]]
   }
   const ps=seats.map(i=>({hand:sorted(wall.splice(-13)),melds:[],river:[],missing:-1,delta:0,win:null,owner:i}));
   ps[0].hand.push(wall.pop());sorted(ps[0].hand);
   return {unit,ps,wall,phase:'swap',dir:1+Math.floor(rng()*3),turn:0,active:4,drawn:null,
     afterKong:false,last:null,events:[],ledger:[],wins:[],serial:0}
 }
 function transfer(s,from,to,mul,why){
   const amount=mul*s.unit;
   s.ps[from].delta-=amount;s.ps[to].delta+=amount;
   s.ledger.push({from,to,amount,why})
 }
 const live=s=>seats.filter(i=>!s.ps[i].win);
 function readyValue(p){
   let mult=0;
   for(let t=0;t<27;t++)mult=Math.max(mult,value(p,t*4)?.mult||0);
   return mult
 }
 function finish(s){
   const remaining=live(s);
   if(remaining.length>1){
     const dirty=remaining.filter(i=>s.ps[i].hand.some(id=>suit(id)===s.ps[i].missing));
     const clean=remaining.filter(i=>!dirty.includes(i));
     for(const i of dirty)for(const j of seats)if(!dirty.includes(j))transfer(s,i,j,16,'查花猪');
     const waits=clean.map(i=>readyValue(s.ps[i]));
     for(const [k,i] of clean.entries())if(!waits[k])
       for(const [m,j] of clean.entries())if(waits[m])transfer(s,i,j,waits[m],'查大叫');
     const refund=dirty.concat(clean.filter((i,k)=>!waits[k]));
     for(const rec of s.ledger.slice())if(refund.includes(rec.to)&&['暗杠','明杠','补杠'].includes(rec.why))
        transfer(s,rec.to,rec.from,rec.amount/s.unit,'退税')
   }
   s.phase='end';s.events.push({name:s.active===1?'三家已胡':'牌墙摸完'})
 }
 function advance(s,after,also=false){
   s.drawn=null;s.afterKong=also;
   if(s.active<=1||!s.wall.length)return finish(s);
   for(let k=also?0:1;k<=4;k++)if(!s.ps[(after+k)%4].win){s.turn=(after+k)%4;break}
   s.phase='draw'
 }
 function ability(s){
   const i=s.turn,p=s.ps[i];
   if(s.phase!=='turn')return {};
   const miss=p.hand.filter(id=>suit(id)===p.missing);
   if(miss.length)return {out:miss,kong:[]};
   const kong=[];
   if(s.wall.length){
     bins(p.hand).forEach((n,t)=>{if(n===4||n===1&&p.melds.some(m=>m.kind==='碰'&&m.t===t))kong.push(t)})
   }
   const hu=s.drawn===null?null:value(p,null,s.afterKong?['自摸','杠上花']:['自摸']);
   return {out:p.hand.slice(),kong,hu}
 }
 function claims(s,i){
   const {from,id,rob}=s.last,p=s.ps[i],t=type(id);
   if(i===from||p.win||suit(id)===p.missing)return {};
   const hu=value(p,id,rob?['抢杠胡']:s.afterKong?['杠上炮']:[]);
   const n=rob?0:by(p,t).length;
   return {hu,pong:n>=2,kong:n===3&&!!s.wall.length}
 }
 function win(s,i,id,hand){
   const p=s.ps[i],own=id===null,from=own?i:s.last.from;
   for(const j of own?live(s):[from])if(j!==i)transfer(s,j,i,hand.mult,hand.pattern);
   p.win={...hand,from,id,order:s.wins.length+1};
   s.wins.push(i);s.active--;s.events.push({who:i,name:own?'自摸':'胡',pattern:hand.pattern})
 }
 // In a server round every seat supplies its own simultaneous decision.
 // Resolve all wins before the closest meld. Offline uses the original bots.
 function respond(s,op,all){
   const {id,from,rob}=s.last;
   const seq=[1,2,3].map(d=>(from+d)%4);
   const heads=seq.filter(i=>(all?all[i]==='hu':i||op==='hu')&&claims(s,i).hu);
   if(heads.length){
     for(const i of heads)win(s,i,id,claims(s,i).hu);
     return advance(s,heads.length>1?from:heads[0])
   }
   const t=type(id);
   if(rob){
     const p=s.ps[from],m=p.melds.find(m=>m.kind==='碰'&&m.t===t);
     p.river.pop();m.kind='补杠';m.tiles.push(id);
     for(const j of live(s))if(j!==from)transfer(s,j,from,1,m.kind);
     s.events.push({who:from,name:m.kind,id});return advance(s,from,true)
   }
   for(const i of seq){
     const c=claims(s,i);
     const k=all?all[i]:i===0?op:c.kong?'kong':c.pong&&wantPong(s.ps[i],t)?'pong':'pass';
     if(k!=='kong'&&k!=='pong'||!c[k])continue;
     const p=s.ps[i],tiles=by(p,t).slice(0,k==='kong'?3:2);
     p.hand=p.hand.filter(x=>!tiles.includes(x));s.ps[from].river.pop();tiles.push(id);
     const kind=k==='kong'?'明杠':'碰';
     p.melds.push({t,tiles,kind});s.events.push({who:i,name:kind,id});
     if(k==='kong'){
       transfer(s,from,i,2,kind);return advance(s,i,true)
     }
     s.turn=i;s.drawn=null;s.afterKong=false;s.phase='turn';return
   }
   advance(s,from)
 }
 function ask(s,id,rob=false){
   const i=s.turn,p=s.ps[i];
   p.hand.splice(p.hand.indexOf(id),1);sorted(p.hand);p.river.push(id);
   s.last={id,from:i,rob};s.drawn=null;
   s.events.push({who:i,name:rob?'开杠':'打出',id});
   s.phase='reply';
   const c=claims(s,0);
   const otherHu=seats.some(j=>j!==0&&claims(s,j).hu);
   s.options=(c.hu||!otherHu&&(c.pong||c.kong))?c:null
 }
 // Simple bots protect completed groups, then adjacent ranks, and discard
 // isolated terminals first. No peek at other hands or the next tile.
 function worth(a,t){
    const b=n=>t%9+n>=0&&t%9+n<9?a[t+n]:0;
    return (a[t]>1?5:0)+(a[t]>2?5:0)+
      3*(!!b(-1)+!!b(1))+(!!b(2)+!!b(-2))+
      (b(-1)&&b(1)||b(-1)&&b(-2)||b(1)&&b(2)?4:0)+Math.min(t%9,8-t%9)*.08
 }
 function wantPong(p,t){
   const a=bins(p.hand);
   return a.filter(v=>v>=2).length<=4&&worth(a,t)<13
 }
 function rank(p,choices){
    const a=bins(p.hand);
    return choices.slice().sort((x,y)=>worth(a,type(x))-worth(a,type(y))||x-y)
 }
 function weakest(p,many){
   const a=bins(p.hand);
   return [0,1,2].map(i=>{
     const ids=p.hand.filter(id=>suit(id)===i);
     return {i,ids,w:ids.length*5+ids.reduce((z,id)=>z+worth(a,type(id)),0)}
   }).filter(b=>b.ids.length>=many).sort((a,b)=>a.w-b.w)[0]
 }
 function offer(p){return rank(p,weakest(p,3).ids).slice(0,3)}
 function act(s,op,x,all=null){
   if(s.phase==='end')return false;
   const i=s.turn,p=s.ps[i];
   const before=s.events;
   s.events=[];
   function deny(){s.events=before;return false}
   if(s.phase==='swap'){
     if(op!=='swap'||!Array.isArray(x)||x.length!==3||new Set(x).size!==3||
         x.some(id=>suit(id)!==suit(x[0])||!p.hand.includes(id)))return deny();
     const send=all||s.ps.map((p,i)=>i?offer(p):x);
     if(!seats.every(j=>Array.isArray(send[j])&&send[j].length===3&&new Set(send[j]).size===3&&
       send[j].every(id=>s.ps[j].hand.includes(id)&&suit(id)===suit(send[j][0]))))return deny();
     for(const j of seats){
       const q=s.ps[j];
       q.hand=sorted(q.hand.filter(k=>!send[j].includes(k)).concat(send[(j+4-s.dir)%4]))
     }
     s.received=send[(4-s.dir)%4];s.phase='missing';s.events.push({name:'换三张'})
   }else if(s.phase==='missing'){
     if(op!=='missing'||![0,1,2].includes(x))return deny();
     if(all&&!seats.every(j=>[0,1,2].includes(all[j])))return deny();
     s.ps.forEach((q,j)=>q.missing=all?all[j]:j?weakest(q,0).i:x);
     s.phase='turn';s.drawn=p.hand.at(-1);s.events.push({name:'定缺'})
   }else if(s.phase==='draw'){
     if(op!=='draw')return deny();
     const id=s.wall.pop();s.drawn=id;p.hand.push(id);
     s.events.push({name:'摸牌',who:i,id});s.phase='turn'
   }else if(s.phase==='turn'){
     const c=ability(s);
     if(op==='out'&&c.out.includes(x))ask(s,x);
     else if(op==='hu'&&c.hu){win(s,i,null,c.hu);advance(s,i)}
     else if(op==='kong'&&c.kong.includes(x)){
       const tiles=by(p,x);
       if(tiles.length===1)ask(s,tiles[0],true);
       else{
         p.hand=sorted(p.hand.filter(id=>!tiles.includes(id)));p.melds.push({kind:'暗杠',t:x,tiles});
         for(const j of live(s))if(j!==i)transfer(s,j,i,2,'暗杠');
         s.events.push({who:i,name:'暗杠',id:tiles[0]});advance(s,i,true)
       }
     }else return deny()
   }else if(s.phase==='reply'){
     if(op!=='pass'&&(!['kong','pong','hu'].includes(op)||!s.options?.[op]))return deny();
     respond(s,op,all)
   }else return deny();
   s.serial++;return true
 }
 function decision(s){
   return s.phase==='swap'||s.phase==='missing'||s.phase==='turn'&&s.turn===0||s.phase==='reply'&&!!s.options
 }
 function advice(s,seat=null){
   const p=s.ps[seat??s.turn];
   if(s.phase==='swap')return ['swap',offer(p)];
   if(s.phase==='missing')return ['missing',weakest(p,0).i];
   if(s.phase==='reply'){
     const c=seat===null?s.options:claims(s,seat);
     return [c?.hu?'hu':c?.kong?'kong':c?.pong&&wantPong(s.ps[seat??0],type(s.last.id))?'pong':'pass']
   }
   if(s.phase==='draw')return ['draw'];
   if(s.phase==='turn'){
     const c=ability(s);
     if(c.hu)return ['hu'];
     if(c.kong.length)return ['kong',c.kong[0]];
     return ['out',rank(p,c.out)[0]]
   }
   return []
 }
 function bot(s){return act(s,...advice(s))}
 return {seats,base,suits,suit,type,label,act,ability,claims,readyValue,newRound,decision,advice,bot,value}
})();
