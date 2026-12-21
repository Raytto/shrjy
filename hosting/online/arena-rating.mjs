// Chengdu survival standings. Only a server-established finishing place can
// change points. A round and a street profile never share an inventory.
export const shirts=['#199b88','#386ed2','#f26442','#9559d3','#e7b13b','#35475e','#e4eced','#dc4073'];
export const hats=['none','cap','bucket','sport'];
export const starters=['katana','plank','branch','trunk','chair','laptop'];
export function dress(o={}){
 return {shirt:shirts.includes(o?.shirt)?o.shirt:shirts[0],hat:hats.includes(o?.hat)?o.hat:'cap',
  weapon:starters.includes(o?.weapon)?o.weapon:'katana'}
}
export const tiers=[
 ['园区新秀',0],['银杏先锋',150],['锦江游侠',400],['天府精锐',750],
 ['交子名将',1200],['雪山之巅',1800],['蓉城传奇',2600]
];
const index=score=>tiers.findLastIndex(([,min])=>min<=score);
export function rank(score){
 const i=index(score);
 return {tier:i,title:tiers[i][0],floor:tiers[i][1],next:tiers[i+1]?.[1]||0}
}
export const publicRow=({score,...v})=>({...v,won:v.place===1&&v.reason==='最后生还'&&!v.practice});
// Keep the exact ladder rating in SQLite. Only disclose the earned change,
// current star and quantized progress on the player's own profile.
export function publicRating({score,peak,floor,next,rows,tiers,...rest}){
 const step=Math.min(5,5*(score-floor)/((next||floor+1000)-floor));
 const stars=Math.min(5,1+Math.floor(step));
 const progress=Math.floor((step-(stars-1))*20)*5;
 return {...rest,stars,progress,crowned:!next&&stars===5&&progress>=100,tiers:tiers.map(([title])=>title),rows:rows.map(publicRow)}
}
export function award(profile,place,total,practice=false,forfeit=false){
 const {score=0,played=0,shield=0,peak=0}=profile;
 if(!Number.isInteger(place)||!Number.isInteger(total)||total>30||total<1||place<1||place>total)throw Error('invalid placement');
 if(practice||total===1)return {...profile,score,delta:0,reason:'单人练习不计分'};
 const cutoff=Math.ceil(total/2),oldTier=index(score),won=!forfeit&&place<=cutoff;
 const gain=place===1?98:Math.round(78-56*(place-2)/Math.max(1,cutoff-2));
 let delta=won?Math.round(gain*Math.min(1,.12+.044*total)):-Math.ceil((14+Math.min(4,oldTier-2)*5)*(forfeit?1:(place-cutoff)/(total-cutoff)));
 let reason=won?(place===1?'最后生还':'前 '+cutoff+' 名'):(forfeit?'提前离场':'本局名次');
 let guard=shield;
 if(!won){
   if(played<5||score<400){delta=0;reason=played<5?'新手前五场保护':'低段保护'}
   else if(shield&&score+delta<tiers[oldTier][1]){
     delta=0;guard=0;reason='晋级保护已生效'
   }else delta=Math.max(400-score,delta);
 }
 const value=Math.max(0,score+delta),promoted=index(value)>index(peak);
 return {score:value,delta,reason,shield:promoted&&value>=400?1:guard,peak:Math.max(peak,value),
   played:played+1,wins:(profile.wins||0)+Number(won&&place===1)}
}
export function ranking(db){
 db.exec(`
 CREATE TABLE IF NOT EXISTS arena_style(player TEXT PRIMARY KEY,outfit TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS arena_rating(
 player TEXT PRIMARY KEY, score INTEGER NOT NULL, played INTEGER NOT NULL, wins INTEGER NOT NULL,
 peak INTEGER NOT NULL, shield INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS arena_history(
 seq INTEGER PRIMARY KEY, player TEXT NOT NULL, match TEXT NOT NULL, at INTEGER NOT NULL,
 total INTEGER NOT NULL, place INTEGER NOT NULL, kills INTEGER NOT NULL, monsters INTEGER NOT NULL,
 seconds INTEGER NOT NULL, points INTEGER NOT NULL, score INTEGER NOT NULL, cause TEXT NOT NULL,
 reason TEXT NOT NULL, practice INTEGER NOT NULL, humanKills INTEGER, UNIQUE(player,match));
 CREATE INDEX IF NOT EXISTS arena_personal ON arena_history(player,seq DESC);`);
 // Early private previews had no split by opponent type. Preserve their
 // totals and leave the breakdown unknown rather than calling all kills real.
 if(!db.prepare('PRAGMA table_info(arena_history)').all().some(c=>c.name==='humanKills'))
   db.exec('ALTER TABLE arena_history ADD COLUMN humanKills INTEGER');
 const find=db.prepare('SELECT score,played,wins,peak,shield FROM arena_rating WHERE player=?');
 const record=db.prepare('INSERT INTO arena_rating(player,score,played,wins,peak,shield) VALUES(?,?,?,?,?,?) ON CONFLICT(player) DO UPDATE SET score=excluded.score,played=excluded.played,wins=excluded.wins,peak=excluded.peak,shield=excluded.shield');
 const fields='at,total,place,kills,monsters,seconds,points,score,cause,reason,practice,humanKills';
 const log=db.prepare('INSERT INTO arena_history(player,match,'+fields+') VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
 const past=db.prepare('SELECT '+fields+' FROM arena_history WHERE player=? AND match=?');
 const page=db.prepare('SELECT '+fields+' FROM arena_history WHERE player=? ORDER BY seq DESC LIMIT 10 OFFSET ?');
 const count=db.prepare('SELECT count(*) AS n FROM arena_history WHERE player=?');
 const readStyle=db.prepare('SELECT outfit FROM arena_style WHERE player=?');
 const writeStyle=db.prepare('INSERT INTO arena_style(player,outfit) VALUES(?,?) ON CONFLICT(player) DO UPDATE SET outfit=excluded.outfit WHERE arena_style.outfit<>excluded.outfit');
 const get=id=>find.get(id)||{score:0,peak:0,played:0,wins:0,shield:0};
 function profile(id,n=0){
   const r=get(id),total=count.get(id).n;
   const offset=Number.isSafeInteger(n)?Math.min(Math.max(0,n),Math.max(0,Math.ceil(total/10)-1)):0;
   const style=readStyle.get(id);
   return {...r,...rank(r.score),total,page:offset,rows:page.all(id,10*offset),tiers,shirts,hats,starters,outfit:dress(style?JSON.parse(style.outfit):{})}
 }
 function finish(id,match,r){
   // A lost acknowledgement can leave a committed result. A replay only
   // reads it, even when another process currently holds the writer lock.
   const old=past.get(id,match);if(old)return old;
   db.exec('BEGIN IMMEDIATE');
   try{
     // Recheck after acquiring the writer lock. A different connection
     // could have committed the same round since the first query.
     const settled=past.get(id,match);
     if(settled){db.exec('COMMIT');return settled}
     const v=award(get(id),r.place,r.total,r.total===1,r.forfeit);
     if(r.total>1)record.run(id,v.score,v.played,v.wins,v.peak,v.shield);
     log.run(id,match,r.at,r.total,r.place,r.kills,r.monsters,r.seconds,v.delta,v.score,r.cause,v.reason,Number(r.total===1),r.humanKills??null);
     db.exec('COMMIT')
   }catch(err){
     // SQLite may have rolled back automatically, or COMMIT may actually
     // have succeeded. Never read a receipt from our own open transaction.
     if(db.isTransaction!==false)db.exec('ROLLBACK');
     const saved=past.get(id,match);if(saved)return saved;
     throw err
   }
   return past.get(id,match)
 }
 function saveStyle(id,o){
   const value=JSON.stringify(dress(o));
   if(readStyle.get(id)?.outfit===value)return;
   try{writeStyle.run(id,value)}
   catch(err){if(db.isTransaction||readStyle.get(id)?.outfit!==value)throw err}
 }
 function emblem(id){
   let r;
   try{r=get(id)}catch{return undefined}
   const {tier,next,floor}=rank(r.score);
   return [tier,Math.min(5,1+Math.floor(5*(r.score-floor)/((next||floor+1000)-floor)))]
 }
 return {profile,finish,saveStyle,emblem}
}
