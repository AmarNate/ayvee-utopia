import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';
const {chromium}=createRequire(process.env.AVPLAYWRIGHT||import.meta.url)('playwright');
export async function stage(w,h){
 const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];const f=u==='/'?new URL('stage.html',import.meta.url).pathname:new URL('../../preview'+u,import.meta.url).pathname;if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':'text/html','Cache-Control':'no-store'});r.end(fs.readFileSync(f))});
 await new Promise(o=>srv.listen(0,'127.0.0.1',o));
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()!=='log')console.log(m.type(),m.text())});
 await p.goto('http://127.0.0.1:'+srv.address().port+'/');
 const why=await p.evaluate(()=>cardStands('tyde')?'':CARD.why||'not ready');if(why)console.log('NOT AWAKE',why);
 return {p,end:async()=>{await b.close();srv.close()}};
}
export async function grab(p,f){const d=await p.evaluate(()=>c.toDataURL('image/jpeg',0.93));fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'))}
