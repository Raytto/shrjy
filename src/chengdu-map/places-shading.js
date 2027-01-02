 // Narrow and full-width atlas cells share one 240 by 60 drawing space.
 // These are light panels. Their silhouettes survive the lower resolution
 // of the mobile atlas and use the original building's tint and damage.
 function lightPanel(g,pattern){
   if(!g.beginPath||!g.fill||!g.moveTo||!g.lineTo)return;
   function poly(x,y,...pts){
     g.beginPath();g.moveTo(x,y);
     for(let j=0;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1]);
     g.fill()
   }
   const cut=(x,y,w,h)=>poly(x-w,y,x,y-h,x+w,y,x,y+h);
   const band=(x,y,w,h)=>poly(x-w,y-h,x+w,y-h,x+w,y+h,x-w,y+h);
   switch(pattern){
     case '~petals':
       for(let i=0;i<8;i++){
         const t=i*Math.PI/4,a=Math.cos(t),b=Math.sin(t);
         poly(19*a,5*b,58*a-19*b,14*b+5*a,95*a,28*b,58*a+19*b,14*b-5*a)
       }
       cut(0,0,11,3);break;
     case '~fold':
       for(const s of [-1,1])for(const x of [0,35,70])
         poly(s*(x+4),19,s*(x+32),-23,s*(x+49),-23,s*(x+19),19);
       break;
     case '~feathers':
       for(let j=0;j<7;j++){
         const x=29*(j-3),h=27-Math.abs(j-3)*5;
         poly(x-12,h-6,x+5,-h,x+12,-h+4,x-4,h)
       }
       break;
     case '~rings':
       for(let j=-1;j<=1;j++){
         const x=j*63;
         for(const s of [-1,1])poly(x-33,0,x,25*s,x+33,0,x+23,0,x,s*16,x-23,0)
       }
       break;
     case '~shards':
       poly(-45,24,-8,-26,-8,9);poly(0,-22,45,-26,0,15);
       poly(0,24,53,-22,44,8);
       for(const s of [-1,1])band(s*89,0,19,3);
       break;
     case '~waves':
       for(const d of [-9,9])for(let j=0;j<20;j++){
         const x=-110+j*11,y=d+11*Math.sin(j*.63-d*.07),h=d+11*Math.sin((j+1)*.63-d*.07);
         poly(x,y-4,x+11.3,h-4,x+11.3,h+4,x,y+4)
       }
       break;
     case '~star':
       poly(-102,0,-21,-6,0,-27,21,-6,102,0,21,6,0,27,-21,6);break;
     case '~lozenge':
       for(let j=-3;j<4;j++)cut(j*30,0,11,j%2?22:13);
       break;
     case '~tiles':
       for(const s of [-1,1]){
         poly(0,-26,s*111,-7,s*77,-3,0,-14);
         for(const y of [-4,12])poly(0,y,s*71,y+10,s*54,y+15,0,y+8)
       }
       break;
     case '~arcade':
       for(const k of [-1,0,1]){
         const x=k*69;poly(x-30,20,x-30,-8,x,-24,x+30,-8,x+30,20,x+14,20,
           x+14,-4,x,-13,x-14,-4,x-14,20)
       }
       break;
     case '~weave':
       for(let j=-2;j<=2;j++){
         const x=j*40,t=j%2?1:-1;
         poly(x-29,19*t,x+8,-19*t,x+30,-19*t,x-7,19*t)
       }
       break;
     case '~prism':
       poly(-78,22,-106,-5,-6,-26,-6,-12);
       poly(-58,22,-6,-5,-6,22);
       poly(6,-26,105,-6,6,24);
       break;
     case '~rays':
       for(let j=-4;j<=4;j++)band(23*j,6,6,22-3*Math.abs(j));
       break;
     default:throw Error('Unknown façade panel '+pattern)
   }
 }
 // The sign shader supplies the colour. Retain every coverage sample for
 // Chinese strokes, back-lit panels and context restoration, in one byte.
 function* letteringTexture(atlas,g){
   if(!g.getImageData||!T.DataTexture||!T.RedFormat)return new T.CanvasTexture(atlas);
   const w=atlas.width,h=atlas.height,alpha=new Uint8Array(w*h);
   for(let y=0;y<h;y+=64){
     const n=Math.min(64,h-y);
     let data;
     try{data=g.getImageData(0,y,w,n).data}
     catch{return new T.CanvasTexture(atlas)}
     // Canvas rows start at the top. DataTexture starts at the bottom.
     for(let row=0,i=3;row<n;row++){
       const first=(h-y-row-1)*w;
       for(let x=0;x<w;x++,i+=4)alpha[first+x]=data[i]
     }
     yield
   }
   const texture=new T.DataTexture(alpha,w,h,T.RedFormat);
   texture.generateMipmaps=true;texture.minFilter=trilinear;texture.magFilter=T.LinearFilter;
   texture.needsUpdate=true;
   atlas.width=atlas.height=1;
   return texture
 }
 function* makePlaceMaterial(){
   // IDs 16..233 are direct labels. Banks 246..249 are packed labels.
   // Keep the original full-width signs. The new columns are largely
   // small floor numbers: pack them at a quarter width to save 12 MiB.
   const rows=Math.min(signs.length,64),columns=Math.ceil(signs.length/rows);
   const width=1024+256*(columns-1);
   const scale=globalThis.parkMemorySaver?(globalThis.parkRetryScene?.25:.375):globalThis.parkMobileDevice?.75:1;
   const atlas=document.createElement('canvas');atlas.width=width*scale;atlas.height=64*rows*scale;
   const g=atlas.getContext('2d',{willReadFrequently:true});g.scale(scale,scale);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
   // The historic vertical name uses six separate atlas rows. The two
   // long plaques read right to left. Keep modern signs in their own script.
   const inscriptions=new Set(['學','室石翁文漢','堂講翁文','求實求真','大氣大為','逸　夫　藝　術　樓','圖','書','館']);
   const wenmiao=new Set([...'成都石室中','成都石室中学','室石翁文',
     '文庙前街93号','古今一校　扬辉千秋','季羡林','体育馆']);
   for(let j=0;j<signs.length;j++){
     const line=signs[j],glyph=line.trim(),historic=inscriptions.has(glyph),school=wenmiao.has(glyph);
     const kaitiSingle=['西','南','民','族','大','学','团','结','碑'].includes(glyph);
     const col=Math.floor(j/rows),mid=col?1024+256*(col-.5):512;
     g.save();
     if(line[0]==='~'){
       g.translate(mid,32+(j%rows)*64);g.scale(col?1:4,1);
       lightPanel(g,line);g.restore();continue
     }
     if((school||historic)&&'lang' in g)g.lang=historic?'zh-Hant':'zh-Hans';
     g.font=(kaitiSingle?'bold 54px "KaiTi",':j===0||['电子科技大学','四川大学','文翁石室','石室蜀华','和合偕习　自信自强','博知堂','映月潭','和立方'].includes(glyph)?'bold 57px "KaiTi",':'bold 53px ')+
       (historic?'"KaiTi","STKaiti","DFKai-SB","PingFang TC","Noto Sans CJK TC","Microsoft YaHei",sans-serif':
        school?'"Microsoft YaHei","PingFang SC","Noto Sans CJK SC","Noto Sans SC",sans-serif':'"Microsoft YaHei",sans-serif');
     // Leave space between the white strokes on the two narrow SWUN fascias.
     if(glyph==='一站式学生社区综合服务中心'||glyph==='“一站式”学生社区师生共享空间'){
       g.font='59px "Microsoft YaHei",sans-serif';
       const advance=(col?240:990)/glyph.length;
       g.translate(mid,32+(j%rows)*64);
       for(let i=0;i<glyph.length;i++)g.fillText(glyph[i],(i-(glyph.length-1)*.5)*advance,1,advance*.83);
       g.restore();continue
     }
     const boxW=kaitiSingle?(col?224:940):(col?240:990);
     g.translate(mid,32+(j%rows)*64);g.scale(boxW/Math.max(1,g.measureText(glyph).width),1);
     g.fillText(glyph,0,1);g.restore()
   }
   const tex=yield* letteringTexture(atlas,g);tex.anisotropy=16;
   const cuts=typeof CDRoads==='undefined'?null:CDRoads.earth;
   const vars=Object.assign({},uniforms,cuts?.uniforms,cuts&&CDRoads.uniforms,{lettering:{value:tex},signGrid:{value:[1024/width,rows]},cityHour:{value:14},
     classCenter:{value:[0,0,0,0]},classAxis:{value:[0,0,0,0]},roomBlend:{value:[1,1]}});
   return new T.ShaderMaterial({uniforms:vars,side:T.DoubleSide,
    vertexShader:`
     attribute vec4 ink;
     uniform float clock;
     varying vec3 at;
     varying vec2 st;
     flat varying vec4 paint;
     void main(){
       paint=vec4(ink.rgb/255.,ink.a);
       #ifdef USE_INSTANCING
       at=(instanceMatrix*vec4(position,1.)).xyz-cameraPosition;
       #else
       at=position-cameraPosition;
       #endif
       if(ink.a==13.){
         // Pulse the elevated jet segments without detaching the nozzles.
         at.y+=smoothstep(.97,3.72,position.y)*.24*sin(2.84*clock+position.x*.37+position.z*.22);
       }
       st=uv;
       if(ink.a>=246.&&ink.a<=249.){
         float u=floor(uv.x*255.+.5);
         st.x=mod(u,2.);
         paint.a=-(234.+(ink.a-246.)*128.+floor(.5*u));
       }
       // One subtraction before rotation prevents far-away coplanar
       // details (notably signs and the four clock faces) from shearing.
       gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*at,1.);
       // Keep thin inlays above the coarse terrain during elevated previews.
       if(position.y>0.&&position.y<.6){
         float lift=.00000047+.00000048*smoothstep(.04,.11,position.y)+.00000024*smoothstep(.12,.185,position.y);
         gl_Position.z-=gl_Position.w*lift;
       }
     }`,
    fragmentShader:sampleShadow+windowClock+(cuts?.shader||'')+(cuts&&CDRoads.streetLighting||'')+`
     uniform sampler2D lettering;
     uniform float clock,cityHour;
     uniform vec2 signGrid,roomBlend;
     uniform vec4 classCenter,classAxis;
     varying vec3 at;
     varying vec2 st;
     flat varying vec4 paint;
     // Fan-shaped fallen leaves on ground materials only. The same
     // metre phase is retained across lawn tiles, paving and curbs.
     vec3 fallenFans(vec3 base,vec2 world,float d,bool grass){
       vec2 q=world+vec2(14130.8629,22637.3328);
       q=mat2(.80706952,-.59045643,.59045643,.80706952)*q;
       vec2 delta=abs(q-vec2(4.,-95.));
       if(delta.x>373.||delta.y>499.)return base;
       float bank=abs(abs(q.x-97.)-5.9);
       float east=(1.-smoothstep(1.,7.5,bank))*step(-528.,q.y)*step(q.y,10.);
       float grove=1.-smoothstep(36.,142.,abs(q.x));
       float school=step(-85.,q.y)*step(q.y,22.)*step(48.,abs(q.x))*step(abs(q.x),125.);
       float gold=grass?.22+.35*grove+.22*school:.025+grove*.056;
       gold+=east*(grass?.31:.68);
       gold+=.07*sin(q.x*1.7+sin(.75*q.y))+.1*cos(.84*q.y+.55*q.x);
       float fade=smoothstep(12.,42.,d);
       float amount=clamp(gold,.0,.92);
       vec3 leaf=mix(vec3(.88,.52,.068),vec3(1.,.823,.142),.5+.27*sin(q.x*3.1)+.2*sin(q.y*1.68));
       vec3 farColor=mix(base,leaf,.49*amount);
       if(d>42.||amount<.012)return farColor;
       vec2 g=q*4.01;
       vec3 rnd=fract(floor(g).xyx*vec3(.1031,.11369,.13787));
       rnd+=dot(rnd,rnd.yzx+19.19);
       vec3 dice=fract((rnd.xxy+rnd.yzz)*rnd.zyx);
       vec2 uv=fract(g)-.5+(dice.xy-.5)*.147;
       float theta=dice.z*6.28318531;
       vec2 dir=vec2(cos(theta),sin(theta));
       vec2 v=vec2(abs(dot(uv,vec2(-dir.y,dir.x))),dot(uv,dir)+.177);
       float lip=.53+.024*sin(v.x*48.)-.084*(1.-smoothstep(.0,.066,v.x));
       float edge=max(length(v)-lip,v.x-.91*v.y);
       float stem=max(v.x-.017,abs(v.y+.103)-.134);
       float aa=.013+.0036*d;
       float fan=(1.-smoothstep(-aa,aa,min(edge,stem)))*step(dice.x,amount);
       leaf=mix(leaf,vec3(1.,.919,.474),dice.y*.33);
       return mix(mix(mix(base,leaf,.27*amount),leaf,fan),farColor,fade);
     }
     float bandLine(float v,float w){
       float aa=min(.48,max(.001,fwidth(v)));
       return 1.-smoothstep(w,w+aa,abs(fract(v)-.5));
     }
     void main(){
       vec3 p=at+cameraPosition;
       vec3 n=normalize(cross(dFdx(at),dFdy(at)));
       float d=length(at);
       vec3 rd=at/max(d,.001),ref=reflect(rd,n);
       float day=cycle.x,night=cycle.z,f=paint.a;
       vec3 base=paint.rgb;
       if((f==7.||f==10.)&&p.y<.14&&p.x< -13100.&&p.x> -15180.&&p.z< -22000.&&p.z> -23600.)
         base=fallenFans(base,p.xz,d,f==10.);
       float inlay=0.;
       vec3 poolLight=vec3(0.);
       if(f==14.){
         vec2 v=st.yx*vec2(260.,162.)-vec2(130.,76.);
         float radial=length(v),west=length(v+vec2(37.5,0.)),east=length(v-vec2(37.5,0.));
         float edge=radial-75.,width=clamp(fwidth(radial),.025,1.);
         float swirl=1.-smoothstep(-width,width,v.y>0.?37.5-west:east-37.5);
         vec3 duo=mix(vec3(.613,.652,.635),vec3(.931,.873,.793),swirl);
         base=mix(duo,base,smoothstep(-width,width,edge));
         float curve=abs(v.y>0.?west-37.5:east-37.5);
         float stripe=min(abs(edge),curve);
         inlay=1.-smoothstep(.15,.36+width,stripe);
         float fount=abs(length(v+vec2(45.6,0.))-18.);
         float court=abs(length(v-vec2(45.6,0.))-26.);
         float led=abs(radial-74.);
         float lane=abs(abs(v.x)-103.);
         vec2 local=vec2(lane,abs(mod(v.y+69.,26.)-13.));
         poolLight=vec3(.04,.25,.27)*(1.-smoothstep(.12,8.5,min(fount,court)))+
           vec3(.22,.147,.076)*(1.-smoothstep(.07,5.,led))+
           vec3(.26,.198,.103)*(1.-smoothstep(.2,11.,length(local)));
       }
       float shade=d<525.?shadow(p,n):1.;
       vec3 c=base*(ambientColor()*(.565+.125*n.y)+sunColor()*(.07+.83*max(0.,dot(n,sun))*shade));
       float spec=pow(max(0.,dot(ref,solar)),30.)*day*shade;
       float fresnel=pow(max(0.,1.+dot(rd,n)),2.);
       // Transmitted daylight under mature ginkgo crowns. Soft mottling
       // is anchored to the world and fades before the leaves alias.
       ${Avenue.extras[0].shader}${Avenue.innerMalls.shader}if(f==250.){
         float transmitted=(.26+.094*max(0.,dot(-n,sun))+.06*shade)
           *(1.-.83*max(0.,dot(n,sun))*shade);
         float blend=1.-smoothstep(9.,53.,d);
         vec3 tile=fract(floor(p*vec3(9.7,12.1,10.2))*vec3(.1031,.11369,.13787));
         tile+=dot(tile,tile.yzx+19.19);
         float fleck=fract((tile.x+tile.y)*tile.z);
         c+=base*vec3(1.,.913,.52)*day*(transmitted+.153*blend*(fleck-.5));
       }else if(f==251.){
         c=base*(.28+.41*day);
       }else if(f==252.){
         // Anshun. Discreet floodlights rake the hip tiles along the
         // bridge axis. One surface in daylight, gold ribs after dusk.
         float v=dot(p.xz,vec2(-.302963,.953002));
         float ribs=bandLine(v*3.12,.109)*(1.-smoothstep(60.,155.,d));
         float wash=.72+.28*cos(2.08*v);
         c*=1.-.19*ribs;
         c+=vec3(.84,.407,.065)*night*(.49+.36*wash+.24*ribs)*(.57+.43*abs(n.y));
       }else if(f==253.||f==254.){
         // Cool stone faces and the warmer light from inside the arch.
         // UV x runs from bottom to top, or across the vaulted soffit.
         float edge=1.-smoothstep(.01,.49,min(st.x,1.-st.x));
         float course=bandLine((p.y+.03)*2.65,.042)*(1.-smoothstep(29.,98.,d));
         c*=1.-.19*course;
         if(f==253.)c+=vec3(.45,.61,.82)*night*(.64+.29*edge);
         else c+=vec3(.95,.51,.12)*night*(.23+.74*edge);
       }else if(f==1.||f==2.||f==15.||f>=240.){
         vec2 uv=vec2((abs(n.z)>abs(n.x)?p.x:p.z)/2.15,p.y/3.97);
         if(f>=240.){
           float u=abs(n.z)>abs(n.x)?p.x:p.z;
           if(f==240.)uv=vec2(u/3.84,p.y/3.86);
           if(f==241.)uv=vec2(u/3.28,p.y/3.14);
           if(f==242.)uv=vec2(u/1.724,p.y/4.12);
           if(f==243.)uv=vec2(u/3.1,p.y/3.37);
         }
         float lit=fract(sin(dot(floor(uv),vec2(3.771,7.13)))*2477.7);
         vec2 line=min(fract(uv),1.-fract(uv));
         vec2 k=smoothstep(vec2(.016,.042),vec2(.023,.068)+min(fwidth(uv),vec2(.14)),line);
         float pane=mix(k.x*k.y,.76,smoothstep(260.,500.,d));
         vec3 sky=mix(vec3(.09,.15,.24),hazeColor(ref),smoothstep(-.3,.29,ref.y));
         c=mix(c,sky,.22+.24*fresnel)+spec*.44;
         c*=mix(.66,1.,pane);
         if(f==1.||f>=240.){
           float window=smoothstep(.64,.78,lit);
           if(f>=240.&&abs(n.y)<.52){
             // Ground the light strips in world units so adjacent panes
             // retain their cadence at bends and LOD changes.
             vec2 aa=clamp(fwidth(uv)*.61,vec2(.002),vec2(.48));
             vec2 width=f==240.?vec2(.084,.091):f==241.?vec2(.061,.117):f==243.?vec2(.116,.155):vec2(.014,.025);
             vec2 gap=smoothstep(width-aa,width+aa,line);
             float open=mix(gap.x*gap.y,(1.-2.*width.x)*(1.-2.*width.y),smoothstep(145.,540.,d));
             vec3 wall=f==240.?vec3(.989,.978,.958):f==242.?base*1.28:base;
             vec3 sunlit=wall*(ambientColor()*.762+sunColor()*(.12+.82*max(0.,dot(n,sun))*shade));
             if(f!=242.)c=mix(c*.46,sky,.38)+spec*.43;
             if(f==240.)c+=vec3(.064,.083,.094)*day+.036*lit;
             if(f==241.)c+=vec3(.083,.061,.045)*day;
             c=mix(sunlit,c,open);
             window*=open;
             if(f==242.)window*=.59;
             if(f==241.)window*=step(.43,lit);
           }
           if(night>.001){
             float power=roomPower(lit,f==241.||f==243.)*windowExposure(night);
             c+=vec3(.98,.735,.39)*window*pane*power*.81
               +vec3(.47,.72,1.)*window*pane*power*step(.87,lit)*.28;
           }
         }
         if(f==15.)c+=vec3(.97,.56,.18)*(.54+.41*lit)*pane*night;
       }else if(f==3.){
         c+=base*(spec*.73+night*.41+.1*fresnel);
       }else if(f==4.||f==12.){
         c+=base*(.22+night*(f==4.?1.03:1.38));
       }else if(f==5.){
         float ripple=.5+.5*sin(p.z*3.+clock*2.4+1.7*cos(p.x*4.2-clock*1.9));
         c=mix(c,hazeColor(ref),.12+.5*fresnel)+ripple*(.064+spec*.56)+vec3(.01,.33,.43)*night;
       }else if(f==6.){
         c*=1.-.18*bandLine((abs(n.z)>.15?p.x:p.z)*3.2,.096)*(1.-smoothstep(35.,140.,d));
       }else if(f==7.||f==10.||f==14.){
         vec2 cell=fract(p.xz*vec2(.531,.624));
         float cut=min(min(cell.x,cell.y),min(1.-cell.x,1.-cell.y));
         if(f!=10.)c*=1.-.18*(1.-smoothstep(.006,.02+min(.104,fwidth(cut)),cut))*(1.-smoothstep(20.,92.,d));
         else c*=.934+.033*sin(p.x*1.14+p.z*.27)+.024*cos(.84*p.z-p.x*.35);
         c=mix(c,vec3(.96,.78,.41),inlay*(.47+.51*night));
         c+=poolLight*night;
         c+=shower.x*mix(.07,.16,spec)*fresnel;
       }else if(f==8.){
         c+=base*(.28+1.42*smoothstep(.58,.85,sin(clock*3.1)));
       }else if(f==9.){
         float seat=fract(dot(floor(p.xz*1.73),vec2(.167,.891)));
         c=mix(c,vec3(.93,.73,.26),step(.89,seat)*.78)+night*base*.56;
       }else if(f==11.){
         float v=.5+.5*cos(clock*.61+p.y*.065+p.x*.046);
         c+=mix(vec3(.12,.62,.96),vec3(1.,.39,.095),v)*night;
       }else if(f==13.){
         float pulse=.49+.51*sin(clock*4.1+p.y*8.+p.x*.33);
         c+=vec3(.24,.59,.59)*(.36+.44*pulse+.72*night);
       }else if(f==234.||f==235.){
         // Soft bounce from the ceiling fixtures. The tiny parquet seams
         // and grain fade with distance to keep the balcony view stable.
         c=base*(vec3(.603,.569,.545)+.139*n.y+.168*day+vec3(.12,.07,.024)*night)+
           base*sunColor()*.34*max(dot(n,sun),0.)*shade;
         if(f==234.){
           vec2 board=vec2(p.x*.72,p.z*5.4);
           board.x+=.34*floor(board.y);
           float fibre=sin(43.*p.z+.75*sin(p.x*.91+8.*p.z));
           vec2 cell=min(fract(board),1.-fract(board));
           float seam=smoothstep(.003,.009,min(cell.x,cell.y*.22));
           float hue=fract(dot(floor(board),vec2(.343,.781)));
           c*=mix(1.,.91+.099*hue+.034*fibre+.054*seam,1.-smoothstep(3.,18.,d));
         }
       }else if(f==236.){
         // Pressed aluminium over a dark cavity. The perforations taper
         // toward the parapet. Fade to the sheet's average at long range.
         vec2 uv=vec2((abs(n.z)>abs(n.x)?p.x:p.z)/2.45,p.y/1.63);
         float size=.36-.22*smoothstep(10.,34.,p.y);
         float filterWidth=clamp(length(fwidth(uv))*.38,.009,.36);
         vec2 q=abs(fract(uv)-.5);
         float k=min(q.x+q.y,1.-q.x-q.y);
         float hole=1.-smoothstep(size-filterWidth,size+filterWidth,k);
         hole=mix(hole,4.*size*size,smoothstep(.46,1.1,length(fwidth(uv))));
         c=mix(c*1.19+spec*.52+night*vec3(.12,.173,.195),vec3(.106,.172,.234),hole);
       }else if(f==237.){
         float u=abs(n.z)>abs(n.x)?p.x:p.z;
         vec2 uv=vec2(u/.592,p.y/.261);
         float d=max(fwidth(uv.x),fwidth(uv.y));
         uv.x+=.5*mod(floor(uv.y),2.);
         float h=fract(dot(floor(uv),vec2(.179,.387)));
         vec2 st0=abs(fract(uv)-.5);
         float gap=1.-smoothstep(.428,.49,max(st0.x,st0.y));
         c*=mix(1.,.789+.187*gap+.165*h,1.-smoothstep(.22,1.12,d));
       }else if(f==239.){
         vec2 p0=st*2.-1.;
         float r=length(p0),aa=clamp(fwidth(r),.006,.16);
         bool square=base.b>base.r;
         if(!square&&r>1.)discard;
         vec3 paper=vec3(.94,.84,.62)*(.84+.35*night);
         c=square?base*(.77+.24*night):mix(paper,vec3(.28,.185,.114),smoothstep(.87-aa,.87+aa,r));
         vec2 minute=vec2(sin(6.283185*cityHour),cos(6.283185*cityHour));
         vec2 hour=vec2(sin(.5235988*cityHour),cos(.5235988*cityHour));
         float hands=min(length(p0-minute*clamp(dot(minute,p0),0.,.68))-.027,
           length(p0-hour*clamp(dot(hour,p0),0.,.49))-.045);
         float dial=1.-smoothstep(0.,aa,hands);
         float tick=abs(sin(6.*atan(p0.y,p0.x)));
         dial=max(dial,step(.674,r)*step(r,.84)*(1.-smoothstep(.17,.17+aa*4.,tick)));
         c=mix(c,vec3(.08,.088,.1),dial);
       }else if(f==238.){
         vec2 q=(st-vec2(.5))*vec2(2.,1.);
         float angle=atan(q.y,q.x),r=length(q);
         float wave=.5+.5*cos(17.*r+4.*angle-clock*.63);
         c=mix(vec3(.27,.026,.012),vec3(1.,.45,.04),wave*.84);
         c*=.77+.19*sin(44.*r-clock*.7);
       }else if(abs(f)>=16.){
         float label=abs(f)-16.;
         float column=floor(label/signGrid.y);
         float u=column<.5?st.x:1.+.25*(column-1.+st.x);
         vec2 labelUV=vec2(u*signGrid.x,1.-(mod(label,signGrid.y)+1.-clamp(st.y,.04,.96))/signGrid.y);
         float alpha=texture2D(lettering,labelUV,-.35).${tex.isDataTexture?'r':'a'};
         if(alpha<.328)discard;
         c=base*(.745+.266*smoothstep(.328,.782,alpha)+night*.34);
       }
       // Diffuse bounce only on the occupied side of the walls, floor
       // and ceiling. A window's street side and the adjacent classrooms
       // keep their normal dusk lighting. No extra draw or shadow passes.
       float bounceRange=classCenter.w>6.?86.:32.;
       if(classCenter.w>.5&&d<bounceRange){
         vec2 delta=p.xz-classCenter.xy;
         vec2 localXZ=vec2(dot(delta,classAxis.xy),dot(delta,vec2(-classAxis.y,classAxis.x)));
         vec2 coord=abs(localXZ);
         float height=p.y-classCenter.z;
         float span=classCenter.w>2.?classCenter.w*roomBlend.y:3.45;
         if(height>=-.012&&height<span&&all(lessThan(coord,classAxis.zw-.021))){
           vec3 daylight=c;
           if(classCenter.w>2.&&roomBlend.y>1.)height=mod(max(0.,height),classCenter.w);
           vec2 falloff=coord/classAxis.zw;
           float balance=.96-.105*dot(falloff,falloff)+.07*n.y;
           float bounce=.85+.18*max(0.,n.y)+.08*smoothstep(.8,2.8,height);
           vec3 local=base*vec3(1.,.991,.96)*balance*bounce;
           if(classCenter.w>2.){
             vec2 gap=classAxis.zw-coord;
             float pool=.5+.5*cos(localXZ.x*1.49+.2)*cos(localXZ.y*1.27);
             float nearEdge=1.-smoothstep(.02,.83,min(gap.x,gap.y));
             float above=smoothstep(.01,.38,height);
             float turn=dot(n.xz,vec2(.55,.835));
             float light=.72+.13*n.y+.075*turn+.044*day+.083*pool;
             light*=1.-.112*nearEdge-.137*(1.-above)*(1.-abs(n.y));
             local=base*vec3(1.,.984,.948)*light;
             if(f==1.||f==2.||f==240.){
               float blue=smoothstep(.91,3.67,height);
               local=mix(local,vec3(.59,.771,.858)*(.6+.47*blue),.64*day);
             }else if(f==7.&&abs(n.y)>.88){
               vec2 tile=fract(localXZ*(n.y>.0?1.28:1.58));
               vec2 edge=min(tile,1.-tile);
               float t=min(edge.x,edge.y);
               float seam=1.-smoothstep(.002,.009+d*.0018,t);
               float gloss=cos(localXZ.x*1.51)*cos(localXZ.y*1.22);
               local*=1.-(n.y>.0?.166:.254)*seam*(1.-smoothstep(9.,29.,d));
               local+=vec3(.045,.04,.031)*max(0.,gloss)*fresnel;
             }else if(f==0.&&base.r-base.b>.19){
               float grain=sin(localXZ.x*53.+sin(localXZ.y*6.)*3.+height*55.);
               local*=.985+.044*grain*(1.-smoothstep(3.,13.,d));
             }
           }
           if(f==7.)local*=mix(.93,1.,smoothstep(.02,.09,min(st.x,st.y)));
           if(f==1.||f==2.)local*=.73;
           if(f==251.)c=vec3(1.,1.,.973);
           else if(classCenter.w>2.&&f<16.)c=mix(local,max(c,local*.67),f==1.||f==2.?.29:.14);
           else c=max(c,local);
           if(classCenter.w>2.)c=mix(daylight,c,roomBlend.x*(1.-smoothstep(.74*bounceRange,bounceRange,d)));
         }
       }
       // Raised paving, its edging, and court lines cover the same 2 m cells
       // as the ground below. Finish derivatives first. Keep the other decks.
       ${cuts?'if(p.y>=-.012&&p.y<.199&&abs(n.y)>.94&&cdExcavated(p,true))discard;':''}
       ${cuts&&CDRoads.streetLighting?`if((f==0.||f==3.||f==7.||f==9.||f==10.)&&p.y<3.8)
         c+=(base*.73+.082)*streetPool(p,d,false)*(.46+.54*abs(n.y));`:''}
       float fog=cityAir(d);
       c=mix(c,hazeColor(rd),fog);
       gl_FragColor=vec4(underwater(c,p,rd,d,clock),1.);
     }`
   })
 }
