// Owners apply a contact immediately. Everyone else sends a short intent.
 // zone.event deduplicates retransmission. The down/stun guards below also
 // merge independent contacts from observers of the same crash.
 function impact(id,nums,slot){
    const n=active.get(id);
    if(!n||!ZoneNet.local(id)||!ordinary(n)||!Array.isArray(nums)||!nums.every(Number.isFinite))return false;
    const [action,x,z,hard]=nums;
    if(action<=4&&RaceProtection.inside(n))return false;
    if((action===3||action===6||action===7)&&slot!=null&&slot!==Online.me.slot){
       let author=null;
       for(const p of Online.peers.values())if(p.slot===slot){author=p;break}
       if(!author||blip(author,n)>11)return false
    }
    if(action===1||action===2||action===3){
       // Fixed river-stall hosts have a walker lease too. The normal
       // conversation/protection rule still forbids punching the host.
       // Only a car contact can displace them from their counter.
       const vendorCrash=action===1&&n.vendor;
       if(nums.length<3)return false;
       if(vendorCrash?n.rescuedDown>0||n.down>0||n.walkStun>sim:!StreetDamage.canFall(n))return false;
       if(action===2)StreetDamage.knockLocal(n,{x,z},!!hard);
       else if(action===1&&typeof StreetImpacts!=='undefined'){
          const k=min(1,38/max(.001,hypot(x,z)));
          StreetImpacts.push(n,x*k,z*k)
       }else{
          const scale=(action===1?min(38,hypot(x,z)):6.61)/max(.001,hypot(x,z));
          n.down=action===1?1.24:.985;n.panic=action===1?3.68:2.51;
          n.vx=x*scale;n.vz=z*scale;n.vy=action===1?4.04:3.57;
          n.heading=atan2(x,z);n.angry=n.wave=n.wait=n.look=n.strike=0
       }
       n.walkStun=sim+n.down+(action===2?.69:.22)
    }else if(action===4){
       if(!(x>0)||n.rescuedDown>0)return false;
       n.vital=max(0,n.vital-min(64,round(x)));
       if(n.vital===0)n.down=n.rescuedDown=13;
       else{n.panic=2.45;n.wave=0}
    }else if(action===5){
       if(nums.length<3||n.down>0||n.panic>1.55)return false;
       n.heading=atan2(x,z);n.panic=3.1;n.wave=n.look=n.wait=0
    }else if(action===6){
       if(n.down>0||n.panic>0)return false;
       n.wave=n.look=1.6;n.wait=.39;
       if(nums.length>=3)n.heading=atan2(x,z)
    }else if(action===7){
       if(!(n.rescuedDown>0))return false;
       n.rescuedDown=n.down=n.panic=n.walkStun=0;n.wave=1.41;n.vital=n.life
    }else return false;
    if(n===sayWho&&n.down>0)talkEnd=now;
    const row=pack(n);
    n.walkRow=row;n.walkAt=performance.now()+85;
    return row
 }
 function hit(n,nums){
    const id=n.walkId;
    if(!id||!Online.connected||!ordinary(n))return false;
    if(ZoneNet.local(id)){
       const r=impact(id,nums,Online.me.slot);
       if(!r||!ZoneNet.put(r))return false;
       ZoneNet.urgent(id);return true
    }
    const t=performance.now(),action=nums[0];
    if(n.walkLast>t&&n.walkAction===action)return false;
    if(!ZoneNet.event(id,nums))return false;
    n.walkAction=action;n.walkLast=t+(action===1?480:action===5?910:230);
    return true
 }
 function car(n,c,x,z,hero){
    if(race?.online||!hero&&(!c.streetId||!ZoneNet.local(c.streetId)))return false;
    return hit(n,[1,q(x),q(z)])
 }
 const knock=(n,v,hard)=>hit(n,[2,q(v.x),q(v.z),+!!hard]);
 const punch=(n,a)=>hit(n,[3,q(sin(a)),q(cos(a))]);
 const hurt=(n,amount)=>hit(n,[4,q(amount)]);
 const scare=(n,x,z)=>hit(n,[5,q(x),q(z)]);
 const wave=n=>hit(n,[6,q(player.x-n.x),q(player.z-n.z)]);
 const rescue=n=>hit(n,[7]);
