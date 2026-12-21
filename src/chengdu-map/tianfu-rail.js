 // Chengdu South station approaches, right below the A-frame bridge.
 // © OpenStreetMap contributors, ODbL 1.0. IDs precede the centre lines
 // (metres x,z). Platforms additionally store their usable width. See
 // tests/tianfu.md for projection, snapshot, offsets and safe cut limits.
 const chengduSouthTrack=[
   [666902232,-1220,-7326.4,-1134.2,-7326.8,-1087.7,-7328.5,-989.6,-7336.4,-944.3,-7338.1,-476,-7330.1],
   [829767378,-663.8,-7319.9,-476,-7316.0],
   [503095749,-1220,-7316.2,-1190.8,-7315.6,-1125.9,-7316.9,-1046.2,-7322.2,-1000.4,-7324.2,-956,-7325.2,-663.8,-7319.9],
   [666902191,-663.6,-7315.2,-476,-7311.5],
   [1061442179,-1220,-7311.3,-1138.7,-7311.3,-1030.3,-7318.1,-949.5,-7319.9,-663.6,-7315.2],
   [668774746,-1220,-7305.9,-945.8,-7300.5,-664.1,-7296.3,-476,-7292.2],
   [666902208,-1067.7,-7302.9,-1010,-7306,-956.5,-7306.7,-476,-7297.3],
   [674886342,-1220,-7301,-476,-7286.6],
   [666854729,-1117.6,-7299.1,-1035.6,-7291.9,-476,-7281.6],
   [666838821,-1220,-7295.1,-1192.6,-7293.4,-1122.3,-7285.4,-1003.6,-7273.9,-970.4,-7271.6,-664,-7265.2],
   [969573323,-1147.6,-7293.8,-1035.6,-7291.9],
   [666838822,-1220,-7289.4,-1177.2,-7285.9,-1139.8,-7281.6,-1060.3,-7270.2,-1017.1,-7263.3,-990,-7260.7,-941.7,-7257.3,-663.8,-7250.2],
   [666838818,-1094.1,-7282.8,-1058.7,-7281.9,-908.2,-7274.6,-476,-7266.4],
   [969573324,-1220,-7282.8,-1195.4,-7280.8,-1136.7,-7274.2,-1062.4,-7263.1,-1001.4,-7255,-947.1,-7251.7,-904.5,-7250.2,-476,-7241.3],
   [829767375,-664,-7265.2,-476,-7261.5],
   [829767376,-663.8,-7250.2,-476,-7246.4]
 ];
 const chengduSouthPlatforms=[
   [666838815,6.7,-936,-7331.7,-488,-7323.5],
   [666838814,7.5,-936,-7313.4,-488,-7304.9],
   [666838813,8.8,-936,-7283.4,-488,-7274.6],
   [666838816,7.9,-936,-7264.2,-488,-7255.2],
   [666838817,5.5,-936,-7243.3,-488,-7233.9]
 ];
 // Leave the railway throat clear for the track below. This guard is
 // deliberately absent from the parcel allocator and the road graph.
 function tianfuYardArea(x,z,r=0){
   if(x< -1222-r||x> -474+r||z< -7346-r||z> -7229+r)return false;
   const west=max(0,-940-x),east=max(0,x+940);
   return z>=-7343+west*.044+east*.016-r&&z<=-7236-west*.145+east*.019+r
 }
 function tianfuYard(g,t,level){
   // Ground detailing in the existing rail reservation only. Do not
   // register a road, collider or a new deck on or above the running lines.
   if(level<2||t.j!==-17||t.i!==-3&&t.i!==-2)return;
   const near=level===3,left=t.i*tileSpan,right=left+tileSpan;
   function run(x,z,X,Z,index,platform=0){
     const slope=(Z-z)/(X-x),at=(u,d,y)=>[u,y,z+slope*(u-x)+d];
     const along=(a,b,l,r,y,colour,style=0)=>{
       g.quad(at(a,l,y),at(a,r,y),at(b,r,y),at(b,l,y),colour,style,r-l,b-a)
     };
     // Break the sleepers and platform edges in the shadow of the two
     // rows of elevated-road piers. The fifth platform also gives way
     // to the existing southern entrance and its plaza.
     const a=max(x,left),b=min(X,right);
     if(b<=a)return;
     const shift=index*.00069;
     if(!platform)along(a,b,-1.74,1.74,.019+shift,0x777268,-19);
     for(const range of [[a,min(-808,b)],[max(platform&&index===4?-575:-746,a),b]]){
       const [u,v]=range;
       if(v-u<.1)continue;
       if(platform){
         const h=platform*.5;
         along(u,v,-h,h,.092,0xb9b5aa,-10);
         for(const k of [-1,1]){
           along(u,v,k*h-.09,k*h+.09,.102,0xe5e1d9);
           along(u,v,k*(h-.64)-.104,k*(h-.64)+.104,.105,0xe6ac38)
         }
         // A slender double crossarm on alternate islands. These
         // represent the overhead line equipment at street-view scale.
         if(index===0||index===2||index===3){
           const reach=index===2?13.5:9.1,anchor=index===3?-895:-918;
           for(let j=Math.ceil((u-anchor)/47);j*47+anchor<v;j++){
             const p=j*47+anchor,q=at(p,0,0),centre=q[2];
             if(p< -935||p> -496||p> -820&&p< -725)continue;
             if(!CDTerrain.plain(p,centre)||water(p,centre))continue;
             const metal=0x616560;
             box(g,p,.089,centre,.22,7.84,.28,0,metal);
             box(g,p,7.33,centre,.27,.21,reach*2,0,0xb9bdbd);
             if(!near)continue;
             box(g,p,6.93,centre,.23,.14,reach*1.87,0,metal);
             for(const side of [-1,1]){
               box(g,p,6.23,centre+side*(h+2.46),.16,1.1,.16,0,metal);
               box(g,p,6.22,centre+side*(h+2.46),.14,.12,1.38,0,0x8b7963)
             }
           }
         }
       }else{
         if(near)for(let n=ceil(u/1.09);n*1.09<v;n++){
           const p=n*1.09;
           along(p-.123,p+.123,-1.17,1.17,.04+shift,0xb4ad9d)
         }
         for(const d of [-.7175,.7175]){
           along(u,v,d-.114,d+.114,.066+shift,0x493d38);
           along(u,v,d-.058,d+.058,.088+shift,0xb2b6b2);
           if(near)g.quad(at(u,d,.042),at(u,d,.087),at(v,d,.087),at(v,d,.042),0x66544d)
         }
       }
     }
   }
   for(let k=0;k<chengduSouthTrack.length;k++){
     const v=chengduSouthTrack[k];
     for(let i=1;i<v.length-2;i+=2)run(v[i],v[i+1],v[i+2],v[i+3],k)
   }
   for(let k=0;k<chengduSouthPlatforms.length;k++){
     const [,w,x,z,X,Z]=chengduSouthPlatforms[k];
     run(x,z,X,Z,k,w)
   }
 }
