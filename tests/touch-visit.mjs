// A phone-shaped client of the isolated local site. This sets the platform
// signals before loading and leaves both the renderer and the game intact.
export function touchVisit({srv,auth,until,at,click,wait},index,keepPhone=false){
 const bootstrap=()=>{
   for(const [key,value] of Object.entries({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1',
     platform:'iPhone',maxTouchPoints:5,userAgentData:undefined}))Object.defineProperty(navigator,key,{value,configurable:true});
   const native=window.matchMedia.bind(window);
   window.matchMedia=q=>{
     const result=native(q);
     if(q==='(pointer:coarse)')Object.defineProperty(result,'matches',{value:true});
     return result
   }
 };
 const [serve]=srv.http.listeners('request');
 srv.http.removeListener('request',serve);
 srv.http.on('request',(req,res)=>{
   if(req.url.split('?')[0]==='/'){
     const head=res.writeHead.bind(res),end=res.end.bind(res);
     res.writeHead=(status,headers)=>{
       const fields={...headers};delete fields['Content-Length'];delete fields['content-length'];
       return head(status,fields)
     };
     res.end=body=>end(String(body).replace(/<head[^>]*>/i,m=>m+'<script>('+String(bootstrap)+')()</script>'))
   }
   return serve(req,res)
 });
 return auth(index,true,{keepPhone})
}
