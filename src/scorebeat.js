// Original score for the park. Every instrument, including the noise hits, is
// built from a seed, with MIDI pitch and sixteenth-note timing shared by all cues.
const JinScore=(()=>{
 const pi=Math.PI,TA=2*pi,{sin,exp,min,max,abs,floor}=Math,SR=24000;
 const note=n=>440*2**((n-69)/12);
 const info={
  garden:['银杏午后',96],neon:['雨打玻璃',90],road:['向北四公里',120],
  chase:['五街警报',144],titan:['沉钟回响',150],ride:['过弯之后',128],
  river:['锦江晚风',96],
 };
 function* sample(name){
   let r=279418+name.length*397;
   const rand=()=>((r=Math.imul(1664525,r)+1013904223|0)>>>0)/2147483648-1;
   let k=0,h=0,w=0,l=0;
   const len={pad:4.9,tine:3,bamboo:1.98,silk:1.89,sub:2.33,wire:1.6,night:2.31,grit:1.73,fm:1.9,drone:3.55,volt:1.98,thum:.58,sn:.283,wood:.28,anvil:1.1,brass:1.94,hit:1.87,temple:2.77,bend:1.16,hat:.125,open:.495,shaker:.256,reverse:1.4,crash:1.98,boom:2.16,clack:.17,high:.315}[name];
   const data=new Float32Array(floor(len*SR));
   const key={pad:57,tine:64,bamboo:69,silk:74,sub:33,wire:57,night:69,grit:35,fm:69,drone:45,volt:69,boom:33,high:50,anvil:35,brass:59,bend:35,hit:35,temple:57}[name]||0;
   const a=TA*note(key)/SR;
   for(let i=0,N=data.length;i<N;i++){
     const t=i/SR,p=a*i,noise=rand(),hp=noise-k;k=noise;h+=.26*(noise-h);l+=.045*(h-l);
     const end=min(1,(N-1-i)/322),env=(attack,decay)=>min(1,t/attack)*exp(-t*decay);
     let y=0;
     switch(name){
       case 'tine':{
        const m=.14*exp(-5*t)+.088;
        y=env(.004,1.59)*(.677*sin(p+m*sin(p*2.003))+.3*sin(p*.9987)+.153*sin(2.004*p)*exp(-t*4)+.256*sin(p*4.014)*exp(-t*7.8)+.09*sin(5.985*p)*exp(-t*6.4));
        break
       }
       case 'bamboo':{
        const z=p+.056*sin(t*31)*min(1,t*7)-.226*exp(-t*121);
        y=env(.022,1.214)*(.711*sin(z)+.204*sin(1.996*z)+.087*sin(2.999*z)+.08*sin(z*4)*exp(-5*t)+.113*(h-l)*exp(-t*12));
        break
       }
       case 'silk':{
        const z=p-.82*exp(-t*26);
        y=env(.0018,2.46)*(.608*sin(z)+.176*sin(z*1.003)+exp(-t*5.83)*(.226*sin(2.001*z)+.14*sin(3.003*z)+.122*sin(4.008*z)+.101*sin(6.022*z))+.14*h*exp(-t*18));
        break
       }
       case 'pad':{
        const z=p+.044*sin(9.6*t);
        y=env(.158,.379)*(.338*sin(z*.997)+.318*sin(z*1.005)+.161*sin(z*2.001)+.07*sin(z*3.009)+.095*sin(z*2)+.119*sin(z)+.029*sin(z*5.01))*(.905+.09*sin(2.73*t));
        break
       }
       case 'drone':
        y=env(.062,.37)*(.536*sin(p)+.26*sin(2.001*p+.44*sin(p))+.156*sin(1.991*p)+.1*sin(3.01*p+.278*sin(p*2))+.12*sin(5.02*p))*(.84+.157*sin(t*23));break;
       case 'sub':
        y=env(.0063,.83)*(.762*sin(p-.23*exp(-36*t))+.236*sin(2*p)+.076*sin(3*p)+exp(-10*t)*(.123*sin(4*p)+.16*sin(5*p)));break;
       case 'grit':{
        const z=p+.088*sin(27*t);
        y=env(.004,.98)*Math.tanh(1.56*(.622*sin(z)+.212*sin(z*1.99)+.153*sin(2.01*z)+.14*sin(3*z)+.22*sin(4*z)+.123*sin(6*z)+.066*sin(z*7+.36*sin(z*2))));
        break
       }
       case 'fm':
        y=env(.0047,2.46)*(.652*sin(p+(.33+1.47*exp(-t*19))*sin(2.008*p))+.243*sin(1.003*p+.266*sin(1.997*p))+.161*sin(4.003*p)*exp(-t*9));break;
       case 'night':
        y=env(.004,1.57)*(.653*sin(p+.18*sin(3.012*p))+.264*sin(1.002*p)+.19*sin(2.005*p)*exp(-t*7.02)+.149*sin(5.002*p)*exp(-t*2.83));break;
       case 'anvil':{
        const z=p-.746*exp(-56*t);
        const c=sin(z*2)+.72*sin(z*3)+.54*sin(z*4.015)+.36*sin(z*5.002)+.4*sin(5.975*z)+.28*sin(8*z)+.22*sin(8.99*z)+.16*sin(11*z);
        y=env(.0027,1.791)*(.37*sin(z)+.66*Math.tanh((1.67+.484*sin(t*23))*(c+.29*sin(19.94*z)*exp(-6.8*t)+.28*sin(13.807*z)*exp(-5.64*t))));
        break
       }
       case 'brass':{
        const z=p-.652*exp(-27*t)+.05*sin(t*32.91);
        const br=(.88-.43*exp(-t*30)-.52*min(1,t*1.71));
        y=env(.019,1.16)*Math.tanh(1.38*(.46*sin(z)+.263*sin(1.009*z)+.23*sin(z*.993)+br*(.466*sin(z*2.001)+.321*sin(z*2.017)+.43*sin(z*3)+.33*sin(z*4.021)+.19*sin(z*4.982)+.186*sin(z*6)+.173*sin(z*7.008)+.096*sin(z*8.016))));
        break
       }
       case 'bend':{
        const z=p-.377*exp(-17*t)+.07*sin(7*t);
        const mode=.34+4*(.5+.5*sin(t*15.708));
        y=env(.004,.948)*(.64*sin(z+mode*sin(1.997*z+.22*sin(3.994*z)))+.25*sin(z*2+.127*sin(3*z))+.24*sin(z*.997));
        break
       }
       case 'hit':{
        const z=p-3.78*exp(-t*52)-5.34*exp(-t*6);
        y=env(.0024,4.872)*(.55*sin(z)+.496*sin(z*1.489)+.366*sin(2.08*z)+.16*sin(z*2.756)+.222*(h-l)*exp(-t*4));
        break
       }
       case 'temple':{
        const z=p+(sin(t*4.21)*.31);
        y=env(.003,1.33)*(.53*sin(z)+.2*sin(z*.996)+.23*sin(z*2.621)+.144*sin(z*3.899)+.129*sin(z*4.992)+.15*sin(z*6.031)*exp(-t*3.227)+.207*h*exp(-t*47));
        break
       }
       case 'wire':
        y=env(.003,3.6)*(.51*sin(p)+.28*sin(p*1.006)+exp(-t*4.38)*(.272*sin(2.001*p)+.174*sin(p*3)+.11*sin(p*4)+.107*sin(p*5)+.056*sin(p*7)));break;
       case 'volt':{
        const z=p+.061*sin(t*32);
        y=env(.016,1.588)*(.47*sin(z)+.29*sin(z*.994)+.24*sin(z*1.005)+.164*sin(2*z)+.083*sin(2.005*z)+.123*sin(z*3)+.078*sin(z*4.02)+.046*sin(z*5)+.062*sin(z*6.004));break
       }
       case 'thum':{
        const z=TA*(48*t+2.362*(1-exp(-62*t))+.86*(1-exp(-201*t)));
        y=env(.0011,9)*Math.tanh(1.51*sin(z)+.347*sin(z*2)*exp(-t*12))+.234*hp*env(.0003,260);break
       }
       case 'sn':{
        const z=TA*(176*t+1.04*(1-exp(-97*t)));
        y=env(.0009,19)*(.777*sin(z)+.255*sin(z*1.597))+(noise-l)*(.46*env(.001,13.02)+.27*env(.004,65)+.19*env(.017,23));break
       }
       case 'wood':
        y=env(.00088,23)*(.446*sin(TA*712*t)+.278*sin(TA*538*t)+.22*sin(TA*1613*t)+.179*(noise-h));break;
       case 'hat':case 'open':
        y=env(.0013,name==='hat'?51:11.45)*(.477*hp+.058*sin(TA*6219*t)+.11*sin(TA*8005*t)+.079*sin(TA*4896*t));break;
       case 'shaker':y=env(.042,22.16)*(noise-h+.23*hp);break;
       case 'reverse':y=(h-l)*1.22*t*t/len+(noise-h)*.246*t**4;break;
       case 'crash':y=((noise-l)*.54+(h-l)*.75+.218*hp)*env(.006,2.44);break;
       case 'boom':y=env(.007,2.21)*(.61*sin(p+6.52*(1-exp(-7*t)))+.345*sin(p*.5)+h*.56);break;
       case 'high':y=env(.004,14.85)*(.772*sin(p-.83*exp(-27*t))+.271*sin(p*1.5)+.29*h);break;
       case 'clack':{
        const s=(t<.026?exp(-t%0.009*285):exp(-(t-.026)*26));
        y=(noise-l*.7-h*.41)*s*(.88+.076*sin(t*371));break
       }
     }
     data[i]=end*y;if((i&2047)===2047)yield;
   }
   return {key,data,sampleRate:SR}
 }
 const bank=new Map(),staged=new Map();
 function warm(k){
    if(bank.has(k))return true;
    if(!staged.has(k))staged.set(k,sample(k));
    const n=staged.get(k).next();
    if(n.done){bank.set(k,n.value);staged.delete(k)}
    return n.done
 }
 function get(name){while(!warm(name)){}return bank.get(name)}

// chord voicings and a shared four-note call, answered in different registers.
 const chords=[
   [31,54,57,59,62,69], // Gmaj9
   [33,52,57,59,61,64], // Aadd9
   [35,54,57,61,62,69], // Bm9
   [30,52,57,61,64,69], // F#m7
   [38,54,57,61,64,69], // Dmaj9
   [37,52,57,59,61,66], // A/C#
   [40,55,59,62,66,69], // Em9
   [33,55,59,62,64,69], // A9sus
   [35,54,59,62,66,71], // Bm
   [30,54,57,61,66,69], // F#m
   [31,55,59,62,67,71], // G
   [33,52,57,61,64,69], // A
 ];
 const circles=[
   [0,1,2,3,0,1,4,5,0,1,2,3,6,3,0,7],
   [4,5,2,1,0,3,6,7,4,5,2,1,0,3,6,1],
   [2,0,4,1,2,0,6,7,0,1,2,3,0,1,2,5],
   [8,8,10,11,8,10,4,11,8,8,10,9,10,11,8,9],
   [8,8,10,9,8,8,6,9,10,11,8,8,10,11,9,9],
   [4,5,2,3,0,6,7,1,4,5,2,3,0,1,6,4]
 ];
 const ginkgo=[
  [[0,71,2.8],[3,74,2.5],[6,78,3.8],[12,76,1.53],[14,74,1.7]],
  [[2,73,2],[4,71,1.38],[6,69,4.78],[13,66,1.49]],
  [[0,64,1.2],[1.62,66,1.8],[4,69,2.6],[7,71,4.4],[12,69,1.48],[14,66,2]],
  [[0,64,5.5],[7,61,1.4],[9,64,2.2],[12,66,2.3]],
  [[0,71,2.84],[3,74,2.75],[6,78,4.8],[11,81,1.6],[13,78,2.4]],
  [[0,76,4.5],[6,73,2.2],[9,71,2.71],[14,69,1.8]],
  [[0,66,4.42],[6,64,1.68],[8,62,5.1]],
  [[3,64,1.7],[5,66,3.7],[11,69,1.69],[13,71,2.8]]
 ];
 // A flute pickup rises through the sixth, then a plucked answer falls an
 // octave. Two eight-bar phrases share the park's key and walking pulse.
 const river=[
  [[1.5,66,1.2],[3,69,2.4],[6,71,1.6],[8,76,4.5],[14,74,1.8]],
  [[0,73,3.1],[4,71,1.7],[6,69,5.7],[13,64,2.1]],
  [[0,66,4.7],[6,71,1.7],[8,74,2.4],[11,73,1.7],[13,71,2.8]],
  [[0,69,5.6],[7,64,2.2],[10,66,4.6]],
  [[1.5,67,1.2],[3,71,2.3],[6,74,1.7],[8,78,3.6],[12,76,1.7],[14,74,1.7]],
  [[0,71,4.2],[5,69,2],[8,67,4],[13,66,2.2]],
  [[0,64,3.8],[4,67,1.7],[6,69,3.3],[10,71,2.8],[13,74,2.8]],
  [[0,73,5.8],[7,69,4.3],[14,64,1.8]],
  [[0,66,2.3],[3,69,2.3],[6,71,1.6],[8,76,2.4],[11,78,2.5],[14,81,1.7]],
  [[0,76,4.8],[6,73,2.3],[9,71,1.7],[11,69,4.3]],
  [[1,66,2.3],[4,62,2],[6,66,1.5],[8,71,3.5],[12,74,3.5]],
  [[0,73,4.6],[6,69,2.4],[9,66,5.6]],
  [[0,67,3.1],[4,71,1.6],[6,74,4.3],[11,71,1.7],[13,67,2.3]],
  [[0,69,2.2],[3,73,2.3],[6,76,4.7],[12,73,2.3]],
  [[0,71,4.6],[6,69,1.7],[8,67,2.3],[11,64,3.6]],
  [[0,66,5.5],[6,64,1.7],[8,62,6.7]]
 ];
 const shade=[
   [[2,69,1.92],[4,71,2.26],[7,76,2.63],[10,78,1.48],[12,76,1.81],[14,74,1.9]],
   [[0,73,3.9],[6,71,2.46],[9,69,4.4]],
   [[0,66,4.56],[6,69,1.78],[8,71,4.3],[14,74,1.75]],
   [[0,76,6.25],[10,74,1.36],[12,73,3.26]],
   [[0,71,3.52],[6,74,2.67],[10,78,4.16]],
   [[2,76,1.72],[4,73,4.72],[10,69,2.54],[14,66,1.8]],
   [[0,67,5.4],[6,71,2.27],[9,74,4.12]],
   [[2,76,2.76],[6,73,2.72],[9,71,2.72],[12,69,2.6]]
 ];
 const running=[
   [[0,71,1.42],[2,71,1.27],[3.5,74,1.6],[6,78,4.16],[12,74,1.3],[14,76,1.61]],
   [[0,78,4.4],[6,81,1.78],[8,78,1.46],[10,76,3.1],[14,74,1.7]],
   [[0,71,2.51],[3,71,1.78],[6,74,2.85],[10,78,1.8],[12,79,3.15]],
   [[0,76,3.56],[5,73,1.75],[7,76,5.93],[14,69,1.88]],
   [[0,71,2.34],[3,74,2.77],[6,78,2.63],[10,81,3.11],[14,78,1.76]],
   [[0,79,3.58],[4,78,1.42],[6,76,1.61],[8,74,4.72],[14,71,1.16]],
   [[0,69,1.48],[2,71,1.75],[4,74,3.38],[8,76,3.75],[12,78,2.72]],
   [[0,76,4.83],[6,73,3.85],[12,69,1.51],[14,66,1.51]]
 ];
 const forge=[
  [[0,59,4.92],[6,66,2.21],[9,67,1.94],[12,66,3.35]],
  [[0,62,4.9],[7,61,1.61],[10,59,1.44],[12,54,1.86],[14,57,1.68]],
  [[0,59,3.78],[6,62,4.99],[12,64,2.14],[14,66,1.87]],
  [[0,61,5.6],[6,57,2.01],[10,54,3.26],[14,57,1.77]],
  [[0,59,5.31],[6,66,2.34],[9,71,3.57],[14,69,1.68]],
  [[0,66,4.41],[6,62,1.43],[8,66,1.38],[10,69,2.75],[14,66,1.72]],
  [[0,67,4.17],[6,66,1.43],[8,64,3.17],[12,62,2.92]],
  [[0,61,3.61],[4,62,1.56],[6,61,1.36],[9,57,2.23],[12,54,2.98]]
 ];
 function bar(name,n){
    const [title,bpm]=info[name],b=15/bpm,dur=16*b,out=[];
    const breeze=name==='river',slow=name==='neon'||name==='garden'||breeze,lofi=name==='neon',drive=name==='road'||name==='ride',fast=name==='ride',war=name==='titan'||name==='chase',big=name==='titan';
    const p=n%8,section=(n>>3)%8,thin=section===3||section===6&&p<4,fill=p===7;
    const theme=breeze?5:big?4:war?3:drive?2:lofi?1:0;
    const ix=n%16,prog=circles[theme],c=chords[prog[ix]],root=c[0],turn=chords[prog[(ix+1)%16]][0];
    const push=(k,i,m,v,d,pan=0,fade=.046,shift=0)=>{out.push({k,t:b*i+shift,m,v,d:b*d,pan,fade})};
    const drum=(k,i,v,p=0)=>push(k,i,0,v,16,p);
    const hit=(k,i,m,v,d,pan=0,echo=0,tail=.118)=>{
      push(k,i,m,v,d,pan,tail);
      if(echo){
        push(k,i+3,m,v*echo,d+.75,-.61,tail+.164,.004);
        push(k,i+6,m,v*echo*.56,d+1,.67,tail+.116,.011)
      }
    };
    const swell=(k,amp,d,offset=0,tail=.49)=>{
      for(let j=1;j<5;j++)push(k,offset+j*.047,c[j],amp*(j===1?1:.84),d,[-.23,-.63,.427,-.38,.66][j],tail)
    };
    function fillDrums(high){
      [11,12,13.5,14,15].forEach((i,j)=>hit(j===0?'sn':'high',i,j===0?0:54-j*1.46,high*[.43,.81,.63,.71,.39][j],2.42,.18-j*.083));
      if((n%16)===15){drum('reverse',8.25,high*.257,-.13);drum('sn',15.44,high*.557)}
    }
    if(!p&&n>0&&!thin){drum('crash',0,slow?.051:.127,.34);if(war)drum('boom',0,.21)}
    if(big&&(!thin||p>3)){
       const heavy=section%2===0;
       const beats=p%2?[0,3,6,10.35,12,15]:[0,2.5,6,9,11,14];
       swell('drone',.056,14.63,0,.33);
       if(!p||p===4){
          hit('temple',0,47,.189,26,-.22,.286,.62);
          drum('crash',0,.164,.095);drum('boom',0,.14)
       }
       for(const i of beats){
          drum('thum',i,.428*(i===0?1:.822));
          hit('hit',i+.026,root,(i===0||i===6?.165:.078),3.95,i%2?-.38:.26)
       }
       const bass=p%2?[0,2,3,6,9,11,12,15]:[0,2.54,4,6,9,11,13,14];
       for(let j=0;j<bass.length;j++){
          const i=bass[j],f=j===7&&p%2?turn:j===2||j===6?root+7:root;
          hit((p===1||p===5)&&j<3?'bend':'anvil',i,f,j===0?.179:.143,(bass[j+1]??16)-i-.168,-.056,0,.035);
          if(j%2===0)hit('sub',i,root,.134,3.1,0,0,.135)
       }
       for(let i of (heavy?[8]:[4,12])){
          drum('sn',i+.017,.339,-.12);drum('clack',i+.061,.23,.18);drum('open',i+.01,.118,.27);
          hit('hit',i+.064,47,.182,2.4,.08,.16,.196)
       }
       if(fill||p===3)fillDrums(.332);
       if(p===3||fill)drum('reverse',5.66,.097);
       if(p%2===1&&p!==7)for(let j of [10.5,11,14.65])drum('sn',j,.123,.19);
       for(let j=0;j<16;j++){
          const a=[1,2,3,1,4,1,3,4][j%8],m=c[a]+(p%2&&j>8?12:0);
          hit('fm',j+.065,m,(j%2?.021:.048),1.32,j%3?-.53:.53,0,.082);
          if(j%2===0||p%2===1)drum(j%4===2?'open':'hat',j+.011,j%2?.047:.076,j%3?.26:-.277)
       }
       for(let i of [0,6,9,12]){
          for(let j of [1,3])hit('wire',i+.032*j,c[j],.097,i===0?3.41:1.99,j===1?.465:-.446,0,.168)
       }
       for(let [i,m,d] of forge[p]){
          if(section!==2)hit('brass',i+.042,m,.137,d,.058,.158,.124);
          if(!heavy)hit('volt',i+.091,m+12,.081,d,-.127,.19,.163);
          else if(i%6===0)hit('temple',i+.089,m+12,.082,d,.226,.241,.21)
       }
    }else if(breeze){
       const bare=thin||n<2||n===63,response=p>=4,bridge=section===2||section===6;
       swell('pad',bare?.077:.066,16,.02,.72);
       // Broken 3+3+2 electric piano, with room for the answering melody.
       const notes=p%2?[2,4,3,1,3,4]:[1,3,4,2,4,3];
       [0,3,6,8,11,14].forEach((i,j)=>{
          if(bare&&j%2)return;
          hit('tine',i+.036,c[notes[j]]+(j===4?12:0),j%3?.078:.115,4.75,j%2?.29:-.36,.15,.27)
       });
       hit('sub',0,root,bare?.189:.237,bare?10.7:6.22,0,0,.19);
       if(!bare){
          hit('sub',7.7,root+12,.15,2.21);
          hit('sub',10.6,root+7,.181,3.16);
          if(p%2)hit('sub',14.21,turn,.134,1.4);
          for(const i of (p%2?[0,7.63,10.61]:[0,6.04,10.62]))drum('thum',i,i?.177:.259);
          for(const i of [4.06,12.06]){drum('wood',i,.108,.21);drum('sn',i+.064,.079,-.18)}
          if(fill)for(const i of [13.6,14.1,15.15])drum('clack',i,.065,-.23)
       }
       for(let j=0;j<8;j++){
          if(bare&&j%2===0)continue;
          drum(j%2?'shaker':'hat',2*j+(j%2?.115:0),j%2?.073:.042,j%2?.34:-.31)
       }
       for(const [i,m,d] of river[ix]){
          if(bridge&&p%2===0&&i>6)continue;
          const flute=bridge?response:!response;
          hit(flute?'bamboo':'silk',i+.068,m,flute?.124:.152,d,flute?.092:-.14,.253,.254);
          if((section===1||section===5||section===7)&&d>3)hit('tine',i+.119,m-12,.069,d+.82,-.28,.16,.37)
       }
       if(bridge||section===4){
          for(const i of [2,5,9,12])hit('silk',i+.14,c[1+i%4]+12,.061,2.33,.39,.22)
       }
    }else if(slow){
       const arp=[1,3,4,2,3,1,3,4];
       const sparse=thin||!lofi&&section===0&&p<2;
       swell('pad',lofi?.081:.069,15.9,.01,.666);
       for(const [i,v,d] of [[0,.103,5.5],[6.28,.078,2.76],[10.25,.079,3.3],[14,.044,1.25]]){
          if((i>0&&(sparse||i===14&&p%2===0))||i===6.28&&p===3)continue;
          for(let j=1;j<=4;j++)hit('tine',i+j*(p%2?.048:.071),c[j],v*(j===1?.89:1),d,-.32+.134*j,0,.233)
       }
       if(lofi||section%3===1){
         for(let j=0;j<8;j++)if(j%3!==p%2){
           const m=c[arp[(j+p)%8]]+(j%3?12:0);
           hit(lofi?'night':'silk',j*2+.043,m,lofi?.047:.058,2.37,j%2?-.47:.31,.24)
         }
       }
       const groove=p%2?[[0,root,3.59],[4.2,root,1.18],[6.42,root+7,1.27],[8.2,root+12,2.38],[11.27,root,2.3],[14,turn+7,1.86]]:
         [[0,root,5.27],[6.34,root+7,1.56],[8.18,root+12,1.38],[10.21,root,3.42],[14.23,root+7,1.19]];
       if(!sparse||p%4>1)for(const [i,m,d] of groove)hit('sub',i,m,i===0?.251:i===14?.169:.198,d,0,0,.08);
       else hit('sub',0,root,.184,9.74,0,0,.39);
       const answer=(lofi?shade:section===4?shade:ginkgo)[p];
       if(section!==2&&(!thin||p>1))for(const [i,m,d] of answer){
         const lead=lofi?'night':(section===1||section===5)?'bamboo':'silk';
         const amp=(lofi?.111:lead==='bamboo'?.109:.147)*(i%2?.87:1);
         hit(lead,i+.093,m,amp,d,.093,.29,.327);
         if((section===1||section===4)&&i%2===0)hit('tine',i+.12,m-12,.052,d,-.31,.19,.39)
       }
       else if(p%2)for(const [i,m,d] of answer.slice(1,4))hit('bamboo',i,m,.085,d*1.31,.22,.41,.29);
       if(!sparse){
         for(let i of(p%2?[0,3.12,6.31,10.36]:[0,6.29,8,11.16]))drum('thum',i,.285*(i===0||i===8?1:.73));
         for(let i of[4.089,12.075]){
            drum(lofi?'wood':'clack',i,lofi?.132:.12,.148);drum('sn',i+.03,.087);
            if(lofi)drum('clack',i+.093,.063,-.2)
         }
         if(fill)fillDrums(.137);
         else if(p%2===1)drum('wood',15.24,.061,-.26)
       }
       for(let i=0;i<16;i+=2){
          drum(i===14&&p%2?'open':'hat',i+(i%4?.133:0),(i%4?.061:.032)*(sparse?.51:1),-.25);
          if(i%4===2&&!sparse)drum('shaker',i+1.04,.066,.392)
       }
    } else {
       const burst=big||fast||section%4===1||section===5||p>=4;
       const thick=!thin&&(section!==7||p>3);
       const rhythm=drive?[0,4,8,12]:big&&p%2===0?[0,3,6,8,10.5,14]:[0,3,6,10,11.5];
       const roll=big?[0,2,3,6,8,10,12,14]:drive?[.16,2,4.1,6,8.1,10,12.1,14]:[0,3,5,6,7.5,9.5,11.5,14];
       for(const [j,i] of roll.entries()){
         if(!thick&&j%2)continue;
         const m=j===7&&p%2?turn+(drive?12:0):root+(drive&&j%2?12:war&&j===5?7:0);
         hit(war||fast?'grit':'sub',i,m,(j%2?.159:.20)*(thick?1:.82),(thick?1.58:3.27),0,0,.053)
       }
       if(war)hit('sub',0,root-(!p&&root>=35?12:0),.11,5.46,0,0,.144);
       swell(war?'drone':'pad',war?.041:.064,14.91,.013,.48);
       if(thick){
          for(let i of rhythm)drum('thum',i,(big?.365:drive?.346:.358)*(i%2?.72:1));
          for(let i of [4,12]){
             drum('sn',i+.012,.252);drum('clack',i+.067,war?.157:.122,.25);
             if(war&&!big){drum('sn',i+3.14,.069);drum('hat',i+3.62,.081)}
          }
          if(!fill&&p%2===1&&!drive)drum('sn',15.16,.094);
          for(let i=0;i<16;i+=(burst?1:2)){
            const strong=i%4===2,cut=strong&&(!war||p%2);
            drum(cut?'open':'hat',i+((i%2)?.053:.01),strong?.093:i%2?.036:.071,i%2?.289:-.242);
            if(i%4===3&&p%2)drum('shaker',i,.063,.292)
          }
          if(fill)fillDrums(.288);
       }else{
          drum('thum',0,.241);drum('sn',8,.12);drum('crash',0,.069);
          if(p===3||fill){for(let j=0;j<8;j++)drum('sn',j+8,.067+.019*j);drum('reverse',4,.073)}
       }
       for(let j=0;j<16;j++){
          const norm=[1,2,3,4,2,3,4,5],mirror=[4,3,1,2,4,2,5,3];
          const a=(p%2?mirror:norm)[j%8],m=c[a]+(j>=8&&p%2&&a<4?12:0);
          if(j%2&&!burst)continue;
          hit(war?'fm':'wire',j+.02,m,(war?.065:.098)*(j%2?.57:1),1.39,j%4<2?-.444:.42,0,.077)
       }
       if(thick)for(const i of (drive?[2,6,10,14]:[0,6,10])){
          for(let j of [1,3,4])hit(war?'wire':'volt',i+.044*j,c[j],war?.063:.049,war?1.46:1.85,j>1?.18:-.22,0,.118)
       }
       const pattern=drive?section%3===1?running:ginkgo:running;
       if((section!==2||p<2)&&(!thin||fill||p===3))for(const [i,m,d] of pattern[p]){
          const amp=drive?.143:big?.166:.15;
          hit(war||fast?'volt':section%2?'fm':'night',i+.037,m,amp,d,.02,.22,.133);
          if(burst)hit('wire',i+.085,m-12,amp*.63,d,-.166,.145,.21)
       }
    }
    out.sort((a,b)=>a.t-b.t);return {dur,title,out}
 }
 return {info,warm,get,bar,sr:SR}
})();

// A short look-ahead clock. There is no timer while the document is asleep.
// A large frame skip discards elapsed bars, it never replays missed attacks.
const ParkRadio=(()=>{
 const cache=new Map(),heads=Object.create(null);
 let context=null,bus=null,lane=null,mode='',request='',next=0,pref=57,askedAt=0,lastTime=-1,pick=0;
 let walk='',level=0;
 const names=['garden','river','neon','road','chase'],bars=64;
 const choice=()=>names[pick-1];
 function song(){
   if(guard&&playing(guard))return ['alarm','duel','infinite'].includes(guard.phase)?'titan':'chase';
   if(race)return 'ride';
   if(choice())return choice();
   if(vehicle&&vehicle.style!==15)return 'road';
   if(skyPart()===3||BasinRain.noise()>.64)return 'neon';
   // Only ordinary daytime walks use the two-song playlist. Keep the
   // selection and its bar position through weather, combat and menus.
   return walk||=(Math.random()<.5?'garden':'river')
 }
 function bank(k){
   if(!cache.has(k)){
     const a=JinScore.get(k);
     const b=ac.createBuffer(1,a.data.length,a.sampleRate);
     b.getChannelData(0).set(a.data);
     cache.set(k,{key:a.key,buffer:b})
   }
   return cache.get(k)
 }
 function newLane(k,t,downbeat=0){
   if(lane){
      const a=lane.g.gain;
      if(a.cancelAndHoldAtTime)a.cancelAndHoldAtTime(t);
      else{const v=a.value;a.cancelScheduledValues(t);a.setValueAtTime(v,t)}
      a.setTargetAtTime(0,downbeat||t,downbeat?.214:.127)
   }
   const g=ac.createGain();g.gain.value=0;g.connect(bus);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,downbeat?downbeat+.31:t+(mode?.537:.227));
   lane={g,pan:new Map()};
   mode=request=k;next=downbeat||t+.042;
   if(!(k in heads))heads[k]=0;
   if(gate==='pause')label(document.querySelector('[data-go=track]'),k)
 }
 function amp(){
   if(!pref||!soundOn||!player||guard?.awaitStart||(!guard&&!director)||gate==='home'||
      document.hidden||!document.hasFocus())return 0;
   const ui=gate||paused||hudPause||cursorPanel||Online.writingChat||Online.arena&&ArenaFlight.choosing||window.parkViewport?.blocked;
   const cut=shaking>.108?.47:shaking>.062?.71:cascades.length?.77:1;
   return cut*pref*.0103*(vehicle?1.07:1)*(slow?.598:1)*(ui?.48:1)
 }
 // The browser may stop giving us frames immediately after focus loss.
 function silence(){
    if(bus&&level){bus.gain.setTargetAtTime(0,context.currentTime,.012);level=0}
 }
 window.addEventListener('blur',silence);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
 function chord(k,bar,t){
   const a=JinScore.bar(k,bar);
   for(const e of a.out){
     const {key,buffer}=bank(e.k);
     const rate=e.m?2**((e.m-key)/12):1;
     const s=ac.createBufferSource(),g=ac.createGain();
     const id=round(e.pan*8);
     if(!lane.pan.has(id)){
       const p=id&&ac.createStereoPanner?.();
       if(p){p.pan.value=id/8;p.connect(lane.g)}
       lane.pan.set(id,p||lane.g)
     }
     const time=t+e.t;
     s.buffer=buffer;s.playbackRate.value=rate;
     const d=min(e.d,buffer.duration/rate);
     // Trim the sub-bass independently of the drums and the music slider.
     const gain=e.k==='sub'?e.v*.25:e.v;
     g.gain.value=gain;g.gain.setValueAtTime(gain,time+d);
     g.gain.linearRampToValueAtTime(.000001,time+d+e.fade);
     s.connect(g);g.connect(lane.pan.get(id));
     s.start(time);s.stop(time+d+e.fade+.007)
   }
   return a.dur
 }
 function tick(t,hard=false){
   if(!ac||!master||!waterMix)return;
   if(context!==ac){
      // Follow the same final filter and limiter as the street, but bypass
      // its pause gate. The master volume is applied exactly once here.
      cache.clear();context=ac;bus=ac.createGain();bus.gain.value=level=0;bus.connect(waterMix);
      lane=null;mode=request='';next=0;lastTime=-1
   }
   lastTime=t;
   const vol=amp()*initVolume;
   if(vol!==level){
      bus.gain.setTargetAtTime(vol,t,!vol?.012:vol<level?.094:.196);level=vol
   }
   if(!vol)return;
   let want=song();
   const cutIn=playing(guard)||race||mode==='ride'||mode==='chase'||mode==='titan';
   if(t-next>.28)next=t+.045;
   if(!pick&&want===walk&&heads[walk]>=bars&&(mode!==walk||next-t<.457)){
      // Both scores have the same tempo and key. Queue the new first bar
      // *on* the old downbeat, letting the final chord fade over its attack.
      const at=mode===walk?max(next,t+.024):0;
      walk=want=walk==='garden'?'river':'garden';heads[walk]=0;
      newLane(want,t,at)
   }
   if(want!==request){askedAt=t;request=want}
   if(!lane||!mode||want!==mode&&(hard||cutIn||t-askedAt>(want==='road'?.49:.94)))newLane(want,t);
   if(next-t<.457){
      if(next<t+.016)next=t+.024;
      if(heads[mode]>=bars&&(mode==='river'||mode==='garden'))heads[mode]=0;
      const i=heads[mode]++;next+=chord(mode,i,next)
   }
 }
 function pump(){
   if(!ac||ac.state!=='running')return;
   const t=ac.currentTime;
   if(context!==ac||t<lastTime||t-lastTime>=.068||level&&!soundOn)tick(t)
 }
 function panel(){
   return '<div class="jinMix"><button type="button" data-go="track" title="依次试听漫游音乐，挑战和竞速时自动切换"><span>音乐　'+(pick?'自选':'自动')+'</span><b>♪ '+JinScore.info[song()][0]+'　›</b></button><label>音量 <output id="musicNumber">'+(pref?pref+'%':'关')+'</output><input id="musicRange" type="range" min="0" max="100" step="1" value="'+pref+'" aria-label="背景音乐音量"></label></div>'
 }
 function label(a,k){
   if(!a)return;
   a.disabled=!!(race||playing(guard));
   a.firstChild.textContent=a.disabled?(race?'赛道音乐':'挑战音乐'):'音乐　'+(pick?'自选':'自动');
   a.lastChild.textContent='♪ '+JinScore.info[k][0]+(a.disabled?'':'　›');
   if(window.parkLanguage.en)UI.refresh(a)
 }
 function connect(){
   const r=$('musicRange');r.oninput=()=>{pref=Number(r.value);$('musicNumber').textContent=pref?pref+'%':'关';if(ac)tick(ac.currentTime)};
   const a=document.querySelector('[data-go=track]');if(!a)return;
   label(a,song());
   a.onclick=e=>{
     e.stopPropagation();pick=(pick+1)%(names.length+1);
     if(ac)tick(ac.currentTime,true);
     label(a,song());a.blur()
   }
 }
 function read(){return [mode,JinScore.info[mode]?.[0],pref,pick,heads[mode],cache.size,next,amp()]}
 return {tick,pump,panel,connect,read}
})();
function musicCue(){if(ac&&master)ParkRadio.tick(ac.currentTime,true)}

