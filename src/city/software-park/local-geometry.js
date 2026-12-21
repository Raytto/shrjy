 function local(b,x,z,a=0){
    const A=(b?.rot||0)+a,co=cos(A),si=sin(A);
    const [X,Z]=b?worldPair(b,x,z):[x,z];
    const uv=(u=0,v=0)=>[X+co*u+si*v,Z+co*v-si*u];
    const piece0=(l,type,u,y,v,w,h,d,c,t=4,r=0,U=1,V=1)=>{
      const [xx,zz]=uv(u,v);
      // Store a stable 9-bit phase in the low bits of ambient occlusion. This
      // makes every bay independent, including its fragments after a wall hit.
      const phase=t===226||t===227||t>=236&&t<237?1+((floor(xx*19.317)+floor(zz*13.126)+l*137)&511):0;
      const o=piece(b,type,xx,y,zz,w,h,d,c,t,l,A+r,U,V,1-phase/32768);
      if(b&&l<b.levels&&hitTypes[type]){b.counts[l]+=hitTypes[type];b.left[l]=b.counts[l]}
      if(t===224||t===225||t===227)o.color=t===224?stone:0xa0afb6;
      if(t===226)o.color=0x8d635c;
      return o
    };
    const box=(o,u,y,v,w,h,d,c,t=4,r=0,rx=0,rz=0,U=1,V=1)=>{
      const [xx,zz]=uv(u,v);return form(o,xx,y,zz,w,h,d,c,t,A+r,rx,rz,U,V)
    };
    const pow=(o,u,y,v,w,h,d,c,t=4,r=0,rx=0,rz=0)=>{
      const [xx,zz]=uv(u,v);return form(o,xx,y,zz,w,h,d,c,t,A+r,rx,rz,1,1,1,pillars)
    };
    const stop=(o,kind,title,y,v=.1,reach=1.84,st=1.106,u=0,info={})=>{
      const [x,z]=uv(u,v),[px,pz]=uv(u,v+st);
      const p={title,kind,x,y,z,a:A,px,pz,reach,o,b,...info};parkStops.push(p);return p
    };
    const clear=(l,type,u,y,v,w,h,d,range=72)=>{
      const [x,z]=uv(u,v);
      const o=anchor(b,type,x,y,z,abs(co)*w+abs(si)*d,h,abs(co)*d+abs(si)*w,glass,l);
      if(b&&l<b.levels&&hitTypes[type]){b.counts[l]+=hitTypes[type];b.left[l]=b.counts[l]}
      panes.push(Members.glass({o,x,z,y,a:A,w,h,range}));return o
    };
    return {b,A,X,Z,lx:x,lz:z,turn:a,uv,p:piece0,f:box,round:pow,stop,clear}
 }
 function face(b,j,r,offX=0,offZ=0){
   const a=j*HPI;
   return local(b,offX+sin(a)*r,offZ+cos(a)*r,a)
 }
 const glyph={
   A:'01110/10001/10001/11111/10001/10001/10001',
   B:'11110/10001/10001/11110/10001/10001/11110',
   C:'01111/10000/10000/10000/10000/10000/01111',
   D:'11110/10001/10001/10001/10001/10001/11110',
   R:'11110/10001/10001/11110/10100/10010/10001',
   E:'11111/10000/10000/11110/10000/10000/11111',
   F:'11111/10000/10000/11110/10000/10000/10000',
   0:'01110/10001/10011/10101/11001/10001/01110',
   1:'00100/01100/10100/00100/00100/00100/11111',
   2:'01110/10001/00001/01110/10000/10000/11111',
   3:'11110/00001/00001/01110/00001/00001/11110',
   4:'00010/00110/01010/10010/11111/00010/00010',
   5:'11111/10000/10000/11110/00001/00001/11110',
   6:'01110/10000/10000/11110/10001/10001/01110',
   7:'11111/00001/00010/00100/00100/01000/01000',
   8:'01110/10001/10001/01110/10001/10001/01110',
   9:'01110/10001/10001/01111/00001/00001/01110'
 };
 function letters(a,o,x,y,z,s,txt,c=ivory,id=4,sub=false){
    let text=String(txt),w=text.length,all=(sub?1+.735*(w-1):w)*s*6,u=x-all*.5;
    for(let k=0;k<w;k++){
      const f=s*(sub&&k>0?.735:1),line=glyph[text[k]]?.split('/');
      if(!line)continue;
      if(text[k]==='D'){
        const rod=(a1,a2,l,h,r=0)=>a.f(o,u+a1*f,y+a2*f,z,l*f,h*f,max(.026,f*.543),c,id,0,0,r);
        rod(.912,3.5,.825,7);rod(2.371,.396,3.683,.792);rod(2.371,6.61,3.683,.792);
        rod(4.441,1.238,2.39,.879,.805);rod(4.441,5.756,2.39,.879,-.805);rod(5.017,3.496,.823,3.347);u+=f*6;continue
      }
      for(let j=0;j<7;j++)for(let i=0;i<5;){
        if(line[j][i]!=='1'){i++;continue}
        let right=i+1;while(right<5&&line[j][right]==='1')right++;
        a.f(o,u+(i+right+1)*.5*f,y+(6.5-j)*f,z,f*(right-i)+.003,f+.003,max(.026,f*.69),c,id);i=right
      }
      u+=f*6
    }
 }
 function metro(x,z,a,k=124,name='',ext='C2'){
   const b=site(name||(k===95?'世纪城':k===124?'天府三街':k===125?'天府五街':'成都地铁')+'站',x,z,6.4,12.6,3.92,1,a,'station');
   const d=local(b,0,0),{p,f}=d;
   for(let s of [-1,1])for(let i=0;i<4;i++){
      const z=-4.65+3.1*i;
      const pane=p(0,'wall',s*3.032,1.853,z,.137,3.65,3.088,0x80a4b3,6);
      f(pane,s*3.023,.275,z,.269,.538,3.127,metal,48);
      f(pane,s*3.111,1.371,z,.14,.149,3.121,ivory,4);
      if(i===0||i===3)p(0,'core',s*3.06,1.835,z+(i===0?-1.474:1.474),.233,3.66,.305,alum,5);
      else f(pane,s*3.029,1.829,z-1.473,.195,3.656,.172,alum,5)
   }
   for(let i=0;i<4;i++){
      let z=-4.65+i*3.1;
      const cap=p(1,'floor',0,3.695,z,6.58,.423,3.148,0xa7b5ba,5);
      f(cap,0,3.438,z,5.837,.105,3.14,cream,49);
      for(let s of [-1,1]){
       f(cap,2.37*s,3.363,z,.133,.074,3.113,lit,7);
       f(cap,3.33*s,3.564,z,.142,.22,3.119,0x207b96)
      }
      p(0,'floor',0,.007,z,6.186,.106,3.151,0xa2a8a7,48)
   }
   const back=p(0,'wall',0,1.707,-6.111,6.084,3.411,.212,dark,5);
   f(back,0,1.748,-5.979,5.241,2.168,.082,0xffffff,233);
   for(let j of [-1,0,1]){
      const o=p(0,'trim',j*2.423,.581,-.224,.16,1.072,8.109,glass,6);
      f(o,j*2.423,1.126,-.224,.181,.116,8.234,metal,5);
      f(o,j*2.423,.153,-.224,.204,.174,8.231,dark,4)
   }
   for(let s of [-1,1])for(let i=0;i<11;i++)f(back,s*1.212,.105,-4.1+i*.668,2.074,.085,.585,0x525b63,5);
   const crown=p(0,'trim',0,3.274,6.207,6.561,1.017,.372,0x115471);
   f(crown,-2.754,3.279,6.418,.884,.914,.055,0xffffff,232);
   f(crown,-.295,3.276,6.418,3.949,.917,.061,0xffffff,k);
   f(crown,2.522,3.262,6.431,1.421,.914,.082,dark);
   letters(d,crown,2.522,2.905,6.517,.102,ext,amber,7);
   const guide=p(0,'trim',-3.081,1.922,6.812,.181,3.84,.185,metal,5);
   f(guide,-3.073,3.982,6.815,1.062,1.215,.341,dark);
   f(guide,-3.073,3.995,6.999,.978,1.106,.061,0xffffff,232);
   f(guide,-3.074,2.788,6.814,.948,.747,.268,0x126b7d);
   letters(d,guide,-3.064,2.527,6.991,.071,ext,ivory,7);
   return b
 }
