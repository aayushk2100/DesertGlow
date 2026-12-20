import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { WebSocketServer, WebSocket } from 'ws';
const root=path.dirname(fileURLToPath(import.meta.url));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
  let url;
  try { url=decodeURIComponent(new URL(req.url,'http://localhost').pathname); } catch {res.writeHead(400).end();return}
  let file=url.startsWith('/vendor/') ? path.join(root,'node_modules/three/build',url.slice(8)) : path.join(root,'public',url==='/'?'index.html':url);
  const base=url.startsWith('/vendor/')?path.join(root,'node_modules/three/build'):path.join(root,'public');
  if(!file.startsWith(base+path.sep)){res.writeHead(403).end();return}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end('Not found');return}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(data)});
});
const wss=new WebSocketServer({server,maxPayload:2048});
let queue=null;
const rooms=new Map();
const send=(s,obj)=>{if(s?.readyState===WebSocket.OPEN)s.send(JSON.stringify(obj))};
function leave(s){
 if(queue===s)queue=null;
 const r=s.room;if(!r)return;
 rooms.delete(r.code);for(const p of r.players){p.room=null;if(p!==s)send(p,{type:'left'})}
}
function begin(r){
 r.hp=[100,100];r.wins=[0,0];r.round=0;r.active=false;r.players.forEach((p,i)=>{p.room=r;p.index=i;send(p,{type:'start',index:i})});next(r);
}
function next(r){
 if(!rooms.has(r.code))return;
 r.round++;r.hp=[100,100];r.active=false;
 r.players.forEach(p=>send(p,{type:'round',wins:r.wins,round:r.round}));
 setTimeout(()=>{if(!rooms.has(r.code))return;r.active=true;r.drawAt=Date.now();r.players.forEach(p=>send(p,{type:'draw'}))},1800);
}
function finish(r,winner){
 r.active=false;r.wins[winner]++;
 const over=r.wins[winner]>=3||r.round>=5;
 r.players.forEach(p=>send(p,{type:'result',wins:r.wins,winner,over}));
 if(over){rooms.delete(r.code);r.players.forEach(p=>p.room=null)}
 else setTimeout(()=>next(r),2200);
}
function make(players){let code;do{code=randomBytes(3).toString('hex').toUpperCase()}while(rooms.has(code));let r={code,players};rooms.set(code,r);players.forEach(p=>p.room=r);return r}
wss.on('connection',s=>{
 s.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}
 if(m.type==='leave'){leave(s);return}
 if(!s.room&&m.type==='quick'){
  if(queue&&queue!==s&&queue.readyState===WebSocket.OPEN){let p=queue;queue=null;begin(make([p,s]))}
  else{queue=s;send(s,{type:'waiting'})}return
 }
 if(!s.room&&m.type==='create'){if(queue===s)queue=null;let r=make([s]);send(s,{type:'code',code:r.code});return}
 if(!s.room&&m.type==='join'){
  let r=rooms.get(String(m.code).toUpperCase());if(!r||r.players.length!==1){send(s,{type:'error',message:'Room unavailable'});return}
  if(queue===s)queue=null;r.players.push(s);begin(r);return
 }
 const r=s.room;if(!r?.active)return;
 if(m.type==='pose'){if(Number.isFinite(m.x))send(r.players[1-s.index],{type:'pose',x:Math.max(-4,Math.min(4,m.x)),crouch:!!m.crouch});return}
 if(m.type==='tag'&&['head','body','legs'].includes(m.part)){
  const now=Date.now();if(now-(s.lastTag||0)<250)return;s.lastTag=now;
  const i=1-s.index;let dmg={head:50,body:25,legs:16}[m.part];r.hp[i]=Math.max(0,r.hp[i]-dmg);
  r.players.forEach(p=>send(p,{type:'hp',hp:r.hp,part:m.part,from:s.index}));
  if(!r.hp[i])finish(r,s.index);
 }
 });
 s.on('close',()=>leave(s));
});
server.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('Desert Glow listening on http://localhost:'+(process.env.PORT||3000)));
