  // Retune only the shared nodes reset by updateSound each frame. The low
 // beating of two detuned tones stays consistent even on a slow renderer.
 function sound(c,t){
    const s=read(c);if(!s||!motor||!hum||!wetSound)return;
    const drive=s.thrust||0,turn=abs(s.bank),lift=clamp(abs(c.vy||0)/16);
    let note,second,high,left,right,air;
    if(c.wyrm){
       note=45+drive*18;second=note*.81;
       high=131+121*lift;left=.033;right=.048;air=.055+.153*drive+.032*lift
    }else if(c.jinjiang==='kayak'||c.parkId){
       note=38;second=62;high=117;left=right=0;air=.008+.142*(s.strokePower||0)+.047*s.thrust
    }else if(c.jinjiang==='yacht'){
       note=37+32*drive+2.1*s.load;second=note*1.027;
       high=118+drive*242;left=.116+drive*.105;right=.137+drive*.044;air=.026+s.spray*.23
    }else if(c.support===1){
       note=53+64*drive+3.8*s.load;second=note*1.49;
       high=171+drive*368;left=.119+drive*.128;right=.142+drive*.053;
       air=.026+s.spray*.283
    }else if(c.support===2){
       note=33+14*s.spin+lift*3.7;second=note+2.61+4.41*s.spin;
       high=107+92*s.spin+67*lift;left=.081+.171*s.spin;right=.066+.188*s.spin;
       air=.017+.128*s.spin+.055*lift
    }else{
       note=74+119*drive+5.5*lift;second=note*.693;
       high=191+362*drive;left=.074+.136*drive;right=.119+.084*drive;
       air=.019+.277*drive*drive+.042*turn
    }
    motor.s.frequency.setTargetAtTime(note,t,.092);
    hum.s.frequency.setTargetAtTime(second,t,.096);
    motor.low.frequency.setTargetAtTime(high,t,.098);
    motor.g.gain.setTargetAtTime(left,t,.093);
    hum.g.gain.setTargetAtTime(right,t,.104);
    wetSound.g.gain.setTargetAtTime(air,t,.143)
 }
 // The cab contains a physical sub-display. Its markings are painted on the same
 // 512x256 atlas as the shared speedometer; there is no extra DOM or texture.
 function dials(g,c){
    const s=read(c);if(!s)return;
    const i=c.support,v=abs(c.sp),ship=i===1,jet=i===3;
    const status=s.auto?'自动停落':ship?
       s.stage==='brake'?'制动':v<.31?'停泊':c.sp<0?'倒航':s.stage==='plane'?'破浪':'航行':
       s.ground?s.wet?'水上停泊':v>1?'滑行':'停机':s.stage==='skim'?'掠水':
       s.stage==='climb'?'爬升':s.stage==='sink'?'下降':v<.73?'悬停':s.agl<4.3?'低空':'巡航';
    const warn=s.auto||!ship&&s.agl>.23&&s.agl<3.1&&c.vy<-.08;
    const accent=warn?'#ffc056':ship?'#50f2ea':jet?'#69deff':'#9affd1';
    const label=(x,y,str,px,color)=>{
       g.fillStyle=color;g.font='bold '+px+'px "Microsoft YaHei","Noto Sans SC",sans-serif';
       g.fillText(str,x,y)
    };
    g.save();
    g.textAlign='center';g.textBaseline='middle';
    // Heading remains visible while the aircraft transitions from flight to taxi.
    g.fillStyle='#122637';g.fillRect(336,128,176,38);
    label(424,148,status,25,accent);
    if(ship){
       g.fillStyle='#122637';g.fillRect(336,222,176,34);
       for(let j=0;j<12;j++){
          g.fillStyle=s.thrust>(j+.33)/12?j>9?'#ffc854':accent:'#24435a';
          g.fillRect(350+12.7*j,227,10,15)
       }
    }else{
       g.fillStyle='#09161f';g.fillRect(225,144,106,107);
       const marker=String(clamp(round(s.agl),0,999));
       label(279,185,marker,47,warn?'#ffd578':'#f0feff');
       label(279,224,s.wet?'距水 m':'离地 m',20,accent);
       g.fillStyle='#122637';g.fillRect(336,220,176,36);
       const rate=round(c.vy||0);
       label(424,236,(rate>0?'+':'')+rate+' m/s',24,accent)
    }
    g.restore()
 }
 // A single small repeater on the low left binnacle. A boat shows wheel response,
 // a rotorcraft shows spool-up, a jet shows the three moving wheel indicators.
 function panel(c,deck,piece,bar,dot,width,narrow){
    const s=read(c);if(!s||narrow||width<616)return;
    const x=-313,y=59,jet=c.support===3,ship=c.support===1;
    const trim=ship?0xf99233:jet?0xb6d9e9:0xffbc53;
    const bright=ship?0x6bf5ff:jet?0x81dcff:0x87ffcf;
    const frame=0x32485a,base=0x0c1925,sleep=0x2d5265;
    piece(deck,x,16,31,51,54,23,frame);
    piece(deck,x,25,46,47,8,7,trim,.48);
    if(jet){
       piece(deck,x,y,39,104,76,24,frame);
       piece(deck,x,y,54,94,66,9,base);
       const lit=s.gear>.91?0x96ffd5:s.gear>.17?0xffb13a:s.wet&&s.agl<.86?bright:sleep;
       bar(deck,x,y+19,x,y-17,61,6,4,bright,.88);
       for(let k of [-1,1]){
          bar(deck,x,y+8,x+k*34,y-9,62,6,4,bright,.84);
          bar(deck,x,y-11,x+k*14,y-16,62,5,4,bright,.84);
          dot(deck,x+k*23,y-18,65,11,5,lit,1)
       }
       dot(deck,x,y+19,65,11,5,lit,1);
       return
    }
    dot(deck,x,y,33,88,21,frame);
    dot(deck,x,y,46,78,12,base);
    for(let j=-4;j<=4;j++){
       const a=.434*j,lit=ship?j===0||abs(s.turn)>.12*abs(j)&&j*s.turn>0:s.spin>(j+4)*.111;
       bar(deck,x+24*sin(a),y+24*cos(a),x+33*sin(a),y+33*cos(a),57,5,4,lit?bright:sleep,lit?.92:.44)
    }
    const n=ship?clamp(s.turn*.95,-1,1)*1.64:(s.spin*2-1)*1.69;
    bar(deck,x-5*sin(n),y-5*cos(n),x+23*sin(n),y+23*cos(n),60,4,4,trim,.92);
    dot(deck,x,y,63,9,5,0xe8fffc,.82);
    if(ship){
       for(let k of [-1,1])bar(deck,x,y-23,x+k*17,y-14,57,4,4,bright,.86)
    }else{
       piece(deck,x,y-19,57,34,4,4,trim,.91);
       piece(deck,x,y-15,57,5,9,4,trim,.91)
    }
 }
