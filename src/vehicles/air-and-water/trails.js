// A single swept grid is instanced on the active vehicle only. Angular exposure
// is local to the rotor hub, so it follows attitude and never crosses the cabin.
let ribbon;
function streak(rotor,x,y,z,phase,power){
 if(!ribbon){
   const g=new T.BufferGeometry(),p=[],ids=[];
   for(let i=0;i<=6;i++)for(let j=0;j<=16;j++){
      p.push(j/16,i/6,0);
      if(j<16&&i<6){
         let a=i*17+j;ids.push(a,a+1,a+17,a+1,a+18,a+17)
      }
   }
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setIndex(ids);
   const mat=new T.ShaderMaterial({uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,
     vertexShader:`
       attribute vec4 detail;
       varying vec4 m;
       void main(){
          float u=position.x,v=position.y,rotor=detail.x,t=detail.y,w=detail.z;
          m=vec4(u,v,rotor,w);
          vec3 p;
          if(rotor>.5){
             float a=t+v*.041-u*(.08+w*.684);
             p=vec3(sin(a),0.,cos(a))*mix(.827,4.794,v);
          }else{
             float a=u*6.2831853;
             float r=.327*(1.-.692*v-.247*v*v)*(.936+.046*sin(t+v*12.)+.066*w);
             p=vec3(cos(a)*r,sin(a)*r,v*mix(.221,2.042,w));
          }
          gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(p,1.);
       }`,
     fragmentShader:`
       varying vec4 m;
       uniform vec4 cycle;
       uniform float clock;
       void main(){
          float u=m.x,v=m.y,w=m.w,alpha;
          vec3 c;
          if(m.z>.5){
             float t=smoothstep(.927,.979,v),line=smoothstep(.823,.858,v)*(1.-smoothstep(.91,.932,v));
             float rad=smoothstep(0.,.44,v)*(1.-smoothstep(.972,1.,v));
             float tail=(1.-u)*(1.-u);
             c=mix(vec3(.13,.205,.261),vec3(.944,.97,1.),line);
             c=mix(c,vec3(1.,.522,.177),t);
             alpha=(.163+.146*line+.407*t)*tail*rad*w;
          }else{
             float spark=.077*sin(23.*v-18.*clock+sin(18.85*u));
             float f=clamp(v+spark*v,0.,1.);
             c=mix(vec3(.91,1.,1.),vec3(.12,.888,1.),smoothstep(0.,.41,f));
             c=mix(c,vec3(.063,.426,1.),smoothstep(.24,1.,f));
             alpha=(1.-smoothstep(.037,1.,f))*(.61+.28*w);
          }
          gl_FragColor=vec4(c*mix(.83,1.,cycle.x),alpha);
       }`
   });
   mat.forceSinglePass=true;ribbon=new Batch(g,4,true,false,false,mat);
   ribbon.mesh.renderOrder=5
 }
 ribbon.add(piece.multiplyMatrices(root,trs(stage,x,y,z,1,1,1)),0xffffff,rotor?1:0,phase,power)
}
// Close and medium LOD use the garage's existing two mesh batches. The proxy
// blocks they replace are retained in the distant and fallback representations.
function finish(k,level,g,v){
 const near=!level,n=near?10:6;
 // Rows are local station, centre x, centre y, and two half-widths. Permute
 // the axes for transverse fairings and for upright seats, without extra draws.
 function form(rows,tints,count=n,p=.76,axis=2,mat=0){
    const arc=u=>Math.sign(u)*pow(abs(u),p);
    let last=null;
    for(let j=0;j<rows.length;j++){
       const [z,x,y,w,h]=rows[j],ring=[];
       for(let i=0;i<count;i++){
          const a=i*TAU/count,u=x+w*arc(sin(a)),b=y+h*arc(cos(a));
          ring.push(axis===2?[u,b,z]:axis===1?[u,z,b]:[z,b,u])
       }
       if(last){
          g.s=181;g.link(last,ring,tints[min(j-1,tints.length-1)],true,mat);g.s=0
       }else g.face(ring,tints[0],mat);
       last=ring
    }
    g.face(last,tints[tints.length-1],mat)
 }
 if(k===1){
    for(let k of both){
       // Pearl toerail, low windscreen posts and an open aft deck for the rider.
       const side=[[-1.127,1.04,.719,.132,.079],[-.738,1.076,.73,.157,.11],
          [.867,1.072,.739,.146,.127],[1.54,1.009,.731,.156,.121],[2.082,.978,.669,.129,.089]];
       form(side.map(([z,x,y,w,h])=>[z,x*k,y,w,h]),[frost],n,.64);
       g.rail([[.946*k,.853,-1.094],[.957*k,1.262,-.911],[.919*k,1.443,-.817]],.072,.081,navy);
       const x=.451*k;
       form([[.805,x,.296,.304,.107],[1.089,x,.35,.316,.118],
          [1.236,x,.377,.297,.123],[1.322,x,.381,.213,.094]],[navy,navy,orange],n,.49,1,14);
       if(!near)continue;
       form([[1.237,x,.411,.156,.077],[1.417,x,.434,.199,.098],
          [1.467,x,.448,.157,.074]],[edge,navy],10,.57,1,14);
       g.pipe([x-.137,1.405,.528],[x+.137,1.405,.528],.024,.023,orange);
       g.rail([[k*.953,1.435,-.824],[k*.965,1.264,-.931],[k*.957,.904,-1.121]],.037,.045,silver,2);
       g.rail([[k*.869,1.018,1.648],[k*.861,1.181,1.798],[k*.75,1.28,1.842],
          [k*.576,1.285,1.827],[k*.503,1.129,1.715]],.042,.046,silver,2);
       g.rail([[k*.982,.736,2.103],[k*.966,.933,2.116],[k*.81,.982,2.117],
          [k*.708,.935,2.116],[k*.69,.743,2.128]],.042,.049,silver,2);
       for(let j=0;j<2;j++){
           const z=-.305+j*1.561,X=k*(j?1.281:1.316);
           g.pipe([k*1.159,.849,z],[X,.651,z],.028,.023,navy);
           form([[.348,X,z+.031,.034,.045],[.403,X,z+.019,.075,.076],
              [.609,X,z,.075,.079],[.656,X,z,.038,.039]],[navy,frost,navy],8,.91,1,14)
       }
       g.pipe([k*.508,.568,2.259],[k*.342,.551,2.262],.044,.032,silver,2)
    }
    if(!near)return;
    // A compact two-tone ring buoy and painter at the stern.
    let ring;
    for(let j=0;j<=24;j++){
       const a=j*TAU/24,tube=[];
       for(let i=0;i<6;i++){
          const u=i*TAU/6,r=.228+.063*cos(u);
          tube.push([r*cos(a),.965+r*sin(a),1.898+.067*sin(u)])
       }
       if(j){g.s=182;g.link(ring,tube,j%6<2?frost:orange,true);g.s=0}
       ring=tube
    }
    const rope=[];
    for(let j=0;j<=16;j++){
       const a=j*TAU/16,u=.305-.022*cos(4*a);
       rope.push([u*cos(a),.965+u*sin(a),1.893])
    }
    g.rail(rope,.018,.021,warm,14)
 }

 if(k===2){
    // Taper the roof into the tail. The middle is kept flush with the side
    // glazing to avoid seams grazing the eye line in right and left views.
    form([[-.414,0,1.111,1.078,.425],[.597,0,1.115,1.086,.452],
      [1.024,0,1.112,1.052,.422],[1.452,0,1.086,.832,.401],
      [1.743,0,.969,.577,.363]],[navy,navy,orange,coral],near?16:8,.55);
    form([[-1.544,0,1.588,.234,.092],[-1.142,0,1.638,.321,.117],
      [-.612,0,1.694,.299,.141],[.066,0,1.706,.306,.137]],[ink,navy,edge],n,.758);
    // Continuous fan duct rather than rectangular tiles around the rim.
    const num=near?28:16;
    g.disc(0,1.205,5.011,.829,.315,orange,0,0,num,.672);
    g.disc(0,1.205,5.011,.686,.326,ink,0,14,num,.642);
    g.disc(0,1.205,5.011,.156,.408,carbon,0,2,near?16:8);
    for(let s of both){
       const x=.93*s;
       form([[-2.231,x,-.287,.056,.055],[-2.127,x,-.338,.082,.072],
          [-1.913,x,-.486,.085,.081],[-1.607,x,-.559,.079,.079],
          [1.631,x,-.559,.079,.079],[1.941,x,-.52,.063,.064],
          [2.139,x,-.466,.052,.056]],[orange,orange,edge,ink,edge,orange],near?8:5,.884);
       const u=1.691*s;
       form([[-.939,u,.472,.185,.183],[-.721,u,.493,.259,.283],
          [.211,u,.492,.253,.288],[.438,u,.465,.212,.222],
          [.582,u,.445,.157,.167]],[frost,orange,coral,carbon],n,.761);
       form([[1.201*s,-.164,.404,.623,.089],[1.419*s,-.163,.428,.592,.116],
          [1.693*s,-.251,.456,.519,.092]],[navy,edge],near?8:5,.831,0);
       // Swept rear stabilizers. Keep the navigation lights at the original tips.
       form([[.101*s,3.705,1.193,.433,.089],[.704*s,3.876,1.231,.374,.077],
          [1.031*s,3.916,1.273,.323,.114],[1.179*s,3.931,1.297,.261,.061]],
          [navy,orange,gold],near?8:5,.636,0);
       form([[.818,s*.586,1.55,.212,.194],[1.233,s*.586,1.541,.262,.207],
          [1.536,s*.586,1.496,.217,.174],[1.603,s*.586,1.493,.191,.163]],
          [navy,edge,steel],n,.901);
       if(!near)continue;
       g.disc(s*.586,1.497,1.616,.154,.032,ink,2,14,12);
       g.disc(s*.586,1.497,1.634,.109,.025,aqua,2,9,12);
       g.disc(1.691*s,.445,.59,.151,.055,ink,2,14,10);
       g.disc(1.691*s,.445,.615,.109,.046,steel,2,2,10,.081);
       g.pipe([1.94*s,.504,-.741],[1.925*s,.499,.293],.062,.203,navy);
       for(let j=0;j<4;j++){
          const a=(j+.5)*HPI;
          g.pipe([s*.186,1.205+.822*cos(a),5.011+.822*sin(a)],
             [s*.186,1.205+.659*cos(a),5.011+.659*sin(a)],.048,.084,frost)
       }
       g.rail([[.932*s,-.315,-2.211],[.941*s,-.487,-1.927],
         [.93*s,-.521,-1.664],[.93*s,-.509,1.511]],.061,.049,steel,2);
       g.rail([[.99*s,1.367,1.029],[.987*s,1.172,1.234],
          [.931*s,.914,1.363],[.847*s,.809,1.441]],.049,.041,frost);
       for(let j=0;j<3;j++)g.pipe([.982*s,.731,.971+j*.101],[.902*s,1.055,1.229+j*.089],.055,.061,carbon,14);
       g.rail([[.587*s,1.788,.633],[.551*s,1.806,.404],[.563*s,1.805,-.52]],.057,.047,frost);
       g.pipe([s*.107,2.205,-.082],[s*.271,2.291,-.272],.039,.041,steel,2)
    }
 }
}
