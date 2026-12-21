// Frozen 2.5.0 catchment from YuandaDam.height and Longquan.ground.
// A saved swimmer, diver or boat can occupy the same X/Z rectangle as
// the dam. Classify the actual old triangular bank, independent of Y.
// The current map flattens the old seabed, so its height is not a proxy.
const {min,max,hypot,cos,sin,sqrt,abs,floor,fround}=Math;
const clamp=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
 const X=441,Z=2015;
 // The original crest and boat launch stay in place. The toe is keyed
 // into the plain and the reservoir opens out behind both abutments.
 const reach=[[441,2015,90],[453,2065,94],[491,2113,98],[548,2151,106],
   [604,2161,101],[662,2169,87],[713,2199,82],[778,2256,102],[875,2310,119]];
 const ramp=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
 const segments=reach.slice(1).map(([x,z,w],i)=>{
    const [a,b,d]=reach[i],u=x-a,v=z-b,len=hypot(u,v);
    return {a,b,d,u,v,dw:w-d,inv:1/(u*u+v*v),sx:u/len,sz:v/len}
 });
 const westBank=z=>273+54*ramp(1920,2020,z)+37*ramp(2048,2127,z)+339*ramp(2188,2380,z)+
    (12*sin(.031*z)+8*sin(.054*z))*ramp(2150,2370,z)-39*ramp(1905,1994,z)*(1-ramp(2020,2117,z));
 const outlet=s=>X-114*ramp(14,176,s);
 const valley={};
 function section(x,z){
    let nearest=Infinity,q,t;
    for(const p of segments){
       const dx=x-p.a,dz=z-p.b,v=clamp((p.u*dx+p.v*dz)*p.inv);
       const d=(dx-v*p.u)**2+(dz-v*p.v)**2;
       if(d<nearest){nearest=d;q=p;t=v}
    }
    // A wide lower forebay and a deeper alpine lake. The surface climbs
    // smoothly between them, independent of segment ownership at a bend.
    const lake=hypot((x-817)/196,(z-2277)/166)*(1+.054*sin(x*.059+z*.016)+.039*cos(z*.071));
    const basin=hypot((x-584)/202,(z-2153)/145)*(1+.035*sin(x*.042+z*.036));
    const bank=min(sqrt(nearest)-q.d-q.dw*t,(lake-1)*166,(basin-1)*145);
    const margin=valley.margin=max(bank,westBank(z)+54+6*sin(z*.061)-x,x-1019+5*cos(.061*z),z-2436+6*sin(x*.044),
       abs(x-X)-90-1.33*max(0,z-Z)-214*ramp(4,119,z-Z));
    const high=ramp(529,803,x),h=valley.h=51+56*high;
    const u=clamp(-margin/68),slope=1.53+1.34*ramp(1,36,margin)+.43*sin(x*.061+z*.036);
    valley.bed=margin>0?h+mix(1.88,slope,ramp(2025,2068,z))*margin:
       h-(50.66+2.34*high)*u*(2-u);
    const flow=ramp(.65,1.09,lake);
    valley.vx=-q.sx*flow;valley.vz=-q.sz*flow;
    return valley
 }
 function height(x,z){
    if(z<1879||z>2820||x<210||x>1081)return null;
    // Preserve the harbour jetties and the twelve existing boat gates.
    const edge=min(z-1900-5*ramp(620,720,x),(x-westBank(z))*(1+.86*ramp(2014,2068,z)),2816-z);
    if(edge<-4)return null;
    const ridge=143+23*cos(x*.019+sin(z*.022))+17*sin(z*.025+x*.013)+
       8*sin(.052*x+.028*z)+4*cos(.12*z-.063*x)+2*sin(.19*x+.131*z);
    const wall=clamp((x-390)/360),crags=43+33*cos(x*.031+z*.017)+22*sin(x*.012-z*.042);
    let y=(ridge+53*wall-44*(1-ramp(1960,2200,z))+crags*ramp(1950,2150,z)*(1-ramp(2480,2680,z)))*ramp(0,84,edge)-3;
    if(z<Z){
       // Grade the apron down to street level. The flank walls flare
       // outwards downstream, leaving the bottom course in full view.
       const s=Z-z,u=abs(x-outlet(s)),v=ramp(12,123,s);
       const toe=.36-.13*v+max(0,u-76-27*v)*(2.61-1.28*v);
       return min(y,toe)
    }
    if(z<2604){
       const q=section(x,z);
       y=mix(q.bed,min(y,q.bed),ramp(13,52,q.margin))
    }
    return y
 }
 // A lane is one vertical set of concrete panels. The pressure and the
 // outlet come from its missing panels, never from an unrelated blast.
export function oldCatchment(x,z){
 if(x<196||z<1880||x>=1080||z>2860)return false;
 const X=4*floor(x/4),Z=4*floor(z/4),a=(x-X)/4,b=(z-Z)/4;
 const sample=(u,v)=>fround(u===1080?max(0,height(u,v)??0):height(u,v)??-4);
 const h=sample(X,Z),y=sample(X+4,Z+4);
 const ground=a>b?h+(sample(X+4,Z)-h)*a+(y-sample(X+4,Z))*b:
   h+(sample(X,Z+4)-h)*b+(y-sample(X,Z+4))*a;
 return ground>=-.49
}
