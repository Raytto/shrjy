import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import assert from 'node:assert/strict';
// Exercise the chooser outside the queue and verify next-login identity.
export default async function({streetPhone,srv,work,auth,launch,wait,snap,until,at,click,fill,key,sheet,exit}){
 const pick=n=>'[data-account="'+n+'"]',badge='#profileBadge';
 const result=await launch('profile',[
   ...auth(2),snap('profile-hud'),key('P'),wait(600),snap('phone-center'),
   click('#onHang'),wait(150),snap('pocket'),wait(610),...exit,
   until(at(badge)),click(badge),snap('account'),click(pick('name')),fill('#profileName','官方测试'),click(pick('save')),
   until(at('#profileError')+'.textContent.length>0'),snap('profile-error'),
   fill('#profileName','锦江车友'),click(pick('save')),until(at(badge)+'.textContent.includes("锦江车友")'),
   click(badge),click(pick('avatar')),snap('avatars'),click('[data-pick="7"]'),until(at('#profileMenu')+'.hidden'),
   click('#joinOnline'),until(at('#onGo')),sheet,click('#onGo'),...streetPhone(),wait(750),key('P'),wait(560),sheet,snap('updated'),click('#onHang'),
   ...exit,until(at(badge)),click(badge),click(pick('leave')),until('!'+at(badge)),click('#joinOnline'),until(at('#onTel')),sheet,click('#onBack')
 ],1440,850);
 assert.match(result,/欢迎，锦江车友/);
 assert.doesNotMatch(result,/退出账号 · 更换手机|保存并退出 Online/);
 assert.match(result,/退出到主界面/);
 assert.equal(srv.r.players.size,0);
 const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
 try{assert.equal(db.prepare('SELECT avatar FROM users WHERE name=?').get('锦江车友').avatar,7)}
 finally{db.close()}
}
