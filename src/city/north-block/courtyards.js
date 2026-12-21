 const C='孵化园 · 湖岸中心';
 office(C,856.8,111.73,72,14.98,7,.031,2);
 office(C,993,110.61,90.1,16.82,8,.024,2);
 office(C,820.73,140.33,14.23,27.24,6,.03,4);
 office(C,941.5,139.85,15.43,25.88,6,.029,4);
 office(C,1038.41,140.26,16.44,26.91,7,.025,4);
 office(C,861.6,169.17,74.394,15.811,7,.027,2,432);
 office(C,988.17,169.88,96.8,15.411,8,.024,2);
 const west='孵化园 · 九号园区';
 office(west,188.08,357.75,24.62,91.2,9,-.184,3);
 office(west,274.5,316.98,67.7,20.7,9,.019,2);
 office(west,291.1,377.22,51.5,19.89,8,.013,3);
 office(west,266.4,447,88.6,24.12,9,.049,2);
 office(west,191.8,450.61,17.7,29.8,6,-.118,4);
 office('科技财富中心 · 西翼',391.09,352,24.66,65.4,9,.018,3);
 office('科技财富中心 · 东翼',588.03,358.1,29.183,46.7,9,.026,3);
 office('科技财富中心 · 南庭',475.46,392.71,93.6,17.284,7,.025,2);
 office('孵化园 · 南庭',423.9,440.53,75.71,17.233,6,.018,3);
 office('孵化园 · 南庭',548.4,438.75,100.41,16.422,6,.032,3);
 office('孵化园 · 水榭',649.13,322.48,26.344,43.2,4,.217,4);
 // Abstract external massing, with no modeled interiors or unit labels.
 office('湖畔办公楼',753.22,373.51,34.852,99.143,8,.021,4);
 function courtyard(u,v){
   const d=82.42,W=73.31,H=29.4,b=at('湖畔办公楼',u,v,W+2,d+2,H,2,.024);
   b.tex=187;b.storeys=7;b.frame=0xdedbd2;
   for(let s=0;s<4;s++){
      const face=streetSide(b,s,W,d),j=(s+2)%4;
      const back=streetSide(b,j,W-32,d-32);
      for(let l=0;l<2;l++){
         const Y=l*H*.5,T=Y+H*.5;
         for(let f of [face,back]){
            let n=ceil(f.len/17.72),w=f.len/n;
            for(let a=0;a<n;a++){
               const x=(a+.5-n*.5)*w;
               const q=towerStrip(f,l,'wall',x,(Y+T)*.5,w,T-Y,187,l?4:3,2.459,0xe8dfd1);
               f.trim(q,x,T-.87,.31,w+.062,1.742,1.14,0xe5d9c1,48);
               if(f===face)f.trim(q,x-w*.5+.813,(Y+T)*.5,.329,1.519,T-Y,1.231,0xd6cdbd,48)
            }
         }
         if(l){
            const E=s%2===0?W:d-32;
            const n=ceil(E/13.811),w=E/n;
            for(let k=0;k<n;k++)face.put(l,'floor',(k+.5-n*.5)*w,T-.173,-8,w+.041,.359,16.141,0xd4d1c1,48)
         }
      }
   }
 }
 courtyard(873,368.17);courtyard(1009,366.32);

 function crescent(){
    const b=at('科技财富中心 · 弧廊',485.81,318.9,101.77,51.63,34.16,3);
    const ang=i=>(i/15-.5)*2.231;
    const p=(i,r)=>[sin(ang(i))*r,cos(ang(i))*r-34.32];
    b.districtShape=(shape,h)=>{
       for(let j=0;j<7;j++){
          const i=(j+.5)*15/7,[x,z]=p(i,43.731);
          shape(...worldPair(b,x,z),14.381,18.947,h,ang(i))
       }
    };
    b.storeys=8;b.tex=437;b.frame=peach;
    for(let l=0;l<3;l++){
       const y=[0,6.14,18.18][l],t=[6.14,18.18,34.16][l],h=t-y;
       for(let j=0;j<15;j++){
          const a=ang(j+.5),[x,z]=p(j+.5,43.831);
          if(l===2){
             const q=blockAt(b,l,'floor',x,t-.232,z,7.166,.464,18.638,0xb6c2c1,48,a);
             const pos=(i,r)=>{const [X,Z]=p(i,r);return [X,t+.088,Z]};
             triPanel(b,q,pos(j,53.4),pos(j+1,53.4),pos(j+1,34.22),silver,48);
             triPanel(b,q,pos(j,53.4),pos(j+1,34.22),pos(j,34.22),silver,48);
             if(j%2===1){
                band(b,q,x,t+.87,z,5.2,1.404,8.36,0x83929a,49,a);
                band(b,q,x,t+1.655,z,5.27,.167,8.51,0xa7b5b8,48,a)
             }
          }
          for(let outer of [true,false]){
             const f=outer?TianfuSky.ribbonSide(b,p(j,53.22),p(j+1,53.22)):
                       TianfuSky.ribbonSide(b,p(j+1,34.41),p(j,34.41));
             const L=f.len;
             let o;
             if(!l&&j===7)o=arcadeDoor(f,l,0,L,h,0,peach);
             else{
                o=towerStrip(f,l,'wall',0,(y+t)*.5,L+.042,h,437,l===0?1:l===1?3:4,1.866,0xebe9e3,.585,-.268);
                const last=!l||j%2===0;
                if(last)f.trim(o,L*.5-.06,y+h*.5,.055,.73,h,.851,0xdba67d,48);
                if(!l)f.trim(o,0,.317,.209,L+.091,.623,.689,slate,48)
             }
             f.trim(o,0,t-.485,.234,L+.101,.978,1.331,peach,48);
             if(l!==1)f.light(o,0,t-.19,.972,L+.059,.146,.169,snow,0xffda9f);
             if(l===2){
                f.trim(o,0,t+.56,.682,L+.304,.663,2.33,silver,5);
                if(!outer&&j===7)f.board(l,0,t-3.039,.727,13.048,2.847,432,ink)
             }
          }
       }
       for(let j of [0,15]){
          const f=j===0?TianfuSky.ribbonSide(b,p(j,34.4),p(j,53.4)):TianfuSky.ribbonSide(b,p(j,53.4),p(j,34.4));
          const p0=towerStrip(f,l,'wall',0,(y+t)*.5,f.len,h,437,l===0?1:l===1?3:4,1.8);
          f.trim(p0,0,t-.333,0,f.len+.042,.654,1.18,peach,48)
       }
    }
 }
 crescent();
 // Public sculpture at the circular west end of the lake path.
 function loopArt(u,v){
    const [x,z]=gp(54,u,v),base=piece(null,'bench',x,.458,z,5.746,.911,5.746,0x877966,48,0,.254,1,1,1,street);
    form(base,x,.965,z,5.415,.109,5.415,0xe8d7b5,5,.254,0,0,1,1,1,street);
    for(let j=0;j<3;j++){
       const a=j*PI/3+.073;
       for(let i=0;i<25;i++){
          const t=TAU*i/25,r=4.091,U=r*sin(t);
          form(base,x+U*cos(a),4.985-r*cos(t),z-U*sin(a),1.119,.35,.313,(i+j)%9===1?0xffdf99:j===0?0xc8934d:j===1?0xd3ceac:0xa26442,(i+j)%9===1?7:5,a,0,t,1,1,1,street)
       }
    }
 }
 loopArt(485.81,276);

 // Keep the four mall axes, both cross-lake paths and the approach to the arch
 // clear. Seed values only modulate leaf colours and sizes; no random calls.
 kiosk(473.3,302.4,4.861,PI,432);kiosk(824.3,194.82,5.182,.026,432);
 kiosk(644.91,188.93,4.496,.027,439);kiosk(1232.4,289.4,5.011,-HPI,433);
 kiosk(1224.6,125.8,5.233,-HPI,161);kiosk(1354.8,238.55,5.46,0,161);
 kiosk(1246.8,432.6,4.291,-.563,434);kiosk(1384.4,455.3,4.316,.026,435);
 // Shade and seating around the planted lake shores.
 for(let [u,v,a] of [
    [461,258,.655],[465,296,-.854],[505,298,-2.421],[462,284,-1.327],
    [532,289,PI],[577,287,PI],[598,287,PI],[663,286,PI],
    [732,284,PI],[798,284,PI],[830,284,PI],[850,284,PI],[873,284,PI],[908,284,PI],
    [967,282,PI],[978,282,PI],[1018,281,PI],[1049,281,PI],
    [515,196,0],[574,199,-.273],[615,216,-.343],[666,219,.158],
    [726,211,.182],[760,201,.152],[800,202,-.352],[877,213,.058],[953,193,.07],[1009,198,-.109],[1068,192,0]
 ]){
    seat(u,v,a);lamp(u+3.382*cos(a),v-3.382*sin(a),a,4.42)
 }
 for(let s of [-1,1]){
    // Low lamps at the timber boardwalk leave the centre fully walkable.
    for(let i=0;i<=5;i++)lamp(787+s*3.188,214.2+i*9.763,-s*HPI,1.47);
    for(let i=0;i<3;i++){
       const u=689+17.37*s+i*1.766,v=116+i*34.667;
       lamp(u,v,-s*HPI,5.77)
    }
 }
 for(let [u,v,a] of [
    [1235.7,97.5,HPI],[1236.4,116.9,HPI],[1232.7,170.8,HPI],[1237.8,189.58,HPI],
    [1251.8,225.2,2.087],[1274,245,2.446],[1291,251,2.864],[1370.4,244,3.617],
    [1419,246,-2.501],[1434,174.7,-1.981],[1437.3,129.8,-1.479],
    [1226.2,275.2,HPI],[1230.6,329.1,HPI],[1234.6,354.1,HPI],[1244.54,339.3,HPI],
    [1328.7,354.1,PI],[1352.91,342.34,PI],[1405.81,338.18,-2.491],[1435,304.73,-2.448],
    [1445,222,-1.1],[1451.62,291,-2.9],[1520.34,294,PI],[1553.2,231,-HPI],
    [1322.27,427,-2.412],[1303.61,442,0],[1360.7,455.14,0],[1429.6,455.1,0],[1495,447.19,0]
 ]){
    seat(u,v,a);lamp(u+3.667*cos(a),v-3.667*sin(a),a,5.335)
 }
