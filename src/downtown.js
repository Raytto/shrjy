// Faceted structures on the east sidewalk of Tianfu Avenue.
// Every glass patch owns both its surface triangles and the lattice around it.
Object.assign(civicSigns,{
 470:['四川广播电视台','S I C H U A N    T V','#274452','#f5f5f3'],
 471:['四川观察','SICHUAN     OBSERVATION','#106665','#f3f2ef'],
 472:['棕榈泉国际中心','PALM SPRINGS   /   CHENGDU','#1b2934','#d9cbaa'],
 473:['成 达 大 厦','C H E N G D A','#51828d','#f3f7f6'],
 474:['天鹅湖花园','S W A N   L A K E','#514a41','#eee0c4'],
 475:['世龙广场','P L A Z A    /    01','#53646a','#e7eae3'],
 476:['汇尚公园','H U I S H A N G   P A R K','#2d6961','#e9f1d5'],
 477:['大源国际','I C O N','#3a5475','#dee5e8'],
 478:['世 纪 城 路','SHI JI CHENG  RD.','#286347','#f4f4f4']
});
/* @include city/downtown/crystal-district.js */
function downtown(){for(const _ of downtownSteps()){}}
function* downtownSteps(){
 CrystalDistrict.build();yield;westSecond();yield;SwanSouth.build();yield;shilongLot();
}

/* @include city/downtown/hope-towers.js */

/* @include city/downtown/west-frontage.js */

/* @include city/downtown/construction-site.js */

/* @include city/downtown/swan-south.js */

