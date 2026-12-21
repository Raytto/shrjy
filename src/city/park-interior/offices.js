 function office(b,no){
   for(let l=1;l<3;l++){
     const y=l*b.step,hue=[0x3e8895,0xa95f42,0x44795f][(no+l)%3];
     const amber=l===1?0xffdf9e:0xb9ebec;
     const q=b.all.filter(o=>o.l===l&&o.type==='floor'&&o.y<y&&o.y>y-.14&&o.w>2.3);
     for(const o of q){
        const x=(o.x-b.x)*b.co-(o.z-b.z)*b.si,z=(o.x-b.x)*b.si+(o.z-b.z)*b.co;
        const side=x< -1;
        if(side){
          band(b,o,-2.498,y+.009,z,.947,.017,3.839,hue,4);
          band(b,o,-2.072,y+.021,z,.044,.012,3.806,amber,4)
        }else{
          band(b,o,x,y+.009,Math.sign(z)*3.559,2.638,.016,.836,hue,4);
          band(b,o,x,y+.021,Math.sign(z)*3.196,2.61,.013,.046,amber,4)
        }
     }
     for(let s of [-1,1]){
       const a=s<0?0:PI,z=s*4.984;
       if((l+no+(s===1?1:0))%2){
         computer(b,l,-.731,z,a,hue,(l+no)%4);
         computer(b,l,.727,z,a,0x405e6b,no%3);
         sofa(b,l,2.631,z,a,hue,1.546)
       }else{
         table(b,l,0,z+.028*s,a,hue);
         computer(b,l,2.638,z,a,hue,1)
       }
       if((l+no+s)%3===0)archive(b,l,-2.497,s*5.173,a,no,true);
       else computer(b,l,-2.468,z,a,0x38606f,2);
       board(b,l,2.713,s*5.418,a,s<0?202:203);
       lightbar(b,l,-1.937,s*3.688,0,.577,2.056,amber);
       lightbar(b,l,1.437,s*3.769,0,.562,2.314,0xeefbff);
       board(b,l,-1.416,s*1.369,-HPI,s<0?203:202)
     }
     archive(b,l,-3.593,l===1?-1.702:1.702,HPI,no);
     sofa(b,l,-1.748,l===1?1.436:-1.436,-HPI,hue,2.069);
     lightbar(b,l,-2.463,0,HPI,.433,2.622,amber);
     const plate=blockAt(b,l,'trim',2.746,y+2.28,-3.288,1.03,.354,.08,dusk,4,-HPI);
     band(b,plate,2.684,y+2.28,-3.288,1.017,.313,.052,0xffffff,200,-HPI);
     band(b,plate,2.746,y+2.767,-3.721,.042,.692,.04,steel,4);
     band(b,plate,2.746,y+2.767,-2.932,.042,.692,.04,steel,4)
   }
 }
 function roomFit(b,l,no){
   const y=l*b.step,hue=[0xb4783d,0x43737a,0x527e58,0xb35844][(l+no)%4];
   const inset=l>=2&&l<=4,x=inset?.575:0;
   const deck=b.all.find(q=>q.l===l&&q.type==='floor'&&q.y>=y-.122&&q.y<=y-.016&&(q.x-b.x)*b.co-(q.z-b.z)*b.si>0);
   if(deck){
     band(b,deck,1.604,y+.019,0,3.307,.023,.684,hue,4);
     band(b,deck,1.601,y+.031,.271,3.241,.016,.032,warm,4)
   }
   const work=[1,2,3,4,5,6].includes(l);
   if(work)computer(b,l,x,-1.289,0,hue,(l+no)%4,true);
   else table(b,l,x,-1.278,0,hue,true);
   if(l===4||l===3)archive(b,l,x,1.492,PI,no,true);
   else sofa(b,l,x,1.277,PI,hue,1.119,true);
   const xx=inset?-1.3:-1.719;
   board(b,l,xx,1.552,PI,l%2===1?202:203);
   lightbar(b,l,1.409,.239,0,.321,2.369,l%2?0xffe5b6:0xd5f1ff);
   lightbar(b,l,-.847,-.546,0,.333,1.41,0xf6f5e9)
 }

 function towerRooms(b,no){
   const names=['接待大厅','创意工作室','设计组','协作室','产品组','开发组','音效组','会议室','空中书吧','屋顶露台'];
   const local=o=>[(o.x-b.x)*b.co-(o.z-b.z)*b.si,(o.z-b.z)*b.co+(o.x-b.x)*b.si];
   // At 42 degrees a long facade sign's axis-aligned hit box can swallow the entire interior.
   // Keep its centre as a destructible mounting; the outer edges sit over the original wall.
   for(const o of b.all)if(o.type==='trim'&&o.w>2.3&&o.draw.some(d=>d.t>=80)&&abs(local(o)[1])>1.89){
     o.w=.917;o.d=.849
   }
   for(const o of b.all)if(o.type==='wallInner'&&o.l===0&&abs(local(o)[0]-1.04)<.01&&o.h>.89){
     o.w=.91;o.d=.858
   }
   function cabin(l,o,x,y,z,deck){
     const roof=l===9,w=roof?1.41:1.124,front=z+.149;
     const panel=(a,v,k,h,d,c,t=4,ext=0)=>band(b,o,x+a,y+v,front+ext,k,h,d,c,t);
     panel(0,1.118,w+.184,2.238,.197,dusk);
     for(let s of [-1,1]){
      panel(s*w*.251,1.048,w*.479,2.073,.048,s>0?0x8ca5ac:0x9fb9bf,5,.113);
      panel(s*(w*.5+.057),1.024,.037,2.078,.038,s>0?warm:light,7,.127);
      panel(s*w*.241,1.837,w*.418,.037,.021,0xbfd4da,4,.146)
     }
     panel(0,2.185,.996,.33,.046,0xffffff,201,.148);
     panel(0,.041,w+.171,.063,.433,0x6c767d,5,.212);
     panel(.37,1.14,.185,.369,.066,dusk,4,.178);
     panel(.37,1.186,.108,.053,.033,warm,7,.219);
     panel(.37,1.075,.108,.053,.033,light,7,.219);
     number(b,o,x-.246,y+1.558,front+.161,0,roof?'R':l+1,.033);
     const [X,Z]=worldPair(b,x,front+.181),[px,pz]=worldPair(b,2.539,l===0?.116:roof?.384:-.027);
     const a=roof?-b.rot+2.113:atan2(X-px,pz-Z)-1.133;
     parkLiftPoint(b,o,{x:X,z:Z,y:y+1.341,px,pz,py:y,a,level:l+1,label:names[l],deck})
   }
   for(let l=0;l<9;l++){
     const y=l?l*b.step+.0045:.027;
     const o=b.all.find(o=>o.l===l&&(l?o.parkCall:o.type==='wall'&&abs(local(o)[0]-2.513)<.11&&local(o)[1]<-1.44));
     if(!o)continue;
     const [x,z]=local(o);
     const deck=l?b.all.find(q=>q.l===l&&q.type==='floor'&&local(q)[0]>0):null;
     cabin(l,o,x,y,z,deck);
     if(!l){
       for(let s of [-1,1]){
         const a=s*HPI;
         const h=blockAt(b,0,'trim',s*3.439,2.146,0,1.351,.448,.118,dusk,4,a);
         band(b,h,s*3.506,2.146,0,1.256,.409,.042,0xffffff,201,a);
         band(b,h,s*3.439,1.916,0,1.253,.027,.14,warm,7,a)
       }
     }else if(typeof roomFit==='function')roomFit(b,l,no)
   }
   const h=b.H+1.086;
   const deck=blockAt(b,9,'floor',2.124,h-.094,0,2.82,.188,3.274,0x885f4c,51);
   for(let i=0;i<9;i++)band(b,deck,1.008+i*.288,h+.006,0,.015,.018,3.235,0x835a42,4);
   for(let i of [-1,1])for(let j=0;j<4;j++){
     const x=2.133+.697*(j-1.5),z=1.612*i;
     if(i<0&&j>0)continue;
     const post=blockAt(b,9,'trim',x,h+.538,z,.054,1.076,.068,steel,4);
     band(b,post,x,h+1.061,z,.734,.073,.075,brass,4);
     band(b,post,x,h+.993,z,.727,.043,.044,warm,7);
     band(b,post,x,h+.352,z,.726,.041,.043,steel,4)
   }
   for(let j=0;j<4;j++){
     const z=.804*(j-1.5),x=3.465;
     const post=blockAt(b,9,'trim',x,h+.55,z,.069,1.082,.051,steel,4);
     band(b,post,x,h+1.061,z,.075,.081,.835,brass,4);
     band(b,post,x,h+.992,z,.044,.043,.834,warm,7);
     band(b,post,x,h+.353,z,.043,.041,.831,steel,4)
   }
   const up=blockAt(b,9,'trim',2.497,h+1.228,-1.465,1.668,2.439,.474,0x496473,49);
   band(b,up,2.5,h+2.482,-1.246,1.903,.171,.961,0x81909b,4);
   band(b,up,2.5,h+2.386,-.851,1.786,.039,.095,warm,7);
   cabin(9,up,2.497,h,-1.375,deck)
 }
