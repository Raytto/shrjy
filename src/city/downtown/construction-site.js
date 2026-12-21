// A survey-visible unfinished site at the north-west corner of the T1 bend.
// Independent column bays leave a path through the shell at street level.
plantYard(42,300,39,724,219,({rect,box,path,circle,radar})=>{
 const mud=radar?'#7d7662':'#b49d78';
 rect(308,48,714,203,mud);
 path('#a69883',24,[337,58],[336,176],[466,191],[612,187],[679,182],[685,57]);
 path('#cfbe9f',9.647,[666,187],[665,71],[564,64],[494,66],[462,66],[450,190],[338,189]);
 for(let [x,z,w,d] of [[360,98,81,95],[397,158,81,55],[533,137,92,97],[645,114,88,87]])box(x,z,w,d,'#acaaa2');
 for(let i=0;i<9;i++)box(313+i*2.84,176,2.44,18,'#95806b')
});
function shilongLot(){
 const yellow=0xf2ae2a,bright=0xffda48,slate=0x243844,raw=0xbcb8aa,pewter=0x72716f;
 function lifting(u,v,H,A,name){
    const n=ceil(H/11.97),b=site(name,...gp(42,u,v),3.85,3.85,H,n,A,'truss'),d=b.step;
    for(let l=0;l<n;l++){
       const p=l*d;
       const base=blockAt(b,l,'core',0,p+d*.5,0,.583,d,.563,0xd29021,4);
       for(let s of [-1,1])for(let t of [-1,1]){
          const x=s*1.343,z=t*1.343;
          const post=blockAt(b,l,'wall',x,p+d*.5,z,.321,d,.327,yellow,4);
          for(let i=0;i<3;i++){
             const y0=p+i*d/3,y1=y0+d/3;
             if(s===t){
                longBeam(b,post,x,y0,z,-x,y1,z,.156,yellow);
                longBeam(b,post,x,y1,z,-x,y1,z,.151,bright)
             }else{
                longBeam(b,post,x,y0,z,x,y1,-z,.154,yellow);
                longBeam(b,post,x,y1,z,x,y1,-z,.157,bright)
             }
          }
       }
       if(l%2||l===n-1)band(b,base,0,p+d-.493,0,3.41,.257,3.44,slate,48);
       if(l===n-1){
          band(b,base,0,H+.15,0,5.4,1.04,5.4,yellow,4,0,0,0,1,1,pillars);
          for(let j=-4;j<15;j++){
             const x=j*4.113,y=H+1.616;
             const o=blockAt(b,l,'wall',x,y-.628,0,4.124,.334,2.527,yellow,4);
             band(b,o,x,y+1.49,0,4.129,.345,.342,bright,4);
             for(let s of [-1,1]){
                const v=.5*s;
                longBeam(b,o,x-2.056,y-.56,s*1.137,x,y+1.436,0,.165,bright);
                longBeam(b,o,x+2.056,y-.56,s*1.137,x,y+1.436,0,.165,yellow)
             }
             if(j<-1)band(b,o,x,y+.26,0,3.931,2.126,2.38,j===-4?0xe3dfd2:pewter,48)
          }
          const peak=blockAt(b,l,'core',0,H+6.398,0,.61,8.273,.611,bright,4);
          for(let x of [-13.49,21.3,45.598])longBeam(b,peak,0,H+10.17,0,x,H+2.558,0,.129,slate);
          band(b,peak,0,H+10.611,0,.343,.435,.344,0xff4831,7);
          const cab=blockAt(b,l,'trim',1.373,H-1.87,1.33,2.618,3.295,1.881,0xf5eddb,48);
          band(b,cab,1.523,H-1.829,1.484,2.46,2.077,1.901,0x38677c,6);
          const hook=blockAt(b,l,'trim',35.731,H-.24,0,1.933,.691,1.741,0xd68422,4);
          const len=H*.278;
          for(let k of [-1,1])band(b,hook,35.731+.428*k,H-len*.5,0,.062,len,.061,slate,4);
          band(b,hook,35.731,H-len,0,1.361,.953,.936,yellow,4)
       }
    }
 }
 function concrete(x,z,w,d,n,K){
    const dh=4.206,H=n*dh,b=site('世龙建设中 · '+K,...gp(42,x,z),w,d,H,n,0,'frame');
    for(let l=0;l<n;l++){
       let y=l*dh;
       horizontalSlab(b,l,y+dh-.17,w,d,l%3===0?0xbab8b1:0xa09f99,48,13.96,.34);
       for(let j=0;j<4;j++)for(let k=0;k<4;k++){
          const u=(w-3.136)*(j/3-.5),v=(d-3.136)*(k/3-.5);
          const o=blockAt(b,l,'core',u,y+dh*.5,v,.648,dh,.651,raw,48);
          if(l===n-1&&k%2===1)band(b,o,u,y+dh+.792,v,.235,1.695,.21,0x604332,4)
       }
       if(l>2&&l>=n-4)for(let k=0;k<4;k++){
          const f=streetSide(b,k),L=f.len;
          for(let i=-1;i<=1;i++){
             const u=i*L/3;
             const o=f.put(l,'wall',u,y+dh*.5,.51,L/3+.122,dh,.179,(i+l)%3?0x4b8277:0x4f7773,48);
             f.trim(o,u,y+dh-.22,.654,L/3+.12,.264,.244,0xd0d4c7,4);
             f.trim(o,u-L/6,y+dh*.5,.682,.213,dh,.269,0xd8aea1,4)
          }
       }
    }
 }
 for(let p of [[365,104,53.945,63.81,10,'西座'],[403,173,50.71,28.07,4,'西庭'],[518,134,54.468,69.326,13,'中央塔'],[617,159,57.6,45.363,8,'东庭'],[667,91,48.12,47.18,6,'东座']])concrete(...p);
 lifting(421,114,62.87,2.687,'工地 · 金黄塔吊');
 lifting(565,124,86.93,-.437,'工地 · 东塔吊');
 lifting(631,60,49.83,2.284,'工地 · 北塔吊');
 lifting(...refPixel(42,-940,-1902),43.7,-1.17,'世豪中心 · 西坑塔吊');
 lifting(...refPixel(42,-828,-1964),52.1,-.93,'世豪中心 · 东坑塔吊');
 for(let i=0;i<13;i++){
    const [x,z]=gp(42,333.418+i*29.1,208.43);
    if(i!==6&&i!==10&&i!==3){
       const p=piece(null,'wall',x,1.388,z,22.998,2.777,.153,0x506b6b,48,0,0,3,1);
       form(p,x,2.71,z,23.03,.174,.237,0xdfd5c2,4);
       form(p,x,1.42,z+.097,14.368,2.091,.062,i%2?0xa9c9cb:0xe7debf,i%3?475:127)
    }
 }
 for(let j=0;j<5;j++){
   let [x,z]=gp(42,322.772+j*5.927,178.37);
   const p=piece(null,'crate',x,1.12,z,3.817,2.24,10.527,[0xa45c46,0x728696,0xd89a3c][j%3],48);
   for(let s of [-1,1])form(p,x,1.077,z+s*5.324,3.482,1.966,.128,0x536974,49)
 }
 hedgerow(42,756,280,831,232,.879,189,8.518,2);
 hedgerow(42,311,45,598,46,.894,309,11.73,2)
}
