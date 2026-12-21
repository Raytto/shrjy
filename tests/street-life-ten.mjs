// node tests/street-life-ten.mjs <previewHost.exe> office|edges|street|pad|touch
// Disposable test build. Real key events, WebView buttons, simulated
// gamepad snapshots and touch pointers. Time is stepped, not a speed test.
import {build,pack,unpack} from '../build.mjs';
import {writeFileSync,mkdtempSync,mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';

function interactions(mode){
  capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
  guard.touring=true;guard.nextIn=null;setHour(13,true);BasinRain.choose(1);modeCam=0;touchPinned=touchUI=false;mouseMode=true;
  window.parkLanguage.set(mode==='touch');daylight();display(.011);syncUI();stepGame(.06);
  const b=parkEstate.courtProps.block;
  const names=['bubble','plane','chair','week','holdLift','rice','sticks','sugar','badge','bottleTune'];
  const site=StreetPlay.site,summary={checks:[],frames:[],errors:[],ui:[],ledger:[Mahjong.money(guard),guard.emptyBottles||0,guard.kit?.rev||0,guard.xp||0]};
  function run(s=.08){for(let i=0;i<s;i+=.04)stepGame(min(.04,s-i))}
  const pressed=new Map();
  function event(code,down=true){
    if(down&&(code==='E'||code==='F')){
      const k=code.toLowerCase();
      pressed.set(code,SceneKeys.label(StreetPlay.active(k)?'play-'+k:'main',code))
    }
    const physical=pressed.get(code)??code;
    if(!down)pressed.delete(code);
    dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{bubbles:true,cancelable:true,code:'Key'+physical,key:physical.toLowerCase()}))
  }
  function tap(code,hold=.034){event(code);run(hold);event(code,false);run(.061)}
  function button(k){const el=document.querySelector('#streetPlay button[data-action='+k+']');el.click();run(.09)}
  function move(X,Y,Z,a,p=-.22){
     Object.assign(player,{x:X,z:Z,y:Y+.025,a,p,vy:0,vx:0,vz:0,ground:true,stool:null});run(.189)
  }
  function go(u,v,l,a,p){
     const [x,z]=worldPair(b,u,v);move(x,l*b.step,z,a-b.rot,p)
  }
  function check(ok,k){if(ok)summary.checks.push(k);else summary.errors.push(k)}
  function selected(k){check(StreetPlay.inspect().selected===site(k),k+' selected')}
  function report(name){
     viewCamera(.23);display(.113);
     const q=StreetPlay.inspect().selected;
     const row=[name,q?.id,q?.stage,q?.left,q?.pos,q?.count,q?.fallen,q?.turn,q?.open,q?.friend,q?.turns,+(player.x.toFixed(3)),+player.y.toFixed(3),+player.z.toFixed(3),player.stool?.mode,gate,renderer.getContext().getError(),$('streetPlay')?.innerText];
     check(!row[16],name+' GL');
     if(q&&mode==='touch'&&name!=='ledger'){
       const el=$('streetPlay'),r=el.getBoundingClientRect();
       check(r.left>=-.51&&r.right<=W+.51&&r.top>=0&&r.bottom<=H+.51,'visible HUD '+name);
       for(const b of el.querySelectorAll('button:not([hidden])')){
         const v=b.getBoundingClientRect();
         check(v.height>=42&&document.elementFromPoint(v.x+v.width/2,v.y+v.height/2)?.closest('button')===b,'touch hit area '+name)
       }
     }
     summary.frames.push(row);
     return row
  }
  const pl=site('plane'),bu=site('bubble'),ch=site('chair'),wk=site('week'),li=site('holdLift');
  function cartTests(){
 const sk=site('sticks'),ri=site('rice'),su=site('sugar'),te=site('badge'),bo=site('bottleTune');
 function cart(q,x,z,a,d=1.97,p=-.434){
   move(x+sin(a)*3.67,.018,z+cos(a)*3.67,-a,p);setHour(13,true);daylight();display(.012);run(.83);
   return nearby(q,0,d,p)
 }
 function nearby(q,u,d,p=-.42){
   if(!q.object)return false;
   const c=cos(q.a),s=sin(q.a);
   move(q.x+u*c+s*d,q.y,q.z-u*s+c*d,-q.a,p);run(.186);
   return true
 }
 function search(q,samples){
   for(const [X,Z,a] of samples){
     move(X,floorAt(X,.44,Z,.23),Z,a,-.19);setHour(13,true);BasinRain.choose(1);daylight();display(.012);run(1.56);
     const o=CityLife.playGroups().filter(n=>!n.gone&&q.match(n)).sort((x,y)=>blip(x,player)-blip(y,player))[0];
     if(!o){summary.ui.push([q.id,X,Z,CityLife.playGroups().filter(x=>!x.gone).map(n=>n.kind)]);continue}
     if(blip(o,player)>12)move(o.x+sin(o.a)*3.25,o.y,o.z+cos(o.a)*3.25,-o.a,-.34);
     run(9.81);if(q.object)return true
   }
   return false
 }
 return {
   sticks(){
     cart(sk,-448.0625,-245.0625,3.1661363461959633,1.97,-.08);selected('sticks');check(nearestStop()?.kind==='food','food preserved');
     tap('F');run(.367);check(sk.active&&sk.total===7&&abs(player.p+.434)<.001,'tray unfolded and in view')
   },
   lever(){
     tap('E');run(.51);check(sk.count===1&&sk.out[6],'top stick');tap('E');check(sk.unsteady>0,'blocked skewer')
   },
   pry(){
     tap('E',.42);check(!sk.pull&&sk.count===1,'several crossings resist a lever');
     tap('F');tap('F');tap('E');check(sk.unsteady>0&&!sk.pull&&sk.pick===2,'one crossing blocks quick pulls');
     tap('E',.395);run(.126);check(sk.pull?.index===2&&sk.pull.above===4,'lever raises just the top crossing')
   },
   handful(){
     run(.418);check(sk.out[2]===2&&!sk.out[4],'raised stick stayed in place');
     for(const next of [5,4,3,1,0]){
       let i=0;while(sk.pick!==next&&i++<10)tap('F');
       tap('E');run(.49)
     }
     check(sk.count===7&&sk.more,'seven sticks');tap('E');check(sk.total===9&&sk.count===0,'neighbor handful');
     tap('F',.82);check(!sk.active&&nearestStop()?.kind==='food','original food restored')
   },
   rice(){
     cart(ri,-344.125,-356.125,1.5953400194010667);selected('rice');tap('F');run(.381);check(ri.throw?.warm,'demonstration')
   },
   basket(){
     run(1.914);check(ri.balls===2,'cook demonstrates twice');tap('E',.59);run(.453);check(ri.throw&&!ri.throw.low&&!ri.throw.warm,'strong throw')
   },
   syrup(){
     run(.84);check(ri.balls===3&&ri.syrup>0,'flour and brown sugar syrup')
   },
   meal(){
     tap('E');run(1.27);check(ri.miss===1&&!ri.spoon,'vendor chime')
   },
   ladle(){
     tap('E');run(1.29);check(ri.spoon&&ri.miss===2,'borrow spoon');tap('E');check(ri.chime>0,'manual clang')
   },
   bounce(){
     tap('F');tap('E',.5);run(.36);check(ri.throw?.back,'vertical throw bounces back');run(.72);
     tap('F',.83);check(!ri.active&&nearestStop()?.kind==='food','original meal restored')
   },
   dragon(){
     check(search(su,[[-2103.78,-14001.95,1.61],[-1130.2,-9528.9,-1.5945],[-531,-2589,0],[-961,-4468,-1.15]]),'sugar available');
     nearby(su,.214,1.89,-.284);selected('sugar');tap('F');check(su.strokes?.length>41,'sugar strokes')
   },
   whisker(){
     for(let i=0;i<4;i++)tap('F');run(.55);tap('E');run(.37);check(su.whiskers===1,'one whisker left')
   },
   crumble(){
     tap('F');run(.19);tap('E');run(.29);check(su.whiskers===0&&su.crumbs.length,'broken support')
   },
   original(){
     tap('F',.83);run(.18);check(!su.active,'dragon put down');tap('E');run(.16);check(CityLife.sugar.focused(),'original sugar wheel')
   },
   eat(){
     run(6.281);check(CityLife.inspect().sugar.held!==null,'original sugar in hand');
     tap('C');run(1.024);check(!CityLife.playBusy(),'original sweet eaten')
   },
   melody(){
     check(search(bo,[[-242,340,PI],[-169,298,1.37],[168,15913,3.059],[-269,439,0],[-353,475,0]]),'river available');
     nearby(bo,-.435,2.11,-.334);selected('bottleTune');tap('F');tap('E');check(bo.notes===0,'short breath');
     player.p=.476;tap('E',.391);check(bo.notes===0,'off-axis breath');
     player.p=-.334;tap('E',.396);check(bo.notes===1&&bo.pitch>300,'resonance')
   },
   echo(){
     run(.64);check(bo.answers===1,'echo');const prior=bo.pitch;
     tap('F');run(.719);tap('F');run(.712);tap('E',.363);run(.683);
     check(bo.pitch<prior&&bo.answers===2&&bo.changes===1,'sip lowers note and changes the reply')
   },
   tag(){
     tap('F',.844);nearby(te,.368,2.19,-.459);selected('badge');tap('F');check(te.tag,'badge placed')
   },
   family(){
     nearby(te,.377,5.44);run(2.841);nearby(te,.39,1.849,-.618);
     check(te.borrowed>=3,'three more badges')
   },
   join(){
     tap('F');check(!te.tag,'badge collected');run(1.34);check(!te.borrowed,'all cards cleared');
     tap('F');nearby(te,.377,5.44);nearby(te,.39,1.849,-.618);
     check(te.borrowed>0&&te.borrowed<1,'short walk before first card');
     tap('F');run(.871);check(!te.tag&&te.borrowed===0,'quick return leaves no ghost cards');
     nearby(te,1.73,1.233,-.411);player.a=-te.a-.4;run(.221);tap('E');run(.23);
     check(player.stool?.p===te.object.stop,'original tea seat')
   }
 };
}
  function extra(){
  let device=null;
  function pad(button=-1,d=.071,x=0){
    if(!device){
      device={connected:true,index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))};
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[device]});
      Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>true});
      Object.defineProperty(document,'hidden',{configurable:true,value:false});
      Controller.poll(.017);Controller.poll(.017)
    }
    const press=k=>{device.buttons.forEach((b,i)=>{b.value=Number(i===k);b.pressed=!!b.value})};
    device.axes[0]=x;press(button);
    for(let i=0;i<d;i+=.017){Controller.poll(.017);simulate(.017)}
    device.axes[0]=0;press(-1);Controller.poll(.017);simulate(.017)
  }
  function pointer(k,phase='down'){
    display(.041);
    const b=document.querySelector('#streetPlay button[data-action="'+k+'"]');
    check(!!b&&!b.hidden,'touch '+k+' visible');
    b.dispatchEvent(new PointerEvent('pointer'+phase,{pointerId:1,pointerType:'touch',button:0,bubbles:true,cancelable:true}))
  }
  const touch=(k,s=.069)=>{pointer(k);run(s);pointer(k,'up');run(.041)};
  const methods={
    liftQueue(){
      go(-19.7,20.46,2,PI,-.102);selected('holdLift');
      tap('F',.63);run(1.72);check(!li.friend&&!li.open,'let go early');
      tap('F',2.151);check(li.friend,'real handover');
      go(-19.7,18.58,2,PI,-.102);run(.38);go(-19.7,20.46,2,PI,-.102);check(li.friend&&!li.stepped,'wait at the end of the line')
    },
    missed(){
      go(-11.24,17.52,2,HPI,-.294);tap('F');run(.58);tap('F');tap('F');tap('E');run(.512);
      check(pl.tooHigh,'keyboard stall');run(.561);check(pl.stage==='ready'&&!pl.marked,'stall returns the draft')
    },
    tooHigh(){
      tap('F');tap('F');tap('E');run(5.28);
      check(pl.marked&&pl.review===0,'review level');
      tap('F');tap('F');tap('E');run(2.17);
      check(pl.over&&!pl.far&&pl.stage==='catch','the first draft was better')
    },
    third(){
      run(3.227);tap('E');run(5.22);
      check(pl.reviews===3&&pl.finalCopy,'three revisions create a C7 copy')
    },
    guard(){
      go(-11.24,17.52,1,HPI,-.294);check(StreetPlay.inspect().selected!==pl,'no cross-floor theft');
      go(-17.4,-1.72,0,0,-.508);selected('bubble');
      const old=bu.source.dead;
      try{bu.source.dead=true;run(.169);check(StreetPlay.inspect().selected!==bu,'simulated parcel removal')}
      finally{bu.source.dead=old}
    },
    reverse(){
      go(-12.15,21.918,2,HPI,-.29);tap('F');tap('F',5.18);
      check(ch.dir===-1&&ch.pos<27&&ch.pos>20,'far wall turns the chair');
      check(ch.signUntil>sim&&!obAt(ch.scribe.x,ch.y+.02,ch.scribe.z,.314,1.72,.16),'guest holds out the sign-in sheet')
    },
    dismount(){
      tap('F',.72);tap('A',1.252);check(ch.speed===0&&player.stool,'left brake');
      tap('W');check(!player.stool&&!ch.ride,'walking ends chair')
    },
    weekExtra(){
      go(-7.739,24.674,2,-HPI,-.49);tap('F');tap('E');run(.91);tap('E');run(1.35);
      check(wk.fallen===5&&!wk.saturday,'hand push after gap');
      tap('E');tap('F');tap('E');run(1.69);tap('E');tap('E');run(1.73);
      check(wk.saturday&&wk.fallen===6,'Friday knocks Saturday over if straight')
    },
    padSeat(){
      go(-12.15,21.918,2,HPI,-.29);run(.34);
      pad(3);if(!ch.ride)pad(3);
      check(padActive&&ch.ride&&player.stool,'Y sits');
      modeCam=1;pad(3,.817);check(ch.pos>1.31,'Y kick')
    },
    padBrake(){
      pad(-1,1.24,-1);check(ch.speed===0&&player.stool,'analog left brake');
      pad(15);check(!player.stool,'pad stands');modeCam=0
    },
    padPlane(){
      go(-11.24,17.52,2,HPI,-.294);pad(3);run(.61);
      check(pl.stage==='ready','pad folds plane');pad(15);run(5.23);check(pl.marked,'pad gets review')
    },
    padLift(){
      go(-19.7,20.46,2,PI,-.102);pad(3,2.079);check(li.friend,'pad holds the lift')
    },
    touchFlight(){
      go(-11.24,17.52,2,HPI,-.294);
      touchPinned=touchUI=true;mouseMode=false;syncUI();run(.06);
      touch('f');run(.7);touch('e');run(5.193);
      check(pl.stage==='ready'&&pl.marked,'touch review');
      const t=$('streetPlay').innerText;check(t.includes('Trim wings'),'English trim control')
    },
    touchBubble(){
      go(-17.4,-1.72,0,0,-.08);touch('e',.83);const left=bu.left;
      check(abs(player.p+.637)<.001,'frame the bottom row above the touch controls')
      check(left<24&&left>1,'touch swipe');
      pointer('e');run(.08);pointer('e','cancel');run(.76);
      check(bu.left===left-1,'touch cancellation');touch('f');run(.49);touch('f');run(.93);
      check(bu.left===0&&bu.given,'touch lets the neighbor pop')
    },
    touchDoor(){
      go(-19.7,20.46,2,PI,-.102);touch('f',2.147);check(li.friend,'touch holds door')
    },
    teaLid(){
      const q=site('badge');button('f');run(.27);
      check(q.lid===1&&player.stool,'tip tea lid');
      tap('F',.438);run(.79);tap('F',.478);run(.79);tap('F',.45);run(.74);
      check(q.cups===0,'drink the tea');tap('F');tap('F');tap('F');run(1.09);
      check(q.cups===3,'refill');tap('E');run(.182);check(!player.stool,'normal tea stand')
    },
    ledger(){
      const k=guard.kit,now=[Mahjong.money(guard),guard.emptyBottles||0,k?.rev||0,guard.xp||0];
      check(now.every((v,i)=>v===summary.ledger[i]),'no change in wallet, recycling, inventory or XP');
      summary.final=now
    }
  };
  return methods
}
  const tasks={
     ...extra(),
     ...cartTests(),
     printer(){
       go(-14.59,8.073,2,HPI,-.34);selected('draft');tap('F');check(site('draft').taken,'printer sheet')
     },
     boat(){
       const drain=site('drain');BasinRain.choose(2);daylight();
       move(drain.x,drain.y,drain.z+1.69,0,-.636);run(.31);selected('drain');
       tap('F');run(.365);check(drain.revised&&!pl.finalCopy,'C7 consumes the reviewed draft once');
       BasinRain.choose(1)
     },
     draft(){
       go(-11.24,17.52,2,HPI,-.08);selected('plane');
       tap('F');run(.576);check(pl.stage==='ready'&&abs(player.p+.294)<.001,'fold and focus on the glider')
     },
     throw(){
       tap('E');run(1.02);check(pl.stage==='send'&&pl.travel>3.8,'airborne')
     },
     review(){
       run(1.49);check(pl.stage==='catch'&&pl.marked&&pl.clock>.59&&pl.clock<.809,'paper opened for review')
     },
     arrow(){
       run(3.04);check(pl.stage==='ready'&&pl.marked,'return')
     },
     pass(){
       tap('F');tap('E');run(3.4);check(pl.finalCopy&&pl.stage==='rest'&&pl.travel>14,'lifted tips clear desks')
     },
     film(){
       go(-17.4,-1.72,0,0,-.08);selected('bubble');tap('E',.624);check(bu.left>1&&bu.left<27&&abs(player.p+.508)<.001,'bubble hold and focus')
     },
     last(){
       button('f');run(.4);check(bu.left===1,'twist to last')
     },
     finger(){
       button('f');run(.34);check(bu.handover>0&&bu.given,'offer last')
     },
     done(){
       run(.84);check(!bu.left,'neighbor pops')
     },
     chair(){
       go(-12.15,21.918,2,HPI,-.29);selected('chair');check(!player.stool,'chair unoccupied')
     },
     slide(){
       modeCam=1;tap('F');run(.23);check(!!ch.ride&&ch.ride===player.stool,'sit on casters');tap('F',.804);run(.618);
       check(ch.pos>2.61&&!!player.stool,'push off')
     },
     brake(){
       tap('D',.88);check(ch.speed===0&&player.stool,'right brake')
     },
     stand(){
       tap('E');check(!player.stool&&!ch.ride&&!obAt(player.x,player.y,player.z,.283,1.8),'stand from casters');modeCam=0
     },
     table(){
       go(-7.739,24.674,2,-HPI,-.08);selected('week');tap('F');check(wk.count===5,'five cards');
       player.p=-.413;run(.361);check(abs(player.p+.413)<.001,'manual look immediately cancels framing')
     },
     gap(){
       tap('E');run(1.38);check(wk.fallen===2,'Tuesday gap')
     },
     saturday(){
       tap('F');tap('E');run(1.78);check(wk.saturday&&wk.fallen===5&&wk.count===6,'add Saturday')
     },
     friday(){
       tap('E');tap('F');tap('E');run(1.78);check(wk.turn&&wk.fallen===5&&wk.count===6,'Friday turns')
     },
     door(){
       go(-19.7,20.46,2,PI,-.102);selected('holdLift');event('F');run(1.18);check(li.open===1&&!li.friend,'open')
     },
     hold(){
       run(.99);event('F',false);run(.22);check(li.open===1&&li.friend,'runner holds')
     },
     regular(){
       event('E');run(.053);event('E',false);check(gate==='parkLift','real lift menu');
     }
  };
  window.ten={summary,step(name){try{tasks[name]();return report(name)}catch(e){summary.errors.push([name,e.stack]);return String(e.stack)}}};
  check(names.every(k=>!!site(k)),'ten installed');return names.map(k=>site(k)?.id)
}
const suite={
  office:["printer","draft","throw","review","arrow","pass","boat","film","last","finger","done","chair","slide","brake","stand","table","gap","saturday","friday","door","hold","regular"],
  edges:['missed','tooHigh','third','reverse','dismount','weekExtra','liftQueue','guard','ledger'],
  street:["sticks","lever","pry","handful","rice","basket","syrup","meal","ladle","bounce","dragon","whisker","crumble","original","eat","melody","echo","tag","family","join","teaLid","ledger"],
  pad:['padSeat','padBrake','padPlane','padLift','ledger'],
  touch:['touchFlight','touchBubble','touchDoor','ledger']
};
const [host='tools/film/previewHost.exe',mode='office']=process.argv.slice(2),names=suite[mode];
assert(names,'Unknown mode');
const dest=process.env.CWW_JOB_RUNTIME||tmpdir();
mkdirSync(dest,{recursive:true});
const dir=mkdtempSync(join(dest,'life-'+mode+'-'));
const code=unpack(build()),end='\n})();</script>';
assert(code.includes(end));
const steps=['window.streetLife('+JSON.stringify(mode)+')',...names.flatMap(n=>['ten.step("'+n+'")',':wait 104',':grab '+n+'.png']),'JSON.stringify(ten.summary)'];
writeFileSync(join(dir,'game.html'),pack(code.replace(end,()=>'\nwindow.streetLife='+interactions.toString()+';'+end)));
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log('Street life',dir);
const size=mode==='touch'?['852','393']:['1152','648'];
const t=spawnSync(resolve(host),['game.html','steps.txt',...size,'profile'],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:100000,maxBuffer:2e6});
writeFileSync(join(dir,'run.log'),t.stdout+'\n'+t.stderr);
if(t.error||t.status)throw t.error||Error(t.stdout.slice(-1100));
const result=JSON.parse(JSON.parse(t.stdout.split(/\r?\n/).find(s=>s.startsWith('"{'))));
writeFileSync(join(dir,'evidence.json'),JSON.stringify(result,null,2));
assert.deepEqual(result.errors,[]);
assert.equal(result.frames.length,names.length);
assert(!t.stdout.includes('ERROR')&&t.stdout.includes('Check [[],'),t.stdout.slice(-430));
console.log('PASS',mode,result.checks.length,'checks',names.length,'WebGL frames');
