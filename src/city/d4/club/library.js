   // Reading room along the south window. The turquoise benches face the
   // passage, with a free approach around the side of every board.
   function library(){
     const z=33.538;
     for(let i=0;i<5;i++){
       const x=-27.732+i*2.879,q=at(x,z,PI),o=q.block(0,1.755,0,2.876,3.398,.509,cocoa,51);
       q.f(o,0,1.974,.267,2.793,2.678,.038,0xffffff,572);
       for(let j=0;j<5;j++)q.f(o,0,.627+j*.673,.299,2.856,.062,.149,walnut,51);
       q.f(o,0,1.992,.304,.052,2.759,.156,walnut,51);
       q.f(o,0,3.431,.334,2.848,.054,.167,warm,7);
       if(i%2===1)succulent(frame(b,x,z,PI),o,.942,1.997,.357);
       const booth=at(x,32.36,PI),s=booth.block(0,.289,0,2.862,.481,.756,cocoa,51,'bench');
       booth.f(s,0,.547,0,2.859,.142,.789,mint);
       booth.f(s,0,.982,-.331,2.862,.971,.191,0x472c27,51);
       booth.f(s,0,1.161,-.227,2.838,.365,.117,mint);
       booth.f(s,0,1.437,-.324,2.865,.078,.245,oak,51);
       const [px,pz]=booth.uv(-1.051,1.013);
       booth.stop(s,'bench','D4 · 书吧卡座',.944,.033,1.898,.941,0,{seatY:.158,px,pz,py:Y});
       const f=at(x,31.353),t=f.host(0,.472,0,1.161,.817,.914,walnut);
       f.f(t,0,.826,0,1.163,.098,.917,oak,51);
       f.round(t,0,.461,0,.109,.674,.109,coal,5);
       f.round(t,0,.106,0,.503,.091,.505,coal,5);
       f.f(t,-.124,.887,0,.759,.025,.759,0xffffff,573);
       for(let k=0;k<9;k++){
         const col=[0,1,3,6,5,3,4,6,7][k],row=[0,2,1,0,3,4,6,5,7][k];
         f.round(t,-.124+(col-3.5)*.087,.927,(row-3.5)*.087,.066,.054,.066,k<5?0x251f26:ivory)
       }
       tissues(f,t,.387,.887,-.19);
       chair(x,30.439,0,Y,'D4 · 桌游椅',walnut,-1);
       pendant(x,31.28,.487,2.55);
       mat(x,31.082,2.284,2.705,0xad9786,48)
     }
     for(let x of [-26.743,-17.327]){
       boxGarden(x,28.44,4.84);
       strip(x,29.018,3.9);
       ribbon(x,28.44,PI,3.54)
     }
     sign(-22.044,28.404,PI,566,2.75);
     sign(-29.29,30.908,HPI,583,3.292);
     pane(-14.162,31.184,HPI,5.423,cocoa)
   }
