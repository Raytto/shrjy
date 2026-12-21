// One server policy for names, nearby chat and message boards.
import {words,chars,phrase,severe,attack,ambiguous} from './chat-policy.mjs';

function blocked(text){
  const folded=text.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'');
  if(phrase.test(folded))return true;
  const joined=Array.from(folded.replace(/[^\p{L}\p{N}]+/gu,''),c=>chars.get(c)||c).join('');
  const matches=s=>phrase.test(s)||ambiguous.test(s)||attack.test(s)||
    words.some(word=>s.includes(word))||severe.some(word=>s.includes(word));
  if(matches(joined))return true;
  // Also match disguised phrases containing inserted digits. Test the
  // original first to keep the same behaviour for legitimate game numbers.
  const letters=joined.replace(/\p{N}+/gu,'');
  return letters!==joined&&matches(letters)
}
export const publicPlayerName=name=>typeof name==='string'&&name.length<=24&&!blocked(name)?name:'街坊';
export const publicBoardText=text=>typeof text==='string'&&text.length<=200&&!blocked(text)?text:'[留言已屏蔽]';

export function reviewStreetText(raw,limit=48){
  if(typeof raw!=='string')return {reason:'empty'};
  // Reject unreasonable input before normalisation or any Unicode expansion.
  if(raw.length>2*limit)return {reason:'long'};
  const text=raw.trim().replace(/\p{Zs}+/gu,' ');
  if(!text||!/[^\p{M}\p{Z}\p{C}]/u.test(text))return {reason:'empty'};
  if(Array.from(text).length>limit)return {reason:'long'};
  // Keep valid joined emoji and presentation selectors. Disallow control
  // characters, bidi overrides, hidden separators, line and paragraph breaks.
  const visible=raw.replace(/(\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?)\u200D(?=\p{Extended_Pictographic})/gu,'$1')
    .replace(/[\uFE0E\uFE0F]/gu,'');
  if(/[\p{C}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}]/u.test(visible)||blocked(text))return {reason:'blocked'};
  return {text}
}
