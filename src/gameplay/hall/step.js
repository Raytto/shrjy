function lamps(q){
 const r=q.room;
 if(!spots){
   const plane=new T.PlaneGeometry(1,1);
   spots=new Batch(plane,40,true,false,false,new T.ShaderMaterial({
     transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     vertexShader:'attribute vec4 detail; varying vec3 tint; varying vec2 st; void main(){tint=instanceColor*detail.x;st=uv-.5;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
     fragmentShader:'varying vec3 tint; varying vec2 st; void main(){float d=length(st);float f=.47*(1.-smoothstep(.17,.37,d))+.53*(1.-smoothstep(.08,.5,d));gl_FragColor=vec4(tint,f);}'
   }));
   plane.dispose();spots.mesh.renderOrder=6;
   spots.mesh.name='舞厅 · 节拍光斑'
 }
 const t=q.beat,m=M(),osc=.5+.5*cos(t*PI*2);
 // Steady warm light makes the floor readable between beats.
 for(let k=-1;k<=1;k++)for(let j=0;j<3;j++){
   const [x,z]=r.point(r.seam*.62*k,-(j+.5)*r.d/3);
   spots.add(trs(m,x,r.ground+.024,z,r.seam*.79,r.d*.34,1,0,-PI/2),r.theme.light,.108)
 }
 const colors=[r.theme.trim,0xff5269,0x5ef1dc,0x6684ff,r.theme.light,0xffb638];
 for(let j=0;j<4;j++)for(let i=0;i<5;i++){
   const phase=i*1.63+j*2.18+t*.184;
   const x=r.seam*((i-2)*.365+.134*sin(phase));
   const z=-r.d*(.17+j*.22+.085*cos(phase*.8));
   const [X,Z]=r.point(x,z),k=1.86+.69*cos(phase*1.4)+.39*osc;
   spots.add(trs(m,X,r.ground+.029,Z,k,k,1,0,-PI/2),colors[(i+j*5)%6],.275+.079*osc)
 }
}
// The leader and follower share a moving hand plane and trade weight.
// On a turn they release, lift one arm and reconnect on the next count.
function performer(style,x,y,z,a,t,role,spin,lod){
 const art=People.art,frame=BModel.frame;
 const u=t*PI,step=sin(u),side=cos(u*.5),sway=sin(u*.5);
 const beat=.5-.5*cos(u*2),rise=.025*beat;
 const lift=sin(PI*spin);
 const root=trs(M(),x+.041*side*cos(a),y+.828+rise,z-.041*side*sin(a),1,1,1,a+PI*2*spin);
 const chest=frame(root,0,0,0,.018+.024*sway,-.061*side,.135*step);
 art.torso(style,chest,root,lod);
 art.head(style,frame(chest,0,695,0,-.045+.04*step,.024*side,-.16*step-.12*sway),sim,{lod,offset:role+style.hairId});
 for(const k of [-1,1]){
   const foot=.136*k+.048*sway,forward=k*.144*step,up=max(0,k*cos(u))*.083*beat;
   const ankle=V(foot,-.688+up-rise,forward);
   art.leg(style,root,k,V(k*.129,-.102,0),V(k*.143+.043*sway,-.407+up*.4,.071+forward*.43+up),
     ankle,frame(root,foot*1000,ankle.y*1000,forward*1000,up*2,0,k*.097),lod);
   const lead=k===(role?-1:1),join=lead?.424+.089*sway:.245+.043*step;
   const height=join+lift*(lead?.405:.147);
   art.arm(style,chest,k,V(k*.353,.36,0),V(k*(.391+.088*lift),.177+.49*lift+(lead?.105:0),.171),
     V(k*(.302+.09*lift),height,.466-.32*lift),lod)
 }
}
function wardrobe(r,i){
 const palette=[0xc93850,0x274e78,0x258977,0xea9360,0x735893,0xe3d0a8,0x134968,0xd86888,0x3a7590,0xe7ad49];
 const id=r.zone*317+i*19;
 const look=People.of({type:'citizen',id,styleId:id,variant:i%6,jobStyle:4},false);
 return {...look,bag:0,hat:0,coat:palette[(i+r.index*3)%palette.length]}
}
function turn(q){
 if(!q.spin)return 0;
 const k=min(1,max(0,(q.beat-q.spin.start)/2));
 return k*k*(3-2*k)
}
// Open the pair on a diagonal so that both partners are visible from the
// usual third-person view. Leave the player's camera and heading untouched.
function facing(q){
 const u=min(1,max(0,(q.beat-dancing.start)/1.25));
 return q.room.angle+dancing.side*(.25+.72*u*u*(3-2*u)+.17*sin(q.beat*.83))
}
function show(q){
 const r=q.room;
 lamps(q);
 const cast=q.cast??=Array.from({length:17},(_,i)=>wardrobe(r,i));
 const inside=local(r,player);
 let i=0;
 for(let j=0;j<3;j++)for(let k=-1;k<=1;k++){
   if(!k&&j===0)continue;
   const u=k*min(r.seam*.547,6.15)+(j%2?-.83:.22),v=-r.d*(.24+.26*j);
   const [x,z]=r.point(u,v);
   const t=q.beat+.06*(i%3),a=(i+1)*1.65-r.angle+t*.153+.19*sin(PI*t*.5);
   const b=(t+i*5)%16,f=min(1,max(0,(b-12)/2));
   const lod=hypot(inside.x-u,inside.z-v)>11?2:1;
   for(let s=0;s<2;s++){
     const d=s?.46:-.46;
     performer(cast[i*2+s],x+d*sin(a),r.ground+.018,z+d*cos(a),a+s*PI,t+s*2,s,s?f*f*(3-2*f):0,lod)
   }
   i++
 }
 const join=dancing?.q===q;
 const a=join?facing(q):r.angle;
 const X=join?player.x+sin(a)*.924:q.x;
 const Z=join?player.z-cos(a)*.924:q.z;
 performer(cast[16],X,r.ground+.018,Z,-a,q.beat+2,1,0,1)
}
