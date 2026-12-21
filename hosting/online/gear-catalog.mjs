// The browser receives this data at build time. The room remains authoritative online.
// Prices are for one piece. Capacity is total carried pieces, not a grid index.
// Street damage, cadence in ms, finite pack size, refill price, unlock price.
export const guns={
 pulse:[20,260,20,15,0],rapid:[15,104,36,45,680],fan:[57,500,10,55,1250],bolt:[94,590,10,80,2200],
 storm:[24,116,40,90,3600],rail:[23,105,36,95,5900],arc:[40,307,20,135,8800],glaze:[74,510,12,165,12600],
 shell:[140,830,4,240,18500],rift:[174,1160,4,310,29800],orbit:[160,850,4,360,42800]
};
export const vests=[['轻型防弹衣',30,80],['巡防背心',50,180],['重型防弹衣',75,320]];
export const gearCatalog={
 canvas:{slot:'bag',name:'轻行背包',en:'Daypack',color:'#50c4aa',price:40,size:28},
 trail:{slot:'bag',name:'远行背包',en:'Trek pack',color:'#eb9e53',price:180,size:40},
 cap:{slot:'head',name:'熊猫棒球帽',en:'Panda cap',color:'#ebecef',price:20},
 leaf:{slot:'head',name:'竹叶青帽',en:'Bamboo cap',color:'#4dbf94',price:28},
 ember:{slot:'head',name:'落日棒球帽',en:'Sunset cap',color:'#ee745b',price:30},
 aqua:{slot:'body',name:'锦江蓝外套',en:'River jacket',color:'#4f9fe8',price:35},
 sunset:{slot:'body',name:'晚霞外套',en:'Dusk jacket',color:'#df6f66',price:45},
 blossom:{slot:'body',name:'芙蓉外套',en:'Hibiscus jacket',color:'#ad8bec',price:55},
 rider:{slot:'body',name:'骑手黄外套',en:'Courier jacket',color:'#ffce05',price:0,bound:true},
 lemon:{slot:'feet',name:'明黄球鞋',en:'Lemon sneakers',color:'#ffc354',price:15},
 snow:{slot:'feet',name:'云白球鞋',en:'Cloud sneakers',color:'#e1eff7',price:18},
 mint:{slot:'feet',name:'薄荷球鞋',en:'Mint sneakers',color:'#57d9b9',price:24},
 med:{slot:'aid',name:'随身急救包',en:'First aid kit',color:'#ff7e70',price:18,hp:32}
};
export const emptyPackSize=16;
export function packLoad(f){
 const orbs=Number(f.orbs?.count>0)+(f.orbs?.slots?.filter(Boolean).length||0);
 return 1+Object.keys(f.ammo).length+Object.keys(f.reserve||{}).length+
   orbs+Number(f.mahjong>0)+Number(f.fishMeals>0)+
   Object.values(f.kit?.items||{}).reduce((n,q)=>n+q,0)
}
export function gearValue(price){
 // Guns can also drop from common monsters. Bound their recycling reward.
 return Math.min(90,Math.floor(price/3))
}
