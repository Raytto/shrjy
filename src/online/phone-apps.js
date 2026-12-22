// The order here is the order on the phone. Unless marked online, an
// entry appears in both modes. Keep the independent inventory in
// tests/phone-apps.test.mjs in sync when moving or adding an entry.
const phoneShelf=(()=>{
 const motor=id=>MotorNet.open(id),field=id=>FieldNet.open(id);
 const boss=()=>openBossMap(),homes=()=>homeList(false);
 const online='online';
 const layout={
   grid:[
     ['work',showFolder],['mall',showFolder],['settings',()=>openPhoneSettings()],['feedback',()=>phoneFeedback.open()],
     ['garage',motor],['homes',homes],['food',()=>openAtlas(null,false,false,false,'food')],
     ['city',()=>openAtlas()],['taxi',motor,online],['service',motor,online],
     ['race',id=>ActivityNet.open(id)],['friends',()=>friends(),online],
     ['boss',boss,online],['events',()=>messages(true)],
     ['tower',()=>PhoneTower.open()],['mahjong',invitePlayers],['pool',chooseVenue],
     ['playFish',chooseVenue],['cards',chooseVenue],['basket',chooseVenue],
     ['playRace',invitePlayers],['campusCS',()=>CampusCS.open(home),online],
     ['weekend',()=>Saturday.open(home)],['ping',chooseVenue],['beach',chooseVenue],
     ['tennis',chooseVenue],['parkRides',chooseVenue],['rowing',chooseVenue]
   ],
   dock:[['dialer',()=>arrears()],['messages',()=>messages()],['photos',()=>photoRoll()],['camera',()=>cameraApp()]],
   work:[
     ['sell',()=>salesList()],['dev',()=>commute()],['cake',()=>cakeShop()],
     ['driver',motor],['takeout',field],['jobs',field],
     ['boss',boss] // Historical shortcut in both Jobs and the online grid.
   ],
   mall:[['kit',field],['shop',motor],['buyHome',()=>homeList(true)],['boards',()=>BoardNet.shop(),online]],
   // The wallet card, low-ammo alert and current-job shortcuts aren't tiles.
   quick:[['wallet',()=>wallet()],['emergency',emergencyAmmo,online],['housing',homes,online]]
 };
 function compile(net){
   const launch=new Map(),shelf={launch};
   for(const [section,rows] of Object.entries(layout)){
     shelf[section]=[];
     for(const [id,open,mode] of rows){
       if(!net&&mode===online)continue;
       shelf[section].push(id);
       launch.set(id,open)
     }
   }
   return shelf
 }
 const network=compile(true),solo=compile(false);
 return ()=>me?network:solo
})();
const folderApps=id=>phoneShelf().launch.get(id)===showFolder?phoneShelf()[id]:null;
function appClick(id){
 const open=phoneShelf().launch.get(id);
 if(!open||!me&&soloCommands(id))return;
 return open(id)
}
function invitePlayers(id){
 ActivityNet.open(id==='playRace'?'race':id);
 if(gate==='phone'&&!drawer&&!backHome)backHome=home
}
function emergencyAmmo(){
 FieldNet.open('kit');
 const b=document.querySelector('#onContent .primary[data-field="buy-pulse"]');
 b?.focus({preventScroll:true});b?.scrollIntoView({block:'center',behavior:'instant'})
}
