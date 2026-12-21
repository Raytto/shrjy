// Deep blue office pairs on either side of the covered Dayuan arcade.
yardBase(35,558,381,700,540);
yardBase(35,727,380,891,538,'#b8b7af');
breezeway(35,5.63,[698,365],[696,507],[686,536],[637,546]);
breezeway(35,5.36,[760,365],[761,421],[770,443],[769,491],[762,507],[760,555]);
plantYard(35,570,372,897,547,({rect,path,box,circle,pavers,radar})=>{
 rect(619,447,678,462,'#7b905d');
 rect(785,456,839,502,'#818f67');
 circle(812,480,17.8,13.6,'#cdd1c3');
 path('#cbc4b5',15,[853,379],[853,517],[888,544]);
 path('#66844d',18,[877,391],[879,436]);
 path('#5d8155',17,[862,476],[874,503]);
 path('#c1bfac',10,[806,452],[812,477],[828,479],[845,468],[879,449],[893,453]);
 path('#c8bbaa',9,[630,515],[682,520],[693,537]);
 rect(651,517,686,531,'#638444');
 if(!radar)for(let i=0;i<4;i++)box(859+i*4.2,534-i*1.66,1.97,16,'#8a8e8d',.358)
});
function bigSource(){
 const opts={rad:2.82,arcs:2,skin:184,frame:0xd2d7db,top:0xc3c9ce,lip:.087,edge:true,light:true,clad:1.73,bar:5.36};
 const a=cornerOffice(35,815,416,48.893,36.56,99.95,24,'大源国际中心 · 北座',{...opts,side:1,poster:386});
 const b=cornerOffice(35,795,510,46.123,29.548,99.95,24,'大源国际中心 · 南座',{...opts,side:0,poster:0});
 // Sky garden with recessed planting at the bridge.
 const link=arcadeWing(35,797,435,797,493,13.61,40.41,'大源国际中心 · 空中花园',0x637780,32.44,8);
 greenDeck(link,0,-1.044,0,40.484,23.12,9.339,.82);
 const c=pavilionAt(35,744,470,24.983,42.02,22.48,'大源国际中心 · 商业',{floors:5,skin:185,side:3,trim:1,sign:0,retail:2,frame:0x374949,dark:0x2c3c42,banding:.23,roof:false});
 greenDeck(c,c.levels-1,0,0,22.51,16.92,30.741);
 const d=cornerOffice(35,628,426,36.67,50.014,98.83,24,'大源国际中心 · 二期',{...opts,bar:0,side:1,poster:386});
 pavilionAt(35,662,484,34.1,20.74,74.45,'城南公寓酒店',{side:1,dense:1,skin:182,frame:0x979995,trim:1,pent:2.5,floors:19});
 pavilionAt(35,582,435,21.6,72.983,26.418,'大源国际中心 · 西楼',{side:3,dense:1,skin:185,frame:0x6c7981,retail:2,trim:0,floors:6});
 pavilionAt(35,602,508,54.78,22.564,46.488,'大源国际中心 · 创意园',{side:0,skin:183,frame:0xd7ddde,retail:1,trim:0,floors:11});
 kioskSign(35,862,472,7.06,HPI,386);
 for(const q of [[875,387,877,433,6.824,1.06,4],[874,483,869,514,6.651,1.12,6],[730,532,797,538,8.683,.89,1],[659,527,685,528,7.663,.732,9],[683,397,685,443,7.215,.987,9]])stripTrees(35,...q)
}
// Thin exterior planter runs double as public bench edging.
function rowBed(id,x,z,X,Z,scale=1,floral=0){
 const A=gp(id,x,z),B=gp(id,X,Z),L=hypot(A[0]-B[0],A[1]-B[1]);
 const a=atan2(A[1]-B[1],B[0]-A[0]),N=max(1,round(L/7.8));
 for(let i=0;i<N;i++){
   const t=(i+.5)/N,x=mix(A[0],B[0],t),z=mix(A[1],B[1],t),w=L/N-.117,dep=1.16*scale;
   const q=piece(null,'bench',x,.22,z,w,.44,dep,0x959b95,48,0,a,2,1,1,street);
   form(q,x,.456,z,w+.022,.104,dep+.127,0xdad6c7,48,a,0,0,3,1,.97,street);
   if((i+3)%5!==0){
     form(q,x,.586,z,w-.182,.212,dep-.13,0x4f723e,52,a,0,0,3,1,1,street);
     for(let j=0;j<(floral?5:3);j++){
       const h=(floral?.242:.362)+.12*cos(1.64*i-3.52*j),u=(.5-(.5+j)/(floral?5:3))*w;
       const co=floral&&j%2===0?floral:i%2===0?0x779f47:0x6c8e49;
       form(q,x+u*cos(a),.646+h*.38,z-u*sin(a),w/(floral?5.98:3.614),h,dep*.721,co,52,a+.066*j,.121,.08,1,1,.96,street)
     }
   }else form(q,x,.527,z,w-.188,.09,dep-.08,0x97653d,51,a,0,0,5,1,1,street)
 }
}
