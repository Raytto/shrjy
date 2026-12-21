function tencentHouse(u,v,width,depth,H,B=false){
 const floors=[0,2,5,8,11,14,17],b=site('腾讯成都大厦 · '+(B?'B 座':'A 座'),...gp(35,u,v),width,depth,H,6,B?.001:.007,'compound');
 const side=B?-1:1,ivory=0xf3f6f7,frame=0xb7cad3,glass=0xd6e6f4,navy=0x234869;
 b.storeys=17;b.tex=182;b.frame=ivory;
 const fh=(H-4.2)/17;
 const dx=width*.145,dz=depth*.164;
 const corner=5.26;
 const terrace=l=>{
    const q=l>=5?2:l>=4?1:0;
    const a=q*width*.104,c=q*depth*.087;
    const w=-width/2+a,e=width/2,n=-depth/2+(B?c:0),s=depth/2-(B?0:c);
    return [w,e,n,s]
 };
 function sidePanel(a,z,l,y,t,n,outer,door=false,plate=0,mark=false){
    const f=TianfuSky.ribbonSide(b,a,z),L=f.len;
    let N=ceil(L/10.371),base=l===0?5.786:0;
    if(door&&N%2===0)N++;
    const w=L/N;
    for(let i=0;i<N;i++){
       const u=(i+.5-N*.5)*w,h=t-y-base;
       if(base>0){
         if(door&&i===floor(N/2)){
            arcadeDoor(f,0,u,w,base,plate,navy,0xc4edff);
         }else{
            const q=towerStrip(f,l,'wall',u,base*.5,w,base,185,1,1.37,0xa1bfcd);
            f.trim(q,u,base-.088,.086,w+.241,.476,.762,ivory,4);
            f.trim(q,u,.337,.14,w+.044,.682,.463,0x566574,48);
            if(w>3.821){
               f.trim(q,u-w/2+.309,base*.5,.443,.659,base,1.438,0x929da1,48);
               f.light(q,u,4.566,.128,w,.146,.209,0xfcf8e1,0xffdd9c)
            }
         }
       }
       const p=towerStrip(f,l,'wall',u,t-h/2,w+.087,h,182,base?1:n,1.543,outer?0xc6daed:0xb5cbd0);
       for(let j=0;j<(base?1:n);j++){
          const T=t-j*fh;
          f.trim(p,u,T-.795,.181,w+.134,1.462,.766,ivory,4);
          f.trim(p,u,T-.12,.588,w+.104,.145,.043,0xbac5c6,48);
          if(outer&&(l===5&&j===0||l===0||l===3&&j===0))f.light(p,u,T-.356,.579,w+.089,.087,.108,0xe9f6fc,0x98d4f2)
       }
       if(mark&&l===5&&i===floor(N*.691)){
          const x=clamp(u,-f.len*.5+9.6,f.len*.5-9.6);
          f.board(l,x,t-3.31,.865,18.43,3.521,360,0xc0d0df)
       }
    }
 }
 for(let l=0;l<6;l++){
   const y=fh*floors[l],t=fh*floors[l+1],n=floors[l+1]-floors[l],h=t-y;
   const [w,e,a,q]=terrace(l),wall=roundedOutline(w,e,a,q,corner,3);
   const inwall=[[-dx,dz],[dx,dz],[dx,-dz],[-dx,-dz]];
   for(let j=0;j<wall.length;j++){
      const A=wall[j],T=wall[(j+1)%wall.length];
      const face=Math.floor(j/4),long=j%4===3,main=long&&face===(B?1:3);
      sidePanel(A,T,l,y,t,n,true,long&&(face===1||face===3),main?87:0,main)
   }
   for(let j=0;j<4;j++)sidePanel(inwall[(j+1)%4],inwall[j],l,y,t,n,false,j===0||j===2);
   const floor=(x0,x1,z0,z1,Y,th=.236)=>horizontalSlab(b,l,Y-.5*th,x1-x0,z1-z0,0xbfcacd,48,14.56,th,(x0+x1)*.5,(z0+z1)*.5);
   const storey=Y=>{
     floor(w+.958,e-.958,dz,q-.947,Y);floor(w+.958,e-.958,a+.947,-dz,Y);
     floor(w+.958,-dx,-dz,dz,Y);floor(dx,e-.958,-dz,dz,Y);
   };
   storey(t);if(!l)storey(.122);
   for(let sg of [-1,1]){
     for(let k of [-1,1]){
       const x=sg*(dx+4.35),z=k*(dz+4.51);
       blockAt(b,l,'core',x,y+h*.5,z,2.588,h,2.574,0x81929c,48)
     }
   }
   if(l===3||l===4){
      const [W,E,A,Q]=terrace(l+1);
      greenDeck(b,l,(W+w)*.5,(a+q)*.5,t,W-w-2.63,q-a-17.621);
      greenDeck(b,l,(W+E)*.5,B?(a+A)*.5:(q+Q)*.5,t,E-W-16.432,(q-Q+A-a)*.53)
   }
   if(l===5){
      for(let s of [-1,1]){
        const X=e-9.81,Z=dz*s*.83;
        const a=blockAt(b,l,'trim',X,t+1.879,Z,13.44,3.758,10.2,0x90a0a7,49);
        band(b,a,X,t+3.87,Z,13.913,.228,10.556,0xd2d9dc,48);
        for(let j=-1;j<=1;j++)band(b,a,X+j*4.2,t+4.09,Z,3.2,.178,3.225,0x41515c,5,0,0,0,1,1,pillars)
      }
      greenDeck(b,l,(w+e)/2,B?q-6.11:a+6.141,t,e-w-12.464,4.521,0);
      greenDeck(b,l,w+3.28,(q+a)/2,t,2.771,depth*.42);
   }
 }
 // Small garden, four paths to the lobby and the open sky in the centre.
 for(const sx of [-1,1])for(const sz of [-1,1])greenDeck(b,0,sx*dx*.566,sz*dz*.616,0,dx*.596,dz*.474,0);
 return b
}
plantYard(35,-82,386,370,898,({rect,box,path,circle,pavers,radar})=>{
 const stone=radar?'#4b6066':'#bbbcb4',green='#77915e';
 for(const [x,z,w,d] of [[237,478,109,120],[43,711,77,143]]){
    box(x,z,w+26,d+26,stone);box(x,z,w*.41,d*.422,green);box(x,z,w+60,11.5,stone);box(x,z,11.1,d+53,stone);
    circle(x,z,7.14,7.14,'#9da9a1');circle(x,z,5.96,5.96,'#e2d6ba');
    if(!radar)pavers(x-w*.5-12,z-d*.5-9,x+w*.5+12,z+d*.5+9,'#85898069',5);
 }
 path(stone,11,[182,546],[303,548],[324,544],[335,490],[327,435],[294,407],[204,404],[167,412],[158,495],[170,542]);
 path('#788e5b',11.67,[314,454],[319,530]);path('#82955e',9,[160,446],[163,531]);
 rect(129,620,264,831,stone);
 path(stone,7,[89,590],[100,646],[97,802],[87,836],[56,845]);
});
breezeway(35,11.56,[-321,393],[0,393],[121,392],[344,379]);
breezeway(35,6.6,[125,391],[122,488],[124,576]);
breezeway(35,8.4,[95,576],[93,718],[97,817],[101,868]);
breezeway(35,12.1,[-56,393],[-53,578],[-46,861],[-41,1091],[-32,1198]);
breezeway(35,11.85,[-492,858],[-46,861],[183,870],[365,867]);
function techSquare(){
 tencentHouse(237,478,87.84,96.3,75.75);
 tencentHouse(43,711,60.77,113.66,76.65,true);
 kioskSign(35,267,550,8.45,-.004,87);
 kioskSign(35,64,620,7.462,PI,360);
 for(const q of [[158,417,164,548,6.93,1.34,16],[315,416,319,528,6.81,1.22,2],[213,545,178,545,7.12,.932,3],[275,408,178,408,7.17,.834,6],[-3,622,-5,798,8.16,.99,2],[77,807,-4,807,7,1,5],[268,629,277,821,9.47,1.047,4]])stripTrees(35,...q)
}
