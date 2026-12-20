import {T,world} from './world.js';
import {sound} from './audio.js';
const w=world(),$=id=>document.getElementById(id);
let mode='',phase='menu',difficulty='Rookie',hp=100,enemy=100,wins=0,loss=0,round=0,ammo=6,open=false,manual=false,slot=0;
let aimX=0,aimY=0,tx=0,ty=0,strafe=0,desired=0,recoil=0,flashUntil=0,popUntil=0,shakeUntil=0;
let aiNext=0,aiAmmo=6,aiReload=0,aiX=0,started=0,score=0,net=null,netIndex=0,remoteX=0,poseAt=0;
let timers=[],generation=0,rivalFlash=0,paused=false,dialogKind="",crouch=false,remoteCrouch=false,practiceTime=0,practiceScore=0;
function later(fn,ms){let g=generation,remaining=ms,last=performance.now();function step(){if(g!==generation)return;let now=performance.now();if(!paused||mode==='online')remaining-=now-last;last=now;if(remaining<=0)fn();else timers.push(setTimeout(step,40))}timers.push(setTimeout(step,40))}
function clear(){generation++;timers.forEach(clearTimeout);timers=[]}
function banner(s){$('banner').textContent=s}
function pop(s){$('pop').textContent=s;popUntil=performance.now()+650;$('cross').classList.add('tagged')}
function rack(){ $('ammoCount').textContent=ammo+' / 6';$('rack').replaceChildren(...Array.from({length:6},(_,i)=>{let e=document.createElement('i');e.className='charge'+(i<ammo?' full':'');return e}));w.cells.forEach((c,i)=>{c.visible=i<ammo}); }
function hud(){ $('hp').textContent=hp;
 if(mode==='practice'){
  let left=5-score/100;$('enemyhp').textContent=left+' / 5';$('enemybar').style.width=left*20+'%';
  $('score').textContent='TARGETS DOWN '+(5-left)+' / 5';rack();return;
 }$('enemyhp').textContent=enemy;$('youbar').style.width=hp+'%';$('enemybar').style.width=enemy+'%';$('score').textContent=mode==='practice'?'RANGE SCORE · '+score:'YOU '+wins+' — '+loss+' OPPONENT';rack(); }
function setOpen(v,byKey=false){if(open===v)return;open=v;manual=byKey&&v;slot=ammo%6;sound(v?'open':'close');$('hint').textContent=v?'Click to restore one charge · R to close':'Click to tag · A / D to dodge · Aim down to recharge';}
function toggle(){if(!['active'].includes(phase))return;setOpen(!open,true)}
function showGame(){ $('matchTitle').textContent=mode==='practice'?'PRACTICE RANGE':'BEST OF 5 MATCH';$('rivalLabel').textContent=mode==='practice'?'TARGETS LEFT':'OPPONENT'; $('overlay').hidden=true;$('hud').hidden=false;$('controls').hidden=false;$('cross').hidden=false;w.targets.visible=mode==='practice';w.rival.g.visible=mode!=='practice';w.rival.g.rotation.z=0; }
function resetRound(){hp=enemy=100;ammo=6;open=manual=false;slot=0;aiAmmo=6;aiReload=0;aiX=0;remoteX=0;strafe=desired=0;w.rival.g.rotation.z=0;hud()}
function start(m){closeDialog();paused=false;crouch=false;clear();mode=m;phase='active';wins=loss=round=score=0;aimX=aimY=tx=ty=0;resetRound();showGame();if(m==='practice'){w.resetTargets();banner('FIVE TARGETS');later(()=>banner(''),700);return}if(m==='ai')beginRound()}
function beginRound(){round++;resetRound();phase='hold';banner('HOLD STEADY…');later(()=>{phase='active';started=performance.now();aiNext=started+({Rookie:1150,Gunslinger:750,Legend:430}[difficulty]);banner('DRAW!');sound('draw');later(()=>banner(''),750)},1600+Math.random()*1000)}
function result(win,over){phase='result';banner(win?'ROUND WON':'ROUND LOST');w.rival.g.rotation.z=win?1.1:0;hud();later(()=>{if(over){end()}else if(mode==='ai')beginRound()},1900)}
function end(){phase='end';playingRelease();banner('');dialog('end',wins>loss?'VICTORY':wins<loss?'DEFEAT':'DRAW','<p>YOU '+wins+' — '+loss+' OPPONENT</p>',mode==='online'?[['MAIN MENU',menu]]:[['REMATCH',()=>{start(mode);capture()}],['MAIN MENU',menu]])}
function button(s,fn){let b=document.createElement('button');b.textContent=s;b.onclick=fn;$('sub').append(b);return b}
function disconnect(){if(net){if(net.readyState===1)net.send(JSON.stringify({type:'leave'}));net.close();net=null}}
function menu(){playingRelease();closeDialog();paused=false;crouch=remoteCrouch=false;clear();disconnect();mode='';phase='menu';open=manual=false;banner('');$('overlay').hidden=false;$('menu').hidden=false;$('sub').replaceChildren();$('hud').hidden=$('controls').hidden=$('cross').hidden=true;w.targets.visible=false;w.rival.g.visible=true;w.rival.g.rotation.z=0;tx=ty=aimX=aimY=0}
function submenu(){ $('sub').replaceChildren() }
document.querySelector('[data-mode]').onclick=()=>{disconnect();start('practice')};
$('ai').onclick=()=>{submenu();for(let d of ['Rookie','Gunslinger','Legend'])button(d,()=>{difficulty=d;disconnect();start('ai')});button('BACK',submenu)};
function send(o){if(net?.readyState===1)net.send(JSON.stringify(o))}
function connect(action){
 if(net?.readyState===1){send(action);return}
 if(net?.readyState===0)return;
 let socket=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host);net=socket;
 socket.onopen=()=>{if(net===socket)send(action)};
 socket.onmessage=e=>{if(net!==socket)return;let m=JSON.parse(e.data);
 if(m.type==='waiting'||m.type==='code'){dialog('waiting','WAITING FOR RIVAL',m.type==='code'?'Room code <b>'+m.code+'</b>':'Searching for a rival…',[['CANCEL',()=>{disconnect();onlineDialog()}]])}
 if(m.type==='error'){dialog('error','ROOM UNAVAILABLE','<p>Check the room code.</p>',[['BACK',onlineDialog]])}
 if(m.type==='start'){netIndex=m.index;start('online');capturePrompt()}
 if(m.type==='round'){resetRound();wins=m.wins[netIndex];loss=m.wins[1-netIndex];round=m.round;phase='hold';banner('HOLD STEADY…');hud()}
 if(m.type==='draw'){phase='active';sound('draw');banner('DRAW!');later(()=>banner(''),750)}
 if(m.type==='pose'){remoteX=m.x;remoteCrouch=!!m.crouch}
 if(m.type==='hp'){if(m.from!==netIndex)rivalFlash=performance.now()+110;hp=m.hp[netIndex];enemy=m.hp[1-netIndex];hud();if(m.from!==netIndex){sound('hit');shakeUntil=performance.now()+180}else{pop(m.part.toUpperCase()+' TAG');sound(m.part==='head'?'head':'hit')}}
 if(m.type==='result'){wins=m.wins[netIndex];loss=m.wins[1-netIndex];result(m.winner===netIndex,m.over)}
 if(m.type==='left'){clear();phase='result';banner('RIVAL LEFT');later(()=>{menu()},1800)}
 };
 socket.onclose=()=>{if(net===socket){net=null;if(mode==='online'){clear();banner('CONNECTION CLOSED');later(menu,1800)}else if(!mode){dialog('error','CONNECTION CLOSED','<p>Unable to connect.</p>',[['BACK',onlineDialog]])}}};
 socket.onerror=()=>{};
}
let dialAnimation;
function spinDial(){
 const dial=$('chargeDial');
 dialAnimation?.cancel();
 dialAnimation=dial.animate([
  {transform:'rotate(0deg) scale(1)',filter:'brightness(1)'},
  {transform:'rotate(35deg) scale(1.04)',filter:'brightness(1.7)',offset:.65},
  {transform:'rotate(60deg) scale(1)',filter:'brightness(1)'}
 ],{duration:260,easing:'ease-out'});
}
function fire(){
 if(phase!=='active'||paused)return;
 if(open){if(ammo<6){ammo++;slot=ammo%6;sound('load');spinDial();rack()}else sound('empty');return}
 if(!ammo){sound('empty');pop('RECHARGE');return}
 ammo--;rack();w.pulse(performance.now());sound('pulse');recoil=1;flashUntil=performance.now()+85;
 w.camera.updateMatrixWorld();w.scene.updateMatrixWorld(true);
 let hit=w.cast(mode==='practice');if(!hit)return;
 if(mode==='practice'){
  if(!w.knockTarget(hit.targetId,performance.now()))return;
  score+=100;pop('+100');sound('hit');hud();
  if(score>=500){phase='end';later(()=>{playingRelease();banner('');dialog('end','VICTORY','<p>All five targets down · 500 points</p>',[['REPLAY',()=>{start('practice');capture()}],['MAIN MENU',menu]])},450)}
  return;
 }
 let part=hit.part,dmg={head:50,body:25,legs:16}[part];
 if(mode==='online'){send({type:'tag',part});return}
 enemy=Math.max(0,enemy-dmg);pop(part.toUpperCase()+' −'+dmg);sound(part==='head'?'head':'hit');hud();
 if(!enemy){wins++;result(true,wins>=3||round>=5)}
}
function dodge(dir){if(phase==='active')desired=Math.max(-2.3,Math.min(2.3,desired+dir*1.05))}
function dialog(kind,title,body,actions){
 dialogKind=kind;$('dialogTitle').textContent=title;$('dialogText').innerHTML=body;
 $('dialogActions').replaceChildren(...actions.map(([label,fn])=>{let b=document.createElement('button');b.textContent=label;b.onclick=fn;return b}));
 $('dialog').hidden=false;
}
function closeDialog(){dialogKind='';$('dialog').hidden=true}
function playingRelease(){document.body.classList.remove('playing');if(document.pointerLockElement)document.exitPointerLock()}
function capture(){
 closeDialog();paused=false;
 try{let p=w.renderer.domElement.requestPointerLock();p?.catch(()=>capturePrompt())}catch{capturePrompt()}
 if(!document.fullscreenElement&&document.documentElement.requestFullscreen){try{document.documentElement.requestFullscreen().catch(()=>{})}catch{}}
}
function capturePrompt(){if(mode)dialog('capture','READY TO PLAY','<p>Click to capture the mouse.</p>',[['CAPTURE MOUSE',capture],['MAIN MENU',menu]])}
function pause(){
 if(!mode||paused)return;paused=true;playingRelease();
 dialog('pause','PAUSED',mode==='online'?'<p>Online matches continue while paused.</p>':'<p>Your game is paused.</p>',[['CONTINUE',capture],['MAIN MENU',menu]]);
}
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===w.renderer.domElement){document.body.classList.add('playing');if(dialogKind==='capture')closeDialog()}
 else{document.body.classList.remove('playing');if(mode&&!paused&&!dialogKind&&phase!=='end')pause()}
});
document.addEventListener('pointerlockerror',()=>{if(mode&&!paused&&!dialogKind)capturePrompt()});
function guide(name,fn){
 dialog('guide',name+' CONTROLS','<ul><li>Mouse: aim. Click: shoot.</li><li>Move Mouse down and up or R: open and close cartridge.</li><li>Click to fill one bullet at a time.</li><li>A / D: dodge. Hold C: crouch.</li><li>V: center. Esc: pause.</li>'+(name==='PRACTICE'?'<li>Drop all 5 targets to win. Two move sideways.</li>':'<li>Best of 5. First to 3 wins.</li>')+'</ul>',[['CONTINUE',()=>{closeDialog();fn()}],['BACK',closeDialog]]);
}
function enter(m){start(m);capture()}
document.querySelector('[data-mode]').onclick=()=>guide('PRACTICE',()=>enter('practice'));
$('ai').onclick=()=>guide('VS COMPUTER',()=>{
 dialog('difficulty','SELECT DIFFICULTY','<p>Choose your rival.</p>',[['ROOKIE',()=>{difficulty='Rookie';enter('ai')}],['GUNSLINGER',()=>{difficulty='Gunslinger';enter('ai')}],['LEGEND',()=>{difficulty='Legend';enter('ai')}],['BACK',closeDialog]]);
});
$('online').onclick=()=>guide('MULTIPLAYER',onlineDialog);
function onlineDialog(){
 dialog('online','ONLINE MULTIPLAYER','<p>Find a rival or share a private room.</p>',[['QUICK MATCH',()=>connect({type:'quick'})],['JOIN / CREATE CODE',roomDialog],['BACK',closeDialog]]);
}
function roomDialog(){
 dialog('room','PRIVATE ROOM','<input id="roomCode" placeholder="Room code" maxlength="6">', [['CREATE ROOM',()=>connect({type:'create'})],['JOIN ROOM',()=>connect({type:'join',code:$('roomCode').value.trim()})],['BACK',onlineDialog]]);
}
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&mode&&!dialogKind){pause();return}
 if(!mode||paused||dialogKind)return;
 let k=e.key.toLowerCase();
 if(k==='c'){crouch=true;return}if(e.repeat)return;
 if(k==='r')toggle();if(k==='a'||k==='arrowleft')dodge(-1);if(k==='d'||k==='arrowright')dodge(1);
 if(k==='v'){tx=ty=aimX=aimY=0}
});
addEventListener('keyup',e=>{if(e.key.toLowerCase()==='c')crouch=false});
addEventListener('blur',()=>{crouch=false;if(mode&&!paused&&!dialogKind&&phase!=='end')pause()});
addEventListener('mousemove',e=>{
 if(!mode||paused||document.pointerLockElement!==w.renderer.domElement)return;
 tx=Math.max(-1.3,Math.min(1.3,tx+e.movementX*.0025));ty=Math.max(-.85,Math.min(.85,ty+e.movementY*.0025));
 if(phase==='active'){
  if(ty>.70&&!open)setOpen(true);
  else if(ty<.55&&open)setOpen(false);
 }
});
w.renderer.domElement.addEventListener('pointerdown',e=>{if(e.button===0&&!paused&&document.pointerLockElement===w.renderer.domElement)fire()});
w.renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
let last=performance.now();
function frame(now){
 let dt=Math.min(.05,(now-last)/1000);last=now;let k=1-Math.exp(-12*dt);
 if(mode==='practice'&&!paused)w.updateTargets(now);
 aimX+=(tx-aimX)*k;aimY+=(ty-aimY)*k;strafe+=(desired-strafe)*k;recoil*=Math.exp(-9*dt);
 w.camera.position.set(strafe,crouch?1.05:1.65,8);w.camera.rotation.order='YXZ';w.camera.rotation.y=-aimX;w.camera.rotation.x=-aimY+recoil*.08;
 w.charm.position.y=-.37-recoil*.025;w.charm.rotation.z=open?-.65:0;w.charm.position.x=open?.34:.46;
 $('chargeDial').hidden=!open||paused||!mode;
 [...$('chargeDial').children].forEach((el,i)=>el.classList.toggle('filled',i<ammo));
 w.wheel.rotation.y+=(slot*Math.PI/3-w.wheel.rotation.y)*k;w.flash.visible=now<flashUntil;
 if(now>popUntil){$('pop').textContent='';$('cross').classList.remove('tagged')}
 if(mode==='ai'&&phase==='active'&&!paused){
  aiX=Math.sin((now-started)*(.0015+({Rookie:0,Gunslinger:.0006,Legend:.0012}[difficulty])))*2.6;
  if(now>=aiNext){if(!aiAmmo){aiAmmo=6;aiReload=now+1700;aiNext=aiReload}
   else{aiAmmo--;rivalFlash=now+110;sound('pulse');let chance={Rookie:.27,Gunslinger:.48,Legend:.72}[difficulty];if(Math.random()<chance*(crouch?.55:1)*(Math.abs(desired-strafe)<.12?1:.5)){hp=Math.max(0,hp-16);sound('hit');shakeUntil=now+180;hud();if(!hp){loss++;result(false,loss>=3||round>=5)}}aiNext=now+({Rookie:1050,Gunslinger:730,Legend:490}[difficulty])}
  }
 }
 if(mode==='online'&&phase==='active'&&now>poseAt){send({type:'pose',x:strafe,crouch});poseAt=now+80}
 let rivalCrouch=mode==='ai'&&phase==='active'&&aiReload>now;
 w.rival.g.scale.y=(rivalCrouch||(mode==='online'&&remoteCrouch))?.68:1;
 w.rivalGlow.visible=now<rivalFlash;
 w.rival.g.position.x=mode==='online'?remoteX:aiX;w.rival.g.position.z=-7;
 w.effects(now);w.renderer.render(w.scene,w.camera);requestAnimationFrame(frame)
}
menu();requestAnimationFrame(frame);
