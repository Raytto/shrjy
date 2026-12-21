function realPlaces(){for(const _ of placeSteps()){}}
function* placeSteps(){
 Tennis.reset();
 waterSteps.length=0;streetGreens.length=0;
 if(typeof courtSites!=='undefined'){extraCourts.length=0;extraGoalEnds.length=guiGoalEnds.length=0}
 if(typeof palaceDistrict==='function'){palaceDistrict();yield}
 if(typeof tianfuCorridorSteps==='function'){yield* tianfuCorridorSteps();yield}
 if(typeof businessDistrict==='function'){businessDistrict();yield}
 if(typeof metroHalls==='function'){metroHalls();yield}
 if(typeof riversideBuildings==='function'){riversideBuildings();yield}
 if(typeof parkRing==='function'){parkRing();yield}
 if(typeof globalPlazas==='function'){globalPlazas();yield}
 if(typeof expoReal==='function'){expoReal();yield}
 if(typeof northBlock==='function'){northBlock();yield}
 if(typeof northernArc==='function'){northernArc();yield}
 if(typeof crossTownSteps==='function'){yield* crossTownSteps();yield}
 if(typeof downtownSteps==='function'){yield* downtownSteps();yield}
 if(typeof yuandaLandmarks==='function'){yuandaLandmarks();yield}
 if(typeof guixiSteps==='function'){yield* guixiSteps();yield}
 if(typeof zhuSouth==='function'){zhuSouth();yield}
 if(typeof coastlife==='function'){coastlife();yield}
 if(typeof eastBank==='function'){eastBank();yield}
 if(typeof UrbanBlocks!=='undefined'){yield* UrbanBlocks.buildSteps();yield}
 if(typeof hangCourts==='function'){hangCourts();yield}
 if(typeof riversidePark==='function'){riversidePark();yield}
 if(typeof detailStreet==='function'){detailStreet();yield}
  Daylife.build()
}
