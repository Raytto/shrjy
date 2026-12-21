// Server-only moderation defaults for independently hosted rooms.
// To add local terms, set SHRJY_CHAT_POLICY to an absolute path outside
// the site root. Restart the room after editing the UTF-8 JSON file.
// Example: {"sensitive":["示例动员令"],"abuse":["示例恐吓语"]}
// Never put the file in web/, a client bundle, a log, or a player reply.
import {readFileSync} from 'node:fs';
import {isAbsolute} from 'node:path';

// Fold common variants for matching only. Keep the user's display form.
export const chars=new Map(('競竞 選选 動动 員员 黨党 傳传 謠谣 亂乱 權权 體体 種种 脅胁 罵骂 擊击 惡恶 誘诱 詐诈 嚇吓 '+
  '斂敛 誹诽 謗谤 國国 網网 錢钱 眾众 滅灭 語语 獨独 廣广 極极 義义 對对 撥拨 殺杀 傷伤 襲袭 戰战 頂顶 顛颠 賄贿 舉举')
  .split(' ').map(pair=>[pair[0],pair[1]]));
const compact=s=>Array.from(s.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'')
  .replace(/[^\p{L}\p{N}]+/gu,''),c=>chars.get(c)||c).join('');
function loadExtra(path){
  if(path===undefined)return {};
  try{
    if(!isAbsolute(path))throw Error();
    const input=readFileSync(path,'utf8');
    if(input.length>256*1024)throw Error();
    const raw=JSON.parse(input.replace(/^\uFEFF/,''));
    if(!raw||Array.isArray(raw)||typeof raw!=='object')throw Error();
    const out={};
    for(const [category,terms] of Object.entries(raw)){
      if(!['sensitive','abuse'].includes(category)||!Array.isArray(terms)||terms.length>2000)throw Error();
      out[category]=terms.map(term=>{
        if(typeof term!=='string'||term.length>200||!compact(term))throw Error();
        return compact(term)
      })
    }
    return out
  }catch{
    // A bad path or malformed policy should not silently remove protection.
    // Include neither the path nor the failed term in diagnostics.
    throw Error('Invalid SHRJY_CHAT_POLICY. Check the file, categories and term lengths.')
  }
}
const extra=loadExtra(process.env.SHRJY_CHAT_POLICY);
// Categories are public defaults. Local additions can extend either group
// but cannot remove the built-in rules or inject regular expressions.
export const words=Object.freeze([
  '政治募款','竞选拉票','投票贿选','政党招募','政治谣言','政治宣传','政治动员','选举动员',
  '煽动暴乱','煽动政变','暴力颠覆','极端主义招募','冒充国家机关','散布政变谣言',
  'politicalfundraising','electioncampaign','politicalpropaganda','politicalviolence',
  ...(extra.sensitive||[])
]);
export const severe=Object.freeze([
  '人身威胁','恶意网暴','仇恨攻击','群体仇恨','暴力恐吓','种族仇恨','恶意辱骂','教唆自杀',
  '我要杀了你','我要杀你全家','我要弄死你','我要你去死','杀光你们','去死吧你',
  'iwillkillyou','deaththreat','targetedharassment','racisthatred',
  ...(extra.abuse||[])
]);
export const phrase=/(?:^|[^a-z])(?:politic(?:s|al)|elections?|electioneering|separatism|extremism)(?=$|[^a-z])/u;
export const ambiguous=/(?:政治|政党|竞选|选举|政变|颠覆政权|煽动(?:分裂|暴动|仇恨|叛乱)|宣扬(?:分裂|极端主义))/u;
export const attack=/(?:杀|弄死|灭|砍死)(?:了|光)?(?:你|您)(?:们|全家|一家)|(?:你|您)(?:们|全家)?(?:去死|不得好死)|(?:要|想)(?:打死|干掉)(?:你|您)全家/u;
