// This pure ruleset is also bundled into the client. It has no access to
// wallets, player sessions or the room. Time in reports is in milliseconds.
export function racePace(){
// One immutable path per venue. Distances are in metres and time in seconds.
// A pilot follows the same sampled centreline used by the game's race gates,
// including the overpass and the two different directions of the mountain road.
const {abs,min,max,cos,sin,atan2,sqrt,ceil,floor}=Math;
const clamp=(x,a,b)=>max(a,min(b,x));
const angle=(a,b)=>atan2(sin(b-a),cos(b-a));
// Share the driving class only. Each physical course keeps its own path,
// checkpoint count, timing record and match identity.
const kartTrack=q=>q.id==='kart'||q.id==='legou';
const tracks=new WeakMap();
function track(q){
 if(tracks.has(q))return tracks.get(q);
 const n=q.line.length-1,step=q.length/n;
 const index=i=>q.route?clamp(i,0,n):(i%n+n)%n;
 const sample=i=>q.line[index(i)];
 const bend=new Float32Array(n+1),grade=new Float32Array(n+1);
 // Smooth a short wheelbase, but never average the different decks at a crossing.
 for(let i=0;i<=n;i++){
   const l=sample(i-1),r=sample(i+1);
   bend[i]=angle(l[3],r[3])/(2*step);
   grade[i]=Math.atan((r[1]-l[1])/(2*step))
 }
 function point(s,d=0){
   const u=q.route?clamp(s/step,0,n):(s/step%n+n)%n;
   const k=min(floor(u),n-1),t=u-k,p=q.line[k],v=q.line[k+1];
   const a=p[3]+angle(p[3],v[3])*t;
   return {x:p[0]+(v[0]-p[0])*t+cos(a)*d,y:p[1]+(v[1]-p[1])*t,
     z:p[2]+(v[2]-p[2])*t+sin(a)*d,a,pitch:grade[k]+(grade[k+1]-grade[k])*t,
     curvature:bend[k]+(bend[k+1]-bend[k])*t}
 }
 const path={step,point,turn:s=>abs(bend[index(Math.round(s/step))])};
 tracks.set(q,path);return path
}
// Top speed, available lateral acceleration, forward acceleration, braking.
// The upper end is deliberately reachable with a club car. The kart grid
// stays on a tight line even when the player entered with a road vehicle.
const limits={
 kart:[20,9.1,5.1,8.3],gp:[58,11.4,7.4,10],global:[39,10.7,6.6,9.7],
 park:[30,9.8,6.3,8.9],twins:[32,9.8,6.3,8.9],
 ringse:[39,9.8,6.3,8.9],ringsw:[39,9.8,6.3,8.9],
 up:[31,9.6,5.8,8.6],down:[33,9.6,6.4,8.4]
};
function speedPlan(q,laps,from,skill,phase,performance){
 const path=track(q),[top,g,drive,brake]=q.water?[22.4,13.5,15,16]:limits[kartTrack(q)?'kart':q.id];
 const length=q.length*laps-from,n=ceil(length/path.step),ds=length/n;
 const v=new Float32Array(n+1),at=new Float64Array(n+1);
 // Backward pass to guarantee braking distance, then accelerate from
 // a standing start. Each driver has a different strength across sectors.
 for(let i=n;i>0;i--){
   const s=from+ds*i;
   const pace=skill*performance*(1+.047*sin(s/37+phase)+.026*sin(s/87+phase*3));
   const corner=sqrt(g/max(.0001,path.turn(s)));
   v[i]=min(pace*min(top,corner),i===n?Infinity:sqrt(v[i+1]**2+2*brake*ds))
 }
 for(let i=1;i<=n;i++){
   const accel=drive*skill*performance*(1-.51*(v[i-1]/top)**2);
   v[i]=min(v[i],sqrt(v[i-1]**2+2*accel*ds));
   at[i]=at[i-1]+2*ds/(v[i-1]+v[i])
 }
 return {ds,n,v,at,duration:at[n]}
}
function raceLimits(q){
 // One shared deadline per race, regardless of individual car choice.
 // Roughly twice a clean reference run leaves room to recover after a spin.
 return Array.from({length:q.route?1:3},(_,i)=>{
   const seconds=speedPlan(q,i+1,q.grid.at(-1)[4],.94,0,1).duration;
   return max(75,ceil((seconds*2+14)/5)*5)*1000
 })
}
const names=['银杏','九眼桥','小满','糖油果子','锦鲤','白鹭','椒盐','夜航'];
const colors=[0xe95445,0x16c7ac,0xffc342,0x5195f2,0xb493ec,0x8dcd5a,0xef8624,0xf2f4f6];
const models={kart:[23,32,33],gp:[22,5,6,29,2],road:[2,5,6,28,20,21]};
function rivals(q,room){
 const seed=Number.parseInt(room.id.slice(0,4),16)||0;
 const order=q.water?[0]:kartTrack(q)?models.kart:q.id==='gp'?models.gp:models.road;
 return q.grid.slice(room.members.length).map((grid,i)=>{
   const k=(i+seed)%names.length;
   return {ai:true,id:'ai-'+(i+1),name:names[k],color:colors[k],style:order[k%order.length]}
 })
}
function pilot(q,room,i){
 const grid=q.grid[i],start=grid[4],end=q.length*room.laps,path=track(q);
 const seed=Number.parseInt(room.id.slice(-4),16)||0;
 const phase=(i*2.37+seed)%6.28;
 // Four staggered lines let the second pair overtake the first pair.
 // A later car using the same line is slower to avoid clipping its leader.
 const group=Math.floor((i-1)/4)*4;
 const order=group+(i-1-group+seed)%min(4,q.grid.length-1-group);
 const skill=1-.21*order/(q.grid.length-2);
 const delay=.135+(seed+i*73)%183/1000;
 const picked=room.members[0].style;
 const pace=[1,3,4,24,25,26,30,31].includes(picked)?.87:picked===33?.91:1;
 const {ds,n,v,at,duration}=speedPlan(q,room.laps,start,skill,phase,pace);
 const finish=Math.ceil(1000*(delay+duration));
 const side=(i%2?1:-1)*(q.water?-1:1),d=side*(q.water?(i<3?5:2.75):q.route?1.65:min(2.5,q.w*(q.id==='global'?.42:.39)));
 const kart=kartTrack(q),outer=(i-1)%4>=2;
 const lane=side*(q.water?(outer?1.35:3.83):kart?(outer?2.34:.82):(outer?3.86:1.29));
 const startPos=path.point(start,d);
 let segment=0,bump;
 function contact(hit){
   if(hit&&(!bump||hit.n>bump.n))bump=hit
 }
 // Seek by race clock, never by the number of delivered packets. Delayed
 // ticks, rejoining the room or repeated messages cannot slow down a rival.
 function sample(ms){
   // A contact costs time progressively and drifts the car off its line.
   // One cumulative record also reconstructs the current pace after rejoin.
   const since=bump?max(0,ms-bump.at):0,u=bump?clamp(since/(bump.loss*3),0,1):1;
   const debit=bump?bump.total-bump.loss*(1-u)**2:0;
   const t=clamp((ms-debit)*.001-delay,0,duration);
   while(segment<n-1&&at[segment+1]<=t)segment++;
   while(segment>0&&at[segment]>t)segment--;
   const k=segment,age=t-at[k],accel=(v[k+1]-v[k])/(at[k+1]-at[k]);
   const s=min(end,start+k*ds+age*(v[k]+.5*accel*age));
   const speed=ms-debit>=finish?0:(v[k]+age*accel)*(1-2*(1-u)/3);
   // Stay in the assigned column at launch. Progressively blend to the
   // driver's usual side of the racing line without clipping the kerbs.
   const a=clamp((s-start)/(kart?12:21),0,1),f=a*a*(3-2*a);
   const lateral=lane+(q.water?.075:kart?.11:.23)*sin(s/(kart?10:25)+phase);
   const offset=bump&&since<860?sin(since*Math.PI/860)*bump.side*(kart?.31:.59):0;
   const p=path.point(s,d+(lateral-d)*f+offset);
   // The last timing line is the last chart sample. Carry the bow across
   // its plane, including when the room samples a pilot exactly at rest.
   if(q.water&&ms-debit>=finish){p.x+=.18*sin(p.a);p.z-=.18*cos(p.a)}
   const roll=clamp(p.curvature*speed*speed*.005,-.065,.065);
   return {s,x:p.x+(grid[0]-startPos.x)*(1-f),y:p.y+(grid[1]-startPos.y)*(1-f),
     z:p.z+(grid[2]-startPos.z)*(1-f),a:p.a+angle(p.a,grid[3])*(1-f),
     pitch:p.pitch,roll,speed,brake:t>0&&accel<-.8}
 }
 return {get finish(){return finish+(bump?.total||0)},contact,sample}
}
function cross(v,m,[x,y,z,a],q){
 const si=sin(a),co=cos(a);
 const before=(v.x-x)*si-(v.z-z)*co,after=(m.x-x)*si-(m.z-z)*co;
 if(before<=0&&after>0){
   const f=-before/(after-before);
   const side=(v.x+(m.x-v.x)*f-x)*co+(v.z+(m.z-v.z)*f-z)*si;
   if(abs(side)<q.w+(q.route?.35:1.15)&&abs(v.y+(m.y-v.y)*f-y)<2.65)return true
 }
 return false
}
function station(q,i){return q.stations[i%q.stations.length][4]+floor(i/q.stations.length)*q.length}
function progress(q,grid,v,next,laps){
 if(next>=q.stations.length*laps)return q.length*laps;
 const [x,y,z]=q.stations[next%q.stations.length],s=station(q,next);
 return clamp(s-Math.hypot(v.x-x,v.y-y,v.z-z),next?station(q,next-1):grid[4],s-.001)
}
function speedLimit(q,style,mods){
 if(q.water)return 30;
 const extra=style===6?([0,3,6,10][mods?.engine]||0):0;
 return kartTrack(q)?48:style===22?132:115+extra
}
function prize(prizes,rank){return prizes[rank-1]||0}
return {pilot,raceLimits,rivals,cross,station,progress,speedLimit,prize,kartTrack}
}
export const {pilot,raceLimits,rivals,cross,station,progress,speedLimit,prize,kartTrack}=racePace();
