// In-game yuan. The displayed badge belongs to the fictional game model.
// Power: gas, ev, pedal or dual. Metres per tank are deliberately compressed
// for this city. 500 km catalog range = 20 km in play. Energy is stored as %,
// so existing tanks keep their fill and gain the same extra range as new ones.
export const rangeFactor=25;
const models=[
 // style, retail (0 = street only), seats, power, range km, capacity l/kWh, paint
 [15,699,1,'pedal',0,0,0x21a99d],
 [16,2999,1,'ev',90,2,0xf69249],
 // Road prices follow the Chinese reference trims in tests/motor-design.md.
 [35,48800,4,'gas',700,50,0xdedfd8],
 [28,219900,4,'ev',720,73,0x3398a3],
 [27,235500,4,'ev',634,63,0x5079bd],
 [20,256800,1,'gas',320,15,0xdb3537],
 [21,310800,1,'gas',370,17,0x343c4a],
 [0,399600,4,'gas',720,50,0xeaecee],
 [3,450000,2,'gas',640,74,0xb8683b],
 [4,499900,4,'gas',680,65,0x537062],
 [30,529800,4,'ev',710,103,0xfaf6e9],
 [24,962600,4,'gas',770,76,0x202937],
 // The three single-pilot mounts use the game's existing flight simulation.
 // They have hull wear but no consumable tank or forced mid-flight refuel.
 [18,1000000,1,'air',0,0,0x357369,'heli'],
 [26,1098000,4,'dual',1000,75,0x4c5a57],
 [2,1493000,2,'gas',570,68,0xd44632],
 [7,2438000,4,'gas',710,62,0xf0ede5],
 [29,2988000,2,'gas',540,80,0xf6cd49],
 [5,6739673,2,'gas',530,78,0xe99c22],
 [25,9860000,4,'gas',710,76,0x20232c],
 [11,18000000,1,'gas',420,650,0x476384],
 [19,20000000,1,'air',0,0,0x82a3ba,'jet'],
 [6,25000000,4,'gas',730,66,0x505a70],
 [34,100000000,1,'pact',0,0,0xff7845,'dragon'],
 [31,0,2,'dual',500,55,0x348b9b],
 [1,0,4,'gas',640,50,0xf9bd27],
 [8,0,4,'ev',420,240,0x316eb0],
 [9,0,1,'gas',310,120,0xeda132],
 [10,0,2,'gas',470,70,0xc74b32],
 [12,0,4,'gas',650,62,0x314979],
 [13,0,2,'gas',570,68,0xe5edea],
 [14,0,2,'gas',470,90,0xdd3724],
 [22,0,1,'gas',330,100,0x05d6c6],
 [23,0,1,'gas',120,8,0xd36824],
 [32,0,1,'ev',140,9,0x2789b8],
 [33,0,1,'ev',140,9,0xc84f36],
 // Stall carriers and neighbourhood cabs are exclusively encountered in town.
 [36,0,1,'ev',114,5.3,0x3584ad],
 [37,0,3,'ev',122,6.2,0xb52e31],
 [38,0,1,'ev',66,4.2,0xff5d3a]
];
export const catalog=models.map(([style,price,seats,power,nominal,size,color,flight])=>({
 style,price,seats,power,range:nominal*1000/rangeFactor,size,color,...(flight?{flight}:{}),
 delivery:price<4000?10:price<100000?28:price<500000?55:price<1000000?90:150
}));
export const byStyle=new Map(catalog.map(spec=>[spec.style,spec]));
export const taxiKinds=[
 {name:'快车',style:1,base:10,km:2.1,minute:.4},
 {name:'专车',style:24,base:15,km:2.8,minute:.65},
 {name:'豪华专车',style:25,base:28,km:4.4,minute:1.6}
];
// Optional trip skip for taxis and workshop drivers, on top of the route fare.
export const skipFee=100;
// Real fares vary. Give a fixed quote based on the actual planned road length;
// standing still, server latency and driver detours never add a surcharge.
export function fare(tier,distance){
 const k=taxiKinds[tier],km=distance/1000;
 return Math.round(k.base+km*k.km+distance/16/60*k.minute);
}
export function repairFee(spec,hp){
 const wear=Math.max(0,100-hp)/100;
 if(wear===0)return 0;
 const full=Math.min(8800,560+Math.sqrt(spec.price||120000)*5.7);
 return Math.min(5000,Math.ceil((spec.price>0&&spec.price<4000?16:95)+wear*full));
}
export function refill(spec,fuel,kind,limit=100){
 if(!spec.range||spec.power==='pedal'||(kind!=='fuel'&&kind!=='charge')||
   spec.power==='gas'&&kind!=='fuel'||spec.power==='ev'&&kind!=='charge')return null;
 const add=Math.min(limit,100-fuel);
 if(add<=0)return null;
 const price=kind==='fuel'?7.68:1.68;
 return {add,cost:Math.ceil(price*spec.size*add/100)};
}
