// SHRJY_FIXTURE=.../tests/landscape-gate.mjs node tests/online-game.mjs fixture
// Resize actual WebView2 bounds. The isolated site uses production JS, the
// local SMS stub and a disposable account, never a public game session.
import assert from 'node:assert/strict';

export default async function({work,auth,launch,wait,snap,click,key,until,at,exit,fill}){
 const gate=at('#landscapeGate'),field=at('#onTel'),sheet=at('#sheet');
 const blocked='(!'+gate+'.hidden&&document.elementFromPoint(innerWidth/2,innerHeight/2).closest("#landscapeGate")!==null)';
 const check=(expect,name)=>'(()=>{if(!('+expect+'))window.faults.push("failed '+name+'");return '+JSON.stringify(name)+'})()';
 const size=(w,h,p=w<=h||w<560)=>[':viewport '+w+' '+h,until(p?blocked:gate+'.hidden'),wait(125)];
 const down=key('W');
 console.log('Landscape checks',work);
 const scripts=auth(1,true,{keepPhone:true}),authStart=scripts.indexOf(click('#joinOnline')),go=scripts.indexOf(click('#onGo'));
 const send=scripts.indexOf(click('#onSend'));assert.ok(authStart>=0&&send>authStart&&go>send);
 const test=[
  until(at('#joinOnline')),until(blocked),check(at('#landscapeTitle')+'.textContent==="请用横屏"','rotate'),
  snap('portrait'),click('#joinOnline'),key('Enter'),wait(220),check('!'+field,'cannot click through'),
  ...size(500,300),...size(560,320),...size(568,320),snap('small'),
  ...scripts.slice(authStart,send),field+'.focus()',...size(568,210),check('document.activeElement==='+field,'keyboard focus'),
  ...size(390,844),check(field+'.value==="13900000001"','number kept'),snap('auth-portrait'),
  ...size(844,390),check(field+'.value==="13900000001"','login restore'),
  ...scripts.slice(send,go),...size(720,960),check('!!'+at('#onGo'),'profile kept'),...size(960,720),
  ...scripts.slice(go),...size(390,844),click('.ios-homebar'),key('P'),check('!!'+at('#onContent'),'phone kept'),
  ...size(844,390),click('.ios-homebar'),until(sheet+'.hidden'),wait(300),down,key('M'),until(at('.citySheet')),
  ...size(442,690),key('M'),click('#atlasClose'),check('!!'+at('.citySheet'),'map kept'),
  ...size(568,320),check(at('.citySheet')+'.dataset.guide==="map"','small map'),click('#atlasClose'),until('!'+at('.citySheet')),
  key('H'),until(at('[data-go="disconnect"]')),...size(620,620),check('!!'+at('[data-go="disconnect"]'),'pause kept'),
  ...size(1280,720),...exit.slice(3),'window.faults'];
 const result=await launch('rotations',test,390,844);
 assert.match(result,/small map/);
 const solo=await launch('solo-rotate',[until(at('#playNow')),click('#playNow'),...size(393,852),snap('building'),
  ...[82,90,93,96,99,100].map(n=>until('Number('+at('#loadTrack')+'.getAttribute("aria-valuenow"))>='+n)),until(at('#splash')+'.hidden'),
  check(blocked,'loading completed behind gate'),key('H'),check(sheet+'.hidden','paused input blocked'),
  ...size(852,393),wait(400),snap('solo-landscape'),key('H'),until('!'+sheet+'.hidden'),...size(380,844),
  check('!'+sheet+'.hidden','solo menu kept'),...size(852,393),snap('solo-menu'),'window.faults'],852,393);
 assert.match(solo,/solo menu kept/)
}
