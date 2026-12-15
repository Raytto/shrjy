function realPlaces(){
 waterSteps.length=0;streetGreens.length=0;
 if(typeof courtSites!=='undefined'){extraCourts.length=0;extraGoalEnds.length=guiGoalEnds.length=0}
 if(typeof palaceDistrict==='function')palaceDistrict();
 if(typeof tianfuCorridor==='function')tianfuCorridor();
 if(typeof businessDistrict==='function')businessDistrict();
 if(typeof metroHalls==='function')metroHalls();
 if(typeof riversideBuildings==='function')riversideBuildings();
 if(typeof parkRing==='function')parkRing();
 if(typeof globalPlazas==='function')globalPlazas();
 if(typeof expoReal==='function')expoReal();
 if(typeof northBlock==='function')northBlock();
 if(typeof northernArc==='function')northernArc();
 if(typeof crossTown==='function')crossTown();
 if(typeof downtown==='function')downtown();
 if(typeof yuandaLandmarks==='function')yuandaLandmarks();
 if(typeof guixiPath==='function')guixiPath();
 if(typeof zhuSouth==='function')zhuSouth();
 if(typeof coastlife==='function')coastlife();
 if(typeof eastBank==='function')eastBank();
 if(typeof urbanFill==='function')urbanFill();
 if(typeof hangCourts==='function')hangCourts();
 if(typeof riversidePark==='function')riversidePark();
 if(typeof detailStreet==='function')detailStreet();
  Daylife.build()
}
