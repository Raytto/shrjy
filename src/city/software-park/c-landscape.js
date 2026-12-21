 const vergeSegments=[];
 function westRows(){
    if(vergeSegments.length)return vergeSegments;
    for(let v=189.174;v<727;v+=13.317){
       if([211,248,300,355,392.6,442,477,526,570,599,641,711].every(z=>abs(v-z)>11.87))
          vergeSegments.push([954.414+(v-177)*.0119,v])
    }
    return vergeSegments
 }
 // Broad street trees need a legible silhouette from the elevated roads.
 // Three offset clumps make up each crown. One shared trunk takes the impact.
 function alley(u,v,r=1,kind=0){
   const [x,z]=gp(27,u,v),k=sin(1.37*u+.629*v),h=r*(6.484+.459*k);
   const a=anchor(null,'tree',x,h*.5,z,.612*r,h,.578*r,0x64533e);
   const palette=kind===1?[0x99753d,0xc39b44,0xeecc62]:kind===2?[0x2b593c,0x42723d,0x628841]:[0x2f6646,0x477f50,0x7ea04d];
   form(a,x,h*.519,z,.511*r,h*1.032,.495*r,0x644d3e,51,0,0,k*.04,1,4,1,pillars);
   for(let j=0;j<3;j++){
      const side=j===0?-1:j===1?1:0;
      form(a,x+1.087*r*side,h+(.207*k+(j===2?2.014:.371*j))*r,z+.684*side*k*r,
          (j===2?4.928:4.45)*r,(j===2?3.815:4.232)*r,(j===2?5.023:5.721)*r,palette[j],52,k*.256+2.323*j,.136*k,.088*side,1,1,1,greens)
   }
   return a
 }
 function cLandscape(){
    for(let [u,v] of [[1017.469,463.383],[1023.227,622.045]])miniCourt(u,v);
    for(let [u,v] of [[1049,394],[1154,449],[1048,551],[1151,605],[1051,694],[1253,492],[1253,669]]){
       for(let j of [-1,1])grove(u+j*6.061,v+4.312,1.074+.089*j,j>0?0:1);
       beds(u,v-9.61,9.586,.938,jadeBloom(u,v))
    }
    for(let i=0;i<30;i++){
       const z=190.664+i*19.124;
       if([300,317,392.6,442,526,599,711].every(v=>abs(z-v)>5.372)){
          grove(978.421+i*.176,z,1.133+.078*sin(z),i%3===1?1:2);
          if(i%4===3)post(973.03+i*.163,z+7.125,-HPI)
       }
       if(z>319.88&&z<762&&[385,464,528,548,584,703,742].every(v=>abs(z-v)>4.336))grove(1238.843+.014*(z-311),z,.986+.197*cos(z),i%3===2?1:0);
       if([274,283,301,385,402,464,548,552,584,703,742,764].every(v=>abs(z-v)>8.457)){
          grove(1322.738+i*.079,z,1.141+.117*cos(z),i%4===3?2:0);
          if(i%5===1)post(1326.654+i*.081,z+6.137,HPI)
       }
    }
    // Keep the centre of the promenade clear under all six crossings.
    for(let i=0;i<35;i++){
       const v=357.654+i*10.28;
       if([446,530,604,707].some(k=>abs(v-k)<10.176))continue;
       const u=1095.554+(v-340)*.0297;
       for(let k of [-1,1])alley(u+(8.225+.273*cos(v))*k,v,1+.115*cos(v),i%4===1?1:k>0?0:2);
       if(i%2===0){
          const s=i%4?-1:1;
          post(u+s*5.249,v,-s*HPI,true)
       }
    }
    for(let [i,[u,v]] of westRows().entries()){
       const [x,z]=gp(27,u,v),a=anchor(null,'trim',x,.255,z,.83,.506,9.34,0x537440);
       form(a,x,.132,z,.904,.252,9.42,0x968f78,48,.0118,0,0,1,4,1,street);
       form(a,x,.396,z,.819,.34,9.29,i%6===1?0x793e34:0x476b35,52,.0118,0,0,1,5,1,street);
       form(a,x,.598,z,.664,.12,9.22,i%6===1?0xa35448:i%3?0x68913b:0x87a748,52,.0118,0,0,1,5,1,street);
       if(i%3===1)form(a,x,.684,z+.841,.492,.078,4.01,0xe59556,52,.016,0,.011,1,3,1,street)
    }
    for(let i=0;i<48;i++){
       const z=180.249+i*11.689;
       if([300,392.6,442,526,599,711].some(v=>abs(z-v)<4.9))continue;
       const x=957.588+(z-177)*.0119;
       alley(x,z,1.183+.119*sin(i),i%7===1?1:i%3?2:0);
       if(i%4===2)post(x-1.348,z+4.823,-HPI,true)
    }
    for(let i=0;i<44;i++){
       const z=259.883+i*11.23;
       if([282,294,306,384,464,548,584,703].some(v=>abs(z-v)<6.117))continue;
       const x=1247.34+.014*(z-311);
       alley(x,z+(i===16?-4.394:i===43?6.614:0),.992+.15*sin(i),i%7===3?1:0)
    }
    for(let i=0;i<40;i++){
       const z=182.342+i*13.841;
       if([301,316,464,476,584,606,613,690].some(v=>abs(z-v)<7.52))continue;
       const x=1343.674+.0078*(z-171);
       if(abs(z-383)>6&&abs(z-657)>6)alley(x,z,.965+.151*sin(i),i%5===1?1:2)
    }
    for(let [u,v,a] of [[1109.692,439.468,0],[1109.672,453.232,0],[1090.337,435.132,.33]])beds(u,v,3.864,.966,jadeBloom(u,v),a);
    grove(1084.82,599.19,.849,2);grove(1084.82,609.467,.866,1);
    for(let v of [599.19,609.467])beds(1095.407,v,1.582,1.56,0xeb9566,.785);
    // Set a second row behind the C greenway and stagger the trees on the
    // two sides of Tuoxin East Street. Leave the walks to every junction open.
    for(let i=0;i<32;i++){
       const v=341.451+i*12.129;
       if([394,446,483,532,605,648,708,722].some(z=>abs(v-z)<6.771))continue;
       alley(1209.59+(v-340)*.012+.637*sin(i),v,1.157+.107*cos(i),i%7===2?1:i%3===1?0:2)
    }
    for(let i=0;i<32;i++){
       const v=319.236+i*12.819;
       if([385,402,464,476,548,552,584,606,613,690,703,742].every(z=>abs(v-z)>8.861)){
          alley(1327.537+(v-319)*.0085,v-(i===4||i===16?5.841:0),1.096+.122*cos(i),i%5===2?1:0)
       }
       if([314,335,464,476,524,585,605,613].every(z=>abs(v-z)>8.312)){
          alley(1385.719+.416*sin(i),v+2.529,1.036+.112*cos(v),i%7===3?1:i%2?0:2)
       }
    }
    for(let [u,v] of [[1097.863,446.714],[1100.219,530.121],[1103.358,605.433],[1106.879,707.141]]){
       for(let k of [-1,1])seat(null,0,...gp(27,u+k*5.796,v+7.227),PI);
       for(let k of [-1,1])post(u+k*5.796,v-7.74,0,true)
    }
    for(let i=0;i<16;i++){
       const v=352.116+i*25.984,u=1214.286+(v-352)*.012;
       if(i%2===1)post(u,v,HPI,true);else beds(u,v,7.756,1.326,0xd88e57,HPI)
    }
    for(let i=0;i<19;i++)grove(979.398+i*18.397,132.623+3.778*sin(i),1.096+.132*cos(i),i%3===1?1:0);
    for(let i=0;i<16;i++){
       const x=997.425+i*19.036;
       if(abs(x-1104)>19&&abs(x-1149)>6)grove(x,759.881,.991+.081*cos(i),1)
    }
    for(let [u,v] of [[1290,402],[1295,552],[1297,703]]){
       // Flank the walk instead of crossing the direct line to the door.
       for(let k of [-1,1])beds(u-27.831+k*6.043,v+25.147+k*6.693,4.928,1.167,0xd3785b,-.835);
       for(let s of [-1,1])grove(u+s*24.147,v-27.663,.963,s>0?3:1)
    }
    for(let [u,v,a] of [[1021.498,262.496,.041],[1190.684,247.632,.138]]){
       for(let k of [-1,1]){
          beds(u+cos(a)*k*12.733,v-sin(a)*k*12.733,7.422,1.132,jadeBloom(u,v),a);
          post(u+cos(a)*k*6.274,v-sin(a)*k*6.274,PI+a,true)
       }
    }
    for(let [u,v] of [[1031.265,400.913],[1152.914,436.397],[1145.339,624.498],[1142.444,702.803]]){
       beds(u,v,10.551,1.132,jadeBloom(u,v));
       post(u-9.142,v,0,true)
    }
    for(let [u,v] of [[1043,372],[1128,385],[1204,479],[1062,615],[1152,702]])post(u,v,HPI)
 }
 function jadeBloom(u,v){return sin(u+v)>=0?0xf09773:0xf6c059}
