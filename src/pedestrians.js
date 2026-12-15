function populateMetro(){
 neighbor=nearCar=buddy=null;waveTime=punchTime=lookFree=driveCam=0;
 const pal=civilian(welcomeStart.x,welcomeStart.z,[[welcomeStart.x,welcomeStart.z],[-160.18,184.35],[-160.14,172.63],[-160.3,182.11]]);
 Object.assign(pal,welcomeStart,{palette:0xe27b29,variant:3,look:2.5,goHome:true});
 // Keep the west entrance, ramp centreline and car noses clear. The
 // courtyard walkers still use their established east-side schedules.
 const bypass=[
  [[-160.92,183.71],[-161.83,174.82],[-164.48,169.24],[-161.61,171.93],[-160.57,183.8]],
  [[-159.26,197.42],[-159.22,210.66],[-159.33,222.75],[-159.08,224.68],[-159.06,215.6],[-159.04,202.35]],
  [[-159.22,218.86],[-159.32,207.52],[-159.73,196.87],[-159.25,205.13],[-159.42,218.88],[-159.39,224.01]],
  [[-163.46,159.01],[-163.25,157.85],[-163.71,155.78],[-163.4,151.19],[-163.18,155.12],[-162.87,158.95]],
  [[-160.11,226.45],[-153.82,228.39],[-147.25,229.13],[-156.66,230.52],[-160.3,227.09]]
 ];
 for(let i=0;i<15;i++){
   const s=i%2===0?1:-1,z=131+i*6.71,x=s>0?(i%4?-66.92:-68.01):(i%4===1?-81.84:-82.5);
   const route=s>0&&i>=6?bypass[(i-6)/2]:[[x,z],[x+.14*s,z-16],[x+.37*s,z-34],[x,z+9]];
   if(obAt(route[0][0],.05,route[0][1],.42,1.71))continue;
   const n=civilian(route[0][0],route[0][1],route);
   n.wave=i===4?1.1:0
 }
 addCar(...gp(27,2*d4Apron.axis-1414.225,678.389),d4Apron.gtYaw,0xf97532,5,false,false).pullout=true;
 addCar(-78.48,159.78,PI,0xf3cb42,1,false,true);
 const {left,right,start,step,slope}=d4Apron,u=(left+right)*.5;
 const bay=(i,style,colour)=>addCar(...gp(27,2*d4Apron.axis-u,start+(u-left)*slope+(i+.5)*step),atan2(1,slope),colour,style,false,false);
 bay(3,7,0x397d99);
 addCar(-78.54,76.4,PI,0xe4e9ec,0,false,true);
 addCar(-13.08,DZ-33.71,PI,0xcf6f3a,3,false,false);
 // Leave the central bay open for returning drivers.
 bay(0,4,0x7c8e49);bay(1,6,0x37a7c6);bay(4,3,0xc44939)
}
function laneAt(k,x){
 let a=roadPoints[k],u=invU(x),i=1;
 while(i<a.length-1&&a[i][0]<u)i++;
 let c=a[i-1],d=a[i];return MZ(mix(c[1],d[1],clamp((u-c[0])/max(.01,d[0]-c[0]))))
}
function wrapLane(c,x,z){
 let a=c.lane;if(!a)return false;
 if(a.n===0){
   if(z<north+8||z>coast-10){c.z=a.s===1?coast-14:north+13;c.x=avenueX(c.z)+a.offset;return true}
 }else{
   const right=a.n===12?MX(414):a.n===11?MX(410):a.n===6?MX(544):MX(466);
   if(x>right||x<west+8){c.x=a.s===1?west+12:right-3;c.z=laneAt(a.n,c.x)+a.offset;c.y=contactY(c.x,c.z,.2);return true}
 }
 return false
}
function followLane(c,t){
 const a=c.lane;if(!a)return false;
 const v=a.n===0,s=a.s;
 let u=v?avenueX(c.z-4*s)+a.offset-c.x:(4*s),w=v?-4*s:laneAt(a.n,c.x+4*s)+a.offset-c.z;
 c.a+=ang(c.a,atan2(u,-w))*min(1,5*t);
 return Junctions.stop(c,t)
}


