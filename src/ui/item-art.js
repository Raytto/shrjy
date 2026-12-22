// Painted silhouettes for 32–72 px slots. Each icon inherits the caller's
// quality accent. No SVG IDs, external fonts or per-frame texture uploads.
const ItemArt=(()=>{
 const ink='#0f1a29',panel='#35495c',edge='#71879a',steel='#c0ced7',light='#e9f0f1',tint='currentColor';
 const path=(d,fill=tint,stroke='none',w=1.7)=>'<path d="'+d+'" fill="'+fill+'"'+(stroke!=='none'?' stroke="'+stroke+'" stroke-width="'+w+'"':'')+'/>';
 const shell=(d,c=tint,w=2.6)=>path(d,c,ink,w);
 const line=(d,c=ink,w=2)=>path(d,'none',c,w);
 const circle=(x,y,r,c=tint,stroke=ink,w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
 const wrap=(s,tr)=>'<g transform="'+tr+'">'+s+'</g>';
 const shade=(d,o=.28)=>'<path d="'+d+'" fill="#0b1729" opacity="'+o+'"/>';
 const groove=(x,y,n,dx=5,h=6)=>line(Array.from({length:n},(_,i)=>'M'+(x+dx*i)+' '+y+'l-2 '+h).join(''),ink,2.2);
 const handle=(x,y)=>wrap(shell('M0 0h17l-7 21-15-1Z',panel)+path('M2 4h9L7 16h-8Z',edge)+line('M2 7h7M1 11h7')+line('M15 0h11l-4 9H12M17 1l1 4',steel,2.4),'translate('+x+' '+y+')');
 const mag=wrap(shell('M0 0h12q0 11 10 19l-12 6Q1 16 0 0Z',edge)+line('M5 3q1 10 8 16M8 3q1 9 8 13',panel,1.75)+line('M9 23l11-6',steel,2.6),'translate(48 34)');
 const butt=shell('M3 23l12 1 14 4 6 9-16 2L6 46H3Z',panel)+path('M6 26l21 5v4l-10 1-11 6Z')+line('M5 26v16',edge,2.5);
 const scope=shell('M34 20v-9h6l4 2h10l3-3h7v12h-7l-3-3H44l-5 2Z',edge)+path('M57 13h5v6h-5ZM36 14h4v4h-4Z')+line('M46 12v-2h4v2',steel,2.5);
 const casework=shell('M23 23h33l6 7-5 9H24l-4-5Z',steel)+path('M23 26h33v8H23Z')+line('M24 27h18m3 0h6',light,1.5)+groove(29,30,3,4,5)+path('M40 31h15v5H40Z',panel);
 const muzzle=shell('M72 26h25v-3h11v13H97v-3H72Z',edge)+line('M80 28h18m5-2v6',light,2.3)+line('M94 25v-7h3',ink,3);
 const art={
 pulse:wrap(handle(28,35)+shell('M15 15h13l4-6h13l5 6h37l9 6v13h-8v5H57l-5-4H15Z',panel)+
   path('M16 16h68l7 6v7H16Z')+path('M16 16h68l5 4H16Z',light)+
   shell('M81 22h15v8H81Z',edge,1.6)+line('M88 24h6M55 23H74',ink,3)+groove(24,20,5,5,7)+path('M58 31h26v4H58ZM30 11h12v3H30Z')+
   line('M25 53h12',tint,3),'rotate(-6 54 30)'),
 rapid:wrap(shell('M4 22h11l9 4h18v11H20L6 45H4Z',panel)+line('M7 26l16 4-15 9',tint,3)+
   handle(28,35)+shell('M49 31h14l4 25H53Z',edge)+line('M55 39l2 13m1-13 2 13',panel)+
   shell('M75 23h20v3h13v9H74Z',edge)+line('M95 27v7m4-7v7',ink)+
   shell('M20 23h12l4-6h11l5 5h30l4 5v12H22Z',steel)+
   path('M23 26h59v10H23Z')+line('M34 29h23m-21 4h16',panel,2.6)+groove(65,28,4,4,6)+line('M34 17h12',light,2.5),'rotate(-5 56 33)'),
 storm:wrap(butt+handle(31,34)+mag+muzzle+shell('M24 21h32l7 2 18-1 5 6-4 10H25Z',panel)+
   path('M26 22h26l6 4v8H27Z')+path('M59 24h23v10H59Z')+path('M29 22h24l5 4H26Z',steel)+
   line('M33 30h20m6-4v10M73 22h12l5 4',ink,2.5)+groove(65,26,4,4,6)+
   shell('M32 21v-9h15l4 4v5Z',edge)+line('M35 16h9',tint,3)+line('M10 29l12 4',light,1.8),'rotate(-6 55 32)'),
 sniper:wrap(butt+handle(34,34)+muzzle+shell('M23 21h47v10H57l-3 7H23Z',panel)+path('M25 25h45v5H25Z')+line('M31 33h18',steel,3)+scope+
   line('M66 32l-8 18m10-18 10 18',edge,3)+line('M76 27h28',steel,2.5),'rotate(-7 53 31)'),
 fan:wrap(butt+handle(28,34)+shell('M23 19h81v19H45l-6 4-14-5Z',panel)+
   path('M24 21h79v5H25ZM42 30h62v6H40Z')+line('M45 27h58M96 22v14',ink,2.5)+
   path('M24 21h18v16H24Z',steel)+groove(30,24,3,5,9)+
   shell('M56 31h28v10H56Z',edge)+groove(63,34,4,5,5)+line('M47 22h38',light,1.6),'rotate(-10 52 29)'),
 bolt:wrap(shell('M60 4Q93 5 99 28 90 55 60 60l-1-6 20-22L58 10Z',edge)+
   line('M60 6 15 33 61 58',steel,2)+line('M64 9q48 19 1 46',tint,5)+
   shell('M8 25h40l13-5h23v20H60l-12-5H8Z',panel)+path('M12 27h53v6H12ZM67 27h28v-6l14 9-14 9v-6H67Z')+
   line('M18 29h49',light,1.8)+groove(35,26,4,4,7)+circle(64,30,6,steel)+circle(64,30,3,ink,'none'),'rotate(-6 56 34)'),
 rail:wrap(handle(24,35)+shell('M9 17h24v5h51l17-7 6 6-11 9 11 12-8 4-13-7H9Z',panel)+
   path('M14 22h40v12H14ZM56 22h25l20-6 3 5-20 7H56ZM56 32h28l17 7-3 5-17-6H56Z')+
   line('M44 30h63',light,3)+line('M12 22h30',steel,3)+groove(22,25,4,5,7)+wrap(scope,'translate(-9 -3)'),'rotate(-4 56 31)'),
 fist:shell('M29 34V16l10-5 5 3 1-6 10-2 5 5 11-1 4 6 7 1v23l-12 12v9H37v-8L22 39V27l7-3Z',tint,3)+
   path('M31 18l9-5 3 4v14H31ZM46 12l8-3 4 4v15H46ZM61 14h9l3 5v9H61Z',light)+
   line('M44 14v18M59 10v20M74 15v14M30 22v11l12-2 12 5-4 6-12-2',panel,2.8)+
   shade('M52 42l21-9 8-12v19L67 54H38Z')+shell('M37 51h34v10H37Z',edge)+line('M40 54h28',tint,3),
 orb:circle(56,32,27,panel,ink,3)+path('M30 31 37 16 53 6 73 13 82 28 77 44 61 57 42 53 31 41Z')+
   shade('M40 38l16 9 15-7 11-12-5 16-16 13-19-4-11-12ZM56 6l16 7 9 15-15-9Z',.38)+
   path('M34 27l6-11 14-7 10 5-13 1-9 9Z',light)+line('M30 26q26 22 52 1',ink,10)+
   line('M30 26q26 22 52 1','#e7c48a',5)+shell('M55 25l11 11-11 11-11-11Z',light)+circle(55,36,4,tint,panel,1.4),
 firstAid:shell('M36 21V7h39v14H65v-5H46v5Z',edge)+shell('M19 19h74l6 6v28l-6 6H19l-6-6V25Z',panel)+path('M18 22h76v31H18Z')+
   shade('M17 37h78v18H17Z')+line('M28 23v31m56-31v31',panel,6)+path('M51 25h10v9h10v9H61v9H51v-9H41v-9h10Z',light),
 block:shell('M16 18 55 4l40 14v30L56 62 16 48Z')+path('M17 19 56 32v29L17 48Z',edge)+shade('M56 32l38-13v29L56 61Z')+line('M18 19 56 32 94 19M56 32v27',light,2.5)+line('M28 27v6l18 6v-6m18 1v6l21-8v-6',panel,2.5)
 };
 // Distinct energy sources remain visible even when weapons share a grade.
 const ringCore=(x,y,r)=>circle(x,y,r,panel)+circle(x,y,r-4,ink,tint,4);
 const rotor=(n,d)=>Array.from({length:n},(_,i)=>wrap(d,'rotate('+i*360/n+' 76 30)')).join('');
 const barrel=handle(19,36)+casework+path('M9 25h13v11H9Z',edge)+line('M15 26v9',tint,4);
 art.arc=barrel+ringCore(73,31,19)+line('M44 21l3-7h16M44 39l4 9h16M91 20l9-4M91 41l10 3',steel,4)+
   shell('M78 4 56 33H70L62 58l31-33H77L89 4Z',tint,2.6)+line('M79 10 64 29h9',light,2.4);
 art.glaze=barrel+circle(73,30,20,panel)+rotor(6,line('M76 8V31M70 13l6 6 6-6',tint,4.2))+circle(76,30,6,light,tint,3)+path('M46 17 54 7l6 10M50 44l9 13 2-14');
 art.rift=barrel+ringCore(75,31,24)+wrap('<ellipse cx="74" cy="31" rx="36" ry="9" stroke="currentColor" stroke-width="4" fill="none"/>','rotate(-25 74 31)')+
   circle(75,31,11,ink,'none')+line('M63 28q6-13 18-6',light,2.6);
 art.orbit=barrel+circle(75,32,23,panel)+circle(84,22,15,tint)+circle(66,43,12,tint)+path('M76 17 86 9l-1 4-8 9ZM59 40l9-7-4 7Z',light)+line('M50 18q-3 22 18 16t36-16M77 56q23-5 22-22',steel,2.7);
 art.swirl=ringCore(55,32,19)+line('M58 13C83 10 93 27 87 38M51 51C26 54 16 37 22 26',tint,6)+
   line('M31 19q-3 24 30 11T96 8M82 43q-17-8-36 1T14 55',light,3)+circle(55,32,7,tint);
 art.shell=wrap(handle(24,34)+shell('M13 19h21l8-6h48v32H39L13 38Z',panel)+path('M20 22h70v9H20Z')+
   path('M39 16h51v6H39Z',steel)+line('M44 17v25m9-25v25m9-25v25',ink,4)+shell('M80 10h15l4 4v29l-4 4H80Z',tint)+
   shell('M91 15h9l4 4v20l-4 4h-9Z',ink,1.8)+line('M84 15v24M24 26h11',light,2.5),'rotate(-12 55 32)');
 art.nova=handle(22,37)+shell('M8 17h43v28H10Z',panel)+path('M12 21h39v6H12Z')+groove(17,31,6,5,8)+
   shell('M41 10h48l12 9v23L89 51H41Z',edge)+line('M45 16h45M44 29h50M45 43h45',ink,5)+line('M49 11v38M60 11v38',tint,5)+circle(89,30,21,panel)+
   Array.from({length:6},(_,i)=>wrap(circle(89,17,4.7,ink,steel,1.5),'rotate('+i*60+' 89 30)')).join('')+circle(89,30,6,light);
 const tire=x=>circle(x,50,12,ink,edge,1.4)+circle(x,50,6.7,steel)+circle(x,50,2.4,panel,'none');
 const wheels=tire(27)+tire(86);
 const auto=(top,glass,details='')=>shell('M6 49V32L16 29'+top+' 99 32 106 39V49Z')+
   shade('M6 40h100v9H6Z')+path(glass,panel)+line('M14 32h75',light,1.6)+line('M8 46h93M48 35v9m6-8h8',panel,2.2)+path('M93 34h9v5h-9Z',light)+details+wheels;
 art.car=auto(' 32 16H69L88 30','M23 29l12-10h12v10ZM51 19h16l14 10H51Z');
 art.coupe=auto(' 48 20H69L88 30','M32 29l17-7h17l12 7Z',line('M7 33l-3-8h14M41 41l27-6',ink,3));
 art.jeep=auto(' 18 11H72L88 29','M23 15h22v14H21ZM50 15h20l12 14H50Z',line('M4 27v14M19 10h55',edge,4));
 art.van=auto(' 16 9H73L88 30','M19 13h12v15H19Zm16 0h18v15H35Zm22 0h14l11 15H57Z');
 art.aidvan=auto(' 16 6H65V19H81L90 30','M69 22h10l6 7H69Z',path('M29 10h8v6h7v7h-7v6h-8v-6h-7v-7h7Z',panel));
 art.cruiser=art.car+shell('M41 9h25v7H41Z',tint)+path('M43 10h9v4h-9Z',light);
 art.rescue=art.van+line('M16 10h54M20 26h40m-39-6h39',light,3)+shell('M76 11h7v7h-7Z');
 art.coach=shell('M4 45V15l5-5h91l8 7v33H6Z')+path('M8 17h83v15H8ZM95 17h8v26h-8Z',panel)+line('M23 16v17m16-17v17m16-17v17m16-17v17',tint,3)+line('M10 37H90',steel,3)+wheels;
 art.track=shell('M7 32h73l12 9-7 13H13L4 42Z',panel)+shell('M15 31l9-17h31l8 9 42-2v7l-44 4Z')+
   path('M27 17h20v7H24Z',steel)+[20,39,58,77].map(x=>circle(x,42,7,edge,ink,1.5)).join('');
 art.shovel=shell('M8 39V21h16V9h23l4 28h16l8 10-7 10H11L3 48Z')+path('M28 13h16v16H28ZM13 41h48l5 11H9Z',panel)+line('M51 32 67 7l26 25',ink,11)+line('M51 32 67 7l26 25',tint,6)+shell('M86 31l15 5 6-1-6 13H84Z',edge);
 art.boat=shell('M4 32h57l45-13-14 26H21Z')+path('M18 28h20l12-14h22l9 10-22 5Z',steel)+path('M50 18h13l6 6H46Z',panel)+line('M8 53q12-9 29 0t29 0 30 0',edge,4)+shade('M23 38l78-8-8 13H23Z');
 art.heli=shell('M6 12l10 3 9 17 17-3 14-11H85Q98 22 106 37L95 47H52L39 37l-30 2Z')+
   path('M80 22Q95 23 99 35H77ZM56 23h16v11H50Z',panel)+line('M16 8h87M64 8v11M49 55h52M59 47v7m27-7v7',steel,3.7)+circle(12,32,7,ink)+line('M4 24l16 16M4 40l16-16',tint,2.8);
 art.jet=shell('M6 12l25 11 14-1-12-18h13l25 18h16l20 10-20 10H71L46 60H33l12-18-14-1L6 52l8-20Z')+path('M61 31l18-6 13 6-13 6Z',panel)+line('M19 31h38M35 18l24 8M35 46l24-8',light,2.8)+shade('M14 32h94L75 42 47 60H33l12-18H30L6 52Z');
 art.bike=circle(25,46,15,panel,steel,3)+circle(87,46,15,panel,steel,3)+line('M25 46 44 19 57 46Z M44 19l33 1-20 26M87 46 73 10H62M33 15h14',tint,5)+circle(57,46,4,light);
 art.pact=shell('M9 12 40 25 32 6 54 20 61 8 66 23 95 14 82 30 104 36 82 53 55 49 70 58 33 56 22 47 41 34 9 45 17 31Z')+shade('M22 47l31-8 16 10-22-2 13 10H34Z')+line('M61 30l10-1-4 5M79 42l14-5',panel,3);
 art.bag=shell('M35 12h11V5h21v7h10l6 11v29l-7 7H34l-6-7V23Z',panel)+shell('M15 28h12v26H15ZM83 28h12v26H83Z',edge)+path('M37 14h35l6 12v25H33V26Z')+shade('M34 26h44v11H34Z')+shell('M39 37h33v17H39Z',edge)+line('M43 41h24M42 22h27',light,2.6)+line('M48 26h14v5H48Z',ink,2.2);
 art.wearbody=shell('M42 7q13 9 27 0l18 8 16 18-14 12-11-11v23H33V34L22 45 8 33l16-18Z')+shade('M42 8l14 18 13-18 9 4-7 22 7 24H53V26L32 12Z')+line('M42 8l14 16 13-16M56 24v31M36 39h12m15 0h12',panel,3);
 art.wearhead=shell('M13 40Q12 10 49 10T81 36l22 11-10 5-30-7-50 4Z')+shade('M41 12Q62 18 58 43l35 8-13-17Q78 10 41 12Z')+line('M14 40q30-9 66-3',panel,3)+path('M50 21l6 5-6 6-6-6Z',light);
 art.wearfeet=shell('M9 43l5-25 17 4 16-8 21 17 26 4 10 12-5 7H11Z')+path('M13 45h87v6H13Z',light)+shade('M16 25l18 8 14-17 7 7-17 16H13Z')+line('M53 23l-7 10m13-6-7 10m14-7-7 10',panel,3);
 // Match the dye and cut in the shop, hotbar, bag and equipped slots.
 // The background and outline of the cell still show its grade.
 art.wearlegs=shell('M32 5h48l10 54H63l-7-34-7 34H22Z')+shade('M32 5h48l1 9H31ZM54 19l-8 40h-8l7-35Z')+
   line('M32 14h48M43 15l-8 8m34-8 8 8',panel,2.5);
 art.weartrack=art.wearlegs+line('M36 15l-7 40m47-40 7 40',light,4);
 art.wearschoolLegs=art.wearlegs+line('M36 9l-8 47M76 9l8 47',light,4)+line('M42 9l-8 47M70 9l8 47','#5186cc',3);
 art.wearcargo=art.wearlegs+shell('M20 27h25v17H20Zm47 0h25v17H67Z')+line('M21 33h22m26 0h22',panel,4);
 art.wearcoverall=shell('M44 4l12 7 12-7 12 5 14 20-11 6-10-13 6 38H61l-5-24-5 24H33l6-38-10 13-11-6L32 9Z')+
   line('M37 17h38M37 49h14m10 0h14','#ffc253',5)+line('M44 5l12 7 12-7M56 12v18M39 30h34',panel,3);
 art.wearbucket=shell('M31 12q25-9 50 0l6 26 12 10q-43 17-86 0l12-10Z')+shade('M25 38q31 9 62 0l12 10q-43 17-86 0Z')+
   line('M28 30q28 8 56 0',panel,6)+line('M52 32h10',light,4);
 const tee=shell('M41 6q15 16 30 0l18 7 15 17-15 11-9-9v27H32V32l-9 9L8 30l15-17Z')+
   shade('M31 23l9 12v22h-7V31l-9 9-6-5Zm50 2 9 9 8-7 5 4-14 10-9-9Z')+line('M42 7q14 24 28 0',panel,3);
 art.wearstripe=tee+line('M34 28h44M34 39h44M34 50h44',light,5);
 art.wearflower=tee+line('M56 19v38',panel,2.5)+[0,72,144,216,288].map(deg=>
   wrap(circle(68,25,4,'#fff3d4','none'),'rotate('+deg+' 68 30)')).join('')+circle(68,30,3,'#ef9b26','none');
 art.wearschoolTop=tee+path('M42 9l12 12-20 12-10-9-10 9-5-4 15-16Zm28 0L58 21l20 12 10-9 10 9 5-4-15-16Z','#2056ab')+
   line('M56 19v39M33 51h46','#213973',3)+circle(70,36,4,'#2056ab','none');
 art.wearhigh=shell('M11 10h36l18 19 29 8 9 11v7H9Z')+shade('M12 13h27l4 16-20 14H12Z')+
   path('M11 46h89v7H11Z',light)+circle(29,28,7,light,ink)+line('M47 17l-5 5m12 2-6 6m13 1-6 5',panel,3);
 art.vest=shell('M36 6h11l9 10L66 6h11l-1 13 11 9-6 30H28l-4-30 12-9Z',panel)+path('M39 10h5l12 13L68 10h5v15l7 7H30l9-8ZM32 36h47v16H32Z')+line('M45 36v17m21-17v17M39 24h33',edge,2.5);
 art.helmet=shell('M22 38Q15 9 55 7t37 32L77 40l-6 15-13-1-4-14-32 7Z')+path('M28 37h52l-14 14H57l-5-11H28Z',panel)+line('M31 25q8-15 32-13',light,3.1);
 art.reserve=[24,47,70].map((x,i)=>wrap(shell('M1 23 8 6h5l6 17v31H1Z')+path('M1 24h18v5H1ZM1 45h18v5H1Z',panel)+line('M5 33v8',light,2),'translate('+x+' '+(i===1?-3:2)+')')).join('');
 art.mahjong=shell('M18 27v25H8V23l48-17 48 17v30H94V34L61 48v13H49V48Z',panel)+path('M10 24 56 8l46 16-46 18Z')+line('M33 24l20-7m27 7-21 8',light,5);
 art.crown=shell('M14 58V31l18-10v-8l21-10 25 11v9l17 9v26Z')+path('M47 58V13l10-6v51ZM18 34h11v24H18ZM82 34h10v24H82Z',edge)+line('M34 23h8m-8 9h8m-8 9h8m20-18h9m-9 9h9m-9 9h9',panel,3);
 art.d4=shell('M9 16 57 5l47 11v38L57 42 9 54Z')+shade('M57 5l47 11v38L57 42Z')+line('M16 24l40-10 40 10M16 34l40-10 40 10M16 44l40-10 40 10',panel,4);
 art.food=shell('M9 33q25-37 68-7l22-13v40L77 40Q34 70 9 33Z')+line('M35 16q15 15 0 32M58 25l-7 13m17-10-5 10',panel,3)+circle(25,30,4,ink,'none');
 art.cell=shell('M40 13h32v46H40ZM46 4h20v9H46Z',edge)+path('M44 17h24v36H44Z')+path('M59 19 46 38h9l-3 12 14-20h-9Z',panel);
 // Salvaged objects keep their own silhouettes in the arena.
 art.katana=shell('M28 40Q70 9 105 5 96 15 35 47Z',steel)+path('M35 41Q78 13 102 7L35 44Z')+shell('M6 54 29 39 35 46 13 62Z',panel)+line('M24 33 40 52',tint,5)+line('M12 52l9 4-2-9 9 3-1-8',light,2.6);
 art.plank=shell('M7 37 73 6l24 2-9 10 18 3-75 38-9-10-11 1Z')+shade('M12 43 94 11l-6 7 18 3-75 38-9-10-11 1Z')+line('M28 37 63 22M45 41l39-18',panel,2)+circle(33,45,3,steel)+circle(75,17,2,ink);
 art.branch=shell('M9 49 30 34 25 14l7-3 9 18 25-7L83 7l8 6-16 15 24-1 1 7-29 2L40 42 15 59Z')+line('M18 50 37 36 69 28',panel,2.6)+path('M65 19Q59 6 47 7q1 10 18 12Z',steel);
 art.trunk=shell('M15 28 80 5Q101 9 103 33L38 59Z')+shade('M29 43 101 20l2 13-65 26Z')+line('M29 30 71 16M59 36l27-12',panel,3)+circle(27,43,17,edge)+circle(27,43,12)+circle(27,43,7,tint,panel);
 art.laptop=shell('M18 6h76v41H18Z',edge)+path('M23 11h66v31H23Z',ink)+line('M29 18h21m-16 8h33m-38 7h16m6 0h12',tint,3)+shell('M18 47h76l13 8-5 5H11l-6-5Z',tint)+path('M30 49h52l5 4H24Z',panel);
 art.chair=shell('M24 6h61v28H24Z')+shade('M24 25h61v9H24Z')+line('M30 32v26m49-26v26M19 44h70',steel,6)+shell('M23 32h61l12 9v6H12v-6Z',edge)+path('M17 40 25 34h57l9 6Z');
 art.bench=shell('M16 11h80v20H16Z')+line('M25 18v39M85 18v39M31 45h51',edge,6)+shell('M15 30h82l11 10v7H5v-7Z')+shade('M5 40h103v7H5Z')+line('M18 15h76',light);
 art.pingpong=line('M15 31v20m38-11v21m44-32v22M17 49l30-14m17 1 28 12',steel,4)+shell('M4 23 58 9l50 16v7L53 49 4 31Z')+shade('M4 24 54 40l54-14v7L53 49 4 31Z')+line('M29 17 81 33M29 17v-9l52 15v11',panel,3)+circle(67,10,5,light);
 art.arcade=shell('M22 4h63l-3 30 10 7v9h-7v12H25V47h-6v-9l6-6Z',panel)+path('M26 8h54v8H26ZM29 44h51v14H29Z')+path('M32 17h42v15H32Z',ink)+line('M43 24h8m8 0h9M30 40h50',steel,3)+circle(42,35,4)+circle(72,36,3,light);
 art.treadmill=shell('M8 41h72l8-28h14L89 56H8Z',edge)+path('M10 44h67v7H10Z',panel)+shell('M66 6h32v11H66Z')+line('M58 21h24M12 54h76',tint,4)+circle(23,56,5,steel)+circle(85,56,5);
 art.light=[22,45,68].map(x=>wrap(shell('M0 21Q0 5 9 5t9 16v31H0Z',edge)+path('M1 22h16v29H1ZM4 18Q7 3 12 11l3 7Z')+line('M1 44h16',panel,3),'translate('+x+' 4)')).join('');
 // Raised tips, laminated deck and split axles stay legible on the belt.
 art.skate=wrap(
   line('M22 31v11l14 5m43-18v13l13 4',ink,7)+line('M22 31v11l14 5m43-18v13l13 4',steel,3.4)+
   [22,79].map(x=>circle(x,43,7,panel)+circle(x+12,48,8,'#ffbf57',ink,3)+circle(x+12,48,3,steel)).join('')+
   shell('M5 14Q9 8 23 14l8 4h51l10-4q12-4 15 4v8q-5 11-24 12H32Q11 36 5 24Z','#e48643',3)+
   shell('M5 15Q10 8 25 14l7 3h49l11-4q12-3 15 4-2 11-21 14H30Q13 29 5 20Z',panel,2.8)+
   path('M11 16q4-3 11 0l16 5-10 6Q16 24 11 16Zm67 4 18-5q6-1 7 2l-7 6-11 4Z','#4ae4c3')+
   path('M41 20h11l9 4-9 4H41l8-4Zm19 0h8l9 4-9 4h-8l8-4Z',light)+line('M36 34h42','#ffd48c',2),
   'rotate(-14 56 33)');
 art.heavy=art.reserve;
 art.shells=[24,57].map(x=>wrap(shell('M1 6h27v46H1Z')+path('M2 31h25v16H2Z',panel)+shell('M0 45h30v11H0Z',steel)+line('M7 11v13',light,3),'translate('+x+' 2)')).join('');
 art.rocket=shell('M22 27 41 18l35 1 29 12-29 13H41l-18-7-16 9V18Z')+path('M40 20h12v22H40ZM75 20l26 11-26 12Z',panel)+line('M57 25h11M14 31h15',light,3);
 art.bait=shell('M27 9h27v8H27Z',steel)+shell('M17 17h48v42H17Z')+path('M19 25h44v24H19Z',panel)+path('M24 36Q36 25 46 34l11-6v16l-11-6Q36 47 24 36Z')+line('M92 10v29q0 20-17 13l-3-13 8 5',steel,4);
 const aliases={weargun:'pulse',wearaid:'firstAid',wearbag:'bag',wearcap:'wearhead',wearsneaker:'wearfeet',med:'firstAid',fish:'food'};
 function svg(key,cls='glyph',dye){
   const id=aliases[key]||key;
   if(!Object.hasOwn(art,id))return '';
   const tone=dye&&/^#[0-9a-f]{6}$/i.test(dye)?' color="'+dye+'"':'';
   return '<svg class="'+cls+'" data-art="'+id+'"'+tone+' viewBox="0 0 112 66" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+art[id]+'</svg>'
 }
 return {svg}
})();
