// The public palette and field order are shared with tools/sources.mjs.
// B1 indices are permanent. Append choices or migrate the wire version.
const field=(title,values)=>({title,values:values.split(' ')});
 const palette=(title,names,value)=>({...field(title,names),colors:value.split(' ').map(s=>parseInt(s,16))});
 export const characterFields={
  sex:field('性别','男 女'),
  face:field('脸型与五官','元气 亲和 清秀 浓眉 干练 圆脸'),
  skin:palette('肤色','暖杏 浅桃 米色 蜂蜜 栗棕 深棕','e9a169 ffd1b0 f2b888 d79059 b26b42 824632'),
  glasses:field('眼镜','无 方框 细框 墨镜'),
  hair:field('发型','偏分短发 蓬松短发 寸头 中分 齐耳短发 披肩长发 高马尾 丸子头 双马尾'),
  dye:palette('发色','夜黑 可可 栗红 亚麻 海蓝 银灰 葡萄 木棕','202530 452922 783620 c18448 213952 989799 503252 704c39'),
  hat:field('帽子','不戴帽 棒球帽 渔夫帽 针织帽 银杏狐 月白兔 花耳犬'),
  cap:palette('帽色','随上衣 深蓝 乳白 明黄 湖绿 砖红 海蓝 山茶','000000 182e47 f2e7cf ffae22 148c82 b64532 3264b4 e78892'),
  top:field('上衣款式','短袖夹克 圆领衫 翻领衫 连帽衫 衬衫 棒球服 工作服'),
  coat:palette('上衣颜色','银杏黄 天府绿 珊瑚红 川蓝 霜白 石墨 紫藤 晴空 青柠 山茶 卡其 松柏','ffae22 128a81 cf4934 356dc2 f1e7ce 243449 8057a8 6dbbd0 a2bb58 e98999 b98358 336754'),
  legs:field('裤型','工装裤 直筒裤 束脚裤 五分裤 卷边牛仔'),
  pants:palette('裤子颜色','藏青 乌黑 水洗蓝 铅灰 沙色 松柏 奶油 咖啡 烟紫 铁青','263a51 1d212b 406891 5c6a78 b59162 30574f d6cbb0 654638 5f506f 354656'),
  shoes:palette('鞋子颜色','墨黑 米白 琥珀 番茄 蓝莓 竹青 蓝灰 暖棕 浅粉 雾紫','151f31 f2ebd8 f1ab33 c54736 3262bf 1b8270 506177 95633b fc9aa4 896eac')
 };
const limits=Object.values(characterFields).map(f=>f.values.length);
export function validCharacter(row){
 return Array.isArray(row)&&row.length===limits.length+1&&row[0]===1&&
  limits.every((count,i)=>Number.isInteger(row[i+1])&&row[i+1]>=0&&row[i+1]<count)
}
// This additive table is independent of world ticks, inventory, nicknames
// and Survival style. The previous release can still read the same users.
export function characterStore(db){
 db.exec('CREATE TABLE IF NOT EXISTS character_styles(player TEXT PRIMARY KEY REFERENCES users(id),revision INTEGER NOT NULL,parts TEXT NOT NULL)');
 const get=db.prepare('SELECT revision,parts FROM character_styles WHERE player=?');
 const first=db.prepare('INSERT INTO character_styles(player,revision,parts) VALUES(?,1,?) ON CONFLICT(player) DO NOTHING');
 const change=db.prepare('UPDATE character_styles SET revision=revision+1,parts=? WHERE player=? AND revision=?');
 function read(id){
   const row=get.get(id);
   if(!row)return {};
   const revision=row.revision;
   let look;
   try{look=JSON.parse(row.parts)}catch{}
   return validCharacter(look)?{look,lookRev:revision}:{lookRev:revision}
 }
 function save(id,revision,parts){
   if(!validCharacter(parts)||!Number.isSafeInteger(revision)||revision<0)return null;
   const text=JSON.stringify(parts);
   const result=revision===0?first.run(id,text):change.run(text,id,revision);
   const stored=read(id);
   return {stored,ok:result.changes===1||JSON.stringify(stored.look)===text}
 }
 return {read,save}
}
