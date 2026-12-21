// Continuous, local WebView2 transit and footpath regression.
// Stage only the car at the end of the route. Subway handles both transitions.
import {build,pack,unpack} from '../build.mjs';
import stops from '../hosting/online/motor-stops.mjs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {mkdtempSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// From station, entry, to station, exit, walking stops after alighting,
// optional pin at the specific mouth instead of the station's atlas marker.
const plan=[
 [2,"A",3,"B",["香年广场","OCG国际中心"]],
 [2,"B",3,"B",["软件园 B 区","软件园 D4"]],
 [2,"B",8,"B",["三利爱琴海","极地海洋公园","穿过门厅","海星步道","中央海星","鲸豚馆前"],1],
 [3,"B",6,"D",["高新成通"]],
 [6,"D",8,"E",["极地海洋公园"]],
 [8,"B",9,"C",["广福"]],
 [9,"C",13,"A",["杭州路桥","天府公园","沿湖步道","廊亭东侧"]],
 [13,"A",16,"C",["兴隆湖站东广场"]],
 [16,"C",17,"A2",["华西天府医院"]],
 [16,"D",8,"B",["三利爱琴海"]],
 [8,"E",2,"B",["皇庭国际"]],
 [3,"B",7,"A",["华兴"]],
 [8,"B",13,"D2",["杭州路桥","天府公园","沿湖步道","廊亭东侧"]],
 [13,"D2",16,"D",["兴隆湖站东广场"]],
 [2,"A",3,"B",["天府五街南","软件园南区","软件园快充"]],
 [13,"A",3,"B",["软件园快充"]],
 [16,"C",8,"B",["极地海洋公园","穿过门厅","海星步道","中央海星","鲸豚馆前"]]
];
const oldStops=stops.filter(q=>['天府五街南','软件园快充','软件园南区'].includes(q.name));

function fixture(plan,oldStops){
 capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
 BasinRain.choose(1);guard.touring=true;guard.learn=false;guard.nextIn=3600;mutedUI=true;
 const stops=MetroMap.stops;
 const n=x=>round(x*100)/100;
 const pos=o=>[n(o.x),n(o.y??0),n(o.z)];
 const corridor=(x,z)=>{
    CDRoads.update(x,z,3);CDPlaces.update(x,z,3);
    for(let k=0;k<3;k++)CDRoads.update(x,z,3)
 };
 const gateAt=(i,k)=>stops[i].exits.find(e=>e.code===k);
 // Specific pedestrian landmarks inside the two parks, in world metres.
 const waypoints={
   杭州路桥:[276,11189],沿湖步道:[-34,11058],廊亭东侧:[-89,11076],
   穿过门厅:[-105,5122],海星步道:[-107,5079],中央海星:[-177,5001],鲸豚馆前:[-248,4978]
 };
 const point=name=>{
   if(waypoints[name]){
     const [x,z]=waypoints[name];return {x,z,name}
   }
   const service=oldStops.find(q=>q.name===name);
   if(service)return service;
   const d=[...districts,...CDPlaces.marks,...parkDestinations].find(q=>q.short===name);
   if(d)return {x:d.a,z:d.b,name:d.short,id:d.id};
   const q=[...AvenueServices.bays,...AvenueServices.clinics].find(q=>q.name.includes(name));
   if(!q)throw Error('Unknown place '+name);
   return {x:q.x,z:q.z,name:q.name,id:q.pin||89000+q.id}
 };
 const origin=point('皇庭国际');
 const car=addCar(origin.x,origin.z,PI,0x2177b2,0,false,false);
 const nav=([i,k,,,,separate])=>{
    const e=gateAt(i,k); if(!e)throw Error('missing '+i+'/'+k);
    Object.assign(car,{x:origin.x,y:.06,z:origin.z,a:PI,sp:0});vehicle=car;
    const d=districts.find(q=>q.metro===i);
    const route=RouteLine.path(car,separate?{a:e.x,b:e.z,side:1}:d);
    const q=route.pts.at(-1),prev=route.pts.at(-2);
    if(!q||!prev)throw Error('empty nav '+i);
    const lane=StreetNav.layout({pts:[prev,q]},car).at(-1);
    if(!lane)throw Error('empty last segment '+i);
    return {x:lane.X,y:q.y??.06,z:lane.Z,a:atan2(q.x-prev.x,prev.z-q.z),dist:n(route.dist),
            street:lane.r?.name||lane.r?.id||q.road?.name,ref:separate?'pin':d.short,offset:n(lane.w),
            centre:pos(q),nominal:n(vec(q,e))}
 };
 const validate=(ok,s)=>{if(!ok)throw Error(s)};
 const vec=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 function path(start,goal,h,exceptions){
   // Grid search picks foot headings only. The actor still has to make each turn.
   const parked=cars.filter(c=>!c.dead&&abs(c.y)<2.2).map(c=>({
     x:c.x,z:c.z,w:c.def.w*.5+.43,d:c.def.d*.5+.43,co:cos(c.a),si:sin(c.a)
   }));
   // Avoid the stair threshold of another station when cutting across its canopy.
   const entries=stops.flatMap(s=>s.exits).filter(e=>vec(e,start)<vec(start,goal)+65);
   function ok(x,z){
     for(const q of exceptions)if((x-q.x)**2+(z-q.z)**2<.48)return false;
     for(const c of parked){
       const u=x-c.x,v=z-c.z;
       if(abs(u)+abs(v)>c.d+c.w+4)continue;
       if(abs(u*c.co-v*c.si)<c.w&&abs(u*c.si+v*c.co)<c.d)return false
     }
     for(const e of entries){
       const u=x-e.x,v=z-e.z;
       if(abs(u)+abs(v)>7)continue;
       if(u*sin(e.a)-v*cos(e.a)>.48&&abs(u*cos(e.a)+v*sin(e.a)+1.15)<2.7)return false
     }
     if(obAt(x,.02,z,.408,1.76,.34))return false;
     const y=floorAt(x,.02,z,.32);
     return y>=-.14&&y<.39
   }
   function clear(a,b){
     const m=ceil(vec(a,b)/.52);
     for(let i=m;i>0;i--)if(!ok(a.x+(b.x-a.x)*i/m,a.z+(b.z-a.z)*i/m))return false;
     return true
   }
   if(!ok(goal.x,goal.z))return {bad:'goal',obs:obAt(goal.x,.02,goal.z,.408,1.76,.34)?.type,ground:floorAt(goal.x,.02,goal.z)};
   if(clear(start,goal))return {pts:[goal],count:0};
   const open=[],visited=new Map();
   const push=v=>{
     let i=open.length;
     while(i>0){
       const k=(i-1)>>1;
       if(open[k].f<=v.f)break;
       open[i]=open[k];i=k
     }
     open[i]=v
   };
   const pop=()=>{
     const first=open[0],last=open.pop();
     if(open.length){
       let k=0;
       while(k*2+1<open.length){
         let c=k*2+1;
         if(c+1<open.length&&open[c+1].f<open[c].f)c++;
         if(open[c].f>=last.f)break;
         open[k]=open[c];k=c
       }
       open[k]=last
     }
     return first
   };
   const limit=vec(start,goal)+115;
   const first={x:start.x,z:start.z,i:0,j:0,cost:0,f:0};
   push(first);visited.set(0,first);
   let count=0,end=null,best=first,bd=vec(first,goal);
   while(open.length&&count<10000){
     const v=pop();
     if(v.done)continue;
     v.done=true;count++;
     const left=vec(v,goal);
     if(left<bd){bd=left;best=v}
     if(left<h*2.2&&clear(v,goal)){end=v;break}
     for(let u=-1;u<=1;u++)for(let w=-1;w<=1;w++){
       if(!u&&!w)continue;
       const i=v.i+u,j=v.j+w,key=i*32768+j,prev=visited.get(key);
       if(prev?.done)continue;
       const cost=v.cost+h*(u*w?Math.SQRT2:1);
       if(prev&&prev.cost<=cost+.0001)continue;
       const p={i,j,cost,x:first.x+i*h,z:first.z+j*h,back:v};
       const d=vec(p,goal);
       if(d>limit||!clear(v,p))continue;
       if(prev)prev.done=true;
       p.f=cost+d*1.32;visited.set(key,p);push(p)
     }
   }
   if(!end)return {bad:'path',count,bd:n(bd),closest:pos(best)};
   const parts=[goal];
   for(let v=end;v;v=v.back)parts.push(v);
   parts.reverse();
   const pts=[];
   for(let i=0;i<parts.length-1;){
     let j=min(i+14,parts.length-1);
     while(j>i+1&&!clear(parts[i],parts[j]))j--;
     pts.push(parts[j]);i=j
   }
   return {pts,count}
 }
 const dt=1/30;
 let phase,lastUpdate;
 function refresh(){
    corridor(player.x,player.z);lastUpdate={x:player.x,z:player.z}
 }
 function walkTo(p,end=false,gate=false){
   let slow=0,best=vec(p,player);
   const steps=ceil((best+9)*30/1.6);
   for(let j=0;j<steps&&!Subway.active();j++){
     if(vec(player,lastUpdate)>42)refresh();
     const d=vec(player,p);
     if(!gate&&d<(end ? .104 : .29))return true;
     if(d<best-.05){best=d;slow=0}
     else if(++slow>28)return false;
     pressed.add('KeyW');
     if(d>1.2)pressed.add('ShiftRight');else pressed.delete('ShiftRight');
     player.a=atan2(p.x-player.x,player.z-p.z);
     const x=player.x,z=player.z;
     controlHero(dt);
     const moved=hypot(player.x-x,player.z-z);
     validate(!player.swim&&!player.fly&&player.y>-.22&&player.y<.68&&moved<.47,'illegal movement '+[...pos(player),n(moved)]);
     phase.distance+=moved;phase.frames++
   }
   return gate&&Subway.active()
 }
 function leg(name,goal,enter=null){
   phase={name,from:pos(player),target:pos(goal),distance:0,frames:0,via:[],draws:[],nodes:0};
   const skips=[];
   refresh();
   for(const h of [2.6,1.5,.85,.47]){
     const route=path(player,goal,h,skips);
     phase.nodes+=route.count||0;
     if(route.bad){phase.draws.push([h,route]);continue}
     const pts=route.pts;
     let good=true;
     for(let k=0;k<pts.length;k++){
       const p=pts[k];
       if(!walkTo(p,k===pts.length-1)){
         const q={x:player.x+sin(player.a)*.67,z:player.z-cos(player.a)*.67};
         skips.push(q);phase.draws.push([h,'stuck',pos(player),pos(p),obAt(q.x,player.y,q.z)?.type]);
         good=false;break
       }
       phase.via.push(pos(player))
     }
     if(good){
       if(enter){
         const p={x:enter.x+2.31*sin(enter.a),z:enter.z-2.31*cos(enter.a)};
         validate(walkTo(p,true,true),'failed stair '+pos(player))
       }
       phase.to=pos(player);phase.metres=n(phase.distance);phase.gap=n(vec(player,enter||goal));
       pressed.clear();return phase
     }
   }
   throw Error('no walk to '+name+' at '+pos(player))
 }
 function ride(from,to,k){
   const sign=to>from?1:-1,enter=sign>0?'KeyA':'KeyD',leave=sign>0?'KeyD':'KeyA';
   const key=(code,on)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
   const paint=()=>Subway.paint();
   const march=(code,on,frames,stop)=>{
     if(on)key(code,true);
     let m=0;
     while(m<frames&&Subway.active()){
       Subway.step(.01);m++;
       if(m%(stop?3:45)===0||m===frames){paint();if(stop?.())break}
     }
     if(on)key(code,false);return m
   };
   const advance=t=>{for(let j=0;j<round(25*t);j++)Subway.step(.04);paint()};
   const name=()=>$('metroName').textContent,train=()=>$('metroExit').hidden;
   validate(Subway.active()&&name()===stops[from].name,'entry '+name());
   key('ShiftRight',true);
   validate(Subway.locateFloor().zone==='entry','entrance vestibule');
   $('metroGo').click();
   const inside=march('KeyW',true,round(100*(-16-Subway.locateFloor().z)/footPace(true))),floor=Subway.locateFloor();
   validate(floor.zone==='platform'&&abs(floor.z+16)<.2&&abs(floor.y-1.65)<.02,'concourse '+JSON.stringify(floor));
   const wait=march(enter,true,2600,train);
   validate(train()&&name()===stops[from].name,'did not board '+name());
   const passed=[];
   for(let j=from+sign;j!==to;j+=sign){
     advance(20);
     validate(train()&&name()===stops[j].name,'through '+name()+'/'+stops[j].name);
     passed.push(name())
   }
   advance(19.36);
   validate(train()&&name()===stops[to].name,'arrival '+name());
   march(leave,true,250,()=>!train());
   validate(!train()&&name()===stops[to].name,'did not alight '+name());
   march(leave,true,round(100*abs(Subway.locateFloor().x)/footPace(true)));
   const exits=stops[to].exits,idx=exits.findIndex(q=>q.code===k);
   for(let j=0;j<exits.length&&!$('metroGate').textContent.includes(k+'口');j++)$('metroGate').click();
   validate($('metroGate').textContent.includes(k+'口'),'gate '+$('metroGate').textContent);
   march('KeyS',true,975);key('ShiftRight',false);
   const near=Subway.near();
   validate(!Subway.active()&&near?.i===to&&near?.j===idx,'exit '+JSON.stringify(near));
   return {to:near.name,stations:passed,entryTime:n((wait+inside)*.01),place:pos(player)}
 }
 window.trip=i=>{
   const r=plan[i],[from,gateIn,to,gateOut,goals]=r,a=gateAt(from,gateIn);
   const report={i,from:stops[from].name+' '+gateIn,to:stops[to].name+' '+gateOut,legs:[]};phase=null;
   try{
     Subway.reset();GameTips.reset();pressed.clear();
     const landing=report.parking=nav(r);
     corridor(landing.x,landing.z);
     Object.assign(car,{x:landing.x,z:landing.z,y:floorAt(landing.x,landing.y+.15,landing.z)+.056,a:landing.a,sp:0});
     validate(!obAt(car.x,car.y,car.z,car.def.w*.5,1.47,.34,car),'blocked parking '+pos(car));
     Tyres.reset(car);driveCam=car.a;board();
     validate(!vehicle&&vec(car,player)<5&&abs(player.y)<.7,'car exit '+pos(player));
     report.ejected=pos(player);report.gap=n(vec(a,car));
     const approach={x:a.x-sin(a.a)*3.16,z:a.z+cos(a.a)*3.16};
     report.legs.push(leg(stops[from].name+' '+gateIn,approach,a));
     phase=null;
     Subway.paint();
     validate($('metroGate').textContent.startsWith(gateIn+'口'),'wrong entrance '+$('metroGate').textContent);
     report.metro=ride(from,to,gateOut);
     refresh();
     for(const name of goals){
       const goal=point(name);
       report.legs.push(leg(name,goal));
       validate(!Subway.active()&&vec(goal,player)<.14,'destination '+name);
       phase.clearance=[.32,.5,.75,1,1.5,2].filter(r=>!obAt(goal.x,player.y,goal.z,r)).at(-1)||0;
       if(name==='鲸豚馆前'){
         // The centre of the fountain should catch feet. The two dolphins
         // flanking it need solid collision above the shallow water.
         const y=floorAt(-263,.02,4978);
         const dolphins=[-268,-260].map(x=>!!obAt(x,y,4978,.32,1.72,.34));
         report.fountain={level:n(y),dolphins};
         validate(abs(y-.375)<.002&&dolphins.every(Boolean),'fountain '+JSON.stringify(report.fountain));
         if(i===plan.length-1){
           // Measured separately after the last walk, with no position reset.
           phase={name:'喷泉',frames:0,distance:0};
           for(const [x,z] of [[-248,4982],[-263,4982],[-263,4978]]){
             validate(walkTo({x,z},true),'fountain approach '+pos(player))
           }
           const probe=report.fountain;
           probe.foot=player.y;probe.contacts=[];
           validate(abs(player.y-y)<.002,'water level '+player.y);
           for(const x of [-260,-268]){
             validate(!walkTo({x,z:4978},true)&&abs(player.x-x)>.48&&abs(player.x-x)<2,'sculpture '+x+' '+pos(player));
             probe.contacts.push(pos(player));
             validate(walkTo({x:-263,z:4978},true),'return to fountain centre')
           }
           probe.distance=n(phase.distance);probe.frames=phase.frames;pressed.clear()
         }
       }
       phase=null
     }
     report.metres=n(report.legs.reduce((v,r)=>v+r.distance,0));report.success=true;
   }catch(e){report.error=e.message;report.last=phase;report.here=pos(player);pressed.clear();Subway.reset()}
   return report
 };
}
const temp=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'connections-'));
const original=unpack(build());
writeFileSync(join(temp,'source.sha256'),createHash('sha256').update(original).digest('hex')+'\n');
// Read the same lateral offset as the in-world arrows. The routing graph
// follows the centre line, which is planted on this part of Tianfu Avenue.
const source=original
 .replace('return {draw,insight,guide,blocked,metres,','return {layout,draw,insight,guide,blocked,metres,')
 .replace('\n})();</script>',()=>'\n('+fixture+')('+JSON.stringify(plan)+','+JSON.stringify(oldStops)+');\n})();</script>');
assert(source.includes('return {layout,draw,insight,guide,blocked,metres,'));
const page=join(temp,'trial.html'),steps=join(temp,'steps.txt');
writeFileSync(page,pack(source));
writeFileSync(steps,plan.map((_,i)=>'trip('+i+')').join('\n'));
const res=spawnSync(process.argv[2],[page,steps,'1180','692',join(temp,'profile')],
 {encoding:'utf8',timeout:240000,windowsHide:true,maxBuffer:8e6});
console.log(temp);
writeFileSync(join(temp,'log.txt'),(res.stdout||'')+'\n'+(res.stderr||''));
if(res.error)throw res.error;
assert.equal(res.status,0,res.stderr);
const lines=res.stdout.trim().split(/\r?\n/);
assert.equal(lines.pop(),'Check [[],0]');
const [start,...data]=lines.map(JSON.parse);
assert(start[1]);
assert.equal(data.length,plan.length);
writeFileSync(join(temp,'journeys.json'),JSON.stringify(data,null,2));
let metres=0,frames=0,visits=0;
for(const [i,q] of data.entries()){
 assert(q&&Array.isArray(q.legs),String(q));
 console.log(i,q.from,'→',q.to,q.legs.map(p=>p.name+' '+p.metres+'m').join(' / '),q.error||'');
 if(!q.success)continue;
 assert.equal(q.i,i);
 assert.equal(q.legs.length,1+plan[i][4].length);
 assert.equal(q.metro.stations.length,Math.abs(plan[i][0]-plan[i][2])-1);
 assert(q.legs[0].gap<1.5&&q.legs.slice(1).every(p=>p.gap<.14));
 metres+=q.legs.reduce((sum,p)=>sum+p.distance,0);
 frames+=q.legs.reduce((sum,p)=>sum+p.frames,0);
 visits+=q.metro.stations.length+2
}
assert.deepEqual(data.filter(q=>!q.success).map(q=>[q.i,q.error,q.here]),[]);
console.log('PASS',data.length,'trips,',visits,'station visits,',frames,'street steps,',metres.toFixed(2),'metres');
