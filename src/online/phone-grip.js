// The right edge of each 160-unit drawing meets the bezel. The mirrored
// glove moves down a little to keep the thumbs at different heights.
const gripShape='<svg viewBox="0 0 160 200" focusable="false" aria-hidden="true">'+
  // Sleeve and cuff. The flared lower end continues below the viewport.
  '<path fill="currentColor" d="M70 121L154 170 -286 1180 -712 1010Z"/>'+
  '<path fill="#081a33" opacity=".32" d="M128 160L154 170 -286 1180 -428 1135Z"/>'+
  '<path fill="white" opacity=".14" d="M70 121L85 129 -655 1038 -712 1010Z"/>'+
  '<path fill="#13212e" d="M55 149L72 113 153 155 136 193 83 172Z"/>'+
  '<path fill="#354c60" d="M62 142L73 121 140 158 128 181 85 161Z"/>'+
  '<path fill="#bfd2d7" d="M60 146L62 141 84 153 131 174 129 179 82 159Z"/>'+
  '<path fill="#0c1e2a" d="M70 119L78 77 108 34 156 45 161 138 144 166 118 161Z"/>'+
  '<path fill="#263e52" d="M73 115L82 71 110 40 152 72 156 133 137 156 105 147Z"/>'+
  // Curled fingers behind the edge of the phone.
  [0,1,2,3].map(i=>'<g transform="translate('+(102-i*4)+' '+(18+22*i)+') rotate(-10)">'+
    '<path fill="#0d1c29" d="M0 7L10 0H58V23H7L0 18Z"/>'+
    '<path fill="#31475a" d="M2 8L11 2H57V18H10L2 15Z"/>'+
    '<path fill="#577087" d="M2 8L11 2H54V5H13L7 11Z"/>'+
    '<path fill="#1b3042" d="M38 5H40V18H38Z"/></g>').join('')+
  // Base of thumb and reinforced knuckle. At most 3 units over the bezel.
  '<path fill="#132437" d="M76 118L87 76 118 46 147 46 162 62 160 80 139 95 120 135 99 138Z"/>'+
  '<path fill="#30485c" d="M76 114L89 76 121 48 146 48 161 61 159 75 132 91 112 127 96 132Z"/>'+
  '<path fill="#3b556c" d="M77 110L89 76 121 48 143 49 134 60 104 83 93 115Z"/>'+
  '<path fill="#61798d" d="M86 86L90 74 120 47 143 48 136 52 122 53 94 78Z"/>'+
  '<path fill="#203446" d="M105 78L114 79 129 96 125 102 111 83Z"/>'+
  '<path fill="#122334" d="M90 114L98 98 114 105 106 122Z"/>'+
  '<path fill="currentColor" d="M93 113L99 102 110 107 105 118Z"/></svg>';
function phoneGrip(){
  const shade=OutfitTone[guard?.kit?.wear?.body]??player?.palette??0xf7b442;
  const paint=(Number(shade)&0xffffff).toString(16).padStart(6,'0');
  return '<div class="ds-grip" inert aria-hidden="true" style="color:#'+paint+'">'+gripShape+gripShape+'</div>'
}
function liftGrip(el,out,r,frames,timing){
  const grip=el.parentElement?.querySelector('.ds-grip');
  if(!grip||el.classList.contains('raceSignup'))return;
  const hand=out?grip.cloneNode(true):grip;
  if(out){
    hand.classList.add('ds-grip-out');
    Object.assign(hand.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
    document.body.append(hand)
  }
  const anim=hand.animate(frames,timing);
  if(out)anim.oncancel=anim.onfinish=()=>hand.remove()
}
