// Local-only SQLite and fake SMS provider. Never report the candidate strings.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {DatabaseSync} from 'node:sqlite';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {reviewStreetText,publicPlayerName,publicBoardText} from '../hosting/online/chat-filter.mjs';

const protectedNames=['竞选动员','选_举_动_员','ＰＯＬＩＴＩＣＡＬ','競選拉票','政_党_招_募','Elections9','群体仇恨','暴力恐吓','人身威胁','种族仇恨','仇_恨_攻_击','恶意网暴','恶意辱骂'];
const accepted=['东门等车','游戏投票','选车高手','熊猫车队','拐弯去湖边','真离谱','啥子哦','我靠好快','这也行','茶杯赛车','南湖_007','RainbowRide','跑完回家'];
const refused=e=>e?.status===400&&e.message==='昵称含有不适合公开的内容，请换一个名字';

test('one server policy for authored speech, public names and old board pages, without mutating ordinary text',()=>{
 const severe=[...protectedNames,'Ｐ Ó Ｌ I T I C S','竞🚗选🚲拉票','暴·力·恐·嚇','政党招募','竞_选_动员','煽动暴乱','暴力颠覆','煽-动-政-变','仇 恨 攻 擊','political violence','election campaign','targeted harassment'];
 for(const raw of severe){
   assert.equal(reviewStreetText(raw).reason,'blocked');
   assert.equal(reviewStreetText(raw,100).reason,'blocked');
   assert.equal(publicBoardText(raw),'[留言已屏蔽]');
   assert.equal(publicPlayerName(raw),'街坊')
 }
 for(const raw of accepted){
   assert.equal(reviewStreetText(raw).text,raw);
   assert.equal(publicPlayerName(raw),raw);
   assert.equal(publicBoardText(raw),raw)
 }
 assert.equal(reviewStreetText('🍵'.repeat(100),100).text.length,200);
 assert.equal(reviewStreetText('🍵'.repeat(49)).reason,'long')
});

test('registration and rename fail before any write, keep the proof usable and let existing users recover',async t=>{
 const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'profile-filter-'));
 const a=openAccounts(dir,{async send(){},async verify(){return true}});
 t.after(()=>{a.close();rmSync(dir,{recursive:true,force:true,maxRetries:3})});
 const phone='13919077001',auth=(op,data)=>a.auth(op,data,'local-only');
 await auth('send',{phone});
 const {proof}=await auth('verify',{phone,code:'123456'});
 for(const name of protectedNames)await assert.rejects(auth('register',{proof,name,avatar:2}),refused);
 const {ticket}=await auth('register',{proof,name:'茶客_００７',avatar:2});
 const token=a.bind(ticket),{id,name}=a.enter(ticket);
 assert.equal(name,'茶客_007');
 const profile=body=>a.profile(token,body,()=>false).profile;
 const rename=(current,name)=>profile({profile:'name',current,name});
 for(const bad of protectedNames)assert.throws(()=>rename(name,bad),refused);
 assert.deepEqual(profile({profile:'read'}),{name,avatar:2});
 assert.equal(rename(name,'卧槽小茶客').name,'卧槽小茶客');
 assert.equal(a.load(id).name,'卧槽小茶客');
 const db=new DatabaseSync(join(dir,'players.sqlite'));
 try{db.prepare('UPDATE users SET name=?,nick=? WHERE id=?').run(protectedNames[0],protectedNames[0],id)}
 finally{db.close()}
 assert.equal(a.load(id).name,'街坊');
 assert.equal(profile({profile:'read'}).name,'街坊');
 assert.deepEqual(profile({profile:'avatar',avatar:6,current:'街坊'}),{name:'街坊',avatar:6});
 const check=new DatabaseSync(join(dir,'players.sqlite'));
 try{
   const row=check.prepare('SELECT name,nick,avatar FROM users WHERE id=?').get(id);
   assert(row.name===protectedNames[0]&&row.nick===protectedNames[0]&&row.avatar===6)
 }finally{check.close()}
 assert.equal(a.load(id).name,'街坊');
 assert.equal(rename('街坊','新的茶客').name,'新的茶客');
 assert.equal(a.load(id).name,'新的茶客')
});

test('extra terms extend both categories, a broken policy fails at startup without logging any term',async t=>{
 const {spawnSync}=await import('node:child_process');
 const {writeFileSync}=await import('node:fs');
 const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'chat-policy-'));
 t.after(()=>rmSync(dir,{recursive:true,force:true,maxRetries:3}));
 const file=join(dir,'rules.json');
 const module=new URL('../hosting/online/chat-filter.mjs',import.meta.url).href;
 const script='import {reviewStreetText as review} from '+JSON.stringify(module)+';\n'+
   'for(const s of ["虛构灰月令","北·风·禁·语","竞选宣传","暴力恐吓"]){if(review(s).reason!=="blocked")process.exit(2)}\n'+
   'if(review("北风吹过广场").text!=="北风吹过广场")process.exit(3)';
 const check=rules=>{
   writeFileSync(file,JSON.stringify(rules));
   return spawnSync(process.execPath,['--input-type=module','-e',script],{
     env:{...process.env,SHRJY_CHAT_POLICY:file},windowsHide:true,encoding:'utf8',timeout:8000
   })
 };
 assert.equal(check({sensitive:['虛构灰月令'],abuse:['北风禁语']}).status,0);
 const failed=check({sensitive:['虛构灰月令',false]});
 assert.equal(failed.status,1);
 assert(failed.stderr.includes('Invalid SHRJY_CHAT_POLICY'));
 assert(!failed.stderr.includes('虛构灰月令'))
});
