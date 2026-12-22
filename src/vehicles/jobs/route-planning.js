 const at=(r,s,d=1,lane=0)=>{
    s=clamp(s,0,r.len);
    let v=r.p[0];for(const h of r.p){v=h;if(s<=h.s+h.len)break}
    const dx=v.dx*d,dz=v.dz*d,k=s-v.s;
    return {x:v.x+v.dx*k-dz*lane,z:v.z+v.dz*k+dx*lane,a:atan2(dx,-dz),id:r.id,s,dir:d,road:r,lane}
 };
 function project(r,c){
    let gap=Infinity,s=0,v=null;
    for(const g of r.p){
       const dx=c.x-g.x,dz=c.z-g.z,u=clamp(dx*g.dx+dz*g.dz,0,g.len),k=(dx-u*g.dx)**2+(dz-u*g.dz)**2;
       if(k<gap){gap=k;s=g.s+u;v=g}
    }
    return {r,s,gap:sqrt(gap),v}
 }
 function buildNetwork(){
    if(roads.length)return;
    const seg=[];
    const extra=[
      // Taxi and sedan are parked in the hotel forecourt on opposite headings.
      {id:'xidun',name:'希顿门廊',drive:7.12,pts:byMap(35,[848.15,178],[848.27,228],[850.31,263],[854.83,281],[854.73,299],[853.61,313],[851.09,327],[849.06,371])},
      {id:'coast',name:'华府南路',drive:13.6,pts:[[-2113,1790],[-1984,1789],[-1844,1774],[-1726,1778],[-1550,1817],[-1350,1819],[-1150,1819],[-625,1819],[-606,1812],[-589,1780],[-570,1766],[-473,1766],[-380,1776],[-184,1794],[50,1794],[172,1780],[305,1780],[435,1796],[540,1800],[639,1804],[793,1785],[923,1781],[1069,1806]]},
    ];
    if(typeof Peak!=='undefined'&&Peak.road.length)extra.push({id:'peak',name:'西岭',drive:8.1,pts:Peak.road.filter((v,i)=>i%3===0||i===Peak.road.length-1)});
    for(const q of [...RoadReal.roads,...extra]){
       if(q.drive<6||q.id==='eastwalk')continue;
       const r={id:q.id,name:q.name,w:q.drive,kind:q.kind,p:[],len:0,cross:[],stops:[]};
       for(let i=1;i<q.pts.length;i++){
          const [x,z]=q.pts[i-1],dx=q.pts[i][0]-x,dz=q.pts[i][1]-z,len=hypot(dx,dz);
          if(len<.06)continue;
          const g={r,x,z,dx:dx/len,dz:dz/len,s:r.len,len,x0:min(x,x+dx),x1:max(x,x+dx),z0:min(z,z+dz),z1:max(z,z+dz)};
          r.p.push(g);seg.push(g);r.len+=len
       }
       if(r.len>35)roads.push(r)
    }
    const connect=(a,b,u,w)=>{
       const s=clamp(a.s+u,0,a.r.len),t=clamp(b.s+w,0,b.r.len);
       if(a.r.cross.some(e=>abs(e.s-s)<9&&e.r===b.r))return;
       a.r.cross.push({s,r:b.r,t})
    };
    for(let j=1;j<seg.length;j++){
       const b=seg[j];for(let i=0;i<j;i++){
          const a=seg[i];if(a.r===b.r||a.r.id==='peak'||b.r.id==='peak'||b.x0>a.x1+9||b.z0>a.z1+9||a.x0>b.x1+9||a.z0>b.z1+9)continue;
          const d=a.dx*b.dz-a.dz*b.dx;if(abs(d)<.43)continue;
          const x=b.x-a.x,z=b.z-a.z,u=(x*b.dz-z*b.dx)/d,w=(x*a.dz-z*a.dx)/d;
          if(u< -6||w< -6||u>a.len+6||w>b.len+6)continue;
          connect(a,b,u,w);connect(b,a,w,u)
       }
    }
    for(const p of [...RoadReal.stations,...RoadReal.streetStops]){
       const r=roads.find(r=>r.id===(p.id||'avenue'));if(!r)continue;
       const [x,z]=p.actual||[p.x,p.z],s=project(r,{x,z}).s;
       r.stops.push({s,d:p.side?-p.side:p.dir,site:p})
    }
 }
 function nearest(c,role){
    buildNetwork();
    const out=[];
    for(const r of roads){
       const {v,s,gap}=project(r,c);if(gap>262||r.id==='xidun'&&(role.kind!=='cab'||gap>10.8))continue;
       const align=v.dx*sin(c.a)-v.dz*cos(c.a),d=align>=0?1:-1;
       const side=(c.z-v.z)*v.dx-(c.x-v.x)*v.dz;
       for(const sign of [d,-d]){
          const l=sign===1?r.len-s:s;if(l<18)continue;
          const fit=max(0,gap-r.w*.5)+gap*.109+(1-align*sign)*16;
          const bad=side*sign< -3&&r.w>=31?42:0;
          const bus=role.kind==='bus'?(r.stops.some(k=>k.d===sign&&(k.s-s)*sign>12&&(k.s-s)*sign<246)?-12:0)+max(0,10-r.w)*3.85:0;
          out.push({r,d:sign,s,len:l,rank:fit+bad+bus+(l<70?8:0),gap})
       }
    }
    return out.sort((a,b)=>a.rank-b.rank)
 }
 function lane(r,bus){
    return r.id==='avenue'?28.09:max(1.41,r.w*.5-(bus?1.93:1.84))
 }
 function pathFor(h,role,desired){
    const r=h.r,d=h.d,s=h.s,bus=role.kind==='bus',m=lane(r,bus),first={r,d,s,m,beg:0,len:h.len};
    const path={legs:[first],len:h.len,turn:''};
    if(h.len>desired+27||r.id==='avenue')return path;
    let best=null;
    for(const b of r.cross){
       const forward=(b.s-s)*d;
       if(forward<29||forward>h.len+.1||forward<min(h.len-15,desired*.49)&&h.len>86||b.r.id==='avenue'||b.r.id==='xidun')continue;
       const a=at(r,b.s,d).a;
       for(let dir of [-1,1]){
          const span=dir===1?b.r.len-b.t:b.t;
          if(span<94)continue;
          const next=at(b.r,b.t,dir),turn=ang(a,next.a);
          const score=abs(h.len-forward)*.59+(turn<0?37:0)+max(0,desired-forward-span+16)+(b.r.w<8&&bus?31:0);
          if(!best||score<best.score)best={score,forward,dir,b,span,turn}
       }
    }
    if(best&&best.forward+best.span>h.len+37){
       const {b,span,dir,forward,turn}=best;
       first.len=forward;
       path.legs.push({r:b.r,d:dir,s:b.t,m:lane(b.r,bus),beg:forward,len:span});
       path.len=forward+span;path.turn=turn>0?'右转':'左转';path.corner=forward
    }
    return path
 }
 function locate(path,u){
    const h=path.legs.length>1&&u>=path.corner?path.legs[1]:path.legs[0];
    const p=at(h.r,h.s+h.d*clamp(u-h.beg,0,h.len),h.d,h.m);
    p.u=u;p.y=grade(p);p.title=title(p);return p
 }
 function bay(c,p,role,site){
    if((p.x<west?!CDTerrain.xiling(p.x,p.z)||!Peak.roadAt(p.x,p.z):abs(p.y)>.91)||p.x>east-4||p.z<north+7||p.z>coast-12||overWater(p.x,p.z)||currentAt(p.x,p.z).h>.31)return false;
    if(p.road.cross.some(v=>abs(v.s-p.s)<min(44,v.r.w*.51+7.5)))return false;
    for(let i of [-.4,0,.4]){
       const q=position(p,0,c.def.d*i);
       const y=grade(q);if(abs(y-p.y)>.63||obAt(q.x,y+.02,q.z,max(.45,c.def.w*.46),c.def.h,.48))return false
    }
    if(cars.some(v=>!v.dead&&v!==c&&!v.bot&&abs(v.y-p.y)<3&&dist(p,v)<(c.def.d+v.def.d)*.52+1.57))return false;
    const wide=role.kind==='rescue'||role.kind==='beacon',space=role.kind==='bus'?.56:wide?.94:.43;
    const center=p.id==='avenue'?32.35-p.lane:p.road.w*.5-p.lane+.86;
    const f=role.kind==='bus'?2.89:role.kind==='works'?3.29:1.41;
    for(const dr of [0,-.57,.82,1.33,-1.22]){
       const r=max(c.def.w*.5+.76,center+dr);
       const n=wrap(p,r,f);
       if(overWater(n.x,n.z)||abs(n.y-p.y)>.37||currentAt(n.x,n.z).h>n.y+.31||obAt(n.x,n.y+.074,n.z,space,2.09,.24))continue;
       if(cars.some(v=>!v.dead&&!v.bot&&v!==c&&abs(v.y-n.y)<2.77&&dist(n,v)<v.def.d*.42+1.01))continue;
       if(role.kind==='bus'){
          const q=wrap(n,0,1.34);
          if(obAt(q.x,q.y+.05,q.z,.39,1.79,.22)||abs(n.y-q.y)>.33)continue
       }
       p.curb=n;p.radius=role.kind==='bus'?8.3:role.kind==='works'?5.8:role.kind==='medic'?12:role.kind==='rescue'?9.4:6.58;
       p.site=!!site;p.shelter=site;p.side=r;
       if(site?.title)p.title=site.title;
       return true
    }
    return false
 }
 function choose(path,c,role,want,low,high,preferred=false){
    high=min(path.len-9,high);if(high<low)return null;
    const options=[];
    if(preferred){
       for(const h of path.legs)for(const e of h.r.stops){
          if(e.d!==h.d||!e.site.anchor||e.site.anchor.dead)continue;
          const u=(e.s-h.s)*h.d;
          if(u>0&&u<h.len&&u+h.beg>=low&&u+h.beg<=high)options.push({u:u+h.beg,site:e.site})
       }
       options.sort((a,b)=>abs(a.u-want)-abs(b.u-want))
    }
    want=clamp(want,low,high);
    for(const e of [0,-5,6,-12,13,-22,24,-36,39,-51,63,-82,91,-129,147,-190,207]){
       const u=want+e;if(u<low||u>high)continue;
       options.push({u})
    }
    options.push({u:low},{u:high},{u:(low+high)/2});
    for(const {u,site} of options){
       const q=locate(path,u);
       if(bay(c,q,role,site))return q
    }
    return null
 }
 function familiar(c,kind){
    let who=null;
    if(kind==='fire'){
       for(const f of fires){
          if(!f.hot||f.out||f.truck||f.life<10||f.p.y>4.9||dist(c,f.p)>86)continue;
          if(!who||dist(c,f.p)<dist(c,who.p))who=f
       }
    }else if(kind==='medic'){
       for(const n of crowd){
          if(n.seated||n.streetDown||n.follow||n===buddy||n.swim||n.courtSit||n.guest||n.roadWalk||!n.vital&&!n.rescuedDown||n.vital>=n.life&&!(n.rescuedDown>0))continue;
          if(abs(n.y-c.y)>1.65||dist(c,n)>49)continue;
          if(!who||dist(c,n)<dist(c,who))who=n
       }
    }else if(kind==='rescue'||kind==='beacon'){
       for(const v of cars){
          if(v===c||v.dead||v.rig||v.response||v.bot||v.passenger||speed(v)>.28||hullRatio(v)>.88||dist(c,v)>81||abs(c.y-v.y)>1.7)continue;
          if(!who||dist(c,v)<dist(c,who))who=v
       }
    }
    return who
 }
 function localIncident(h,c,role,ref){
    const fire=role.kind==='fire',medic=role.kind==='medic';
    const a=fire?ref.p:ref,d=atan2(a.x-c.x,c.z-a.z);
    const p={x:a.x,y:a.y,z:a.z,a:d,curb:a,actual:ref,u:0,id:h.r.id,road:h.r,site:false,dir:h.d};
    p.radius=fire?35:medic?11.6:8.6;
    p.title=title(p);return p
 }
 function plan(c,role=roles[c.style]){
    const k=role.kind,bus=k==='bus',one=k==='fire'||k==='works'||k==='rescue'||k==='beacon';
    const prior=familiar(c,k),start=clamp(33+speed(c)*2.66,34,142);
    const d=role.d*(1+((serial+role.id)%4-.87)*.061);
    let alt=null;
    for(const h of nearest(c,role).slice(0,9)){
       const path=pathFor(h,role,d+start+(bus?260:0));
       if(!prior&&path.len<(one?43:bus?195:110))continue;
       if(!prior&&(h.gap>242||h.r.id==='peak'&&c.x>CDTerrain.xilingFoot+13))continue;
       const top=one?path.len-9:bus?min(337,path.len-157):min(start+142,path.len-79);
       const porch=h.r.id==='xidun'&&h.len>=22&&speed(c)<8;
       const target=porch?min(24,h.len-13):one?max(start,d*.71):min(start+8,path.len*.227);
       const p=prior?localIncident(h,c,role,prior):choose(path,c,role,target,porch?9:min(one?24:21,max(start*.7,25)),top,bus);
       if(!p)continue;
       const route=[p];
       if(!one){
          const v=p.u;
          const q=choose(path,c,role,v+d,v+(bus?76:min(115,max(62,d*.35))),bus?min(v+d*1.82,path.len-83):v+d*1.53,bus);
          if(!q)continue;
          route.push(q);
          if(bus){
             const t=choose(path,c,role,q.u+d*.85,q.u+78,q.u+max(618,d*1.66),true);
             if(!t)continue;
             route.push(t)
          }
       }
       // A repeated name often denotes two platforms serving the same interchange.
       for(let a=1;a<route.length;a++){
          const p=route[a],q=route[a-1];if(p.title!==q.title)continue;
          const dz=p.z-q.z,dx=p.x-q.x;
          const shift=abs(dx)>abs(dz)?dx>0?'东':'西':dz>0?'南':'北';
          p.title+=bus?' · '+shift:p.title.length<7?shift+'口':' · '+shift
       }
       const res={path,route};
       if(!bus||route.some(p=>p.site)||h.rank>23&&alt)return alt&&h.rank>23?alt:res;
       if(!alt)alt=res
    }
    return alt
 }
