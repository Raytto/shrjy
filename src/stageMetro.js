// A separate metric scene for the underground part of the journey.
// The city owns passenger positions, timetables, collision and navigation.
const MetroArt=(()=>{
 let kit;
 function build(){
   const S=new T.Scene(),backup=new T.PerspectiveCamera(),assets=new Set(),units=[];
   const keep=x=>(assets.add(x),x),geo={box:keep(new T.BoxGeometry(1,1,1)),tube:keep(new T.CylinderGeometry(.5,.5,1,10)),panel:keep(new T.PlaneGeometry(1,1))};
   const light=keep(new T.MeshBasicMaterial()),glass=keep(new T.MeshBasicMaterial({transparent:true,opacity:.152,depthWrite:false,side:T.DoubleSide})),mist=keep(new T.MeshBasicMaterial({transparent:true,opacity:.062,depthWrite:false,side:T.DoubleSide}));
   // Reduced-resolution polished floor, isolated from the city's reflection buffers.
   const floorCam=new T.PerspectiveCamera(),floorRT=keep(new T.WebGLRenderTarget(288,288));
   const floorUniforms={bounce:{value:null},dimensions:{value:new T.Vector3(1,1,0)},pass:{value:0}};
   const matt=keep(new T.ShaderMaterial({uniforms:floorUniforms,
     vertexShader:`
       varying vec3 N,P,C;
       void main(){
         vec4 pp=modelMatrix*instanceMatrix*vec4(position,1.);
         P=pp.xyz;N=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);C=instanceColor;
         gl_Position=projectionMatrix*viewMatrix*pp;
       }`,
     fragmentShader:`
       varying vec3 N,P,C;
       uniform sampler2D bounce;
       uniform vec3 dimensions;
       uniform float pass;
       void main(){
         if(pass>.5&&P.y<.048)discard;
         vec3 n=normalize(N),eye=normalize(cameraPosition-P);
         float pool=.5+.5*cos(.785398*P.z);
         float k=.793+.169*max(0.,n.y)+.093*abs(n.x)+.047*max(0.,-n.z)+.066*pool;
         k+=.034*max(0.,n.x)+.055*smoothstep(1.1,3.3,P.y);
         k-=.185*(1.-smoothstep(.0,.27,abs(P.y)))*(1.-abs(n.y));
         vec3 c=C*k;
         if(abs(P.y)<.02&&n.y>.98){
           vec2 tile=P.xz*vec2(1.25,.8333333);
           vec2 f=abs(fract(tile)-.5);
           float l=max(f.x,f.y);
           float grain=fract(sin(dot(floor(P.xz*187.),vec2(16.7,41.83)))*19683.1);
           c+=.019*(grain-.5)+.017*mod(floor(tile.x)+floor(tile.y),2.);
           c*=1.-.17*smoothstep(.492,.499,l)/(1.+.14*distance(cameraPosition,P));
           vec3 r=reflect(-eye,n);
           vec2 q=P.xz+r.xz*(4.54/max(.02,r.y));
           float u=abs(abs(q.x)-3.65),m=abs(abs(q.x)-1.36);
           float shine=exp(-min(u,m)*4.1)*(.64+.36*cos(.785*q.y));
           c+=vec3(.165,.178,.186)*shine+.029*(1.-eye.y);
           if(pass<.5){
             vec2 uv=gl_FragCoord.xy/dimensions.xy;
             float wobble=(grain-.5)*.015;
             vec2 st=vec2(uv.x+wobble*.4,1.-uv.y+wobble);
             vec3 sheen=texture2D(bounce,st).rgb;
             float alpha=(.081+.141*pow(1.-max(eye.y,0.),1.7));
             if(abs(P.x)>5.)alpha*=.54;
             c=mix(c,sheen,alpha);
           }
           vec2 p=vec2(abs(abs(P.x)-2.36),abs(mod(P.z,8.)-4.));
           c*=.69+.31*smoothstep(.28,1.05,length(p));
           c*=1.-.09*smoothstep(3.9,5.,abs(P.x));
         }
         float haze=smoothstep(8.,100.,distance(cameraPosition,P));
         gl_FragColor=vec4(mix(c,vec3(.14,.21,.27),haze*.61),1.);
       }`
   }));
   const m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),k=new T.Vector3(),e=new T.Euler(),col=new T.Color();
   const xyz=(x,y,z,w,h,d,yaw=0,tilt=0,roll=0)=>m.compose(v.set(x,y,z),q.setFromEuler(e.set(tilt,yaw,roll,'YXZ')),k.set(w,h,d));
   function tint(c,mat){return mat===matt?col.setRGB(((c>>16)&255)/255,((c>>8)&255)/255,(c&255)/255):col.setHex(c)}
   function batch(parent=S){
     const root=new T.Scene(),list=new Map();parent.add(root);
     function put(shape,mat,color,x,y,z,w,h,d,a=0,b=0,c=0){
       const id=shape+'-'+mat.id;
       if(!list.has(id))list.set(id,{shape,mat,items:[]});
       list.get(id).items.push([xyz(x,y,z,w,h,d,a,b,c).clone(),color])
     }
     const box=(x,y,z,w,h,d,c,a=0,b=0,r=0,mat=matt)=>put('box',mat,c,x,y,z,w,h,d,a,b,r);
     const bar=(x,y,z,w,h,c,a=0,b=0)=>put('tube',matt,c,x,y,z,w,h,w,0,a,b);
     const lit=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,0,0,0,light);
     const pane=(x,y,z,w,h,a,c=0x67b0cc,mat=glass)=>put('panel',mat,c,x,y,z,w,h,1,a);
     const placard=(id,x,y,z,w,h,a=0)=>put('panel',signs[id].mat,0xffffff,x,y,z,w,h,1,a);
     function finish(){
       for(let row of list.values()){
         const mesh=keep(new T.InstancedMesh(geo[row.shape],row.mat,row.items.length));
         let i=0;
         for(const [mx,c] of row.items){mesh.setMatrixAt(i,mx);mesh.setColorAt(i++,tint(c,row.mat))}
         mesh.frustumCulled=false;root.add(mesh)
       }
       list.clear();return root
     }
     return {root,box,bar,lit,placard,pane,finish}
   }
   const signs={},blue=0x006bb5,ice=0x19b5ea,navy=0x14345b,ink=0x132737,white=0xecf2f3,steel=0xa4bdc6,silver=0xc7d8dd,yellow=0xffc336;
   const sides=[-1,1],doors=[-24,-16,-8,0,8,16,24],columns=[-20,-12,-4,4,12,20];
   function label(id,W,H){
      const node=document.createElement('canvas');node.width=W;node.height=H;
      const g=node.getContext('2d'),tex=keep(new T.CanvasTexture(node));
      tex.colorSpace='srgb';tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
      const mat=keep(new T.MeshBasicMaterial({map:tex,toneMapped:false}));
      signs[id]={g,tex,mat,W,H};
   }
   for(let id of ['station','exit','go1','go-1','line1','line-1','front1','front-1','welcome'])label(id,1024,192);
   for(let d of sides)label('monitor'+d,768,384);
   label('name',256,768);label('city',768,512);label('note',512,96);label('tag',384,182);
   const bl='#006ab7',sky='#21c1f4',dk='#0a1c2b',yl='#ffd74a',wh='#ffffff';
   function board(id,bg){
     const {g,tex,W,H}=signs[id];tex.needsUpdate=true;
     const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
     const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
     const text=(str,x,y,size,col=wh,max=W-10,align='center')=>{
       g.font='bold '+size+'px "Microsoft YaHei UI","Microsoft YaHei",sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.fillText(str,x,y,max)
     };
     rect(0,0,W,H,bg);return {g,rect,dot,text}
   }
   let memo='';
   function paint(s){
      let names=s.names?.length?s.names:['孵化园','天府三街','华府大道'],i=Math.max(0,Math.min(names.length-1,s.i|0)),name=String(names[i]);
      const key=names.join('|')+':'+i;if(key===memo)return;memo=key;
      let {rect,dot,text}=board('station',wh);
      rect(0,146,1024,46,bl);rect(0,0,20,138,bl);
      text(name,512,76,96,dk,888);text('CHENGDU METRO    /    LINE  1',512,169,29,wh);
      ({rect,dot,text}=board('name',bl));rect(0,0,256,16,sky);dot(128,96,65,wh);text('1',128,94,105,bl);
      const chars=[...name],size=Math.min(108,455/chars.length);
      chars.forEach((c,j)=>text(c,128,426+(j-(chars.length-1)/2)*size*1.11,size,wh,214));
      rect(30,677,196,3,sky);text('成都地铁',128,716,35,wh,202);
      ({rect,dot,text}=board('exit',dk));rect(0,0,1024,10,yl);
      text('↑',93,99,144,yl);text('出 口',331,90,100,yl,285);text('EXIT',598,95,59,yl);rect(736,35,3,117,'#536573');text('A   B',886,95,57,wh);
      ({rect,dot,text}=board('welcome',dk));rect(0,0,1024,11,sky);dot(99,99,71,bl);text('1',99,94,109);
      text(name,563,79,83,wh,690);text('CHENGDU METRO    •    LINE 1',563,150,32,'#c9f5ff',640);text('↓',949,86,101,yl,100);
      ({rect,dot,text}=board('note','#f1eabf'));text('请留意站台空隙   MIND THE GAP',256,49,41,dk,496);
      ({rect,dot,text}=board('tag',bl));text('成都地铁',192,62,66);text('CHENGDU METRO',192,133,32);
      for(let dir of sides){
        const term=String(dir>0?names.at(-1):names[0]),next=names[i+dir];
        ({rect,dot,text}=board('go'+dir,dk));
        rect(0,0,1024,12,bl);dot(93,101,70,bl);text('1',93,97,108);
        text('往 '+term,207,82,75,wh,647,'left');text(next?'下一站  '+next:'终点站',210,151,33,'#a6dffa',632,'left');
        text('→',921,91,117,wh,160);
        ({rect,dot,text}=board('front'+dir,'#051627'));text('1   '+term,512,96,126,'#ffd862',973);
        ({rect,dot,text}=board('line'+dir,wh));rect(0,0,1024,52,bl);
        text('1 号线    LINE 1',26,27,29,wh,338,'left');text('开往  '+term,994,27,29,wh,430,'right');
        const gap=925/Math.max(1,names.length-1);rect(49,94,925,11,bl);
        names.forEach((n,j)=>{const x=49+(dir>0?j:names.length-1-j)*gap;
          dot(x,100,20,j===i?'#ec583b':bl);dot(x,100,10,wh);text(n,x,153,30,j===i?'#db432e':dk,gap*.93)
        })
      }
      const art=board('city','#12478c'),g=art.g;
      let grad=g.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#062f65');grad.addColorStop(.6,'#2e98cf');grad.addColorStop(1,'#afdedd');art.rect(0,0,768,512,grad);
      art.dot(596,192,75,'#ffda80');
      for(let j=0;j<3;j++){g.fillStyle=['#86c4d5','#407cab','#174e81'][j];g.beginPath();g.moveTo(0,512);
        for(let x=0;x<=768;x+=24)g.lineTo(x,267+j*55+Math.sin(x*.023+j)*26+Math.cos(x*.014-j)*34);
        g.lineTo(768,512);g.fill()}
      for(let j=0;j<27;j++){let h=22+(j*47)%89;art.rect(j*30,512-h,23,h,'#0c345c');for(let k=0;k<h-6;k+=17)art.rect(j*30+4,512-h+k+4,12,4,'#ffdb87')}
      art.text('雪 山 下 的 公 园 城 市',45,64,45,wh,665,'left');art.text('CHENGDU    /    01',45,123,27,'#a4e5fc',340,'left')
   }
   const states={};
   function screens(s){
     for(let dir of sides){
       const train=s.trains?.find(r=>r.dir===dir),z=train?train.z*dir:320;
       const status=abs(z)<.41&&train?.open>.64?'请先下后上':z>200?'等候列车':abs(z)<.41?'站台候车':z<0?'列车进站':'列车驶离';
       if(states[dir]===memo+status)continue;
       states[dir]=memo+status;
       const terminal=(dir===1?s.names?.at(-1):s.names?.[0])||'1 号线',next=s.names?.[s.i+dir];
       const {g,dot,text,rect}=board('monitor'+dir,'#071724');
       rect(0,0,768,64,'#003d73');text('成都地铁    CHENGDU METRO',22,33,29,wh,490,'left');
       text('LINE  1',736,33,26,'#8fe5ff',199,'right');
       dot(85,156,55,bl);text('1',85,151,84);text('往 '+terminal,172,154,64,wh,557,'left');
       rect(35,235,698,3,'#507485');
       text(status,35,297,48,status==='请先下后上'?'#60ffd5':yl,380,'left');
       text(next?'下一站  '+next:'终点站',729,296,30,'#b1e4f9',329,'right');
       rect(0,353,768,31,bl);for(let j=0;j<10;j++)rect(j*80,359,49,5,sky)
     }
   }
   const station=batch(),{box:B,bar:O,lit:L,placard:P,pane:G}=station;
   const gateSides=[];
   B(0,-.456,0,10,.91,66,0xbdc8cf);
   B(0,5.6,0,19,.2,68,0x223442);
   B(0,5.23,0,1.49,.13,66,0xaabcc8);
   for(let z=-32;z<=32;z+=.55){
     B(0,5.29,z,10.72,.31,.148,0xc6d4da);
     B(0,5.12,z,10.72,.057,.151,0xe3e8e4)
   }
   for(let z=-31;z<=31;z+=4){
     B(0,5.06,z,1.33,.18,.07,0x253746);
     for(let x of [-.39,-.26,-.13,0,.13,.26,.39])B(x,5.05,z+1.76,.057,.078,2.41,0x1b3547)
   }
   for(let d of sides){
     for(let x of [1.36,3.65]){
       B(d*x,5.09,0,.54,.29,66,0x365468);
       B(d*x,4.926,0,.48,.067,66,silver);
       for(let z=-30;z<=30;z+=4){
         L(d*x,4.876,z,.364,.047,3.86,0xe7fbff);
         L(d*x,4.862,z,.241,.071,3.78,0xffffff)
       }
     }
     B(d*4.66,4.74,0,.69,.47,66,white);B(d*4.36,4.48,0,.048,.1,66,blue);
     L(d*4.43,4.414,0,.15,.052,66,0x91edff);
     B(d*4.81,3.83,0,.4,1.19,66,0xb6c4c9);
     B(d*4.6,3.81,0,.04,.571,66,0xe8f2f1);
     B(d*4.6,4.2,0,.052,.146,66,blue);
     B(d*4.6,3.36,0,.052,.115,66,navy);
     B(d*4.81,3.09,0,.304,.35,66,0x132634);
     L(d*4.581,3.24,0,.047,.042,66,0x81dfff);
     B(d*9.15,2.03,0,.25,6.94,67,0x536975);
     B(d*9,1.52,0,.092,2.67,65,0xd4e6e9);
     B(d*8.919,2.74,0,.054,.18,65,blue);
     B(d*8.917,.29,0,.054,.12,65,navy);
     B(d*6.79,-1.38,0,3.7,.36,69,0x293b47);
     for(let side of sides){
       B(d*6.6+side*.752,-.881,0,.122,.21,480,0x52626d);
       B(d*6.6+side*.752,-.765,0,.138,.044,480,steel);
       for(let j of [0,1,2])B(d*8.84,-.71+j*.122,0,.085,.062,478,j===1?0x9b622e:0x29394a)
     }
     for(let z=-80;z<=80;z+=.9)B(d*6.6,-1.104,z,2.52,.198,.224,0x404856);
     for(let end of sides){
       const z=end*136;
       B(d*8.77,1.3,z,.27,5.85,206,0x1d3341);
       B(d*4.49,1.22,z,.46,6.44,206,0x162837);
       B(d*6.64,3.96,z,4.63,.27,206,0x1c2d39);
       B(d*6.64,-1.31,z,4.63,.27,206,0x17252d);
       for(let j=33;j<236;j+=4){
         B(d*8.57,1.22,end*j,.164,5.45,.242,0x31444e);
         B(d*4.77,1.22,end*j,.11,5.45,.242,0x2c424d);
         B(d*6.64,3.71,end*j,4.22,.19,.242,0x364751);
         L(d*8.46,1.47,end*j+1,.064,.127,.77,j%12===1?0x59aefa:0xeaffff);
         if(j%12===1)L(d*4.843,1.8,end*j,.082,.121,.54,0x76daff)
       }
     }
     // Tactile tiles, safety strips and queue arrows.
     B(d*4.98,-.057,0,.106,.128,66,0x434d51);
     B(d*4.74,.008,0,.126,.015,66,0xffbc35);
     B(d*4.233,.008,0,.342,.021,65.1,0xeeb544);
     for(let s of [-1,0,1])B(d*4.233+s*.091,.021,0,.038,.012,65.1,0xffd164);
     for(let z=-32;z<=32;z+=.635)B(d*4.233,.024,z,.34,.008,.016,0x997829);
     for(let z of columns){
       const x=d*2.36;
       B(x,2.524,z,.61,5.048,.61,white);
       B(x,.144,z,.66,.287,.66,0x344c60);B(x,.302,z,.659,.046,.659,steel);
       B(x,4.63,z,.758,.65,.758,navy);
       B(x,4.301,z,.75,.056,.75,ice);B(x,4.175,z,.64,.167,.64,blue);
       for(let y of [.9,3.56,3.97])B(x,y,z,.627,.026,.625,steel);
       for(let turn of [0,HPI,PI,-HPI])P('name',x+.313*sin(turn),2.31,z+.313*cos(turn),.528,1.883,turn);
       for(let side of sides)B(x+side*.289,2.24,z,.039,3.815,.621,0x8ca4b2);
       P('station',d*4.567,3.816,z,3.29,.616,-d*HPI);
       P('city',d*8.895,1.523,z,3.08,2.05,-d*HPI);
       B(d*4.849,1.453,z,.104,2.9,.231,0x293f4c);
       B(d*4.849,.363,z,.098,.656,5.467,0x6d8490);
       G(d*4.84,1.76,z,5.46,2.35,HPI,0x85bdd3,mist);
       B(d*4.847,2.82,z,.116,.181,5.42,steel);
       B(d*4.835,.693,z,.098,.132,5.52,blue);
       B(d*4.835,.773,z,.108,.044,5.52,ice);
       B(d*4.835,1.299,z,.075,.042,5.52,0xbddbe6)
     }
     for(let z of [-10.25,10.25]){
        const x=d*3.51;
        B(x,3.38,z,1.62,.849,.144,0x071826);
        B(x,3.809,z,1.61,.093,.162,0x243c4b);
        for(let u of sides){
          B(x+u*.462,4.283,z,.049,.935,.056,0x3b5566);
          P('monitor'+d,x,3.378,z+.077*u,1.547,.774,u<0?PI:0)
        }
     }
     for(let z of doors){
       const x=d*4.843,a=-d*HPI;
       P('go'+d,d*4.544,3.79,z,3.46,.648,a);
       P('station',d*8.882,1.61,z,3.72,.698,a);
       B(x,2.744,z,.147,.446,2.77,0x172938);
       B(x,2.455,z,.147,.137,2.78,steel);P('note',x-.091*d,2.74,z,1.69,.258,a);
       for(let e of sides){
         B(x,1.299,z+e*1.274,.144,2.57,.122,0x415867);
         B(x,1.299,z+e*1.343,.115,2.57,.077,0xa6bbc1);
         B(x,1.443,z+e*1.265,.154,.137,.115,yellow);
         const zz=z+e*1.28;
         B(d*3.62,.017,zz,.765,.014,.083,blue);
         for(let j of sides)B(d*3.855,.017,zz+j*.103,.309,.016,.081,blue,j*d*.71)
       }
       B(d*3.59,.017,z,.796,.018,.107,0x198575);
       for(let j of sides)B(d*3.27,.017,z+j*.111,.321,.016,.084,0x198575,-j*d*.73)
     }
     for(let end of sides){
       B(d*4.85,1.516,end*29.252,.092,2.876,7.5,0x607685);
       P('city',d*4.794,1.696,end*29.252,2.98,1.99,-d*HPI);
       B(d*4.782,3.022,end*29.25,.183,.093,7.5,steel)
     }
     const slide=[];
     for(let e of sides){
       const a=batch();
       for(let z of doors){
         const x=d*4.768,zz=z+e*.604;
         a.pane(x,1.334,zz,1.169,2.15,HPI,0x9ecadb,mist);
         a.box(x,.174,zz,.072,.349,1.205,0x607a89);
         a.box(x,.335,zz,.082,.084,1.205,blue);
         a.box(x,2.346,zz,.075,.085,1.205,0x304c5f);
         a.box(x,1.19,z+e*.025,.081,2.422,.042,0x2e424f);
         a.box(x,1.218,z+e*1.17,.08,2.411,.068,steel);
         a.box(x,1.154,zz,.052,.044,1.205,0xeeb134)
       }
       slide.push({root:a.finish(),e})
     }
     gateSides.push({dir:d,slide})
   }
   // North stair rises 2.85 m over seven metres. Stay clear of the centre aisle.
   B(0,1.414,-31.5,3.68,2.828,3.03,steel);
   for(let j=0;j<19;j++){
     const H=(j+1)*.15,z=-23-(j+.5)*7/19;
     B(0,H*.5,z,3.65,H,7/19+.003,0x98aab3);
     B(0,H+.007,z+.135,3.65,.016,.058,0xe9e6cb)
   }
   for(let d of sides){
      B(1.848*d,1.304,-26.5,.116,.82,7.58,silver,0,.387);
      B(1.848*d,2.438,-26.5,.097,.093,7.59,steel,0,.387);
      B(d*1.848,2.375,-26.5,.112,.031,7.56,0x71ddff,0,.387,0,light);
      for(let j=0;j<8;j++)O(d*1.848,.519+.4071*j,-23-j,.072,1.073,steel);
      B(1.848*d,3.24,-31.48,.121,.788,3.08,steel)
   }
   for(let z of [-33,33]){
     B(0,2.59,z,9.95,5.27,.121,0x7e99a8);
     if(z>0)P('city',0,2.15,32.916,5.14,3.43,PI)
   }
   for(let z of [-15,0,15]){
      for(let x of [-1.36,1.36])B(x,4.585,z,.053,1.05,.058,0x334a59);
      B(0,3.788,z,3.79,.83,.154,ink);
      P('welcome',0,3.786,z-.081,3.713,.717,PI);P('exit',0,3.786,z+.081,3.713,.717,0)
   }
   station.finish();
   function train(dir){
      const set=batch(),{box:B,bar:O,lit:L,placard:P,pane:G}=set,mid=dir*6.6;
      const near=mid-dir*1.467,far=mid+dir*1.467;
      B(mid,-.202,0,2.995,.404,55.73,0x7b9099);
      B(mid,-.44,0,2.733,.174,55.71,0x304659);
      B(mid,.006,0,2.821,.014,55.74,0x7d99ac);
      for(let j of [-1,1])B(mid+j*.834,.015,0,.037,.008,55.66,0xacbdc3);
      B(mid,2.774,0,2.98,.358,55.72,white);
      B(mid,2.975,0,2.6,.096,55.42,0x718ea0);
      for(let j of [-1,1]){
         const x=mid+j*.818;
         B(x,2.529,0,.48,.132,55.5,0xaec6d0);
         for(let z of doors){
           L(x,2.446,z,.389,.045,7.8,0xf8fdff);
           B(x-j*.38,2.569,z,.157,.091,7.76,0x506d84);
           B(x-j*.38,2.511,z,.055,.034,7.76,0xb1bec2)
         }
         B(mid+j*1.314,2.52,0,.348,.203,55.48,0xbfd3da);
         B(mid+j*1.345,2.398,0,.302,.049,55.29,0x0069bf)
      }
      for(let z of [-24,-15,-8,0,8,15,24]){
        B(mid,3.059,z,1.68,.195,4.08,0x566472);
        for(let j=0;j<6;j++)B(mid,3.165,z-1.32+j*.49,1.37,.054,.121,0x354a59)
      }
      for(let z of [-25,-21,-11,-5,5,11,21,25]){
        B(mid,-.653,z,2.45,.397,1.13,0x283b49);
        for(let j of sides)O(mid+j*.745,-.513,z,.497,.285,0x1b2c36,0,HPI)
      }
      function windowBay(x,z,w,side){
        B(x,.454,z,.112,.898,w,white);
        B(x,2.335,z,.112,.588,w,white);
        B(x+side*.063,.634,z,.027,.328,w,blue);
        B(x+side*.064,.829,z,.027,.049,w,ice);
        B(x+side*.063,.431,z,.027,.046,w,navy);
        B(x+side*.056,2.53,z,.043,.098,w,blue);
        for(let y of [.932,2.051]){
          B(x,y,z,.121,.146,w,0x13293e);
          B(x-side*.068,y,z,.035,.118,w,steel)
        }
        for(let e of sides){
          B(x,1.489,z+e*(w/2-.089),.122,1.106,.18,0x11293c);
          B(x-side*.064,1.489,z+e*(w/2-.09),.024,1.115,.157,0xc2d4d7)
        }
        G(x,1.493,z,w-.304,1.016,HPI,0x448fb0,glass);
      }
      function pier(x,z,w,side){
        B(x,1.326,z,.116,2.628,w,white);
        B(x+side*.063,.634,z,.027,.328,w,blue);
        B(x+side*.064,.829,z,.027,.049,w,ice);
        B(x+side*.063,.431,z,.027,.046,w,navy);
        B(x+side*.056,2.53,z,.043,.098,w,blue)
      }
      for(let e of sides){
         const x=mid+e*1.467;
         for(let z of doors){
            for(let j of sides){
              windowBay(x,z+2.388*j,2.69,e);
              pier(x,z+3.863*j,.276,e);
              pier(x,z+.966*j,.158,e)
            }
            if(e===dir){
               pier(x,z,1.779,e);
               P('city',x-e*.064,1.512,z,1.31,.878,-e*HPI);
               B(x-e*.076,2.082,z,.051,.054,1.411,blue)
            }else{
               B(x,2.425,z,.121,.39,1.779,white);
               B(x,.031,z,.14,.057,1.807,0x535f6a);
               B(x+e*.066,2.466,z,.043,.134,1.791,blue);
               B(x+e*.089,2.308,z,.017,.144,1.53,navy);
               P('tag',x+e*.085,.635,z+1.842,.677,.298,e*HPI);
               P('line'+dir,x-e*.096,2.32,z,1.92,.307,-e*HPI)
            }
         }
         for(let z of [-12,12]){
            B(x+e*.063,1.32,z,.079,2.561,.235,0x263844);
            for(let j of sides)B(x+e*.099,1.32,z+.074*j,.044,2.58,.029,0x6e878e);
            B(x-e*.111,1.31,z,.215,2.607,.291,0x627f8d);
            B(x-e*.227,1.31,z,.041,2.551,.17,0xaac3cb)
         }
      }
      for(let z of [-12,12]){
         B(mid,.023,z,2.627,.026,.255,0x445b6c);
         B(mid,2.424,z,2.67,.239,.263,0x45657b);
         L(mid,2.295,z,1.54,.035,.076,0x9adaff)
      }
      // Moulded longitudinal seats, luggage brackets and hanging hand straps.
      for(let z of doors){
         for(let side of sides){
           const zz=z+side*2.39;
           B(far-dir*.279,.245,zz,.399,.32,2.543,0x879ba8);
           B(far-dir*.351,.395,zz,.571,.133,2.623,0x445d70);
           B(far-dir*.112,.784,zz,.169,.622,2.61,0xe1ecec);
           for(let k=-2;k<=2;k++){
             const seat=zz+k*.511,c=k===side*2&&(z===0||z===16||z===-16)?0xe6aa41:k%2===0?0x2c99ca:0x258bc1;
             B(far-dir*.356,.489,seat,.581,.119,.498,c);
             B(far-dir*.186,.747,seat,.103,.53,.498,c,0,0,-dir*.125);
             B(far-dir*.638,.462,seat,.037,.065,.481,0x74bfdd)
           }
           for(let end of sides){
             O(far-dir*.637,1.247,zz+end*1.333,.043,2.394,0xc0cccf);
             O(far-dir*.357,.739,zz+end*1.333,.046,.578,steel,0,HPI)
           }
           B(near+dir*.119,.524,zz,.11,.894,2.635,0xe3ebe9);
           B(near+dir*.183,.94,zz,.044,.059,2.627,0x54aad0);
           O(near+dir*.228,1.238,z+1.126*side,.051,2.368,steel)
         }
         B(mid,2.575,z,.536,.065,5.96,0x879fac);
         for(let j=-3;j<=3;j++)B(mid,2.539,z+j*.691,.471,.025,.049,0x415d6b);
         O(mid+dir*.584,2.145,z,.052,7.985,0xdcbf52,HPI);
         O(mid-dir*.806,2.149,z,.048,7.985,0xd0dfe1,HPI);
         for(let j of [-3,-2,-1.08,1.08,2,3]){
           const xx=mid+dir*.584,zz=z+j;
           B(xx,2.036,zz,.034,.202,.059,0x1b5e99);
           O(xx,1.91,zz-.056,.029,.157,0x0184cc,.72);
           O(xx,1.91,zz+.056,.029,.157,0x0184cc,-.72);
           O(xx,1.858,zz,.028,.198,0x0184cc,HPI);
           if(abs(j)===2)O(xx,2.351,zz,.044,.42,steel)
         }
         P('line'+dir,far-dir*.082,2.228,z,2.091,.311,-dir*HPI)
      }
      for(let e of sides){
         const z=e*27.84;
         B(mid,1.297,z,2.895,2.655,.166,white);
         B(mid,1.726,z+e*.112,2.654,1.482,.085,0x112d42);
         B(mid,1.638,z+e*.168,2.397,.971,.044,0x153e5b);
         B(mid,1.638,z+e*.193,.068,.987,.026,0x082638);
         B(mid,.596,z+e*.129,2.785,.736,.152,blue);
         B(mid,.047,z+e*.097,2.712,.342,.142,0x243849);
         B(mid,-.275,z+e*.188,.747,.245,.295,0x172637);
         B(mid,.728,z+e*.212,1.263,.072,.064,ice);
         P('front'+dir,mid,2.287,z+e*.174,1.628,.276,e===1?0:PI);
         P('station',mid,1.526,z-e*.102,1.76,.335,e===1?PI:0);
         for(let j of sides){
           B(mid+j*1.12,.63,z+e*.199,.441,.311,.063,0x142b40);
           L(mid+j*1.12,.678,z+e*.241,.332,.112,.057,e===dir?0xf7ffff:0xff3b42);
           L(mid+j*1.11,.547,z+e*.241,.264,.048,.057,e===dir?0x92eeff:0xd32836)
         }
      }
      const move=[];
      for(let e of sides){
         const a=batch(set.root);
         for(let z of doors){
           const x=near-dir*.087,zz=z+e*.445;
           a.box(x,.426,zz,.063,.866,.886,0xd9e8ea);
           a.box(x,2.064,zz,.063,.346,.886,0xd9e8ea);
           a.box(x-dir*.034,.636,zz,.017,.334,.886,blue);
           a.box(x-dir*.037,.83,zz,.019,.042,.886,ice);
           a.box(x,.071,zz,.079,.132,.885,0x778f99);
           a.box(x,1.107,z+e*.025,.077,2.214,.044,0x192b37);
           a.box(x+dir*.044,1.147,z+e*.046,.01,2.023,.042,yellow);
           for(let j of sides)a.box(x,1.375,zz+j*.397,.072,1.053,.101,0x526674);
           a.box(x,.878,zz,.071,.091,.812,0x273e4b);
           a.box(x,1.856,zz,.071,.086,.805,0x273e4b);
           a.pane(x,1.38,zz,.738,.98,HPI,0x3c92b7,glass);
           a.box(x,1.099,zz,.082,.028,.719,0xfcb343)
         }
         move.push({root:a.finish(),e})
      }
      const lamps=[];
      for(let state of [0,1]){
         const a=batch(set.root);
         for(let z of doors)a.lit(near-dir*.109,2.312,z,.047,.081,.65,state?0x29eb9c:0xffad4a);
         lamps.push(a.finish())
      }
      units.push({root:set.finish(),dir,move,lamps})
   }
   for(let d of sides)train(d);
   const contact=keep(new T.ShaderMaterial({transparent:true,depthWrite:false,
     vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec2 v;void main(){float m=1.-smoothstep(.08,.51,distance(v,vec2(.5)));gl_FragColor=vec4(.015,.051,.094,.43*m*m);}`}));
   const shadows=keep(new T.InstancedMesh(geo.panel,contact,180));
   shadows.frustumCulled=false;S.add(shadows);
   const people=keep(new T.InstancedMesh(geo.box,matt,4096)),body=new T.Matrix4();
   people.frustumCulled=false;people.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(people);
   const coats=[0x2e688d,0xf1c34b,0xe47553,0x376e67,0xcfd9e7,0xc65f85,0x4a5168,0x6ab5b6,0xb59b74,0x343f57,0x5c9ada];
   // This little crystal belongs to the platform scene so it is reflected in
   // the floor just like a passenger. Build it once, on the first toss.
   let crystal;
   function orb(q){
     if(!q?.t){if(crystal)crystal.visible=false;return}
     if(!crystal){
       const piece=(geo,color)=>new T.Mesh(geo,keep(new T.MeshBasicMaterial({color})));
       crystal=piece(keep(new T.IcosahedronGeometry(.112,1)),0x10827d);
       const band=keep(new T.TorusGeometry(.119,.009,5,20));
       const a=piece(band,0xffc654),b=piece(band,0x52ffde);a.rotation.x=1.14;b.rotation.y=-.82;
       const gem=piece(geo.box,0xfbe1a1);gem.rotation.z=.785;gem.position.z=.111;gem.scale.set(.085,.085,.022);
       const pin=piece(geo.box,0x25e7b3);pin.position.z=.728;pin.scale.set(.6,.6,.54);gem.add(pin);
       crystal.add(a,b,gem);S.add(crystal)
     }
     crystal.visible=true;crystal.position.set(q.x,q.y,q.z);crystal.rotation.set(q.t*11,q.t*6,q.t*4.3);
     crystal.scale.setScalar(clamp((.8-q.t)*5))
   }
   function crowd(list,t,ball){
     let j=0,nShadow=0;
     for(let o of list||[]){
       if(j>4058||!o||!Number.isFinite(o.x+o.y+o.z))continue;
       const id=abs((o.id??j)|0),step=o.walk?sin(o.walk)*.432:0,scale=o.coder?o.size:.924+(id*37%13)*.009;
       const face=o.coder?0xf5b57e:[0xe2af88,0xf2c29d,0xbc815d,0xf3cba4][id%4],hair=o.coder?0x36263c:[0x292731,0x312726,0x543632][id%3],
         co=o.coder?0x28bf98:coats[id%coats.length],jean=o.coder?0x18253c:id%3===0?0x55667b:0x293848;
       if(nShadow<shadows.instanceMatrix.count)shadows.setMatrixAt(nShadow++,xyz(o.x,.039+(o.coder?0:o.y),o.z,.93*scale,.746*scale,1,0,-HPI));
       body.copy(xyz(o.x,o.y+.018,o.z,scale,scale,scale,-(o.a||0)));
       const limb=(x,y,z,w,h,d,c,tilt=0)=>{
          m.multiplyMatrices(body,xyz(x,y,z,w,h,d,0,tilt));
          people.setMatrixAt(j,m);people.setColorAt(j++,tint(c,matt))
       };
       const bob=.024*abs(step)+.003*sin(t*1.91+id);
       limb(0,.851+bob,0,.37,.176,.237,jean);
       limb(0,1.112+bob,0,.401,.542,.253,co);
       limb(0,1.373+bob,0,.131,.142,.132,face);
       limb(0,1.527+bob,-.012,.316,.327,.29,face);
       limb(0,1.691+bob,0,.351,.112,.333,hair);
       limb(0,1.58+bob,.123,.336,.192,.088,hair);
       limb(-.043,1.628+bob,-.147,.247,.079,.05,hair);
       if(id%3===1)limb(0,1.403+bob,.166,.29,.311,.098,hair);
       if(o.coder){
         limb(0,1.133+bob,.221,.434,.521,.227,0x243a55);limb(0,1.051+bob,.35,.368,.247,.067,0x365475);
         limb(0,1.129+bob,.391,.33,.026,.016,yellow);limb(0,1.547+bob,-.172,.073,.019,.014,ink);
         for(let e of sides){
            limb(.153*e,1.158+bob,-.139,.047,.415,.044,jean);
            limb(.153*e,1.104+bob,-.166,.045,.039,.013,yellow);
            limb(.143*e,1.357+bob,.015,.053,.061,.364,jean);
            for(let k of sides){
               limb(.086*e,1.534+bob+k*.052,-.171,.141,.016,.016,jean);
               limb(.086*e+k*.062,1.534+bob,-.171,.016,.108,.016,jean)
            }
            limb(.126*e,1.557+bob,-.181,.02,.022,.01,white)
         }
       }else if(id%3===0){limb(0,1.082,.178,.321,.388,.199,0x354357);limb(0,1.031,.274,.246,.178,.052,0x627588)}
       if(id%4===1){limb(0,1.306,-.131,.031,.177,.02,navy);limb(0,1.186,-.139,.102,.073,.026,white)}
       if(!o.coder&&id%4===2){
          limb(0,1.547+bob,-.168,.205,.017,.015,0x273545);
          for(let e of sides)limb(.071*e,1.533+bob,-.169,.096,.058,.012,0x233448)
       }
       if(id%5===4){limb(0,1.699+bob,-.051,.369,.094,.355,co);limb(0,1.662+bob,-.22,.363,.025,.09,co)}
       if(id%3===1){limb(.177,.68,-.11,.154,.278,.251,0xb27844);limb(.186,.819,-.11,.11,.077,.054,ink)}
       for(let e of sides){
          limb(e*.07,1.534+bob,-.162,.032,.037,.016,0x33252f);
          const a=step*e,sy=.425*cos(a);
          limb(e*.102,.806-sy,0-.415*sin(a),.141,.787,.173,jean,a);
          limb(e*.102,.825-.763*cos(a),-.768*sin(a)-.036,.16,.119,.247,id%2?0x1c2734:0xe4e7e5,a);
          const arm=e===1&&o.wave?-o.wave:a,ac=cos(arm),as=sin(arm);
          limb(e*.251,1.318+bob-.239*ac,.239*as,.119,.455,.164,co,-arm);
          limb(e*.251,1.318+bob-.498*ac,.498*as,.105,.141,.13,face,-arm)
       }
     }
     if(ball?.t&&!ball.done){
       for(let i=1;i<6&&j<4096;i++){
         const f=i*.031/ball.t,h=.065-i*.009;
         if(f>1)break;
         people.setMatrixAt(j,xyz(mix(ball.x,ball.a,f),mix(ball.y,ball.b,f)+.047*i*ball.t,mix(ball.z,ball.c,f),h,h,h,t+i,t));
         people.setColorAt(j++,tint(i%2?0x5affe2:yellow,matt))
       }
     }
     if(ball?.done){
       const u=clamp((ball.t-.38)/.42),r=ball.won?.68*(1-u)+.13:.4*u,h=.071*sin(u*PI);
       for(let i=0;i<20&&j<4096;i++){
          const a=i*2.39996+ball.t*6,y=ball.y+sin(i*4.11)*r*.79;
          people.setMatrixAt(j,xyz(ball.x+r*cos(a),y,ball.z+r*sin(a),h,h*1.86,h,a,a+.73));
          people.setColorAt(j++,tint(i%3===0?white:i%2||!ball.won?yellow:0x3bf6cf,matt))
       }
     }
     shadows.count=nShadow;shadows.visible=nShadow>0;shadows.instanceMatrix.needsUpdate=true;
     people.count=j;people.visible=j>0;
     if(j){
       for(let b of [people.instanceMatrix,people.instanceColor]){
         b.clearUpdateRanges();b.addUpdateRange(0,j*b.itemSize);b.needsUpdate=true
       }
     }
   }
   const backdrop=new T.Color(0x081823),savedColor=new T.Color();
   function draw(s){
     paint(s);screens(s);
     for(let unit of units){
       const tr=s.trains?.find(a=>a.dir===unit.dir),visible=!!tr&&abs(tr.z)<186;
       unit.root.visible=visible;
       const op=visible?clamp(+tr.open||0):0;
       if(visible){
         unit.root.position.z=tr.z;
         for(let d of unit.move)d.root.position.z=d.e*.917*op;
         const green=op>.97||op>.02&&sin(20*s.t)>0;
         unit.lamps[0].visible=!green;unit.lamps[1].visible=green
       }
       const gate=gateSides.find(a=>a.dir===unit.dir);
       for(let d of gate.slide)d.root.position.z=d.e*1.19*(visible&&abs(tr.z)<.52?op:0)
     }
     orb(s.ball);crowd(s.actors,s.t||0,s.ball);
     const target=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
     renderer.getClearColor(savedColor);backup.copy(camera);
     try{
       camera.position.set(s.x,s.y,s.z);
       camera.rotation.set(s.p||0,-(s.a||0),0,'YXZ');
       camera.fov=s.fov??(camera.aspect<.79?78:67);
       camera.near=.034;camera.far=290;
       camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
       if(s.friend){
         const n=s.friend;n.head.set(n.x,1.801,n.z).project(camera);
         n.feet.set(n.x,0,n.z).project(camera)
       }
       renderer.setClearColor(backdrop,1);
       const w=renderer.domElement.width,h=renderer.domElement.height,res=Math.min(.49,638/Math.max(w,h));
       floorUniforms.dimensions.value.set(w,h,0);
       floorUniforms.bounce.value=null;floorUniforms.pass.value=1;
       floorRT.setSize(Math.max(4,Math.round(w*res)),Math.max(4,Math.round(h*res)));
       floorCam.copy(camera);floorCam.position.y=-s.y;
       floorCam.rotation.set(-(s.p||0),-(s.a||0),0,'YXZ');floorCam.updateMatrixWorld(true);
       renderer.setRenderTarget(floorRT);renderer.clear();renderer.render(S,floorCam);
       floorUniforms.bounce.value=floorRT.texture;floorUniforms.pass.value=0;
       renderer.setRenderTarget(null);renderer.clear();
       renderer.render(S,camera)
     }finally{
       camera.copy(backup);camera.updateMatrixWorld(true);
       renderer.setClearColor(savedColor,alpha);
       if(target)renderer.setRenderTarget(target)
     }
   }
   function clear(){S.clear();for(const a of assets)a.dispose?.();assets.clear()}
   return {draw,clear}
 }
 return {draw(s){(kit||(kit=build())).draw(s)},clear(){if(kit){kit.clear();kit=null}}}
})();
