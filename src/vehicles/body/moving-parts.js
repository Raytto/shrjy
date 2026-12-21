function movingParts(c,m,p,level,hp,col){
 const {id,race,roof,cabin,H,field}=p;
 const wear=clamp((.938-hp)*1.287),close=!level,far=level===2,v=clamp(abs(c.sp||0)/18),impact=strike(c),side=impact?.side||1;
 const q=cubeAt;
 const dent=impact?.roof,drop=dent?dent.middle*dent.fade:0,tail=dent?dent.tail*dent.fade:0;
 if(id===4&&hp>=.29&&tail<.18){
    const tilt=hp>=.53?0:-.374;
    fit(m,E,tilt*.205,1.119+tilt*.318,2.283,.301,.417,.417,-HPI-tilt*.336,tilt*.627,tilt);
    put(discKit(3,level),E,0xffffff,hp);
    if(close){
       const sway=.014*sin(sim*9.47+.31)*(v+.191)+clamp((c.brakePitch||0)*.75,-.083,.083);
       const bend=clamp(.073*(c.steer||0)*v+(c.roll||0)*.43,-.16,.16);
       fit(m,J,-.712,1.101,2.12,1,1,1,0,.068+.166*v+sway,bend);
       q(J,0,.396,0,.017,.791,.017,carbon);
       q(J,0,.121,0,.031,.202,.033,silver);
       q(J,0,.793,0,.027,.053,.027,amber);
       q(J,0,.703,.063,.014,.079,.13,0xff9d30,5,0,.07+.14*sin(sim*18)*v,0);
       q(J,0,.71,.124,.016,.061,.023,bright,5)
    }
 }
 if(!c.mods?.wing&&(id===2||id===5||id===6)&&hp>=.29&&tail<.18&&!(impact?.buckled&&impact.back>.4&&hp<.53)){
    // The streamliner's deployed blade has a fixed pivot on two rising
    // supports. Deceleration tips it up. Both motions follow the drivetrain.
    const active=id===6,stream=active?clamp(((c.sp||0)-8.5)/16.4):0;
    const airbrake=active?clamp(-(c.brakePitch||0)*17.2-.092)*clamp(((c.sp||0)-3.1)/7.9):0;
    const lift=.119*stream*stream*(3-2*stream)+airbrake*.133;
    const z=id===2?2.03:id===5?2.11:2.212;
    const y=(id===2?.947+.103*clamp((abs(c.sp)-23)/11):id===5?1.14:.977)+lift;
    fit(m,E,0,y-wear*.056,z+wear*.061,1,1,1,0,.041+wear*.09,-wear*(.14+.051*v*sin(sim*17)));
    const brakeLamp=hp<.33?ink:brakeMode(c)>0?0xff6040:0x822029;
    if(close){nearWing(c,E,id,y,hp,col,stream,airbrake)}else if(active){
       for(let j of both){
          q(E,j*.493,-.093-lift*.5,-.014,.043,.21+lift,.087,grey,5,0,-.159);
          if(close){
             q(E,j*.493,-.048,.013,.065,.139,.034,iron);
             q(E,j*.501,-.006,.009,.083,.061,.078,silver)
          }
       }
       fit(E,J,0,0,0,1,1,1,0,-.048*stream-.539*airbrake);
       q(J,0,.003,0,1.612,.046,.209,0x142856,5);
       q(J,0,.011,-.074,1.585,.038,.098,col);
       q(J,0,.004,.102,1.547,.033,.028,carbon);
       if(close)for(let j of both){
          q(J,j*.799,.016,.007,.037,.097,.24,0x182a4b,5,0,.1);
          q(J,j*.632,.029,-.007,.044,.008,.173,0x78bce9);
          q(J,j*.332,.029,.076,.572,.007,.027,0x448aba)
       }
       q(J,0,.001,.124,.899,.024,.016,brakeLamp,hp<.33?4:7)
    }else{
       q(E,0,0,0,id===5?1.836:1.621,.046,id===5?.223:.163,carbon,4);
       for(let s of both){
          q(E,s*.49,-.119,0,.049,.244,.117,grey,4,0,-.313);
          if(!far)q(E,s*(id===5?.896:.799),.017,0,.037,id===5?.141:.082,.264,id===5?carbon:col,4,0,.124);
          if(close&&id===5)q(E,s*.561,.024,0,.051,.008,.189,col,5,0,0,.032*s)
       }
       if(!far)q(E,0,0,id===5?.118:.104,.764,.022,.012,brakeLamp,hp<.33?4:7)
    }
 }
 if(id===1&&hp>=.29&&drop<.44){
    fit(m,E,.066*wear,1.548-drop*.643,wear*.053,1,1,1,-.166*wear,.04*wear,.184*wear);
    q(E,0,-.015,0,.692,.056,.268,carbon);
    q(E,0,.083,0,.582,.179,.202,0xffffff,31);
    if(close)for(let s of both)q(E,.287*s,.081,0,.02,.177,.208,0xffcb3a,7)
 }
 if(id===12&&drop<.13){
    const live=!!c.siren&&hp>.21,blink=floor(sim*4.12)%2===0;
    q(m,0,1.557,-.036,1.107,.074,.289,ink,4);
    for(let s of both){
       const flag=live&&blink===(s>0),hue=beaconTone(id,s);
       if(s>0&&hp<.29)continue;
       q(m,s*.373,1.644,-.036,.354,.122,.213,flag?hue:sc(hue,.53),flag?7:5);
       if(!far&&live){
          q(m,s*.37,.525,-H+.038,.164,.037,.035,flag?hue:ink,flag?7:4);
          q(m,s*.28,1.108,1.443,.207,.047,.036,flag?hue:ink,flag?7:4)
       }
    }
    q(m,0,1.637,-.036,.377,.123,.222,0xbac8d1);
    q(m,0,1.637,-.15,.321,.072,.022,live?bright:grey,live?7:4)
 }
 if(id===3&&hp>=.29&&tail<.14){
    const sway=wear*(.806+.035*sin(sim*14)+.037*v*sin(sim*24));
    fit(m,E,0,.786,2.436,1,1,1,0,sway,.028*wear);
    q(E,0,.184,0,1.365,.378,.094,col);
    q(E,0,.376,0,1.39,.044,.113,ink);
    q(E,0,.268,.055,.287,.064,.026,carbon);
    if(close){
       q(E,0,.262,.069,.186,.027,.016,silver);
       q(E,0,.074,.048,1.26,.021,.017,grey);
       for(let s of both)q(E,s*.553,.016,.067,.147,.039,.033,iron)
    }
 }
 if(far)return;
 for(let s of both){
    if((s===side&&hp<.53)||drop>.21||dent&&dent.nose*dent.fade>.23)continue;
    const z=cabin[0]+(field?.311:race?.519:.372),y=belt(p,z)+(field?.154:race?.086:.128)-drop*.29;
    const x=p.W+(race?.017:field?.036:.021),swing=s<0&&!level?-clamp(c.door||0,0,1.442):0;
    const u=swing?s*x-p.doorX:0,vz=swing?z-p.doorZ:0;
    const X=swing?p.doorX+cos(swing)*u+sin(swing)*vz:s*x;
    const Z=swing?p.doorZ+cos(swing)*vz-sin(swing)*u:z;
    fit(m,E,X,y,Z,1,1,1,swing+s*.094,0,s*.029);
    if(close&&(race||id===4||id===35)){
       fit(E,D,0,0,0,s,1,1);put(nearMirror(id===4||id===35),D,col,hp);
       const t=c.light>0||sweep(signal(c),s)>.34;
       q(E,s*.042,-.007,-.054,.113,.013,.014,t?amber:0x879ca7,t?7:5,-s*.51,.113,s*.166);
       continue
    }
    q(E,-s*.106,-.039,-.038,.224,.036,.058,carbon,4,-.095,0,s*.35);
    q(E,0,.002,0,.194,race?.101:.142,.121,id===4||id===12?iron:col,5,0,0,s*.119);
    q(E,.006*s,-.014,.054,.169,race?.068:.09,.026,ink,4,0,0,s*.119);
    q(E,.009*s,-.015,.071,.143,race?.042:.066,.017,0x8ba7b7,6,0,0,s*.119);
    if(close)q(E,.026*s,-.024,-.065,.124,.023,.012,c.light>0||sweep(signal(c),s)>.34?amber:0x71929d,parkedDark(c)?5:7);
 }
 if(hp<.987){
    let t=p.axle*.5-p.aw-.033;
    const k=clamp((.991-hp)*1.421,.15,1);
    const z=H-.041;
    const y=profile(p,H)[2]-.129;
    if(!impact)for(let j=0;j<3;j++){
       q(m,p.W+.002-.047*k,.543+.05*j,.026-j*.076,.03,.021,(.219-j*.049)*(.766+.697*k),j===1?silver:iron,4,0,.261);
       if(id!==4)q(m,-.4-j*.064,y-.023*j,z-wear*.033,.092+k*.177,.017,.022,j===1?silver:carbon,4,0,0,-.227)
    }
    if(hp<=.77&&(!impact||impact.back>.21||hp<.278)){
       fit(m,E,-side*.034,p.rise+.082,H-.061,side,1,1,0,-.034,side*(-.032-.178*k+.019*v*sin(sim*14)));
       q(E,.147,.017,0,.976,.092,.151,carbon);
       q(E,.149,.048,.082,.961,.021,.033,grey);
       if(hp<.53)q(E,.641,.016,-.003,.094,.117,.183,0x813d31)
    }
    if(hp<.33&&id!==4&&(!impact||impact.back>.16)){
       q(m,side*.532,y+.037,z-.099,.209,.07,.059,black,4,0,0,-.137);
       q(m,side*.583,y+.031,z-.065,.041,.062,.021,0x794435,4)
    }
 }
}
function strike(c){
 if(!c||!c.hullMax||c.hull>=c.hullMax||typeof GarageWear==='undefined')return null;
 return GarageWear.stamp?.(c)||null
}
function dentSide(c){return strike(c)?.side||1}
// Keep a destroyed car identifiable. The moving scene already owns these
// mid-distance meshes, so eight wrecks share the same material and cache.
function ruin(q,m,far){
 const p=classic[q.style];if(!p)return false;
 const body=far?distant(p):bake(p,1).g;
 if(!put(body,m,q.color,-2-(q.stamp||0),0,0,0))return false;
 if(!far){
    const kit=discKit(p.rim,1);
    for(let s of both){
       fit(m,D,s*p.track*.482,p.r*.926,-s*p.axle*.497,p.tyre,p.r,p.r,(s>0?0:PI)-.169*s,.06,s*.18);
       put(kit,D,0xffffff,-2);
       cubeAt(m,s*.134,p.r*1.64,-p.axle*.571,.311,.071,.347,0x27313b,4,.14,.08,.087*s)
    }
    cubeAt(m,0,p.r+.051,.076,p.w*.734,.14,p.axle*.687,carbon,4)
 }
 return true
}
