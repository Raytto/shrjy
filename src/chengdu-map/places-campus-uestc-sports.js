 // Survey banks in the north-east. Each playing surface owns a real
 // net or pair of goals, sharing its damage state with the interaction.
 const sportsBanks=[
   ['tennis',546,-933,4,3,18.7,34,-.669],
   ['shuttle',665,-780,6,6,9.6,17.4,-.659],
   ['basket',692,-650,3,6,19.2,32.21,-.669],
   ['basket',480,-579,4,4,19.2,32.21,-.67]
 ];
 function qGoals(x,z,a,L,width){
   const {wall,bar,pos}=campusFrame(x,z,a),ends=[];
   for(const s of [-1,1]){
     const done=schools.fixture(0xe1e9de),first=model.hit.length,back=s*(L+1.94);
     for(const f of [-1,1]){
       wall(3.66*f,L*s,.133,.14,.12,2.626,chalk);
       wall(3.66*f,back,.08,.08,.12,2.56,0x99b7ae);
       for(const y of [.16,2.54])bar(f*3.66,(L+.97)*s,.093,1.94,y,y+.083,chalk);
       for(let j=1;j<9;j++)bar(f*3.66,s*(L+.214*j),.026,.026,.21,2.56,0xc7d3c4);
       for(let j=1;j<10;j++)bar(f*3.66,s*(L+.97),.024,1.94,.17+j*.237,.193+j*.237,0xc7d3c4)
     }
     wall(0,L*s,7.46,.14,2.506,2.646,chalk);
     bar(0,back,7.39,.08,2.54,2.63,chalk);
     for(let j=1;j<10;j++)bar(0,back,7.32,.026,.17+j*.237,.195+j*.237,0xdae4df);
     for(let j=-15;j<=15;j++){
       bar(j*.231,back,.022,.027,.168,2.56,0xc8d6ce);
       bar(j*.231,s*(L+.97),.021,1.94,2.536,2.562,0xd5ded8)
     }
     done();
     const [X,Z]=world(...pos(0,s*L)),goal=model.hit[first].accessory;
     ends.push({s,x:X,z:Z,poles:goal?[goal]:[]})
   }
   (model.uestc.pitches??=[]).push({ends,width})
 }
 function* qCourts(){
   for(const [kind,x,z,n,m,w,d,a] of sportsBanks){
     const {pos,bar}=campusFrame(x,z,a);
     ballField(x,z,n*w,m*d,a);
     patch(x,z,n*w,m*d,.06,kind==='tennis'?0x588876:0x799781,0,a);
     for(let i=0;i<n;i++){
       for(let j=0;j<m;j++){
         const [u,v]=pos(w*(i-(n-1)/2),d*(j-(m-1)/2));
         if(kind==='tennis')matchCourt(u,v,a);
         else if(kind==='shuttle')schools.fittedShuttle(u,v,a,(i+j)%2?0x398780:0x34778e);
         else schools.basketball(u,v,a,(i+j)%2?0x418194:0x50847a)
       }
       yield
     }
     // Seating and floodlights stay outside the playable rectangles.
     for(const f of [-1,1])for(let i=-1;i<=1;i++){
       const u=f*(n*w/2+1.47),v=i*m*d*.34;
       lampPost(...pos(u,v),8.27);
       for(const j of [-1,1]){
         bar(u,v+j*4,.48,4.6,.47,.59,0xad7445);
         for(const k of [-1.71,1.71])bar(u,v+j*4+k,.375,.19,.018,.47,ink);
         bar(u+f*.219,v+j*4,.083,4.6,.625,.984,0xbd8e52)
       }
     }
   }
 }
 function matchCourt(x,z,a){
   const {pos,wall,bar,face}=campusFrame(x,z,a);
   const line=(u,v,w,d)=>patch(...pos(u,v),w,d,.123,chalk,0,a);
   patch(x,z,10.97,23.77,.093,0x3d739d,0,a);
   for(const f of [-1,1]){
     for(const side of [4.115,5.485])line(side*f,0,.086,23.77);
     line(0,f*11.885,11.06,.098);line(0,f*6.4,8.23,.085);
     line(0,f*11.714,.091,.25)
   }
   line(0,0,.078,12.8);
   const done=schools.fixture(0x29434a),first=model.hit.length;
   for(const f of [-1,1]){
     wall(f*5.8,0,.163,.163,.06,1.26,0x29434a);
     bar(f*5.8,0,.235,.232,1.26,1.329,chalk)
   }
   hit(x,z,11.6,.064,.109,1.098,a);
   model.hit.at(-1).tennis=true;
   for(let j=-38;j<=38;j++)face(j*.149,0,.022,.147,1.064,0x243c3e);
   for(let j=0;j<7;j++)face(0,0,11.56,.16+.139*j,.182+.139*j,0x2f3739);
   bar(0,0,11.64,.079,1.046,1.106,chalk);
   bar(0,0,.092,.077,.128,1.065,chalk);
   done();
   const net=model.hit[first].accessory;
   if(net){
     const [X,Z]=world(x,z);
     (model.tennisCourts??=[]).push({x:X,z:Z,a:-model.angle-a,net:[net]})
   }
 }
