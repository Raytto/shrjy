// Pure geometry shared by the game and room. With [x,z,cos,sin,count,
// width,back,rise], decode just one room, not a city-wide list of beds.
// The first side of each floor is on the negative V side of the hall.
function dormBeds([X,Z,c,s,count,width,back,rise],o,settled,visit){
 const dx=o.x-X,dz=o.z-Z,u=dx*c+dz*s,v=dz*c-dx*s;
 const n=Math.floor((Math.abs(u)-4.58)/width),k=Math.round((o.y-.15)/rise);
 if(!(n>=0&&n<count&&k>=0&&k<6&&Math.abs(v)>1.42&&Math.abs(v)<back&&
      Math.abs(o.y-.15-k*rise)<.36))return;
 const side=v>0?1:-1,centre=Math.sign(u)*(4.58+width*(n+.5));
 const room=(k+1)*100+1+(side>0?2*count:0)+(u>0?count+n:count-1-n);
 for(let i=0;i<4;i++){
   const a=centre+(i<2?-1:1)*(width/2-.662),b=side*(2.69+2.088*(i%2));
   const gap=Math.hypot(a-u,b-v);
   if(gap<(settled?.64:2.31))visit(room,i,X+a*c-b*s,Z+a*s+b*c,.15+rise*k,side,gap)
 }
}
