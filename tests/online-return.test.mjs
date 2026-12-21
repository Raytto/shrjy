// Exercise the session teardown, including the deferred reset performed
// when the next city starts building behind the mode picker.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const session=read('src/online/session.js');
const finish=session.slice(session.indexOf(' function finish(why)'),session.indexOf('\n',session.indexOf(' function logout()')));
const messages=new Map(read('src/ui/language/games.js').split(/\r?\n/).map(s=>s.split('|')));
const inactive='长时间无操作，已保存进度并离线',away='后台停留过久，已保存进度并离线';
function end({reason,online=true,english=false,quit=false}){
 const noop=()=>{},reset={reset:noop},nodes={};
 const $=id=>nodes[id]??={};
 const tips=$('onToasts');
 tips.replaceChildren=()=>{tips.textContent=''};
 const list={before:node=>{$('sheet').status=node}};
 let rebuild;
 const ctx={
   SchoolSafety:{online(value){assert.equal(value,null)}},$,document:{body:{classList:{remove:noop}},createElement:()=>({setAttribute(k,v){this[k]=v}})},
   socket:null,mesh:null,contacts:reset,receipts:reset,streetChat:reset,streetNames:reset,
   transport:reset,StreetStart:{cover:noop},peers:new Map(),history:[],authId:0,guard:{},
   me:online?{}:null,viewer:null,inArena:false,ZoneNet:{flush:noop},position:noop,send:noop,
   endFitting:noop,leaveLine:noop,resetLife:noop,resetReport:noop,clearFeedback:noop,closeCityView:noop,all:noop,
   UI:{write(node,text){node.textContent=english?messages.get(text):text}},
   notice(text){tips.textContent=text},rebuildLobby(){rebuild=()=>tips.replaceChildren()},
   openMenu(){nodes.sheet={querySelector:q=>q.includes('.modeList')?list:null}}
 };
 $('summon').lastChild={};
 const api=runInNewContext(finish+'\n;({finish,logout})',ctx);
 if(quit)api.logout();else api.finish(reason);
 rebuild?.();
 return {status:$('sheet').status,tips}
}

test('return reasons remain in the mode picker after the street HUD resets',()=>{
 for(const reason of [inactive,away]){
   const {status,tips}=end({reason});
   assert.equal(status?.textContent,reason);
   assert.equal(status.role,'status');
   assert.equal(tips.textContent,'')
 }
});
test('forced exits before and after joining have a localized status, voluntary exits stay quiet',()=>{
 for(const reason of [inactive,away,'后台停留过久，已退出排队','登录等待已超时，请重新进入','该角色已在其他页面登录']){
   const {status}=end({reason,online:!reason.includes('等待')&&!reason.includes('排队'),english:true});
   assert.ok(status?.textContent,reason);assert.doesNotMatch(status.textContent,/[\u4e00-\u9fff]/)
 }
 assert.equal(end({reason:'',online:false}).status,undefined);
 assert.equal(end({quit:true}).status,undefined)
});
