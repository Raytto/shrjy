// Real table-space pieces. A single atlas supplies all three suits and the
// inlaid back. One tile id = one solid for the duration of a deal.
const TeaRoom=(()=>{
 const B=BloodBattle,rest=.8;
 function paint(w,h,fn){
   const a=document.createElement('canvas');a.width=w;a.height=h;
   fn(a.getContext('2d'),w,h);
   const tex=new T.CanvasTexture(a);tex.colorSpace='srgb';tex.anisotropy=4;return tex
 }
 function tileSheet(){
   return paint(1024,768,g=>{
     const red='#b31a1f',teal='#066348',ink='#122948',gold='#ecb44c';
     function disc(x,y,r,c){
       g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()
     }
     function line(x,y,u,v,c,n=2){
       g.strokeStyle=c;g.lineWidth=n;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
     }
     function shape(x,y,w,h,c,r=3){
       g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
     }
     function word(text,x,y,h,c){
       g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';
       g.font='900 '+h+'px "KaiTi","Microsoft YaHei",sans-serif';g.fillText(text,x,y)
     }
     // Dots and bamboo have different traditional layouts. Coordinates are
     // measured on one 128 × 192 face inside the shared inlay texture.
     function ring(x,y,r,color){
       for(const [f,c] of [[1,color],[.75,'#fffbe8'],[.59,color],[.29,'#fffbe8'],[.14,color]])disc(x,y,r*f,c)
     }
     function coins(n){
       const pair=(y,c,r=19,half=23)=>{for(const side of [-1,1])ring(64+side*half,y,r,c)};
       if(n===1){
         for(const [r,c] of [[55,ink],[50,'#fffbec'],[46,ink],[41,'#fffbe8'],[38,teal],[33,'#fffbec'],[28,red],[24,'#fffbec']])disc(64,96,r,c);
         for(let a=0;a<8;a++)ring(64+sin(a*PI/4)*16,96+cos(a*PI/4)*16,6.6,red);
         ring(64,96,10,red)
       }else if(n===2){
         ring(64,55,27,ink);ring(64,137,27,teal)
       }else if(n===3){
         ring(33,44,21,ink);ring(64,96,21,red);ring(95,148,21,teal)
       }else if(n===4||n===5){
         for(const side of [-1,1]){
           ring(64+side*27,54,20,side<0?ink:teal);ring(64+side*27,138,20,side<0?teal:ink)
         }
         if(n===5)ring(64,96,20,red)
       }else if(n===6||n===7){
         if(n===6)pair(47,teal);
         else for(let i=-1;i<=1;i++)ring(64+i*34,57+i*17,17,teal);
         pair(113,red,18.5,20);pair(152,red,18.5,20)
       }else if(n===8){
         for(let j=0;j<4;j++)pair(39+38*j,ink,18,19)
       }else{
         for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)ring(64+i*35,45+j*51,16.4,[ink,red,teal][j])
       }
     }
     function bamboo(x,y,h,c=teal,angle=0){
       const w=h>58?17:14;
       g.save();g.translate(x,y);g.rotate(angle);
       shape(-w*.42,-h/2,w*.84,h,c,4);
       for(const a of [-1,0,1])shape(-w*.56,a*(h*.41)-3,w*1.12,6,c,2);
       for(const a of [-1,1])line(-w*.11,a*h*.075,-w*.11,a*h*.34,'#f6efcb',2.5);
       g.restore()
     }
     function sticks(n){
       if(n===1){
         // Crested finch on a branch.
         line(18,107,106,85,teal,7);line(32,104,23,86,teal,5);
         for(const x of [51,67])line(x,83,x+4,100,ink,5);
         line(61,78,78,165,red,12);line(55,80,60,147,ink,9);
         disc(58,69,29,teal);disc(62,67,24,'#f8edbc');
         disc(56,45,19,ink);disc(54,43,13,'#f8edbc');disc(49,40,5,ink);
         line(39,43,21,48,red,7);line(57,28,84,22,red,7);
         for(let i=0;i<3;i++)line(61+i*7,63-i*3,83+i*6,85-i*5,i===1?teal:ink,7)
       }else if(n===2){
         bamboo(64,56,67);bamboo(64,136,67)
       }else if(n===3){
         bamboo(64,56,68);bamboo(34,136,68);bamboo(94,136,68)
       }else if(n===4||n===5||n===6){
         for(const y of [56,136])for(const side of [-1,1])bamboo(64+side*(n===6?34:29),y,65);
         if(n===5)bamboo(64,96,65,red);
         if(n===6)for(const y of [56,136])bamboo(64,y,65)
       }else if(n===7||n===9){
         if(n===7)bamboo(64,43,46,red);
         for(const y of n===7?[96,149]:[43,96,149])for(let i=-1;i<=1;i++)bamboo(64+34*i,y,45,n===9&&!i?red:teal)
       }else{
         for(const side of [-1,1])for(const row of [-1,1]){
           bamboo(64+side*34,96+row*40,62);
           bamboo(64+side*17,96+row*29,48,teal,side*row*.77)
         }
       }
     }
     for(let k=0;k<32;k++){
       g.save();g.translate(k%8*128,floor(k/8)*192);
       const n=k%9+1;
       g.fillStyle=k<27?'#fff9e5':['#055349','#f8f2dc','#098076','#ddd5b9','#f9d171'][k-27];g.fillRect(0,0,128,192);
       if(k===27){
         shape(5,6,118,180,'#147567',8);shape(10,11,108,170,'#0b625d');
         for(let i=12;i<181;i+=13)for(let j=14;j<114;j+=16){
           const x=j+(i%2)*6;line(x,i,x+5,i+5,'#287c6e')
         }
         g.translate(64,96);g.rotate(PI/4);shape(-24,-24,48,48,gold);shape(-17,-17,34,34,teal);shape(-8,-8,16,16,'#ffeab1')
       }else if(k<9){
         word('一二三四五六七八九'[k],64,45,81,ink);word('萬',64,133,87,red)
       }else if(k<18)coins(n);
       else if(k<27)sticks(n);
       g.restore()
     }
   })
 }
 function solid(t){
   const vertices=[],uv=[];
   const w=.030,h=.041,d=.0205;
   function level(z,inset){
     const x=w-inset,y=h-inset,b=.0038-inset*.35;
     return [[-x+b,-y],[x-b,-y],[x,-y+b],[x,y-b],[x-b,y],[-x+b,y],[-x,y-b],[-x,-y+b]].map(([a,b])=>[a,b,z])
   }
   const rings=[level(-d,.002),level(-d+.002,0),level(-d+.009,0),level(d-.0025,0),level(d,.002)];
   function push(k,p){
     vertices.push(...p);
     uv.push((k%8+.5+(k<28?p[0]*.47/w:0))/8,1-(floor(k/8)+.5-(k<28?p[1]*.46/h:0))/4)
   }
   for(let j=0;j<8;j++){
     const n=(j+1)%8;
     push(t,[0,0,d]);push(t,rings[4][j]);push(t,rings[4][n]);
     push(27,[0,0,-d]);push(27,rings[0][n]);push(27,rings[0][j]);
     for(let i=0;i<4;i++){
       const a=rings[i],b=rings[i+1];
       for(const p of [a[j],a[n],b[n],a[j],b[n],b[j]])push(i<2?29:i===2?28:30,p)
     }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(new Float32Array(vertices),3));
   geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
   geo.computeVertexNormals();return geo
 }
 function felt(){
   return paint(768,768,g=>{
     let grad=g.createRadialGradient(374,326,6,380,370,573);
     grad.addColorStop(0,'#24745d');grad.addColorStop(.73,'#145942');grad.addColorStop(.99,'#093228');
     g.fillStyle=grad;g.fillRect(0,0,768,768);
     const a=g.getImageData(0,0,768,768);
     let n=773;
     for(let i=0;i<a.data.length;i+=4){
       n=(Math.imul(n,1664525)+1013904223)>>>0;
       const rand=(n>>>28)-8;
       for(let j=i;j<i+3;j++)a.data[j]+=rand
     }
     g.putImageData(a,0,0);g.strokeStyle='#75b99675';g.lineWidth=1.5;g.translate(384,384);
     for(let r of [370,365,300])g.strokeRect(-r,-r,2*r,2*r);
     g.strokeStyle='#d7c48588';
     for(let i=0;i<4;i++){
       g.rotate(HPI);g.strokeRect(-279,-279,21,21);g.strokeRect(-272,-272,36,36);
       g.beginPath();g.moveTo(-275,-213);g.lineTo(-275,-254);g.lineTo(-253,-254);g.lineTo(-253,-275);g.lineTo(-211,-275);g.stroke()
     }
     for(const r of [38,42,46]){g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()}
     g.rotate(PI/4);g.strokeRect(-19,-19,38,38);g.strokeRect(-11,-11,22,22)
   })
 }
 function cloud(){
    return paint(128,128,g=>{
      const grad=g.createRadialGradient(64,64,6,64,64,64);
      grad.addColorStop(0,'#000b');grad.addColorStop(.53,'#0007');grad.addColorStop(1,'#0000');
      g.fillStyle=grad;g.fillRect(0,0,128,128)
    })
 }
 function create(o){
   const world=new T.Scene(),eye=new T.PerspectiveCamera(42,W/H,.018,30);
   const mesh=(geo,mat)=>{
     const t=new T.Mesh(geo,mat);world.add(t);return t
   };
   const atlas=tileSheet(),mat=new T.MeshStandardMaterial({map:atlas,roughness:.46});
   const faces=Array.from({length:27},(_,t)=>solid(t));
   const pieces=Array.from({length:108},(_,i)=>{
     const obj=mesh(faces[B.type(i)],mat);
     obj.visible=false;
     return {i,obj,from:null,to:null,delay:0,duration:0,age:0,y0:0,lift:0,glow:0}
   });
   const boxes=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.74}),460);
   const haze=cloud(),spots=new T.InstancedMesh(new T.PlaneGeometry(1,1),
     new T.MeshBasicMaterial({map:haze,transparent:true,depthWrite:false}),132);
   boxes.frustumCulled=spots.frustumCulled=false;world.add(boxes,spots);
   world.add(new T.HemisphereLight(0xfffaf1,0xa5bccd,1.78));
   const light=new T.DirectionalLight(0xfff0d2,2.05);light.position.set(-2.3,4.3,2.25);world.add(light);
   const fill=new T.DirectionalLight(0xbfe6ff,.73);fill.position.set(2,3,-4);world.add(fill);
   const rug=felt(),floor=mesh(new T.PlaneGeometry(1.171,1.171),new T.MeshStandardMaterial({map:rug,roughness:1}));
   floor.position.y=rest;floor.rotation.x=-HPI;
   const home=o.streetScene?.a??round(atan2(player.x-o.x,player.z-o.z)/HPI)*HPI;
   const back=document.createElement('canvas'),bg=new T.CanvasTexture(back);bg.colorSpace='srgb';
   const mat4=M(),color=new T.Color();
   const rot=(a,x,z)=>[x*cos(a)+z*sin(a),z*cos(a)-x*sin(a)];
   let angle=0,clock=0,lastView='',serial=-1,hot=-1;
   const heads=[0,0,0,0],points=[],arms=[0,0,0,0];
   function box(x,y,z,w,h,d,c,rx=0,rz=0,a=0){
     const [X,Z]=rot(angle,x,z),k=boxes.count++;
     boxes.setMatrixAt(k,trs(mat4,X,y,Z,w,h,d,angle+a,rx,rz));boxes.setColorAt(k,color.setHex(c))
   }
   function contact(x,y,z,w,d,a=0){
      spots.setMatrixAt(spots.count++,trs(mat4,x,y,z,w,d,1,a,-HPI))
   }
   function table(){
     const wood=0x71392a,leg=0x42211c,brass=0xe3ae56;
     angle=0;
     contact(0,.002,0,2.5,2.5);
     box(0,.725,0,1.331,.142,1.331,leg);
     for(let i=0;i<4;i++){
       angle=i*HPI;
       box(.534,.346,.534,.11,.69,.11,wood);
       box(.534,.065,.534,.12,.077,.12,brass);
       box(.534,.588,.534,.123,.034,.123,brass);
       box(0,.573,.535,1.11,.113,.08,leg);
       box(.047,.762,.632,1.27,.144,.098,wood);
       box(.047,.831,.631,1.26,.012,.084,0x8d4931);
       box(0,.699,.682,1.31,.018,.005,brass);
       box(0,.84,.603,1.206,.011,.012,brass);
       for(let s of [-1,1]){
         box(s*.594,.84,.594,.036,.01,.036,brass,0,0,PI/4);
         box(s*.594,.846,.594,.016,.005,.016,0x254135,0,0,PI/4)
       }
       box(0,.84,.641,.064,.009,.018,leg);
       for(let j of [-1,0,1])box(.018*j,.846,.641,.01,.005,.01,brass,0,0,PI/4)
     }
   }
   const visitors=BModel.geometry().map(g=>{
     const m=new T.InstancedMesh(g,boxes.material,512);
     m.count=0;m.frustumCulled=false;world.add(m);return m
   });
   const guestArt=BModel.render((i,m,c)=>{
     const b=visitors[i],k=b.count++;
     b.setMatrixAt(k,m);b.setColorAt(k,color.setHex(c))
   });
   const tableLooks=[0,1,2,3].map(i=>{
     const spec=WardrobeB.generate('teahouse:'+i,1);
     return BModel.style({...spec,top:[0,2,4,1][i],glasses:i===1?1:0,hair:[0,3,2,5][i],coat:[0,7,2,11][i]})
   });
   function guestLook(i,p){
     if(!i)return People.of(player);
     if(o.streetScene)return People.of(o.streetScene.people[3-i]);
     if(Online.active&&p?.name&&!p.bot)for(const user of Online.peers.values()){
       if(user.name===p.name)return People.of({...People.profile(user.look,user.avatar),outfit:user.outfit})
     }
     return tableLooks[i]
   }
   function guest(i,u,s,dt){
     angle=i*HPI;
     const show=clamp((clock-i*.043)*3);
     const z=.948+(1-show)**2*.31,y=show?.49+.063*sin(show*PI):.49;
     const [xx,zz]=rot(angle,0,z);contact(xx,.002,zz,.91,.78);
     box(0,.45,z,.424,.066,.37,0x5b3025);
     box(0,.484,z,.4,.024,.347,0x935831);
     for(const j of [-1,1])for(const k of [-1,1])box(j*.151,.209,z+k*.128,.052,.418,.055,0x532e21);
     if(!show||i===0&&u>.67)return;
     const style=guestLook(i,s?.ps?.[i]);
     const active=!!s&&s.turn===i&&!s.ps[i].win;
     heads[i]=damp(heads[i],active?1:0,6,dt);
     const nod=.007*sin(clock*2.94+i*2.31)+heads[i]*.008;
     const lean=arms[i]*.072+.024*heads[i];
     const belt=BModel.origin(xx*1000,(y+.213+nod)*1000,zz*1000,angle+PI,0,.781);
     const chest=BModel.frame(belt,0,0,lean*500,.09+lean*1.25,0,-arms[i]*.124);
     const face=BModel.frame(chest,0,695,0,.174+heads[i]*.086,nod*2,.097*sin(clock+i));
     guestArt.torso(style,chest,belt,0,true);
     if(style.bag)guestArt.backpack(style,chest);
     guestArt.head(style,face,clock,{offset:i*1.172,expression:s?.ps[i].win?'smile':''});
     for(const q of [-1,1]){
       const f=q>0?arms[i]:0;
       const ankle=V(.14*q,-.776,.289);
       guestArt.leg(style,belt,q,V(.131*q,-.142,0),V(.14*q,-.179,.294),ankle,BModel.frame(belt,.14*q*1000,-776,289));
       guestArt.arm(style,belt,q,V(q*.342,.358,.044+lean),V(q*.356,.114+.131*f,.184+lean),
         V(q*(.274-.14*f),.217+.093*f,.475+.196*f+lean))
     }
   }
   function lay(s){
     const first=serial<0,evt=s.events.at(-1),toMove=s.events[0];
     if(evt?.who!=null)arms[evt.who]=1;
     const faceOpen=s.phase==='end';
     function place(id,who,area,x,y,z,pitch,scale=1,delay=0){
       const a=who*HPI,[X,Z]=rot(a,x,z),p=pieces[id];
       const next={x:X,y,z:Z,a,pitch,scale,area,who};
       if(!p.to){
         p.obj.visible=true;p.from={...next,y:.852,x:0,z:0,pitch:HPI,scale:.57};
       }else{
         p.from=p.to;
         if(['x','y','z','pitch','a','scale'].every(k=>p.from[k]===next[k])){p.to=next;return}
       }
       p.to=next;p.delay=delay;p.age=0;
       const flight=p.from.area!==area||p.from.who!==who;
       p.duration=first?.47:flight?.325:.172;p.y0=flight?(area==='river'?.19:.146):.012;
       if(area==='river')p.y0=.178
     }
     // Tile walls are consumed from the exposed end with no disappearing tiles.
     s.wall.forEach((id,j)=>{
       const k=Math.floor((j%14)/2);
       place(id,Math.floor(j/14),'stack',(k-3)*.051,rest+.017+.034*(j%2),.319,HPI,.815,first?.021*k:0)
     });
     for(const [i,p] of s.ps.entries()){
       const open=!!p.win||faceOpen;
       p.hand.forEach((id,j)=>{
          const last=id===s.drawn&&s.phase==='turn'&&s.turn===i;
          const x=(j-(p.hand.length-1)*.5)*(i?.064:.068)+(last?.025:0);
          place(id,i,'hand',x,rest+(open?.024:i?.044:.055),i?.49:.517,open?-HPI:i?-.06:-.707,i?1:1.067,first?.036*j:
              toMove?.name==='打出'?.136:0)
       });
       p.river.forEach((id,j)=>{
         const newest=id===s.last?.id&&s.phase==='reply';
         const n=j%18;
         place(id,i,'river',(n%6)*.046-.176,.819+Math.floor(j/18)*.032,.104+.067*Math.floor(n/6),-HPI,.745)
       });
       let x=.513;
       for(const m of p.melds){
         m.tiles.forEach((id,j)=>{
            const down=m.kind==='暗杠'&&!open&&(j===0||j===3);
            place(id,i,'meld',x,rest+.018,.412,down?HPI:-HPI,.83);x-=.052
         });x-=.018
       }
     }
     serial=s.serial
   }
   function drawPieces(dt,s,chosen){
     if(serial!==s.serial)lay(s);
     points.length=0;
     for(const p of pieces){
       p.age+=dt;
       const a=p.from,b=p.to,id=p.i;
       const f=clamp((p.age-p.delay)/p.duration),v=f*f*(3-2*f);
       const hand=b.area==='hand'&&b.who===0;
       const rise=hand&&(chosen.includes(id)||hot===id);
       const pending=b.area==='river'&&s.last?.id===id&&s.phase==='reply';
       p.lift=damp(p.lift,rise?.039:pending?.021:0,23,dt);
       const x=mix(a.x,b.x,v),z=mix(a.z,b.z,v)-p.lift*.65;
       const y=mix(a.y,b.y,v)+4*f*(1-f)*p.y0+p.lift;
       const size=mix(a.scale,b.scale,v);
       p.obj.position.set(x,y,z);
       p.obj.rotation.set(mix(a.pitch,b.pitch,v),a.a+ang(a.a,b.a)*v,p.y0*.74*sin(f*PI),'YXZ');
       p.obj.scale.setScalar(size);
       if(b.area!=='stack'||y<.835)contact(x,rest+.001,z,.094*size,.121*size,b.a);
       if(hand){
         const screen=p.obj.position.clone().project(eye);
         points.push({id,x:(1+screen.x)*W/2,y:(1-screen.y)*H/2});
         if(chosen.includes(id)||hot===id){
           angle=0;box(x,rest+.006,z+.032,.063,.008,.018,chosen.includes(id)?0xffb128:0x63efe4)
         }
       }
       if(pending){
         angle=b.a;
         const [xx,zz]=rot(-angle,x,z);
         box(xx,y+.044+.008*sin(clock*9),zz,.02,.02,.02,0xffb408,.78,clock*3)
       }
     }
   }
   function gameCamera(){
     const [x,z]=rot(home,eye.position.x,eye.position.z);
     const [a,b]=rot(home,eye.userData.lookX,eye.userData.lookZ);
     camera.position.set(o.x+x,o.y-.42+eye.position.y,o.z+z);
     camera.fov=eye.fov;camera.aspect=eye.aspect;
     camera.lookAt(o.x+a,o.y-.42+eye.userData.lookY,o.z+b);camera.updateProjectionMatrix();camera.updateMatrixWorld()
   }
   function paintView(dt,s,chosen,entry){
     clock+=dt;
     const u=clamp((entry-.68)/.95),v=u*u*(3-2*u),scale=max(1,1.31*H/W);
     const pos=mix(.71,0,v);
     eye.position.set(sin(pos)*mix(2.82,1.15,v)*scale,.82+(mix(1.85,1.41,v))*scale,cos(pos)*mix(2.82,1.15,v)*scale);
     const target=mix(.72,.86,v),z=.034+v*.071;
     eye.aspect=W/H;eye.fov=mix(49,41,v);eye.lookAt(0,target,z);
     eye.userData.lookX=0;eye.userData.lookY=target;eye.userData.lookZ=z;
     eye.updateProjectionMatrix();eye.updateMatrixWorld();
     const key=[W,H,canvas.width,canvas.height,v].join('/');
     const refresh=key!==lastView;
     if(refresh){
       // Keep the bridge, courtyard or interior where the player sat down.
       // Only cache once the camera settles. The table remains true 3D.
       world.background=null;display(.001);
       if(v===0||v===1){
         back.width=canvas.width;back.height=canvas.height;
         back.getContext('2d').drawImage(canvas,0,0);bg.needsUpdate=true;
         world.background=bg
       }
       lastView=key
     }
     for(const g of visitors)g.count=0;
     boxes.count=0;spots.count=0;table();
     for(let i=0;i<4;i++){
       arms[i]=max(0,arms[i]-dt*2.5);guest(i,v,s,dt)
     }
     for(const g of visitors)if(g.count){
       g.instanceMatrix.needsUpdate=true;g.instanceColor.needsUpdate=true
     }
     drawPieces(dt,s,chosen);
     boxes.instanceMatrix.needsUpdate=true;boxes.instanceColor.needsUpdate=true;
     spots.instanceMatrix.needsUpdate=true;
     renderer.info.reset();renderer.clearDepth();renderer.render(world,eye)
   }
   function hit(x,y){
     let best=null,d=Infinity;
     if(points.length<1)return null;
     const gap=points.length<2?min(W,H)*.082:Math.min(...points.slice(1).map((p,j)=>abs(p.x-points[j].x)));
     for(const p of points)if(abs(x-p.x)<max(9,.54*gap)&&abs(y-p.y)<max(19,.86*gap)){
        const next=hypot(x-p.x,(y-p.y)*.46);
        if(next<d){best=p.id;d=next}
     }
     return best
   }
   function dispose(){
     for(const g of visitors){g.geometry.dispose();g.dispose()}
     for(const geom of [...faces,floor.geometry,boxes.geometry,spots.geometry])geom.dispose();
     for(const m of [mat,haze,rug,atlas,bg,floor.material,boxes.material,spots.material,boxes,spots])m.dispose();
     world.background=null;world.clear();back.width=back.height=1
   }
   return {paintView,hit,gameCamera,dispose,points,hover:id=>{hot=id},reset(){clock=0;serial=-1;lastView='';for(const p of pieces){p.to=null;p.lift=0}},
      info:()=>({tiles:pieces.filter(p=>p.obj.visible).length,actors:heads.length,boxes:boxes.count+visitors.reduce((sum,g)=>sum+g.count,0),age:clock,
        moving:pieces.filter(p=>p.age<p.duration+p.delay).length})}
 }
 return {create}
})();
