 function stair(b,no){
   const step=b.step,turn=2.014,north=-2.18,south=-1.133,lo=.173,hi=2.147,accent=[0x2494af,0xd57339,0x319269][no-2];
   function run(l,y,z,n,west){
    const d=(hi-lo)/n,r=(west?turn:step-turn)/n,k=west?-1:1,base=west?hi:lo;
    for(let i=0;i<n;i++){
     const x=base+k*d*(i+.5),top=y+(i+1)*r;
     let o=blockAt(b,l,'step',x,top-.079,z,d+.011,.158,.982,0xd2c8b6,48);
     band(b,o,x-k*(d*.5-.029),top+.007,z,.058,.019,.957,i===n-1?warm:accent,i===n-1?7:4);
     band(b,o,x-k*(d*.5-.024),top-.139,z,.042,.215,.974,0x9d8973,4);
     if(west){
       const edge=z+.512;
       longBeam(b,o,x-k*d*.51,top+.731,edge,x+k*d*.51,top+.731+r,edge,.061,brass);
       if(i%2===0||i===n-1)band(b,o,x,top+.409,edge,.039,.878,.049,steel,4)
     }
    }
   }
   for(let l=0;l<2;l++){
    const y=l*step;
    run(l,y,south,8,true);
    run(l,y+turn,north,6,false);
    const half=blockAt(b,l,'floor',-.331,y+turn-.091,-1.647,1.029,.182,2.111,0xbfaf9b,48);
    band(b,half,-.331,y+turn-.176,-1.633,.657,.043,.156,warm,7);
    const back=blockAt(b,l,'trim',-.803,y+turn+.451,-1.645,.083,.913,2.083,glass,6);
    band(b,back,-.806,y+turn+.944,-1.645,.116,.066,2.099,brass,4);
    const side=blockAt(b,l,'trim',-.315,y+turn+.456,-.625,.998,.913,.082,glass,6);
    band(b,side,-.309,y+turn+.944,-.626,1.081,.064,.136,brass,4);
    const full=blockAt(b,l+1,'floor',3.062,y+step-.095,-1.692,1.841,.19,2.271,0xc9c3b6,48);
    band(b,full,3.062,y+step+.012,-1.841,1.568,.023,.92,dusk,5);
    band(b,full,3.062,y+step+.026,-1.461,1.556,.019,.082,accent,7);
    band(b,full,3.112,y+step-.124,-1.648,1.055,.071,.212,0xfff1c5,7);
    for(let side of [-1,1]){
     const s=side<0?-.741:3.916;
     let r=blockAt(b,l,'trim',s,y+step*.5,-.648,.105,step,.119,steel,4);
     band(b,r,s+.018,y+step*.5,-.572,.043,step-.308,.044,light,7)
    }
   }
   // Balustrade faces the open court. Leave a straight, full-height crossing at ground level.
   for(let l=0;l<3;l++){
    let y=step*l;
    const p=blockAt(b,l,'trim',1.594,y+step-.218,-.597,4.857,.359,.182,0x667b82,4);
    band(b,p,1.594,y+step-.132,-.476,4.91,.093,.099,accent,4);
    band(b,p,1.594,y+step-.396,-.598,4.796,.049,.161,warm,7);
    band(b,p,1.461,y+step-.248,-1.649,1.993,.071,.133,0xfff3d7,7);
    if(l){
     const face=blockAt(b,l,'trim',3.036,y+.494,-.586,1.838,.973,.125,glass,6);
     band(b,face,3.036,y+1.026,-.59,1.906,.078,.16,brass,4);
     const curb=blockAt(b,l,'trim',3.986,y+.407,-1.647,.152,.787,2.106,glass,6);
     band(b,curb,3.991,y+.992,-1.646,.094,.109,2.138,brass,4);
     band(b,curb,3.995,y+1.011,-1.645,.157,.048,2.128,warm,7);
     band(b,curb,3.971,y+1.656,-1.707,.111,1.811,.127,steel,4);
     number(b,curb,3.891,y+1.711,-1.69,-HPI,l+1,.071);
     if(l===2){
      let rail=blockAt(b,l,'trim',2.149,y+.43,south,.159,.852,.996,glass,6);
      band(b,rail,2.144,y+.908,south,.158,.079,1.027,brass,4)
     }
    }
   }
   const cap=blockAt(b,3,'floor',1.596,b.H-.096,-1.634,4.92,.194,2.236,glass,6);
   for(let i=-2;i<=2;i++)band(b,cap,1.592+1.029*i,b.H+.059,-1.635,.092,.124,2.263,alumTone,5);
   const banner=blockAt(b,0,'trim',3.861,2.731,-1.614,.146,.63,2.048,dusk,4);
   band(b,banner,3.944,2.741,-1.614,1.984,.591,.061,0xffffff,200,HPI);
   band(b,banner,3.04,2.73,-.461,1.588,.492,.111,0xffffff,200);
   const floor1=blockAt(b,0,'floor',2.955,.041,south,1.46,.076,.94,dusk,4);
   for(let i=0;i<2;i++)for(let s of [-1,1])band(b,floor1,2.654+i*.479,.083,south+s*.117,.362,.017,.083,warm,7,-s*.731);
   number(b,banner,3.848,2.546,-.263,0,1,.042);
 }
