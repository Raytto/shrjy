// The only CS rule shared by voters and the no-voter recovery path.
// [shot, frame, shooter, kit, live bits, slope, bearings..., drift...]
// A drift entry patches one moved seat in centimetres against the cached
// CS frame. Neither account coordinates nor damage travel with a vote.
export function campusRays(field,frame,job){
 const {sin,cos,abs,min,round}=Math;
 const [, ,idx,k,live,slope]=job,g=field.guns[k];
 if(!g?.n||!frame?.[idx]||job.length<6+g.n)return -1;
 let board=frame;
 if(job.length>6+g.n){
  board=frame.slice();
  for(let i=6+g.n;i<job.length;i++){
   const v=job[i],j=v&7,p=frame[j];
   if(!p)return -1;
   board[j]=[(round(p[0]*100)+(v>>>16)-4096)/100,(round(p[1]*100)+((v>>>3)&8191)-4096)/100]
  }
 }
 const origin={x:board[idx][0],z:board[idx][1]};
 let votes=0;
 for(let i=0;i<g.n;i++){
  const a=job[6+i]*1e-7,u=sin(a),v=-cos(a);
  let reach=field.barrier(origin,u,v,g.range),hit=0;
  for(let j=0;j<field.seats;j++){
   if(j===idx||!(live&(1<<j)))continue;
   const x=board[j][0]-origin.x,z=board[j][1]-origin.z,d=x*u+z*v;
   if(d<=0||d>=reach||abs(x*v-z*u)>(k?.52:1.1)+min(.45,d*.009))continue;
   const y=1.4+d*slope*1e-6;
   if(k&&(y<-.05||y>2.12))continue;
   reach=d;hit=j+1
  }
  votes|=hit<<(i*4)
 }
 return votes
}
