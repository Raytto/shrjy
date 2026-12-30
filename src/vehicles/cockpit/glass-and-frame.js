 function viewMirror(m,x,y,z,w,h,u=0,d=512){
    piece(m,x,y,z,w+17,h+15,11,ink,0,0,0,0);
    piece(m,x,y+1,z+4,w+11,h+8,8,steel);
    piece(m,x,y,z+8,w+5,h+5,6,coal);
    screen(m,x,y,z+12,w,h,u,0,d,126);
    piece(m,x+w*.39,y-h*.5-4,z+10,6,2.4,4,teal,.9)
 }
 function mascot(m,x,y){
    const swing=sin(sim*3.01)*(.036+min(.094,v*.004))-.22*spin-(vehicle?.roll||0)*.54;
    place(post,m,x,y,0,1,0,0,swing);
    piece(post,0,-13,0,2.1,32,2,ink);
    piece(post,0,-28,1,7,7,6,gold,.81,0,0,.71);
    for(let k of sides)piece(post,k*11,-32,0,8,9,6,ink,0,0,0,k*-.294);
    piece(post,0,-41,1,26,19,11,ice,.54);
    for(let k of sides){
       piece(post,k*6,-41,8,7,6,2,ink,.26,0,0,k*.418);
       piece(post,k*6,-40,9.5,2,2,1,lit,1)
    }
    piece(post,0,-45,7.2,4,3,2,ink);
    piece(post,0,-52,1,13,5,6,orange,.8)
 }
 function breakGlass(c){
    if(hp>.788||two)return;
    const strike=!c.rig&&typeof GarageWear!=='undefined'?GarageWear.stamp?.(c):null;
    const side=strike?.side||1;
    // Kept on the outer panes, never through the central aiming corridor.
    const count=hp<.29?3:hp<.53?2:1;
    for(let j=0;j<count;j++){
       const k=j===0?side:-side;
       const x=k*A*(j===2?.686:.839),y=marine?-137:j===0?65:j===1?-66:249;
       const severity=strike?.zones?clamp((.872-hp)*2.48+.30*(strike.front||0),.479,1):1;
       const scale=clamp(A/764,.42,1.161)*(marine?.597:severity);
       anchor(glass,x,y,-226,scale,0,0,j*.937);
       for(let i=0;i<6;i++){
          const a=i*1.054+j*.817,l=22+(i*17+j*21)%36;
          let u=0,z=0;
          for(let q=0;q<3;q++){
             const b=a+.288*sin(12*i+j+q*2.67),dx=cos(b)*l*(.448+q*.406),dy=sin(b)*l*(.448+q*.406);
             bar(glass,u+1,z-1,u+1+dx,z-1+dy,0,2.74-.589*q,.5,0x263440,.67);
             bar(glass,u,z,u+dx,z+dy,1,1.95-.392*q,.5,0xcbebef,.73);
             if(q===1&&i%2===0)bar(glass,u,z,u+cos(b+.84)*l*.483,z+sin(b+.84)*l*.483,1,1.41,.6,ice,.799);
             u+=dx;z+=dy
          }
       }
       dot(glass,0,0,1,12,2,0xbae3eb,.77);
       if(strike)for(let i=0;i<5;i++){
          const a=i*1.047+j*.817,r=22+7*sin(i+id),d=1.07;
          bar(glass,cos(a)*r,sin(a)*r,cos(a+d)*(r+4),sin(a+d)*(r+4),1,1.27,.42,ice,.574)
       }
    }
 }
 // The same rear atlas feeds both side mirrors. A shallow wide-angle
 // lower mirror crops the road, with a larger field than the upper pane.
 function truckMirrors(){
    for(const k of sides){
       anchor(post,k*A*(compact?.856:.865),compact?82:71,-86,compact?.89:.984,0,-k*.037);
       const end=k*A*.156;
       bar(post,0,48,end,106,-9,10,16,coal);
       bar(post,0,-83,end,-117,-9,9,15,steel);
       piece(post,k*47,-18,-2,9,176,14,ink);
       piece(post,k*49,-4,5,3,106,4,steel);
       viewMirror(post,0,0,0,79,111,k<0?19:406,87);
       piece(post,0,-95,-1,93,57,14,ink);
       piece(post,0,-95,6,85,49,8,steel);
       screen(post,0,-95,11,80,44,k<0?16:359,51,137,74);
       piece(post,0,-124,3,72,4,6,paint,.38)
    }
 }
 function windows(c){
    if(two)return;
    const rim=clamp(31*A/737,17,45),alpha=Tall?.052:.118;
    
    anchor(trim,0,0,-157);
    for(let k of sides){
       const x=k*A;
       if(!marine){
          const x1=x*(1-alpha),x2=x*1.039;
          const z1=air?329:kind===4?534:554;
          const z2=kind===4?-245:air?66:-231;
          bar(trim,x1,z1,x2,z2,-3,rim+14,22,ink);
          bar(trim,x1,z1,x2,z2,7,rim,17,kind===5?body:coal);
          bar(trim,x1-k*rim*.295,z1,x2-k*rim*.295,z2,16,4.5,3,steel);
          if(air){
             const xx=x*(id===19?.537:.679);
             bar(trim,x1,z1,xx,459,1,rim+14,18,ink);
             bar(trim,x1,z1,xx,459,13,rim,17,body);
             bar(trim,xx,459,x*.294,514,2,rim,17,coal);
             bar(trim,x1,z1,xx,459,21,4.1,6,edge,.623);
             bar(trim,x*1.038,82,x*.779,-328,4,rim+9,16,ink);
             bar(trim,x*1.038,82,x*.779,-328,12,12,8,body);
             bar(trim,x*1.038,82,x*.779,-328,18,3,7,steel,.534)
          }else{
             bar(trim,x*.297,533,x*.968,456,1,63,8,ink);
             bar(trim,x*.382,522,x*.986,449,9,18,7,coal);
             if(kind===3||kind===5){
                for(let j=0;j<3;j++)dot(trim,x1+(x2-x1)*(.208+j*.139),z1+(z2-z1)*(.208+j*.139),17,9,4,alloy)
             }
          }
       }else{
          bar(trim,x*1.05,-208,x*.751,-58,5,18,11,steel);
          bar(trim,x*1.05,-208,x*.751,-58,12,4,6,ice,.731);
          bar(trim,x*.751,-58,x*.462,-31,5,8,9,alloy);
          bar(trim,x*.462,-31,x*.393,-201,7,5,6,steel);
          bar(trim,x*.917,-199,x*.711,-111,6,5,9,paint)
       }
    }
    if(air){
      piece(trim,0,504,10,A*.781,42,13,coal);
      if(id===18){
         piece(trim,0,475,13,A*.379,53,44,ink);
         for(let i=-2;i<=2;i++)piece(trim,i*min(24,A*.064),457,39,min(17,A*.046),9,6,i===0?orange:led,.71)
      }
    }
    if(!marine&&!air){
       piece(trim,0,514,4,A*2.31,52,21,coal);
       if(id===48){
          // Cybercab 实车无内后视镜：顶置流线黑壳双目 FSD 视觉摄像头模组
          piece(trim,0,470,12,min(220,A*.30),66,46,0x11151c);
          piece(trim,0,450,24,min(176,A*.24),28,32,0x191f28);
          for(const k of sides)dot(trim,k*26,454,40,14,8,0x274c6b,.35);
          dot(trim,0,454,41,8,5,0x38d8ff,.75)
       }else if(!busy){
          const w=Tall?A*(W<401?.632:.666):clamp(A*.395,163,326),h=w*.247;
          const x=A*(Tall?W<401?.087:.181:.137);
          const y=(Tall&&W<401?379:466)-h*.52;
          anchor(post,x,y,-119,1,0,-.037);
          const reach=522-y-h*.5;
          piece(post,0,h*.51+reach*.5,-15,36,reach+27,18,ink);
          piece(post,-3,h*.5+23,-3,18,41,12,coal);
          viewMirror(post,0,0,0,w,h);
          if(!Tall&&(kind===1||id===4))mascot(post,w*.412,-h*.5-3)
       }
       if(id===47&&!narrow)truckMirrors();
       if((kind===4||id===14)&&!Tall&&!compact){
          for(let k of sides){
             const x=k*A*.913;
             anchor(post,x,62,-83,.94);
             bar(post,0,42,k*A*.14,78,-3,11,16,coal);
             bar(post,0,-56,k*A*.146,-63,-3,9,15,steel);
             viewMirror(post,0,0,0,85,117,k<0?0:419,93)
          }
       }
    }
    if(kind===6&&c.siren){
       for(let k of sides){
          const on=(floor(sim*4.12)%2===0)===(k<0);
          piece(trim,k*A*.712,481,22,201,9,9,on?k>0?blue:red:coal,on?1:0)
       }
    }
    breakGlass(c)
 }

 // Side doors, roof, passenger seat and rear shelf share the same fixed
 // coordinates as the windshield. Turning the head never animates a panel.
 function surround(c){
    if(two)return;
    const half=A*1.206,front=-165,rear=cabF+1180,depth=rear-front,mid=(rear+front)*.5;
    const sill=marine?-236:air?-342:-283,roof=551;
    const seat=cabF+119;
    stand.identity();
    piece(stand,0,-798,mid,2*half,40,depth,ink);
    // Low glances expose the footwell, lap, stitching and centre console.
    const clothes=wornTone('legs',player.pants??0x22344b),shoes=wornTone('feet',ink);
    const wear=guard?.kit?.wear;
    const shorts=wear&&!Online.arena&&!wear.legs&&!OutfitData.catalog[wear.body]?.suit;
    const shin=shorts?player.skin??WardrobeB.colour(People.shape(player.character),'skin'):soft(clothes,.851);
    for(const k of sides){
       const x=k*136;
       piece(stand,x,-556,cabF-182,153,146,564,clothes,0,-k*.052,-.136);
       piece(stand,x+k*14,-518,cabF-422,154,162,155,clothes,0,0,-.151);
       piece(stand,x+k*14,-635,cabF-471,142,242,135,shin,0,0,.249);
       piece(stand,x+k*8,-727,cabF-536,121,94,216,shoes);
       piece(stand,x+k*8,-754,cabF-536,122,14,218,slate);
       for(let i=0;i<3;i++)piece(stand,x+k*8,-683,cabF-603+i*25,88,6,9,steel);
       piece(stand,x,-454,cabF-343,114,5,9,soft(clothes,1.22));
    }
    piece(stand,0,-694,cabF+42,532,129,663,coal);
    piece(stand,394,-622,cabF-282,215,319,713,carbon);
    piece(stand,394,-456,cabF-282,196,21,701,slate);
    piece(stand,394,-441,cabF-443,152,15,295,ink);
    piece(stand,395,-399,cabF-455,41,86,39,silver);
    piece(stand,395,-354,cabF-455,84,49,83,coal);
    piece(stand,395,-327,cabF-457,69,8,61,edge);
    piece(stand,397,-429,cabF-91,174,53,272,body);
    piece(stand,320,-402,cabF-91,3,4,249,paint,.22);
    if(!marine){
       piece(stand,0,roof+28,mid,half*2+34,52,depth,coal);
       piece(stand,0,roof+3,mid,half*1.89,12,depth-145,carbon);
       piece(stand,0,roof-11,cabF-217,206,24,111,ink);
       piece(stand,0,roof-24,cabF-221,138,4,42,alloy,.34);
       for(const k of sides){
          piece(stand,k*half*.966,roof-19,mid,half*.094,65,depth,ink);
          piece(stand,k*half*.972,roof-41,mid,half*.084,9,depth,edge,.16);
          piece(stand,k*half*.57,roof-11,58,half*.644,26,320,slate);
          piece(stand,k*half*.57,roof-26,58,half*.59,6,278,coal);
          piece(stand,k*half*.915,roof-63,cabF,27,16,202,alloy);
          for(const f of [-1,1])piece(stand,k*half*.94,roof-48,cabF+f*95,half*.067,40,22,coal)
       }
    }
    for(const k of sides){
       const x=k*half;
       piece(stand,x,sill-302,mid,44,605,depth,body);
       piece(stand,x-k*23,sill-6,mid,38,37,depth,coal);
       piece(stand,x-k*46,sill-14,mid,9,8,depth,alloy,.28);
       piece(stand,x-k*26,sill-108,mid,17,9,depth,paint,.33);
       if(!marine){
          for(const z of [seat+293,rear-28]){
             piece(stand,x,sill+(roof-sill)*.5,z,41,roof-sill+38,81,ink);
             piece(stand,x-k*22,sill+(roof-sill)*.5,z,14,roof-sill+9,53,coal)
          }
          piece(stand,x-k*44,sill-81,seat-318,48,69,226,ink);
          piece(stand,x-k*62,sill-74,seat-318,34,19,136,silver);
          piece(stand,x-k*69,sill-166,seat-76,137,38,622,carbon);
          piece(stand,x-k*81,sill-144,seat-76,117,11,535,slate);
          for(let i=0;i<3;i++)piece(stand,x-k*88,sill-134,seat-246+i*48,35,8,29,i===0?led:ink,.36);
          if(!air&&!Tall&&kind!==4&&id!==14&&(id!==47||narrow)){
             trs(post,x+k*104,sill+186,front+208,1,1,1,-k*.69);
             piece(post,-k*77,-73,-13,211,29,46,coal,0,0,0,k*.32);
             piece(post,-k*148,-106,-12,89,69,61,ink);
             viewMirror(post,0,0,0,159,91,k<0?0:294,218)
          }
       }
    }
    piece(stand,0,sill-234,rear,half*2,485,65,body);
    piece(stand,0,sill,rear-79,half*2,46,185,coal);
    if(!marine){
       piece(stand,0,roof-65,rear,2*half,144,66,carbon);
       for(const k of sides){
          piece(stand,k*half*.939,128,rear,half*.147,796,86,coal);
          const x=k*half*.51;
          piece(stand,x,sill-149,rear-158,half*.82,446,178,carbon);
          for(const d of sides)piece(stand,x+d*72,sill+91,rear-143,17,183,17,silver);
          piece(stand,x,sill+201,rear-143,295,149,123,ink);
          piece(stand,x,sill+210,rear-213,273,113,27,coal);
          piece(stand,x,sill+182,rear-229,194,6,8,edge,.22)
       }
    }
 }
