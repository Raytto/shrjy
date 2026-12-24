 function makePlaceMaterial(){
   // IDs 16..233 are direct labels. Banks 246..249 are packed labels.
   // Keep the original full-width signs. The new columns are largely
   // small floor numbers: pack them at a quarter width to save 12 MiB.
   const rows=Math.min(signs.length,64),columns=Math.ceil(signs.length/rows);
   const width=1024+256*(columns-1);
   const scale=globalThis.parkMemorySaver?.5:globalThis.parkMobileDevice?.75:1;
   const atlas=document.createElement('canvas');atlas.width=width*scale;atlas.height=64*rows*scale;
   const g=atlas.getContext('2d');g.scale(scale,scale);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
   // The historic vertical name uses six separate atlas rows. The two
   // long plaques read right to left. Keep modern signs in their own script.
  const inscriptions=new Set(['學','室石翁文漢','堂講翁文','求實求真','大氣大為']);
   const wenmiao=new Set([...'成都石室中','成都石室中学','室石翁文',
     '文庙前街93号','古今一校　扬辉千秋','季羡林','体育馆','逸夫演讲楼']);
   for(let j=0;j<signs.length;j++){
     const line=signs[j],historic=inscriptions.has(line),school=wenmiao.has(line);
     g.save();
     if((school||historic)&&'lang' in g)g.lang=historic?'zh-Hant':'zh-Hans';
     g.font=(j===0||['电子科技大学','四川大学','文翁石室','石室蜀华'].includes(line)?'bold 57px "KaiTi",':'bold 53px ')+
       (historic?'"KaiTi","STKaiti","DFKai-SB","PingFang TC","Noto Sans CJK TC","Microsoft YaHei",sans-serif':
        school?'"Microsoft YaHei","PingFang SC","Noto Sans CJK SC","Noto Sans SC",sans-serif':'"Microsoft YaHei",sans-serif');
     const col=Math.floor(j/rows),mid=col?1024+256*(col-.5):512;
     g.translate(mid,32+(j%rows)*64);g.scale((col?240:990)/Math.max(1,g.measureText(line).width),1);
     g.fillText(line,0,1);g.restore()
   }
   const tex=new T.CanvasTexture(atlas);tex.anisotropy=2;
   const cuts=typeof CDRoads==='undefined'?null:CDRoads.earth;
   const vars=Object.assign({},uniforms,cuts?.uniforms,{lettering:{value:tex},signGrid:{value:[1024/width,rows]},cityHour:{value:14},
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
    fragmentShader:sampleShadow+windowClock+(cuts?.shader||'')+`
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
       ${Avenue.extras[0].shader}if(f==250.){
         float transmitted=(.26+.094*max(0.,dot(-n,sun))+.06*shade)
           *(1.-.83*max(0.,dot(n,sun))*shade);
         float blend=1.-smoothstep(9.,53.,d);
         vec3 tile=fract(floor(p*vec3(9.7,12.1,10.2))*vec3(.1031,.11369,.13787));
         tile+=dot(tile,tile.yzx+19.19);
         float fleck=fract((tile.x+tile.y)*tile.z);
         c+=base*vec3(1.,.913,.52)*day*(transmitted+.153*blend*(fleck-.5));
       }else if(f==251.){
         c=base*(.28+.41*day);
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
         if(r>1.)discard;
         vec3 paper=vec3(.94,.84,.62)*(.84+.35*night);
         c=mix(paper,vec3(.28,.185,.114),smoothstep(.87-aa,.87+aa,r));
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
         vec2 labelUV=vec2(u*signGrid.x,1.-(mod(label,signGrid.y)+1.-st.y)/signGrid.y);
         float alpha=texture2D(lettering,labelUV,-.35).a;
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
       float fog=cityAir(d);
       c=mix(c,hazeColor(rd),fog);
       gl_FragColor=vec4(underwater(c,p,rd,d,clock),1.);
     }`
   })
 }
