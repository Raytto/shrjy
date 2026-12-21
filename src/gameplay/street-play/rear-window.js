// Finger tracks on the baked rear screen of the player's own wagon, SUV
// or van. Local, free and cosmetic; no wash request, price or repair call.
{
 const {setup,host,talk,arm}=ParkBits;
 const base=M(),tip=V(),end=V(),cache=new Map();
 function point(out,s,u,v){
   const N=s[0].length-1,M=s.length-1,x=(u+1)*.5*N,y=v*M,i=floor(x),j=floor(y);
   const a=s[j][i],b=s[j][i+1],c=s[j+1][i],d=s[j+1][i+1];
   const channel=k=>mix(mix(a[k],b[k],x-i),mix(c[k],d[k],x-i),y-j);
   return out.set(channel(0),channel(1)+.013,channel(2)+.023)
 }
 function outline(id,pane){
   if(cache.has(id))return cache.get(id);
   const eyes=[],grin=[],lower=[],dust=[];
   for(const k of [-1,1]){
     const eye=[];
     for(let i=0;i<=12;i++){
       const a=i*TAU/12;
       eye.push(point(V(),pane,k*.324+.063*cos(a),.747+.123*sin(a)))
     }
     eyes.push(eye)
   }
   for(let j=-8;j<=8;j++){
     const x=j/8;
     grin.push(point(V(),pane,x*.406,.243+.147*x*x));
     lower.push(point(V(),pane,x*.393,.072+.071*x*x))
   }
   for(let i=0;i<68;i++){
     const x=.815*sin(i*3.79),v=.51+.38*sin(i*8.24);
     if(abs(x)>.37||v<.19||v>.44)dust.push(point(V(),pane,x,v))
   }
   const row={eyes,grin,lower,dust};cache.set(id,row);return row
 }
 function line(a,b,w,c){
   const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;
   model(base,(b.x+a.x)*.5,(b.y+a.y)*.5,(b.z+a.z)*.5,w,w,hypot(x,y,z)+.009,c,0,atan2(x,z),-atan2(y,hypot(x,z)))
 }
 function mark(a,count,edge=-1){
   for(let i=1;i<=count;i++)if(i>edge)line(a[i-1],a[i],.023,0xffecd0)
 }
 function finger(s,m,body,style,lod){return s===-1&&arm(s,m,body,style,lod,-.249,.264,.519,.126)}
 function clear(q){
   Object.assign(q,{eyes:false,mouth:0,wipe:0,stage:0,swipe:0,move:0})
 }
 function fit(q,c){
   const a=c.a,v=sin(a),u=cos(a),r=c.def.d*.5-.27;
   q.x=c.x-v*r;q.y=c.y;q.z=c.z+u*r;
   q.axis=a;
   const n=q.person;
   n.x=q.x+1.48*u+.24*v;n.z=q.z+1.48*v-.24*u;n.y=q.y;n.a=-HPI-a;
   n.playAway=!!obAt(n.x,n.y+.06,n.z,.34,1.7,.19)||overWater(n.x,n.z);
   n.playPitch=.16
 }
 setup('tail',1e6,1e6,{
   r:2.14,range:14,reserve:0,title:['后窗有一层灰','Dust on the rear window'],
   init(q){host(q,1,0,0,78431,0x257592);clear(q);q.car=q.site=null;q.visit=-1},
   follow(q,p){
     if(sim<q.visit&&q.px&&abs(p.x-q.px)<4&&abs(p.z-q.pz)<4)return;
     q.px=p.x;q.pz=p.z;q.visit=sim+.298;
     const state=!vehicle&&MotorNet.parkedHatch?.(p),c=state?.c;
     const wash=c&&MotorNet.sites.find(o=>o.kind==='wash'&&blip(c,o)<18.8);
     if(!c||!wash){q.site=null;q.x=1e6;return}
     if(q.car!==c||state.data.wash?.at!==q.clean){clear(q);q.clean=state.data.wash?.at}
     q.car=c;q.site=wash;q.pane=GaragePlus.rearPane(c.style);fit(q,c)
   },
   enabled:q=>q.site&&q.pane&&q.car&&!q.car.dead&&!q.car.passenger&&abs(q.car.sp)<.29&&!vehicle,
   near(q,p){
     if((p.z-q.z)*cos(q.axis)-(p.x-q.x)*sin(q.axis)<.33)return;
     if(!q.eyes)return {f:['抹两只眼睛','Draw eyes'],hint:q.title};
     if(q.wipe)return {hint:['雨刮在动','Wiper moving']};
     return {e:['画嘴 · 长按画低点','Smile · Hold for low'],f:['拨后雨刮','Sweep wiper'],
       hint:held(q,'e')>.39?['再往下挪一点','Lower, below the blade']:q.mouth===2?
         ['嘴藏在雨刮底下','Below the wiper']:['在后窗上画个笑脸','Draw a smile in the dust']}
   },
   act(q,k){
     focus(q,-.248);
     if(!q.eyes){
       q.eyes=true;q.move=.64;sfx('swing',.17,q);
       talk(q,['它好像在看你哦。','It’s looking at you.'])
     }else if(k==='f'){
       q.wipe=1.18;q.stage=0;sfx('swing',.29,q)
     }
   },
   release(q,k,p,t){
     if(k!=='e'||t<0||q.wipe)return;
     q.mouth=t>.39?2:1;q.swipe=.51;
     sfx('swing',.17,q)
   },
   pose(q){return q.swipe>0||q.move>0||held(q,'e')>=0?finger:null},
   update(q,dt){
     q.move=max(0,q.move-dt);q.swipe=max(0,q.swipe-dt);
     if(raining&&q.mouth&&!q.swipe&&!q.wipe&&sim>q.last&&held(q,'e')<0){q.stage=0;q.wipe=1.18}
     if(!q.wipe)return;
     q.wipe=max(0,q.wipe-dt);q.last=sim+3.21;
     if(q.wipe<.475&&!q.stage){
       q.stage=1;
       if(q.mouth===1){
         q.mouth=0;talk(q,['笑脸没了，眼睛还看着你。','There goes the smile. Still staring.'])
       }else if(q.mouth===2)talk(q,['这个笑脸，淋了雨都在！','Still smiling in the rain!'])
     }
   },
   draw(q,d){
     if(d>11)return;
     const c=q.car,s=q.pane;
     const row=outline(c.style,s);
     trs(base,c.x,Tyres.bodyY(c)+(c.heave||0)-(c.def.rideDrop||0),c.z,1,1,1,-c.a,c.pitch||0,c.roll||0);
     if(d<6){
       for(const p of row.dust)model(base,p.x,p.y,p.z,.015,.011,.009,0xa7967b);
     }
     if(q.eyes){
       for(let i=0;i<2;i++){
         const eye=row.eyes[i],count=floor(12*clamp((1-q.move/.64)*2-i));
         mark(eye,count);
         if(q.move>0&&count>0&&count<12){
           const p=eye[count];model(base,p.x,p.y,p.z+.05,.061,.059,.122,0xf8c184)
         }
       }
     }
     const t=held(q,'e');
     const path=q.mouth===2||t>.39?row.lower:row.grin;
     const count=t>=0?16:floor(16*clamp(1-q.swipe/.51));
     const phase=1-q.wipe/1.18,stroke=sin(PI*phase);
     if(q.mouth||t>=0){
       mark(path,count,q.wipe&&q.mouth===1?floor((stroke-.32)*24):-1);
       if(q.swipe>0||t>=0){
         const p=path[count];model(base,p.x,p.y,p.z+.044,.061,.058,.132,0xffcb97)
       }
     }
     const a=.035+PI*.966*stroke,cs=cos(a),sn=sin(a);
     const pivot=point(tip,s,0,.152);
     pivot.z+=.029;
     const hinge=point(end,s,-cs*.255,.159+sn*.161);
     hinge.z+=.024;line(pivot,hinge,.026,0x333f48);
     const blade=point(tip,s,-cs*.817,.17+sn*.384);
     blade.z+=.019;line(hinge,blade,.024,0x1d262b);
     model(base,hinge.x,hinge.y,hinge.z,.059,.053,.055,0x405464)
   }
 })
}
