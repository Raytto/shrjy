function local(r,p){
 const dx=p.x-r.x,dz=p.z-r.z,c=cos(r.angle),s=sin(r.angle);
 return {x:c*dx+s*dz,z:-s*dx+c*dz}
}
const partnerDepth=4.1;
function visible(q,p){
 const r=q.room;
 if(!r.live()||p.y-r.ground>3.67||p.y<r.ground-.7)return false;
 const {x,z}=local(r,p);
 // Project the arcade sightline to the partner through the actual door.
 // Beyond the jamb the adjacent display window must also block the band.
 if(z>-.24)return z<7&&abs(x)<r.gap*.5*(1+max(0,z-.08)/(partnerDepth+.08));
 return z>-r.d&&abs(x)<r.w
}
// Only a nearby partner speaks. Never turn this line into a place or action label.
let hello=null,lastWelcome=-Infinity;
function greet(q){
 if(hello)hello.hidden=true;
 if(!q?.hallPartner||dancing||mutedUI||!visible(q,player)||local(q.room,player).z>=-.9)return;
 const p=projected(q.x,q.room.ground+2.1,q.z);
 if(!p.in||p.x<W*.2||p.x>W*.8||p.y<49||p.y>H*.78)return;
 if(sim<lastWelcome||sim-lastWelcome>70)lastWelcome=sim;
 if(sim-lastWelcome>3.2)return;
 if(!hello){
   hello=document.createElement('div');hello.className='streetCheer';hello.id='eveningPartner';
   hello.translate=false;document.body.append(hello)
 }
 const line=window.parkLanguage?.en?"Salsa? We’re all learning the box step!":'哪有啥莎莎舞哦，都在这儿学方步！';
 if(hello.textContent!==line)hello.textContent=line;
 hello.style.left=Math.round(p.x)+'px';hello.style.top=Math.round(p.y)+'px';hello.hidden=false
}
function wire(register,onReady){
 onReady(()=>{
   for(const r of rooms.values()){
     const [x,z]=r.point(0,-partnerDepth);
     register({id:'dance-'+r.zone,hallPartner:true,room:r,x,z,y:r.ground,range:r.w+r.d+7,altitude:5,
       r:2.9,indoor:true,allSides:true,priority:.27,height:1.25,
       follow(q,p){
         if(dancing?.q===q&&(hypot(p.x-dancing.x,p.z-dancing.z)>.27||!visible(q,p)||
             p.fly||p.swim||p.stool||vehicle||gate||cursorPanel||p.down||!p.ground||
             Online.active&&!Online.connected))dancing=null
       },
       reset(q){
         if(dancing?.q===q)dancing=null;
         if(hello)hello.hidden=true;
         lastWelcome=-Infinity;q.band=null;q.cast=null;q.spin=null
       },
       enabled:q=>visible(q,player),
       inRound:q=>dancing?.q===q,
       endRound(q){if(dancing?.q===q)dancing=null;q.spin=null},
       near(q,p){
         const {x,z}=local(r,p);
         if(z>-.9||abs(x)>2.41)return;
         if(dancing?.q!==q)return {hint:[r.theme.title+' · 跟着拍子走两步','Evening Breeze · Step with a partner'],e:['加入双人舞','Join the dance']};
         const count=Math.floor(q.beat)%4+1;
         return {hands:true,hint:[(dancing.streak?'合拍 ×'+dancing.streak:'跟拍')+'  ·  第 '+count+' 拍',
            (dancing.streak?'On time ×'+dancing.streak:'Follow')+'  ·  Beat '+count],e:['停下','Stop'],f:['转圈','Twirl']}
       },
       act(q,k,p){
         if(k==='e'){
           if(dancing?.q===q){dancing=null;return}
           const side=local(r,p).x>.24?-1:1;
           dancing={q,x:p.x,z:p.z,streak:0,side,start:q.beat};q.spin=null
         }else if(k==='f'&&dancing?.q===q&&(!q.spin||q.beat-q.spin.start>=2)){
           dancing.streak=abs(q.beat-Math.round(q.beat))<.21?dancing.streak+1:0;
           q.spin={start:q.beat}
         }
       },
       update(q,dt,p){
         const {z}=local(r,p);
         q.beat=music(q,dt,z);
       },
       draw(q){show(q)}
     })
   }
 })
}
function hero(o){
 if(!dancing||o!==player||!StreetPlay.hands()||!visible(dancing.q,o))return false;
 const q=dancing.q;
 performer(People.of(o,true),o.x,o.y,o.z,PI-facing(q),q.beat,0,turn(q),0);
 return true
}
