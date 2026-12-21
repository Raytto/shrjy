// SHRJY_FIXTURE=tests/character-link.mjs node tests/online-game.mjs custom
// Terminate only the loopback connection after SQLite accepts an edit and
// before the editing client gets its receipt. No retry may repeat that write.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';

function watch(){
 const Original=window.WebSocket;
 const audit=window.styleAudit={neighbours:0,seen:0,back:0};
 window.WebSocket=class extends Original{
   constructor(...args){
     super(...args);
     this.addEventListener('message',e=>{
       if(typeof e.data!=='string')return;
       const m=JSON.parse(e.data);
       if(m.t==='welcome'){
          audit.self=m.me.id;audit.back+=Number(m.rejoin&&m.me.lookRev===1);
          for(const p of m.roster)if(p.id!==audit.self){
            audit.neighbours=1;if(p.lookRev===1)audit.seen=p.look
          }
       }
       if(m.t==='arrived'&&m.p.id!==audit.self)audit.neighbours=1;
       if(m.t==='character.saved'&&m.id!==audit.self)audit.seen=m.look
     })
   }
 }
}
export default async function({streetPhone,work,srv,sms,launch,auth,click,until,wait,at,snap,exit}){
 const field=srv.r.ctx.modules.field;
 let terminated=0,rejoins=0,writes=0;
 const watchSocket=p=>{
   p.ws.on('message',(bytes,binary)=>{
     if(!binary&&bytes.toString().includes('"character.set"'))writes++
   });
   if(p.name!=='街坊1')return;
   const ws=p.ws,prior=ws.send.bind(ws);
   ws.send=(data,...args)=>{
     if(!terminated&&typeof data==='string'&&data.startsWith('{"t":"character.saved"')&&JSON.parse(data).id===p.id){
       terminated++;ws.terminate();return
     }
     return prior(data,...args)
   }
 };
 for(const method of ['join','resume']){
   const run=field[method];
   field[method]=function(p,...args){
     if(method==='resume'&&p.name==='街坊1')rejoins++;
     watchSocket(p);return run?.call(this,p,...args)
   }
 }
 const spec=[null,[1,0,3,0,1,3,0,0,0,2,1,1,0,1],[1,1,2,1,0,5,2,0,0,4,2,4,2,3]];
 const session=i=>{
    const steps=auth(i);
    const login=steps.slice(0,steps.indexOf(click('#onGo')));
    login.splice(1,0,'('+watch.toString().replaceAll('\n',' ')+')()');
    const script=[...login,'[!!window.styleAudit,!!window.styleAudit?.self]',until('window.styleAudit?.neighbours'),click('#bOpt-sex-'+(i-1)),click('#bSet-'+i),
      click('#onGo'),...streetPhone(),until('!'+at('#bMount')),until('JSON.stringify(styleAudit.seen)==="'+JSON.stringify(spec[3-i])+'"'),
      ...(i===1?[until('styleAudit.back===1')]:[]),wait(630),snap('peer-view-'+i),...exit];
    if(i===2){
      // Switching from the profile badge keeps the real page-wide SMS
      // cooldown. Never click a disabled Send or shorten the game clock.
      // The QA host limits each single :until to less than a minute.
      const next=auth(3),send=next.indexOf(click('#onSend')),button=at('#onSend');
      assert(send>0);
      script.push(until(at('#profileBadge')),click('#profileBadge'),click('[data-account=leave]'),until('!'+at('#profileBadge')),
        ...next.slice(0,send),
        ...[50,40,30,20,10].map(left=>until('!'+button+'.disabled||parseInt('+button+'.textContent,10)<='+left)),
        until('!'+button+'.disabled'),...next.slice(send,next.indexOf(click('#onGo'))),
        until(at('#bMount')),click('#onBack'),until(at('#joinOnline')))
    }
    return launch('look-'+i,script,1080,678)
 };
 await Promise.all([session(1),session(2)]);
 assert.equal(terminated,1);assert.equal(rejoins,1);assert.equal(writes,2);
 assert.equal(sms.sent,3);
 const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
 try{
    const rows=db.prepare('SELECT u.name, s.parts, s.revision FROM users u LEFT JOIN character_styles s ON s.player=u.id ORDER BY u.name').all();
    assert.equal(rows.length,3);
    for(const i of [1,2]){
      assert.equal(rows[i-1].revision,1);assert.deepEqual(JSON.parse(rows[i-1].parts),spec[i])
    }
    assert.equal(rows[2].parts,null)
 }finally{db.close()}
 console.log('PASS lost receipt, authoritative resume, mutual delivery, account switch, two writes')
}
