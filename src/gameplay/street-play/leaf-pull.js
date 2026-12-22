// Cross the two petioles, take up slack, then give way just as the other
// player commits. A brown, still flexible stem has a longer safe window.
{
 const {setup,host,fan,hand,arm,talk}=ParkBits;
 const leaves=[
   [0xffcf43,.119,['鲜黄细梗，很脆','Thin yellow stem · brittle']],
   [0xc28733,.311,['棕梗还软，有韧劲','Brown stem · still springy']],
   [0x8f5329,.16,['老梗太干了','Dry stalk · watch for cracks']]
 ];
 function stop(q){q.playing=q.changing=false;q.taut=0;q.snap=0;q.offered=false;q.outcome=''}
 function chance(q){return .76+(q.round%3)*.117}
 function outcome(q,win){
   q.outcome=win?'kept':'broke';q.snap=.72;q.taut=.96;q.round++;
   if(win){
     q.defends++;
     talk(q,q.defends>1?['这根梗梗倒是当到擂主了！','That stalk’s the reigning champ!']:
       ['嘿！捏稳了，你这根还可以守擂。','Hold on to that one. Defend your title!'])
   }else{
     q.defends=0;q.offered=true;
     talk(q,['喏，我这根给你。我重新挑。','Here, take mine. I’ll pick another.'])
   }
   sfx('click',.47,q)
 }
 function grip(s,m,b,style,lod){return arm(s,m,b,style,lod,.186*s,.239,.448,.142)}
 function reduce(q){
   return leaves[q.leaf][1]
 }
 function stalk(q,A,B,pull,color,broke){
   const mid=[mix(A[0],B[0],.5),mix(A[1],B[1],.5)-.12*(1-pull),mix(A[2],B[2],.5)];
   rod(q,A,mid,.019,color);
   if(!broke)rod(q,mid,B,.018,color);
   else rod(q,[mix(mid[0],B[0],.62),B[1]-.042,mix(mid[2],B[2],.62)],B,.016,color)
 }
 setup('stalk',-373.59,9.91,{
   y:.034,r:1.92,reserve:2.04,title:['银杏长椅 · 扯老根儿','Ginkgo bench · leaf tug'],
   inRound:q=>q.playing,endRound:stop,
   init(q){
     const n=host(q,.945,.998,-2.41,42736,0x794d39);
     n.folk='uncle';n.playPitch=.18;
     Object.assign(q,{leaf:0,round:0,defends:0,taut:0,snap:0,offered:false,changing:false,outcome:'',bench:null})
   },
   follow(q,p){
     if(!q.bench)q.bench=parkStops.find(o=>o.kind==='bench'&&abs(o.x+372.2)<.6&&abs(o.z-9.6)<.45);
     q.ride=p.stool&&p.stool.p===q.bench?p.stool:null;
     if(q.playing&&(q.person.streetDown||blip(q,p)>2.08||!liveStop(q.bench)))stop(q)
   },
   near(q,p){
     if(q.person.streetDown||!liveStop(q.bench))return;
     if(!q.playing){
       const i=site('drain')?.pocket;
       return {f:i==null?['扯老根儿','Leaf tug']:['用捡来的梗','Try your leaf'],
         nativeE:q.ride?['起身','Stand']:nearestStop()===q.bench?['坐下','Sit']:null,
         hint:i==null?['大爷挑了根银杏叶柄','He’s found a sturdy leaf stem']:leaves[i][2]}
     }
     const t=held(q,'e'),h=chance(q);
     const hint=t<0?q.offered?['大爷把他的那根递了过来','He offers you his unbroken stem']:
       q.defends?['原梗还能再来一盘','Keep the same stem for another round']:leaves[q.leaf][2]:
       t<h-reduce(q)?['慢慢拉，等他绷紧','Pull gently. Wait for the tug']:
       t<h+reduce(q)?['绷紧了，松手！','Taut! Let go!']:['绷过头了！','Too tight!'];
     return {space:!q.offered,e:q.offered?['接过来','Take it']:['按住轻拉','Hold to pull'],f:['换梗 · 长按收手','Swap · Hold to quit'],hint}
   },
   act(q,k){
     focus(q,-.514);
     if(!q.playing){
       q.playing=true;q.taut=0;
       const drain=site('drain');
       if(drain?.pocket!=null){
         q.leaf=drain.pocket;drain.pocket=null;q.defends=0;
         talk(q,q.leaf===1?['嘿，这根好。你先拉！','Good find. You pull first!']:
           ['你捡的呀？莫绷太紧。','Found that yourself? Easy on the pull.'])
       }else talk(q,['莫光找黄澄澄的，捏下梗梗。','Try the stalk, not just the colour.']);
       return
     }
     if(k==='f'){q.changing=true;return}
     if(q.offered){q.leaf=1;q.offered=false;q.last=sim;q.motion=.35;return}
     q.last=-1;q.outcome='';q.snap=0
   },
   pose(q){return q.playing?grip:null},
   update(q,dt,p){
     const n=q.person,age=held(q,'e');
     q.snap=max(0,q.snap-dt);
     const over=q.playing&&age>=0&&!q.offered&&q.last<0;
     const goal=over?clamp(age/(chance(q)-.044)):0;
     if(goal>=.87&&q.taut<.87)sfx('swing',.17,q);
     q.taut=over?goal:q.snap?clamp(q.snap/.67):0;
     n.playArms=q.playing?grip:null;
     if(q.playing){
       n.a=atan2(p.x-n.x,p.z-n.z);
       n.playPitch=q.offered?.42:.27-.21*q.taut
     }else n.playPitch=.27
   },
   release(q,k,p,t){
     if(k==='f'){
       if(t>.72)stop(q);
       else if(t>=0&&q.changing&&q.playing){
         q.leaf=(q.leaf+1)%3;q.defends=0;q.offered=false;q.snap=0;sfx('swing',.24,q)
       }
       q.changing=false;return
     }
     if(k!=='e'||t<0||!q.playing||q.last>=0||q.offered)return;
     if(t<.28){note(q,['轻轻一试，叶柄还没绷直','A gentle test, still slack']);return}
     outcome(q,abs(t-chance(q))<=reduce(q))
   },
   draw(q,d){
     const n=q.person;
     if(d>12||!liveStop(q.bench))return;
     for(let j=0;j<7;j++)fan(q,.34+.19*cos(5*j),.012+.003*j,.43+.21*sin(j*2),j*1.7,1.23,leaves[j%3][0],d<4);
     if(n.streetDown)return;
     if(!q.playing){fan(q,n.x-q.x-.29,.774,n.z-q.z-.15,2.7,1.11,0xe2a839);return}
     const from=hand(q,player,.186,.239,.448),to=hand(q,n,-.186,.239,.448);
     const c=[(from[0]+to[0])*.5,(from[1]+to[1])*.5+.027*q.taut,(from[2]+to[2])*.5];
     const s=.113+.052*q.taut;
     const p=q.snap?clamp(q.snap/.72):0;
     const i=leaves[q.leaf][0];
     stalk(q,from,[c[0]+s,c[1]-.013,c[2]+.084],q.taut,i,p&&q.outcome==='broke');
     stalk(q,to,[c[0]-s,c[1]+.025,c[2]+.069],q.taut,0x9a5526,p&&q.outcome==='kept');
     fan(q,c[0]+s,c[1],c[2]+.084,1.1,1.19,i);
     fan(q,c[0]-s,c[1]+.027,c[2]+.049,-1.25,1.23,0xc48422);
     if(p)fan(q,c[0],.02+c[1]*p,c[2]+sin(p*PI)*.221,sim*8,.73,0xffbd30)
   }
 })
}
