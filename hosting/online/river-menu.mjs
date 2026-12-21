// North-bank promenade, east of the kart entry. Shared by the site build
// and field purchases. Angles point across the path, towards the office.
// x, z, yaw, counter style, neighbourhood menu, price, health.
export const riverMenu=[
 // Keep their original slots for existing map pins and delivery jobs.
 [-184.57,309.84,-2.728,0,'铁板炒面',10,24],
 [-180.39,308.04,-2.742,1,'肉蛋堡',8,20],
 [-169.07,303.40,-2.760,2,'蛋烘糕',5,12],
 [-163.03,301.11,-2.780,3,'蛋炒饭',10,24],
 [-156.91,298.93,-2.803,4,'云南米线',12,30],
 [-142.59,294.45,-2.863,2,'蛋烘糕',5,12],
 [-137.25,293.02,-2.896,1,'肉蛋堡',8,20],
 [-130.17,291.30,-2.929,0,'铁板炒面',10,24],
 [-124.00,289.96,-2.929,3,'蛋炒饭',10,24],
 [-119.25,289.09,-2.960,4,'云南米线',12,30]
];

// Park market and the pancake stand near D4 use the same checkout, with
// their original site coordinates, cart styles (5–7) and solo bonuses.
export const foodMenu=[...riverMenu,
 [-911.032,-1596.144,Math.PI,5,'红油钟水饺',10,24],
 [-863.032,-1596.144,Math.PI,6,'红糖冰粉',6,10],
 [-919.032,-1617.744,1.225,7,'奶油蛋烘糕',5,13],
 [-62.92,176.42,-Math.PI/2,7,'奶油蛋烘糕',5,13]
];
