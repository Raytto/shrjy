// Project the right edge of the phone into the equipment camera. DOM and
// viewport use CSS pixels, independent of WebGL pixel ratio and quality.
// All coordinates below are relative to one projected device width.
function drawPhoneHand(rect){
 for(const mesh of handMeshes)mesh.count=0;
 hcam.aspect=W/H;hcam.updateProjectionMatrix();
 const depth=.64,unit=2*depth/(H*hcam.projectionMatrix.elements[5]);
 const width=rect.width,room=(W-rect.right)/width;
 const span=min(width,H*.56)*clamp(room*2.9,.61,1);
 const gripY=rect.top+rect.height*.704;
 const scale=unit*span;
 // The four fingers fold behind the phone. The right thumb follows the
 // outside of the bezel and never blocks icons or the camera viewfinder.
 trs(palm,(rect.right-W*.5)*unit,(H*.5-gripY)*unit,-depth,scale,scale,scale);
 // Soft screen light keeps the folded glove legible in a dark cockpit.
 glowHand.color.setHex(0xc8e6ff);
 glowHand.position.set(-.043,.19,.46).applyMatrix4(palm);
 glowHand.intensity=1.27*pow(scale,1.45);
 const coat=sleeveColor(),rubber=0x253643,black=0x1a2330,ivory=0xe9dcc6;
 const part=(x,y,z,w,h,d,tone,roll=0,yaw=0,pitch=0)=>
   handPart(palm,x,y,z,w,h,d,tone,hard,yaw,pitch,roll);
 // A long sleeve flares toward the viewer. The elbow stays below frame
 // even in portrait, where part of the wrist is cropped on the right.
 // Keep the cuff clear of the vehicle button on short landscape screens.
 // Move the elbow, leaving the fingers and the bezel grip in place.
 const tilt=.53-(W>H?clamp((458-H)/68)*.115:0);
 const along=(at,w,h,d,c)=>part(.09+sin(tilt)*at,-.158-cos(tilt)*at,.014+at*.18,w,h,d,c,tilt,0,-.18);
 along(1.012,.348,1.52,.309,coat);
 along(.369,.357,.119,.309,black);
 along(.319,.364,.034,.314,ivory);
 along(.271,.366,.071,.317,rubber);
 along(.194,.362,.096,.309,coat);
 along(.126,.374,.042,.311,black);
 along(.077,.312,.103,.256,rubber);
 part(.051,-.053,-.034,.323,.37,.19,black,.30,-.085);
 part(.087,-.035,.01,.244,.366,.167,rubber,.319,-.085);
 for(let i=0;i<4;i++){
   const y=.218-i*.103,x=.035-.007*abs(1-i);
   part(x-.12,y,-.069,.396,.09,.131,black,-.12+i*.049,.09);
   part(x+.048,y-.019,-.032,.115,.086,.123,rubber,-.19+i*.065,.09);
   part(x+.074,y+.002,.015,.044,.042,.042,i===0?ivory:coat,-.19+i*.065)
 }
 // Thumb saddle, joint and cap share the same layers as the free hand.
 part(.162,.004,.064,.136,.26,.139,black,-.38,-.096);
 part(.141,.058,.106,.123,.21,.104,rubber,-.45,-.09);
 part(.101,.151,.109,.136,.102,.123,ivory,-.54,-.16);
 part(.033,.191,.113,.167,.124,.127,rubber,-.36,-.13);
 part(.012,.212,.145,.104,.071,.078,black,-.36,-.13);
 part(.169,-.007,.166,.059,.077,.018,coat,-.42,-.1);
 hard.instanceMatrix.needsUpdate=true;hard.instanceColor.needsUpdate=true;
 renderer.clearDepth();renderer.render(hands,hcam)
}
