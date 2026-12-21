  function campus() {
    beginGame(false,0,true); closeSheet(false); leaveLook(false);
    const g=guard;
    for (const i of [11,15,28,17,22,0]) {
      tap('Escape');
      action('page-travel'); click($('sheet').querySelector('[data-site="'+i+'"]'));click($('travelBtn'));
      expect(!gate && !hudPause && lastArrival===i && Number.isFinite(player.y), 'Travel '+i);
    }
    tap('KeyI'); action('bag-plan-1');
    expect(!gate && g.slot===5 && g.planPick===1, 'Select the campus plan');
    warpDistrict(32);
    const preview = () => {viewCamera(.016);return placeSpot(g,placementRay(g))};
    const site=preview(), count=playerSites.length, total=stat.size;
    expect(!site.err && site.id===1 && !site.remove.some(o=>o.dead), 'D4 preview');
    const checkBuilding = b => {
      const stops=parkLifts.filter(p=>p.b===b), parked=cars.filter(c=>c.homeGarage===b && !c.dead);
      expect(b.placed && b.active===5 && parked.length===16 && parked.every(c=>c.y< -4),'Basement');
      expect(stops.length===29 && stops.every(p=>!parkLiftFault(p)),'D4 lift service');
      expect(parkStops.filter(p=>p.b===b && !p.o.dead).length>=65,'D4 amenities');
      for(const [u,v,t] of [[-47.3,-27.45,0],[-24,-27.45,-4.125],[-34,0,.775],[-34,18,0],[-34,-18,0]]){
        const [x,z]=worldPair(b,u,v);
        expect(abs(D4Access.surface(x,z,u>=-32 && v< -24?-2:1)-t)<.07,'Ramp '+u+'/'+v);
      }
    };
    expect(playerSites.length===count && stat.size===total && buildSite(site),'Commit campus');
    const first=playerSites.at(-1);
    checkBuilding(first);
    const slots=stat.size, active=playerSites.length, cars0=cars.length;
    const replacement=emptySlot(first.x,first.z,site,HPI);
    expect(!replacement.err && replacement.whole.has(first) && first.active===5 &&
      !first.all.some(o=>o.dead),'Rotation must not remove an occupied lot during preview');
    expect(buildSite(replacement) && first.all.every(o=>o.dead),'Replace campus');
    const second=playerSites.at(-1);
    expect(second!==first && playerSites.length===active && abs(second.si-1)<.01 &&
      cars.length===cars0 && stat.size<=slots+12,'Recycling on rebuild');
    checkBuilding(second);
    return {levels:second.levels,garage:second.parking.length,stops:parkLifts.filter(p=>p.b===second).length};
  }
