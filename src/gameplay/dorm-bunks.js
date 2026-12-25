// Decode one room. For offset stairs the optional two small plans
// list [bay centre, side] in door order at grade and upstairs.
function dormBeds([X,Z,c,s,count,width,back,rise,rows],o,settled,visit){
 const dx=o.x-X,dz=o.z-Z,u=dx*c+dz*s,v=dz*c-dx*s;
 const k=Math.round((o.y-.15)/rise),side=v>0?1:-1;
 if(!(k>=0&&k<6&&Math.abs(v)>1.42&&Math.abs(v)<back&&
      Math.abs(o.y-.15-k*rise)<.36))return;
 let centre,number;
 if(rows){
   const row=rows[k?1:0];
   number=row.findIndex(([x,f])=>f===side&&Math.abs(u-x)<width*.5);
   if(number<0)return;
   centre=row[number][0]
 }else{
   const n=Math.floor((Math.abs(u)-4.58)/width);
   if(!(n>=0&&n<count))return;
   centre=Math.sign(u)*(4.58+width*(n+.5));
   number=(side>0?2*count:0)+(u>0?count+n:count-1-n)
 }
 const room=(k+1)*100+1+number;
 for(let i=0;i<4;i++){
   const a=centre+(i<2?-1:1)*(width/2-.662),b=side*(2.69+2.088*(i%2));
   const gap=Math.hypot(a-u,b-v);
   if(gap<(settled?.64:2.31))visit(room,i,X+a*c-b*s,Z+a*s+b*c,.15+rise*k,side,gap)
 }
}
