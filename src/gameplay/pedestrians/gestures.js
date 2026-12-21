 // Articulated reactions near the player. The whole character is still drawn
 // by personMesh; a 0 keeps its stock face, 1 keeps its arms, 2 replaces both.
 const twist=M(),sides=[-1,1],ink=0x182538,paper=0xf6f0e4,mint=0x4edaca;
 function draw(n,base,head,face){
    const r=n.rn;
    if(!r||dyn.mesh.count>21800)return 0;
    const dx=n.x-camera.position.x,dy=n.y+1.4-camera.position.y,dz=n.z-camera.position.z,d=dx*dx+dy*dy+dz*dz;
    if(d>(budget.tier>1?21:16)**2)return 0;
    const close=d<10.8**2,detail=d<6.9**2;
    const act=r.end>sim&&(!vehicle&&!playing(guard)||urgent(r.act))&&(!protectedByTask(n)||r.curb&&curbside(n))&&!occupied(n)&&!n.panic&&!n.wave?r.act:'';
    const worry=n.panic||r.mood==='alarm'||act==='shield',cross=n.angry||n.strike>0;
    const harm=n.down>0||n.rescuedDown>0;
    const happy=!worry&&!cross&&!harm&&(n.wave>0||n.follow||act==='chat'||r.mood==='relief'||act==='sip');
    const curious=r.mood==='wary'||act==='watch'||act==='help';
    const elapsed=sim-r.start,local=sim*2.6+r.key,voicing=sayWho===n&&now<talkEnd&&!harm;
    let u=act?clamp(min(elapsed,r.end-sim)*3.1):0;u*=u*(3-2*u);
    if(act||voicing||worry){
       let nod=act==='notes'||act==='route'?.36:act==='sip'?-.17:act==='shield'?.28:act==='photo'?.071:act==='listen'||act==='chat'?sin(elapsed*7)*.116:act==='stretch'?-.18:0;
       let yaw=act==='watch'?sin(elapsed*4)*.23:act==='chat'?.12*sin(local*2):0;
       if(r.curb&&act==='help')yaw=clamp(ang(n.a,r.turn),-.61,.61);
       if(act&&wantsPhone(n))nod-=.314;
       head.multiply(trs(twist,0,0,0,1,1,1,yaw*u,(nod*u)+(voicing?.044*sin(local*4):0),act==='call'||act==='help'?.157*u:worry?.043*sin(local*4):0))
    }
    const blink=harm||!worry&&((sim+r.key*1.217)%(3.1+r.key%6*.39)<.105||act==='phew'&&elapsed<.66);
    face.blink=blink;
    face.expression=harm?'down':worry||cross?'panic':voicing?'talk':happy?'smile':curious?'watch':act;
    if(close){
       if(n.courier){
          model(head,0,.317,.016,.491,.047,.49,ink);
          model(head,0,.253,.265,.23,.051,.012,paper)
       }else if(n.work&&n.role===0&&!n.vendor){
          model(head,0,.293,-.046,.498,.031,.104,ink);
          for(const q of sides){
             model(head,q*.239,.143,-.046,.046,.298,.103,ink);
             model(head,q*.252,-.004,-.046,.088,.211,.181,ink);
             model(head,q*.303,-.004,-.046,.025,.119,.105,0x389ead)
          }
       }else if(n.work&&n.role===2){
          model(head,.238,.031,.033,.03,.034,.277,0xf1c152,0,0,.35);
          model(head,.238,.078,-.112,.033,.038,.057,0xb44040,0,0,.35)
       }else if(n.vendor&&!n.cc){
          model(base,0,.082,.187,.393,.427,.043,paper);
          model(base,0,.03,.217,.267,.132,.027,n.palette);
          model(base,0,.075,.236,.243,.024,.011,paper)
       }
    }
    if(!act)return 1;
    arms(n,base,act,u,elapsed,detail);
    return 2
 }
 // Two equal links. The elbow prefers the outside of the body; its bend
 // comes from shoulder-to-hand distance, so both hands meet the same prop.
 function arm(b,n,q,h,v,d,u){
    const x=q*.354,y=.358;
    h=mix(q*.389,h,u);v=mix(-.15,v,u);d=mix(.046,d,u);
    const i=h-x,j=v-y,k=d,l=i*i+j*j+k*k;
    const dot=(q*.38*i-j-.09*k)/max(.0001,l);
    const tx=q*.38-i*dot,ty=-1-j*dot,tz=-.09-k*dot;
    const bend=sqrt(max(0,.069696-l*.25)/max(.0001,tx*tx+ty*ty+tz*tz));
    const X=x+i*.5+tx*bend,Y=y+j*.5+ty*bend,Z=k*.5+tz*bend;
    People.art.arm(People.of(n),b,q,V(x,y,0),V(X,Y,Z),V(h,v,d),People.detail(n))
 }
 function arms(n,b,a,u,t,detail){
    const wobble=sin(t*6.7),rise=sin(t*3.4),shell=0x233348;
    let lx=-.38,ly=-.139,lz=.071,rx=.38,ry=-.139,rz=.071;
    if(a==='photo'){
       lx=-.178;rx=.178;ly=ry=.498+.011*rise;lz=rz=.359
    }else if(a==='notes'||a==='route'){
       lx=-.17;ly=.234;lz=.396;rx=.102+.064*wobble;ry=.259+.049*rise;rz=.363
    }else if(a==='sip'){
       lx=-.149;ly=.487+.038*rise;lz=.319
    }else if(a==='stretch'){
       rx=.434+.047*rise;lx=-rx;ly=ry=.84+.018*wobble;lz=rz=.032
    }else if(a==='shield'){
       lx=-.267;rx=.267;ly=ry=.682+.03*wobble;lz=rz=.183
    }else if(a==='call'||a==='help'){
       lx=-.363;ly=.571;lz=.116;
       rx=a==='help'?.236:.414;ry=a==='help'?.403+.041*wobble:.12+.042*rise;rz=a==='help'?.464:.353
    }else if(a==='watch'){
       rx=.197;ry=.747+.013*rise;rz=.276
    }else if(a==='phew'){
       rx=.127+.135*rise;ry=.691;rz=.273;
       lx=-.26;ly=.241;lz=.272
    }else if(a==='chat'){
       rx=.314+.079*rise;ry=.354+.114*wobble;rz=.406;
       lx=-.262;ly=.15-.06*rise;lz=.329
    }else if(a==='listen'){
       rx=.147;ry=.367+.027*rise;rz=.242;
       lx=-.094;ly=.129;lz=.282
    }
    arm(b,n,-1,lx,ly,lz,u);arm(b,n,1,rx,ry,rz,u);
    if(u<.17)return;
    const x=mix(-.389,lx,u),y=mix(-.15,ly,u),z=mix(.046,lz,u);
    if(a==='photo'){
       const X=x+.172,Z=z+.071,snap=t>.98&&t<1.106;
       model(b,X,y,Z,.314,.183,.064,shell);
       model(b,X+.07,y+.019,Z+.044,.101,.106,.033,0x566572);
       model(b,X+.07,y+.019,Z+.066,.066,.069,.025,snap?paper:0x4699ad,snap?7:0);
       model(b,X,y,Z-.037,.261,.131,.017,0x66bfd1,7);
       model(b,X-.079,y+.026,Z+.041,.051,.035,.02,snap?0xfcfbe8:0xffbc4c,snap?7:0);
       if(detail)model(b,X-.07,y+.095,Z,.048,.023,.038,paper)
    }else if(a==='notes'||a==='route'){
       const X=x+.145,Z=z+.055,delivery=a==='route';
       model(b,X,y,Z,.298,.289,.037,delivery?0xfab339:0x245c73,0,0,.43);
       model(b,X,y-.011,Z+.024,.225,.207,.021,paper,0,0,.43);
       model(b,X-.032,y-.035,Z+.027,.067,.037,.028,0x18746c,0,0,.43,-.66);
       model(b,X+.019,y-.004,Z+.044,.126,.037,.025,0x18746c,0,0,.43,.86);
       model(b,X,y+.115,Z+.076,.116,.056,.032,shell,0,0,.43);
       if(detail)model(b,mix(.389,rx,u),mix(-.15,ry,u)+.055,mix(.046,rz,u),.039,.219,.032,delivery?ink:0xe8af32,0,0,-.35,-.39)
    }else if(a==='sip'){
       const X=x+.095,Y=y+.038;
       model(b,X,Y,z,.132,.176,.137,0xb96b36,0,0,-.36);
       model(b,X,Y+.082,z-.032,.157,.045,.157,paper,0,0,-.36);
       model(b,X,Y,z+.007,.144,.064,.143,0x367958,0,0,-.36)
    }else if(a==='call'||a==='help'){
       model(b,x+.072,y+.054,z-.064,.044,.261,.138,shell,0,0,-.19);
       model(b,x+.098,y+.057,z-.064,.013,.22,.105,mint,7,0,-.19);
       model(b,x+.046,y+.131,z-.107,.014,.049,.038,0xb4cccf)
    }
 }
