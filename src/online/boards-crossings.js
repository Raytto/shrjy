// Software Park has painted crossings (including the D4 front steps) that
// do not belong to the lane graph. The road-index generator also reads this
// reservation list. Coordinates match ground-plan.js and c-courts.js.
function boardPaint(){
 const rows=[];
 function road(points,width){
   const path=points.map(([u,v])=>gp(27,u,v));
   for(let i=1;i<path.length;i++)rows.push([path[i-1],path[i],width*.4])
 }
 function stripe(u,v,turn=false,w=10.974,d=5.511,angle=0){
   const s=Math.sin(angle),c=Math.cos(angle),dx=(turn?s:c)*w*.5,dz=(turn?c:-s)*w*.5;
   road([[u-dx,v-dz],[u+dx,v+dz]],d)
 }
 // D4 painted zebra crossing and both approaches. Keep the garage clear.
 stripe(1413.727,670,false,10.506,6.661);
 stripe(1425.464,670,false,14.163,7.528);
 stripe(1514.269,642.898,true,12.158,8.992);
 stripe(1433,723.4,false,45.84,10.08);
 stripe(1396.53,693.98,true,39.3,7.31);
 for(const z of [397,534,670])for(const s of [-1,1])stripe(1525,z+s*27.104);
 for(const z of [476,613])stripe(1425.221,z,true,7.412);
 // Pedestrian lanes behind D7 and the three bridge approaches.
 road([[1565.114,659.196],[1572.6,657.56],[1583.6,657.56]],3.883);
 road([[1561.8,697.58],[1563.41,682],[1563.4,669.681],[1566.337,655.483],[1566.144,649.061],[1562.33,637.4],[1561.93,634.506]],4.68);
 road([[1537.021,697.104],[1553.781,697.104],[1561.8,697.58],[1574.37,700.4],[1581.5,699.95],[1587.89,696.34],
   [1591,679.62],[1593,670.4],[1599,666],[1625.4,666],[1630.15,672.7],[1634.85,679.62]],5.114);
 stripe(1534.355,729.38,true,8.052,5.574,.1038);
 stripe(1832.74,794.271,true,7.83,5.574,-.1359);
 stripe(1799.469,1083.859,true,18.652,5.574,.3743336);
 // C campus crossings.
 stripe(1017.555,167.604,true,8.145);
 for(const [u,v] of [[965.43,300],[966.27,392.6],[966.84,442],[967.81,526.19],[968.71,599],[970.1,711.19]])stripe(u,v,false,8.384);
 for(const v of [371,524,673])stripe(v<458?1332+4*(v-171)/287:1336+2*(v-458)/307,v,false,8.197);
 for(const [v,t] of [[301,309.4],[464,469.5],[584,606.4]]){
   stripe(1332+(v-171)*.01235,v,false,8.497);stripe(1366.12,v,false,12.224);
   if(v>301)stripe(1405,t,false,9.414)
 }
 return rows
}
let reservations;
function markedCrossing(x,z){
 if(x< -546||x>190||z< -232||z>553)return false;
 reservations??=boardPaint();
 for(const [[a,b],[c,d],r] of reservations){
   const u=x-a,v=z-b,dx=c-a,dz=d-b;
   const t=Math.min(1,Math.max(0,(u*dx+v*dz)/(dx*dx+dz*dz||1)));
   if((u-dx*t)**2+(v-dz*t)**2<=(r+.94)**2)return true
 }
 return false
}
