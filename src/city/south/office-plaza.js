 function officePlaza(){
    // The louvred low-rise steps back at the plaza. Keep the Huafu Avenue frontage open.
    for(let type of [0,1]){
       const w=type?10.364:18.417,d=type?8.087:7.274,H=type?7.82:9.741,n=3;
       const b=plot(type?'蓝润置地广场 · 西庭':'蓝润置地广场 · 商业街',type?764:841,type?1087:1083,w,d,H,n);
       b.tex=74;b.frame=ash;
       for(let l=0;l<n;l++){
          let y=b.step*l,mid=y+b.step*.5,t=y+b.step,last=l===n-1;
          horizontalSlab(b,last?n:l+1,t-.097,w+(last?.75:.02),d+(last?.819:.034),last?0xaab9c1:slate,49,7.1,.201);
          for(let s of [-1,1])for(let k of [-1,0,1])blockAt(b,l,'core',k*w*.356,mid,s*d*.253,.397,b.step,.427,0xbac6cb,48);
          for(let j=0;j<4;j++){
             const span=j%2?d:w,N=max(2,round(span/3.58)),len=span/N,f=face(b,j);
             for(let i=0;i<N;i++){
                const q=(i+.5-N*.5)*len;
                if(!l&&i===floor(N*.5)){
                   const end=f.put(0,'lintel',q,t-.265,.172,len+.324,.243,1.429,slate,4);
                   f.add(end,q,t-.388,.872,len+.422,.085,.107,top,7);
                   if(j%2===0)f.sign(1,q,t+.198,.261,len+.305,.924,131);
                   continue
                }
                const steel=j===2||j===1;
                let bay=steel&&l===1&&i!==floor(N/2);
                const o=f.put(l,'wall',q,mid,l===0?-.451:-.124,len+.015,b.step-.01,.25,l===0?0xc0d2d9:bay?0xe6d7c7:0xbecfdf,l===0?6:bay?144:66);
                if(!l){
                   f.add(o,q,t-.512,-.198,len,.857,.391,ink,4);
                   if(steel)f.add(o,q,t-.571,.005,len*.879,.596,.053,0xffffff,i===0?126:127);
                   f.add(o,q-len*.5+.078,mid,-.301,.17,b.step,.137,slate,4)
                }else if(steel){
                   f.add(o,q,y+.081,.172,len+.017,.216,.314,ink,4);
                   if(l===1){
                      if(i===0||i===N-1){
                         f.add(o,q,mid,.11,len-.061,b.step-.294,.212,ink,4);
                         f.add(o,q,mid,.243,len-.236,b.step-.487,.084,0xffffff,type?132:i?147:131)
                      }else for(let u of [-.32,0,.32])f.add(o,q+u*len,mid,.184,.211,b.step,.397,0x745e48,4)
                   }else{
                      for(let p=-3;p<=3;p++)f.add(o,q,mid+p*b.step*.129,.209,len+.022,.095,.389,0xc2cbd1,4);
                      f.add(o,q,t+.024,.458,len+.041,.188,1.211,slate,4);
                      f.add(o,q,t+.043,1.086,len+.043,.122,.138,0xadbbc2,4)
                   }
                }
             }
          }
       }
       sideBoard(b,2,H+.41,type?5.148:8.215,.909,131,.617);
       airRoom(b,n-1,w*.215,.775,H+.095,2.961,2.394);
       if(!type)airRoom(b,n-1,-w*.253,.775,H+.095,2.961,2.394)
    }
    for(let [no,u,v,w,d,h] of [[2,797,1126,9.262,6.577,31.352],[3,751,1126,6.053,6.361,29.11],[4,708,1101,7.871,11.842,27.814]]){
       const b=towerAt(...map(u,v),w,d,h,no===4?69:68,'蓝润置地广场 · T'+no,{rot:northAngle,step:h/9,frame:no===3?0xeadcc6:0xd9dfdd,roof:false,detail:1,kind:'south'});
       for(let l=0;l<b.levels;l++)for(let j of [0,2]){
          const f=face(b,j),t=b.step*(l+.5);
          for(let s of [-1,1]){
            const q=s*(w*.5-.377);
            f.put(l,'trim',q,t,.039,.298,b.step+.007,.216,0xcfc5ae,4)
          }
       }
       airRoom(b,b.levels-1,-.846,0,h+.233,2.988,2.962);
       if(no===4)sideBoard(b,2,h-1.014,4.384,1.213,132,.491)
    }
    panel(...map(786,1073),PI-.199,1.69,137,1.719,slate);
    for(let [x,z] of [[724,1076],[733,1086],[734,1101],[731,1136],[793,1084],[793,1095],[832,1115],[831,1129],[884,1124]]){
       ashTree(...map(x,z),x%3===0,.874)
    }
 }
