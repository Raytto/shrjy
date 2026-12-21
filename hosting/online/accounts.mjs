import {DatabaseSync} from 'node:sqlite';
import {characterStore} from './character.mjs';
import {assetStore} from './asset-log.mjs';
import {ranking} from './arena-rating.mjs';
import {createHmac,randomBytes,randomUUID} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {oldCatchment} from './legacy-catchment.mjs';
import {relocateCircuit} from './circuit-relocation.mjs';
import {reviewStreetText,publicPlayerName} from './chat-filter.mjs';

export function fault(note,status=400,extra={}){ return Object.assign(new Error(note),{status,extra}); }
export const deviceSeconds=400*86400;
export const secret=()=>randomBytes(32).toString('base64url');
export const full='人数已满60人，请重新进入 Online 排队';
const phoneOf=value=>{
 const phone=typeof value==='string'?value.replace(/^\+86/,'').trim():'';
 if(!/^1[3-9][0-9]{9}$/.test(phone))throw fault('请输入正确的 11 位手机号码');
 return phone;
};
// Persist a map epoch with spatial snapshots. Conversion happens on read
// only, and a normal transactional flush stamps the new coordinates once.
// Do not rewrite the database on startup or move already-current positions.
const mapEpoch=2;
function legacyPosition(p){
 if(!p||!Number.isFinite(p.x+p.y+p.z))return p;
 const {x,y,z}=p;
 if(x>=21600&&x<=22520&&z>=-4880&&z<=3500){
   const Z=z+2126.2;
   if(Z< -1776||Z>3476)return {...p,x:4330,y:.046,z:928};
   return {...p,x:x-17264,z:Z}
 }
 // Retain the flat bench around the memorial and Daanqiao Road.
 const bench=x<=4656&&z>=-1452&&z<=-960;
 if(!bench&&x>4336&&x<6120&&z> -1780&&z<3480&&y<5)return {...p,x:4330,y:.046,z:928};
 if(x< -2600||x>=1080||z>3500)return p;
 // Stop at the actual harbour paving. The old inland street, overpass
 // and timing loop remain here. The small gate crosses onto the apron.
 const pier=z<1880&&y<43&&(z>=1822.5&&Math.abs(x)<=230||
    z>=1807&&Math.abs(x+311)<=43||z>=1814&&Math.abs(x)<=29);
 if(pier||z>=1880&&!oldCatchment(x,z)){
   // The 2.5.0 water sampler returned +0.085 m. Preserve depth at -1.2.
   return {...p,z:z+17000,y:z>=1880&&y<.015?y-1.285:y}
 }
 return p
}
// Migrate the measured deck before handling the underlying retired terrain.
// An epoch-1 save is already on the new coast. Never translate it again.
function migratedPosition(p,epoch){
 if(epoch>=mapEpoch||!p)return p;
 const a=epoch>=1?p:legacyPosition(p),q=relocateCircuit(a);
 if(q!==a||!Number.isFinite(q.x+q.z+q.y))return q;
 const {x,y,z}=q;
 // The old reservoir and mountain no longer have a raised surface. Keep
 // the horizontal address and heading, including offsets for dropped items.
 // Preserve the level city, memorial terrace and high-altitude flights.
 const ridge=x>4336&&x<6120&&z> -1780&&z<3480&&!(x<=4656&&z>=-1452&&z<=-960);
 const basin=x>=196&&x<1696&&z>=1880&&z<=2860&&(x>=1080||oldCatchment(x,z));
 if((ridge||basin)&&(y>1&&y<=390||y<-.5))return {...q,y:.046};
 return q
}
function readLocation(row,data){
 const {mapEpoch:epoch,...p}=row.pos?JSON.parse(row.pos)||{}:{};
 if(!(epoch>=mapEpoch)){
   if(data.field?.lastFall)data.field.lastFall=migratedPosition(data.field.lastFall,epoch);
   const pending=data.activity?.pending,h=pending?.home;
   if(Array.isArray(h)&&h.length===4&&h.every(Number.isFinite)){
     const [x,y,z,a]=h,d=migratedPosition({x,y,z,a},epoch);
     pending.home=[d.x,d.y,d.z,d.a??a]
   }
 }
 return !Object.hasOwn(p,'x')?null:migratedPosition(p,epoch)
}
function restoreDrop(row){
 const {mapEpoch:epoch,...p}=row;
 if(epoch>=mapEpoch)return p;
 const q=migratedPosition(p,epoch);
 if(p===q||!Array.isArray(p.items))return q;
 q.items=p.items.map(o=>o&&Number.isFinite(o.x+o.y+o.z)?{...o,x:o.x+(q.x-p.x),y:o.y+(q.y-p.y),z:o.z+(q.z-p.z)}:o);
 return q
}
export function openAccounts(root,sms,clock=Date.now){
 mkdirSync(root,{recursive:true,mode:0o700});
 const keyfile=join(root,'phone.key'),path=join(root,'players.sqlite');
 if(!existsSync(keyfile)){
   if(existsSync(path)) throw Error('Missing identity key');
   writeFileSync(keyfile,randomBytes(32),{flag:'wx',mode:0o600});
 }
 const key=readFileSync(keyfile);
 const hash=(type,val)=>createHmac('sha256',key).update(type+'\0'+val).digest('hex');
 const db=new DatabaseSync(path);
 db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=3000; PRAGMA wal_autocheckpoint=512;
 CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, identity TEXT UNIQUE NOT NULL, nick TEXT UNIQUE NOT NULL, name TEXT NOT NULL, avatar INTEGER NOT NULL, cash INTEGER NOT NULL CHECK(cash>=0), pos TEXT, data TEXT NOT NULL DEFAULT '{}', updated INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS checkpoints(name TEXT PRIMARY KEY, data TEXT NOT NULL, updated INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS rubble_sites(site TEXT PRIMARY KEY, data TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS remembered(device TEXT PRIMARY KEY, player TEXT NOT NULL, until INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS remembered_expiry ON remembered(until);
 CREATE TABLE IF NOT EXISTS quotas(bucket TEXT PRIMARY KEY, until INTEGER NOT NULL, hits INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS balance_log(seq INTEGER PRIMARY KEY, player TEXT NOT NULL, at INTEGER NOT NULL, delta INTEGER NOT NULL, balance INTEGER NOT NULL, detail TEXT NOT NULL, receipt TEXT);
 CREATE INDEX IF NOT EXISTS ledger_age ON balance_log(at);
 CREATE INDEX IF NOT EXISTS ledger_by_player ON balance_log(player,seq DESC);`);
 // Legacy receipts remain NULL. Resolve uncertain commits by rowid plus a
 // private nonce, without another index or any writes on movement ticks.
 if(!db.prepare('PRAGMA table_info(balance_log)').all().some(c=>c.name==='receipt'))
   db.exec('ALTER TABLE balance_log ADD COLUMN receipt TEXT');
 const assets=assetStore(db);
 // Rebuild the room's street reservations from the same committed slots
 // that own them. Keep the query read-only and return no other save data.
 function orbKeys(){
   const rows=db.prepare(`
     WITH entries AS (
       SELECT u.id AS owner, CASE WHEN s.type='object' THEN s.value ELSE '{}' END AS item
       FROM users AS u, json_each(CASE WHEN json_valid(u.data) THEN u.data ELSE '{}' END,
                                  '$.field.orbs.slots') AS s
       WHERE typeof(s.key)='integer' AND s.key BETWEEN 0 AND 49
     ), holds AS (
       SELECT owner, json_extract(item,'$.group') AS kind,
         CASE json_extract(item,'$.group')
           WHEN 'vehicle' THEN json_extract(item,'$.street')
           WHEN 'person' THEN CASE WHEN NOT coalesce(json_extract(item,'$.echo'),0)
                                   THEN json_extract(item,'$.key') END
         END AS key FROM entries
     )
     SELECT owner,kind,key FROM holds WHERE typeof(key)='text' AND length(key) BETWEEN 2 AND 58
   `).all();
   return rows.filter(o=>o.kind==='vehicle'?/^c[\w.-]{1,39}$/.test(o.key):
     /^(?:crowd:|street:)[\w.:-]+$/.test(o.key)).map(({owner,kind,key})=>({owner,group:kind,key}))
 }
 const restore=db.prepare('SELECT data FROM checkpoints WHERE name=?');
 const writeWorld=db.prepare('INSERT OR REPLACE INTO checkpoints(name,data,updated) VALUES(?,?,?)');
 // The server keeps one short-lived recovery row per active worksite.
 // A knocked-over sign should never rewrite a nearby tower's height field.
 // The header and per-site changes commit together, including retirements.
 const siteData=db.prepare('SELECT site,data FROM rubble_sites');
 const storeSite=db.prepare('INSERT INTO rubble_sites(site,data) VALUES(?,?) ON CONFLICT(site) DO UPDATE SET data=excluded.data');
 const eraseSite=db.prepare('DELETE FROM rubble_sites WHERE site=?');
 let previousSites=null,lastDirectory='';
 function loadWorld(k){
   const saved=restore.get(k);
   if(!saved)return null;
   const data=JSON.parse(saved.data);
   if(k==='street_drops'&&Array.isArray(data))return data.map(restoreDrop);
   if(k!=='rubble'||!Array.isArray(data?.sites))return data;
   const {sites,...header}=data,all=new Map(siteData.all().map(v=>[v.site,v.data]));
   const rows=sites.map(key=>{
      const row=JSON.parse(all.get(key));
      if(row.k!==key)throw Error('worksite index mismatch');
      return row
   });
   return {...header,rows}
 }
 function saveWorld(k,data){
   if(!/^[a-z_]{1,32}$/.test(k))throw Error('invalid state name');
   if(k!=='rubble'||data?.format!==2||!Array.isArray(data.rows)){
     const payload=JSON.stringify(k==='street_drops'&&Array.isArray(data)?
       data.map(p=>({...p,mapEpoch})):data);
     if(k!=='rubble')return writeWorld.run(k,payload,clock());
     transaction(()=>{db.exec('DELETE FROM rubble_sites');writeWorld.run(k,payload,clock())});
     previousSites=null;lastDirectory='';return
   }
   const {rows,...info}=data,next=new Map();
   for(const v of rows){
     if(typeof v?.k!=='string'||v.k.length>16||next.has(v.k))throw Error('invalid site');
     next.set(v.k,v)
   }
   const header=JSON.stringify({...info,sites:[...next.keys()]});
   transaction(()=>{
     if(!previousSites)db.exec('DELETE FROM rubble_sites');
     else for(const id of previousSites.keys())if(!next.has(id))eraseSite.run(id);
     for(const [id,row] of next){
       if(previousSites?.get(id)===row&&Object.isFrozen(row))continue;
       storeSite.run(id,JSON.stringify(row))
     }
     if(lastDirectory!==header)writeWorld.run(k,header,clock())
   });
   previousSites=next;lastDirectory=header
 }
 const characters=characterStore(db);
 const query=db.prepare('SELECT * FROM users WHERE identity=?');
 const find=db.prepare('SELECT * FROM users WHERE id=?');
 const nickTaken=db.prepare('SELECT id FROM users WHERE nick=?');
 const insert=db.prepare('INSERT INTO users(id,identity,nick,name,avatar,cash,updated) VALUES(?,?,?,?,?,50,?)');
 const update=db.prepare('UPDATE users SET cash=?,pos=?,data=?,updated=? WHERE id=?');
 const record=db.prepare('INSERT INTO balance_log(player,at,delta,balance,detail,receipt) VALUES(?,?,?,?,?,?)');
 const receipt=db.prepare('SELECT receipt FROM balance_log WHERE seq=? AND player=?');
 const receipts=new WeakMap();
 const last=db.prepare('SELECT delta,detail,at FROM balance_log WHERE player=? AND at>=? ORDER BY seq DESC LIMIT 12');
 const q=db.prepare('SELECT * FROM quotas WHERE bucket=?');
 const put=db.prepare('INSERT OR REPLACE INTO quotas(bucket,until,hits) VALUES(?,?,?)');
 const proofs=new Map(),codes=new Map(),pending=new Set();
 const remember=db.prepare('INSERT INTO remembered(device,player,until) VALUES(?,?,?)');
 const known=db.prepare('SELECT users.identity FROM remembered JOIN users ON users.id=remembered.player WHERE device=? AND until>?');
 const renew=db.prepare('UPDATE remembered SET until=? WHERE device=?');
 const revoke=db.prepare('DELETE FROM remembered WHERE device=?');
 const prune=db.prepare('DELETE FROM remembered WHERE until<=?');
 const deviceId=token=>typeof token==='string'&&/^[A-Za-z0-9_-]{43}$/.test(token)?hash('device',token):'';
 // Only the browser gets the random key. It never appears in JSON, a
 // URL, a WebSocket payload, or in clear text in the player database.
 function forget(token){
   const d=deviceId(token);if(!d)return;
   revoke.run(d);
   for(const [k,p] of proofs)if(p.device===d)proofs.delete(k);
   return d
 }
 function bind(ticket,previous){
   const identity=claim(ticket,'enter',false);
   const p=query.get(identity);
   if(!p)throw fault('请重新验证手机',401);
   const token=secret(),d=deviceId(token);
   transaction(()=>{
     forget(previous);
     remember.run(d,p.id,clock()+deviceSeconds*1000)
   });
   proofs.get(ticket).device=d;
   return token
 }
 function recall(token){
   const d=deviceId(token),t=clock();
   if(!d)return null;
   const row=known.get(d,t);
   if(!row)return null;
   renew.run(t+deviceSeconds*1000,d);
   // Repeated clicks on a slow connection should not mint unlimited tickets.
   for(const [k,p] of proofs)if(p.device===d&&p.kind==='enter')proofs.delete(k);
   const ticket=issue(row.identity,'enter',90000);
   proofs.get(ticket).device=d;
   return ticket
 }
 function issue(identity,kind,ttl){
   const v=secret(); proofs.set(v,{identity,kind,until:clock()+ttl});return v;
 }
 function claim(v,kind,once=true){
   const row=proofs.get(v);
   if(!row||row.kind!==kind||row.until<=clock())throw fault('登录已过期，请重新验证手机',401);
   if(once)proofs.delete(v);
   return row.identity;
 }
 function quota(entries){
   const now=clock(),changes=[];
   for(const [k,limit,ms] of entries){
     const row=q.get(k),valid=row&&row.until>now;
     const until=valid?row.until:now+ms,n=valid?row.hits+1:1;
     if(n>limit){
       const seconds=Math.ceil((until-now)/1000);
       throw fault(seconds<=120?'操作频繁，请在 '+seconds+' 秒后重试':'本时段请求次数已达上限，请稍后再试',429,{retry:seconds});
     }
     changes.push([k,until,n]);
   }
   transaction(()=>{for(const x of changes)put.run(...x)});
 }
 function transaction(f,confirm){
   db.exec('BEGIN IMMEDIATE');
   let committing=false;
   try{ f();committing=true;db.exec('COMMIT'); }catch(e){
     if(db.isTransaction!==false)db.exec('ROLLBACK');
     else if(committing&&confirm?.())return;
     throw e
   }
 }
 function appearance(body){
     const name=typeof body.name==='string'?body.name.normalize('NFKC').trim():'';
     const avatar=body.avatar;
     if(!/^[\p{Script=Han}a-zA-Z0-9_]{2,12}$/u.test(name)||/^(?:系统|官方|管理员|客服|admin|system)/i.test(name)||/1[3-9][0-9]{9}/.test(name))throw fault('昵称用 2 至 12 个汉字、字母、数字或下划线，请不要使用手机号码');
     if(reviewStreetText(name,12).reason)throw fault('昵称含有不适合公开的内容，请换一个名字');
     if(!Number.isInteger(avatar)||avatar<0||avatar>7)throw fault('请选择头像');
     return {name,avatar}
 }
 const cosmetics=db.prepare('UPDATE users SET name=?,nick=?,avatar=?,updated=? WHERE id=?');
 const updateAvatar=db.prepare('UPDATE users SET avatar=?,updated=? WHERE id=?');
 // Looking at the home screen must not join a room, renew the device,
 // issue a ticket or invalidate a pending sign-in in another tab.
 function profile(token,body,active){
   const d=deviceId(token),row=d&&known.get(d,clock());
   if(!row)return {profile:null};
   const p=query.get(row.identity);
   const display=publicPlayerName(p.name);
   if(body.profile==='read')return {profile:{name:display,avatar:p.avatar}};
   if(body.profile!=='name'&&body.profile!=='avatar')throw fault('操作无效');
   if(body.current!==p.name&&body.current!==display)throw fault('账号信息已变更，请重新打开',409);
   if(active(p.id))throw fault('请先离开正在进行的街区或战场',409);
   if(body.profile==='avatar'){
     const avatar=body.avatar;
     if(!Number.isInteger(avatar)||avatar<0||avatar>7)throw fault('请选择头像');
     if(avatar!==p.avatar){
       quota([['profile:'+p.id,24,60000]]);
       updateAvatar.run(avatar,clock(),p.id)
     }
     return {profile:{name:display,avatar}}
   }
   const {name,avatar}=appearance({name:body.name,avatar:p.avatar});
   if(name!==p.name||avatar!==p.avatar){
     const nick=name.toLowerCase(),used=nickTaken.get(nick);
     if(used&&used.id!==p.id)throw fault('这个名字已有人使用，换一个试试',409);
     quota([['profile:'+p.id,24,60000]]);
     cosmetics.run(name,nick,avatar,clock(),p.id)
   }
   return {profile:{name,avatar}}
 }
 async function auth(route,body,ip){
   const addr=hash('address',ip);
   if(route==='register'){
     const identity=claim(body.proof,'register',false);
     const {name,avatar}=appearance(body);
     if(query.get(identity))throw fault('账号已建立，请重新验证登录',409);
     if(nickTaken.get(name.toLowerCase()))throw fault('这个名字已有人使用，换一个试试',409);
     insert.run(randomUUID(),identity,name.toLowerCase(),name,avatar,clock());
     proofs.delete(body.proof);
     return {ticket:issue(identity,'enter',90000)};
   }
   const phone=phoneOf(body.phone),identity=hash('phone',phone);
   if(pending.has(identity))throw fault('正在验证，请稍候',429,{retry:5});
   if(route==='send'){
     const pause=Math.max(60,sms.cooldown||60);
     quota([['wait:'+identity,1,pause*1000],['phone:'+identity,5,36e5],['daily:'+identity,10,864e5],['client:'+addr,15,36e5],['total',60,36e5],['day',240,864e5]]);
     pending.add(identity);
     try{
       await sms.send(phone);
       codes.set(identity,{until:clock()+(sms.valid||300)*1000,remaining:5});
       return {cooldown:pause,valid:sms.valid||300};
     }catch(e){throw fault(e.limited?'短信发送过于频繁，请稍后再试':'短信暂时无法发送，请稍后再试',e.limited?429:503,{retry:pause})}
     finally{pending.delete(identity)}
   }
   if(route!=='verify')throw fault('无效请求',404);
   if(typeof body.code!=='string'||!/^\d{6}$/.test(body.code))throw fault('请输入 6 位短信验证码');
   const entry=codes.get(identity);
   if(!entry||entry.until<=clock()||entry.remaining<1)throw fault('请先获取新的短信验证码',401);
   quota([['verify:'+addr,35,6e5],['attempt:'+identity,10,6e5]]);
   entry.remaining--;pending.add(identity);
   try{
     const ok=await sms.verify(phone,body.code);
     if(!ok)throw fault('验证码有误或已过期',401);
     codes.delete(identity);
     if(!query.get(identity))return {proof:issue(identity,'register',300000)};
     return {ticket:issue(identity,'enter',90000)};
   }catch(e){if(e.status===401)throw e;throw fault('短信验证服务繁忙，请稍后再试',503)}
   finally{pending.delete(identity)}
 }
 function read(row){
   if(!row)throw fault('登录已失效',401);
   const {id,name,avatar,cash}=row;
   const data=JSON.parse(row.data);
   // Old saves keep their original name until edited by the owner. Rooms,
   // spectators and party rosters only receive the moderated display name.
   return {id,name:publicPlayerName(name),avatar,cash,data,pos:readLocation(row,data),...characters.read(id)};
 }
 function flush(players,drops,boards){
   if(!players.length&&!drops)return;
   const now=clock(),assetRows=[];
   let marker;
   transaction(()=>{
     if(drops)saveWorld('street_drops',drops);
     // A placed sign and the player inventory that paid for it are one write.
     if(boards){saveWorld(boards.key,boards.rows);saveWorld('boards',boards.header)}
     for(const p of players){
       const pos=p.activity||p.ride?.seat>0?p.lastSafe||p:p;
       const {x,y,z,a}=pos;
       const data=JSON.stringify(p.data);
       if(p.meshCity){
         const entry=assets.stage(p,data,now);
         if(entry)assetRows.push(entry)
       }
       if(update.run(p.cash,JSON.stringify({x,y,z,a,mapEpoch}),data,now,p.id).changes!==1)
         throw Error('Unknown player while saving');
       for(const e of p.ledger){
         // Only a retry reads the previous receipt. Sequence alone can be
         // reused after rollback; timestamp + amount can legitimately repeat.
         const prior=receipts.get(e);
         if(prior&&receipt.get(prior.seq,p.id)?.receipt===prior.nonce)continue;
         const nonce=randomUUID();
         const {lastInsertRowid:seq}=record.run(p.id,...e,nonce);
         marker={seq,nonce,player:p.id};receipts.set(e,marker)
       }
     }
   // All players and entries commit together. One new nonce confirms the
   // entire batch if COMMIT returned an error after reaching storage.
   },()=>marker&&receipt.get(marker.seq,marker.player)?.receipt===marker.nonce||
     !!boards&&loadWorld('boards')?.revision===boards.header.revision);
   assets.commit(assetRows);
   for(const p of players)p.ledger.length=0;
 }
 function clean(){
   const t=clock();prune.run(t);
   for(const m of [proofs,codes])for(const [k,v] of m)if(v.until<=t)m.delete(k);
   db.prepare('DELETE FROM quotas WHERE until<=?').run(t);
   db.prepare('DELETE FROM balance_log WHERE at<?').run(t-30*864e5);
 }
 const arena=ranking(db);
 // Schema changes at startup can wait. In play SQLite runs synchronously
 // on the game loop, so leave retries to the room's bounded backoff.
 db.exec('PRAGMA busy_timeout=5');
 return {auth,bind,forget,recall,profile,characters,loadWorld,saveWorld,history:id=>last.all(id,clock()-30*864e5).map(row=>[row.delta,row.detail,row.at]),enter:v=>{const device=proofs.get(v)?.device;return {...read(query.get(claim(v,'enter'))),device}},load:id=>read(find.get(id)),flush,clean,close:()=>db.close(),
   arena,orbKeys,assetHistory:assets.history,journal:db.prepare('PRAGMA journal_mode').get().journal_mode};
}
