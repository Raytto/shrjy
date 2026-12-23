function bearing(x,z){
 const who=vehicle||player;
 return ['北面','东北','东面','东南','南面','西南','西面','西北'][((round(atan2(x-who.x,-(z-who.z))*4/PI)%8)+8)%8]
}
function projected(x,y,z){
 const p=V(x,y,z).project(camera);
 return {x:(1+p.x)*W*.5,y:(1-p.y)*H*.5,behind:p.z>=1,in:p.z<1&&p.z>0&&abs(p.x)<.97&&abs(p.y)<.978}
}
function worldText(s,x,y,c,size=13){
 const a=pen;
 a.font='800 '+size+'px "Microsoft YaHei UI",Arial,sans-serif';a.lineWidth=3.06;a.strokeStyle='#111928ce';a.lineJoin='round';a.textAlign='center';a.strokeText(s,x,y);a.fillStyle=c;a.fillText(s,x,y)
}
function healthMark(x,y,l,pc,col,name,em=false){
 const d=pen,f=em?6:4;
 d.fillStyle='#071222e5';d.fillRect(x-l/2-2,y-2,l+4,f+4);d.fillStyle='#384158';d.fillRect(x-l/2,y,l,f);
 d.fillStyle=col;d.fillRect(x-l/2,y,l*clamp(pc),f);
 if(name)worldText(name,x,y-6,col,em?13:11)
}
function offPin(n,c,col,r=1,caption=''){
 const desired=atan2(n.x-c.x,-(n.z-c.z));
 let a=desired-(vehicle?driveCam:player.a);
 const x=W/2+sin(a)*min(W*.406,H*.46)*r,y=H/2-cos(a)*H*.309*r;
 pen.save();pen.translate(x,y);pen.rotate(a);pen.fillStyle=col;pen.strokeStyle='#10102e';pen.lineWidth=2;
 pen.beginPath();pen.moveTo(0,-11);pen.lineTo(-7,6);pen.lineTo(0,2);pen.lineTo(7,6);pen.closePath();pen.stroke();pen.fill();pen.restore();
 if(caption)worldText(caption,clamp(x,55,W-55),y+21,col,12)
}
function floodLabel(c){
 // The swimming prompt reports head depth. A chase lens may be a metre
 // higher, so do not show a second, conflicting reading next to the map.
 if(c===player&&player.swim)return '';
 if(tide.value.x>.053)return '水下  '+tide.value.x.toFixed(1)+' m';
 return ''
}
function harborMarks(){
 if(vehicle||abs(abs(player.x)-15)>4.5||player.z<coast-11||player.z>coast+23||abs(player.x)>31||player.y>5||player.y< -1.1||isPlacing(guard)||playing(guard))return;
 const sign=player.x>0?1:-1,r=nearCar?.rig&&nearCar.support===1?nearCar:parkedRigs.find(c=>c.support===1&&!c.dead&&c.hull>0&&abs(c.x-sign*20)<1.3&&abs(c.z-coast-16)<3.5);
 if(!r)return;
 const dist=blip(player,r);
 if(dist>28)return;
 const q=projected(r.x,r.y+2.07,r.z);
 const letter=padActive?'Y':typeof SceneKeys==='undefined'?'F':SceneKeys.label('ride','F');
 const ship=letter?letter+' 上艇':'快艇';
 if(nearCar===r&&(!q.in||q.y<91||q.y>H*.64)){
    const right=ang(player.a,atan2(r.x-player.x,player.z-r.z))>0;
    worldText((right?'':'← ')+(touchUI?'快艇':ship)+(right?' →':''),right?W-71:71,H*.39,'#99ffef',13)
 }else if(q.in&&q.y>92&&q.y<H*.64)worldText(nearCar===r?(touchUI?'点上艇':ship):'◆ 快艇 '+round(dist)+' m',clamp(q.x,56,W-56),q.y-(W<H&&!nearCar?22:5),'#99ffef',13)
}
