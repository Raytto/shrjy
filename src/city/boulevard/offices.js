function cornerOffice(ref,u,v,W,D,H,F,title,opt={}){
 const {rad=5,arcs=3,rot=0,floorsPer=5,skin=183,stepW=11.82,side=1,poster=0,sign=poster,pitch=1.742,
   frame=0xe4e3da,glass=0xffffff,top=0xbcc4c1,clad=0,lip=.14,bar=0,edge=false,light=false,roof=true}=opt;
 const N=ceil(F/floorsPer),b=site(title,...gp(ref,u,v),W,D,H,N,rot,'block');
 const outline=opt.outline||roundedOutline(-W*.5,W*.5,-D*.5,D*.5,rad,arcs);
 b.tex=skin;b.storeys=F;b.tint=glass;b.frame=frame;
 const ends=outline.map((p,k)=>TianfuSky.ribbonSide(b,p,outline[(k+1)%outline.length]));
 const kmax=outline.length,front=((side+3)%4+1)*(arcs+1)-1;
 for(let l=0;l<N;l++){
    const y0=H/F*floor(l*F/N),y1=H/F*floor((l+1)*F/N),dy=y1-y0,fh=H/F,rows=round(dy/fh);
    const last=l===N-1,at=y1-.183;
    const spine=blockAt(b,l,'core',-.177*W,y0+dy*.5,-.171*D,1.083,dy,1.118,frame,48);
    blockAt(b,l,'core',.177*W,y0+dy*.5,.171*D,1.083,dy,1.118,frame,48);
    if(!l||last||l%2===0)cutSlab(b,l,outline,at,13.22,.321,last?top:frame);
    if(last)solidOutline(b,l,outline,y1+.012,spine,top,48);
    for(let k=0;k<kmax;k++){
       const f=ends[k],L=f.len,axial=k%(arcs+1)===arcs;
       const gate=k===front||k===(front+kmax*.5)%kmax;
       let n=max(1,ceil(L/stepW));
       if(!l&&gate&&n%2===0)n++;
       const width=L/n,base=l===0&&gate&&L>5?min(dy,fh*1.76):0;
       for(let col=0;col<n;col++){
          const x=width*(col-(n-1)*.5),wide=width+.027;
          let o;
          if(base>0){
             if(col===n>>1)o=arcadeDoor(f,l,x,width,base,k===front?sign:0,frame);
             else{
               o=towerStrip(f,l,'wall',x,base*.5,wide,base,20,1,1.796,glass);
               f.trim(o,x,1.01,.027,wide,2.042,.512,0x435363,48);
               f.trim(o,x,base-.446,.055,wide,.903,.647,frame,48)
             }
          }
          if(dy-base>.02)o=towerStrip(f,l,'wall',x,y0+(base+dy)*.5,wide,dy-base,skin,max(1,round((dy-base)/fh)),pitch,glass,.38,-.169);
          if(lip>0||last){
             const h=last?max(.433,lip):lip;
             f.trim(o,x,y1-.5*h,.05,wide+.04,h,.622,frame,48)
          }
          if(axial&&clad&&(!gate||l)&&(!col||col===n-1)){
            let w=min(width*.64,clad);
            f.trim(o,x+(width-w)*.5*(col===0?-1:1),y0+dy*.5,.075,w,dy+.01,.753,frame,48)
          }
          if(bar&&axial){
             let count=ceil(width/bar);
             for(let j=0;j<count;j++){
               const X=x+((j+.5)/count-.5)*width;
               if(base>0&&col===n>>1&&abs(X)<3)continue;
               f.trim(o,X,y0+dy*.5,.089,.179,dy+.014,.585,frame,48)
             }
          }
          if(edge&&axial&&(col===0||col===n-1)){
             const X=x+(width-.396)*.5*(col===0?-1:1);
             f.trim(o,X,y0+dy*.5,.062,.396,dy+.005,.71,top,48);
             if(light)f.light(o,X,y0+dy*.5,.439,.141,dy,.139,0xf4f5ef,0xffefc9)
          }
          if(light&&last)f.light(o,x,y1-.381,.38,wide,.116,.121,0xe4e6e4,0xbadffd);
       }
       if(last&&k===front&&poster)f.board(l,0,H-4.083,.747,min(.87*L,20.37),min(.187*L,4.613),poster,0x1b354d)
    }
 }
 if(roof)roofKit(b,H+.106,1.42);
 return b
}
// Near-oval blue tower, its narrower east-west companion and a five-storey stone base.
yardBase(35,718,6,881,172,'#b5b6ab');
breezeway(35,5.62,[721,1],[722,127],[733,152],[826,155],[850,137],[849,55],[829,14],[780,10]);
plantYard(35,727,3,884,178,({box,rect,path,pavers,circle,radar})=>{
 path('#618749',11,[738,166],[847,165],[862,150],[860,27],[855,16]);
 path('#749250',9.2,[875,31],[875,146]);
 rect(737,16,823,139,'#c5c5b9');rect(786,75,880,101,'#b6b4a3');
 if(!radar){pavers(788,76,875,100,'#9a968c',5.41);for(let i=0;i<3;i++)circle(802,88,9+i*3,8+i*3,'#a8a293',0,1.13)}
 rect(732,119,747,145,'#6b8f54');rect(762,62,790,69,'#557244')
});
function tongweiA(){
 const b=cornerOffice(35,765,94,47.17,54.81,169,39,'通威国际中心',{rad:12.231,arcs:5,skin:183,frame:0x95b2c0,top:0xb5c9d6,bar:0,lip:.247,light:true,poster:403,sign:387,roof:false});
 const l=b.levels-1,roof=blockAt(b,l,'trim',-2.1,169.46,3.7,17.45,.924,20.63,0x768791,48);
 for(let j=0;j<13;j++){
   band(b,roof,-8.74+(j%2)*5.481,170.76,6+(j-6)*1.113,3.94,1.78,.947,0x536774,49)
 }
 const wing=cornerOffice(35,818,46,25.775,37.1,22.31,5,'通威国际中心 · 会议厅',{rad:4.08,arcs:2,skin:182,frame:0xc5c5b8,lip:1.016,side:1,roof:false});
 greenDeck(wing,0,0,0,22.431,15.7,20,.864);
 const plaza=cornerOffice(35,814,121,21.41,32.046,22.71,5,'通威国际中心 · 裙楼',{rad:3.73,arcs:2,skin:182,frame:0xc8c7bd,lip:.91,side:2,roof:false});
 greenDeck(plaza,0,0,0,22.835,14.96,21,.82);
 arcadeWing(35,789,53,805,53,13.97,21.91,'通威国际中心 · 北廊',0x68818e,7,14);
 arcadeWing(35,791,126,807,126,14.64,21.89,'通威国际中心 · 南廊',0x6b8497,7,14);
 kioskSign(35,865,109,9.58,HPI,387);
 for(const q of [[874,36,875,71,7.9,1.17,1],[875,110,875,158,7.26,1.095,7],[852,162,740,164,7.05,.919,9],[728,24,726,132,8.11,.917,11]])stripTrees(35,...q)
}
function tianfuCorridor(){for(const _ of tianfuCorridorSteps()){}}
function* tianfuCorridorSteps(){
 tongweiA();yield;landGate();yield;
 if(typeof bigSource==='function'){bigSource();yield}
 if(typeof jitaiFrontage==='function'){jitaiFrontage();yield}
 if(typeof softwareNorth==='function'){softwareNorth();yield}
 if(typeof riverEstate==='function'){riverEstate();yield}
 if(typeof jitaiBusiness==='function')jitaiBusiness()
}
