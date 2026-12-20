import * as T from '/vendor/three.module.js';
export {T};
export function world(){
 const scene=new T.Scene();scene.background=new T.Color(0xf2b780);scene.fog=new T.FogExp2(0xf2b780,.019);
 const camera=new T.PerspectiveCamera(65,innerWidth/innerHeight,.05,150);camera.position.set(0,1.65,8);
 const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=T.SRGBColorSpace;document.querySelector('#scene').append(renderer.domElement);
 scene.add(new T.HemisphereLight(0xffe0b4,0xb17b87,2.1));let sun=new T.DirectionalLight(0xffe1ad,2.4);sun.position.set(-8,14,5);scene.add(sun);
 let seed=17;function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}
 function mesh(geo,c,x,y,z,parent=scene){let m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,flatShading:true}));m.position.set(x,y,z);parent.add(m);return m}
 function box(c,x,y,z,a,b,d,p=scene){return mesh(new T.BoxGeometry(a,b,d),c,x,y,z,p)}
 function cone(c,x,y,z,a,b,h,n,p=scene){return mesh(new T.CylinderGeometry(a,b,h,n),c,x,y,z,p)}
 const wood=0x925337,dark=0x57382c,trim=0xca8953;
 box(0xc7834e,0,-.2,-10,150,.3,130);
 box(0xd99a61,0,-.025,-12,13,.05,65);
 for(let side of [-1,1]){
  for(let i=0;i<55;i++)box(i%3?wood:trim,side*7,.12,13-i*.75,3,.23,.69);
  for(let j=0;j<5;j++){
   let z=7-j*8,x=side*11,h=3+rnd()*2;
   box(j%2?0xa75437:0xb56d42,x,h/2,z,5,h,6.8);
   box(dark,x,h+.08,z,5.5,.23,7.2);
   box(j%2?wood:trim,side*8.35,h*.7,z,.35,h*.8,6.8);
   box(dark,side*8.1,1.3,z,.12,2.4,1.5);
   for(let k of [-2.4,2.4]){
    box(dark,side*8.08,2.25,z+k,.15,1.15,1.1);
    box(0xe0aa65,side*7.98,2.25,z+k,.08,.07,1.1);
    box(trim,side*7.1,1.55,z+k,.14,2.8,.14);
   }
   box(dark,side*7.6,2.95,z,2,.14,6.8);
  }
  for(let j=0;j<28;j++){
   let x=side*(15+rnd()*22),z=15-rnd()*65;
   if(j%2){cone(0x52734b,x,1,z,.18,.3,2.3,6);let arm=cone(0x52734b,x+.38,1.25,z,.13,.15,.85,6);arm.rotation.z=-.5}
   else mesh(new T.DodecahedronGeometry(1+rnd()*2),0xa35f46,x,0,z).scale.y=.65;
  }
  for(let j=0;j<8;j++){let z=10-j*5.5;cone(dark,side*6.3,.48,z,.37,.43,.9,9);cone(trim,side*6.3,.7,z,.4,.4,.09,9)}
 }
 for(let j=0;j<22;j++){let x=(rnd()-.5)*100;let m=mesh(new T.DodecahedronGeometry(5+rnd()*10),0xb26447,x,0,-53-rnd()*18);m.scale.y=.5+rnd()}
 box(wood,0,2,-29,13,4,2);box(dark,0,4.1,-29,14,.3,3);
 function cowboy(){
  let g=new T.Group();scene.add(g);
  let body=cone(0x386572,0,1.13,0,.25,.32,.63,7,g);
  cone(0x9d4735,0,1.44,0,.19,.25,.15,7,g);
  mesh(new T.SphereGeometry(.23,8,6),0xc98b5e,0,1.69,0,g);
  cone(dark,0,1.88,0,.39,.39,.07,9,g);cone(wood,0,2,0,.22,.26,.23,8,g);
  for(let s of [-1,1]){
   cone(0x54404a,s*.15,.53,0,.12,.1,.65,6,g);
   box(dark,s*.15,.16,.07,.22,.24,.4,g);
   let arm=cone(0x386572,s*.34,1.12,0,.11,.09,.57,6,g);arm.rotation.z=s*.18;
   mesh(new T.SphereGeometry(.1,6,5),0xc98b5e,s*.4,.82,0,g);
  }
  let hits=[];
  for(let [part,y,h] of [['head',1.76,.48],['body',1.18,.68],['legs',.48,.73]]){
   let m=box(0xffffff,0,y,.03,.72,h,.43,g);m.material=new T.MeshBasicMaterial({visible:false});m.userData.part=part;hits.push(m)
  }
  return {g,hits};
 }
 let rival=cowboy();rival.g.position.z=-7;
 const labelCanvas=document.createElement('canvas');labelCanvas.width=256;labelCanvas.height=64;
 const lc=labelCanvas.getContext('2d');lc.fillStyle='#42272b';lc.fillRect(0,0,256,64);lc.strokeStyle='#e7bb80';lc.lineWidth=5;lc.strokeRect(3,3,250,58);lc.font='bold 30px Georgia';lc.textAlign='center';lc.textBaseline='middle';lc.fillStyle='#ffe1aa';lc.fillText('OPPONENT',128,33);
 let rivalGlow=mesh(new T.IcosahedronGeometry(.13),0xffdd87,.4,1.15,.2,rival.g);rivalGlow.material.emissive.setHex(0xffa022);rivalGlow.visible=false;
 let label=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(labelCanvas),depthTest:false}));label.position.set(0,2.45,0);label.scale.set(1.35,.34,1);rival.g.add(label);
 let targets=new T.Group();scene.add(targets);
 let targetHits=[],plates=[];
 for(let j=0;j<5;j++){
  let x=(j-2)*2.15,z=-5-Math.abs(j-2)*1.5,low=j===1||j===3;
  let carrier=new T.Group();targets.add(carrier);carrier.position.set(x,0,z);
  box(dark,0,.08,0,1,.16,.65,carrier);
  let hinge=new T.Group();carrier.add(hinge);
  let y=low?.75:1.55;
  box(wood,0,y/2,0,.13,y,.13,hinge);
  for(let [r,c,off] of [[.48,wood,0],[.38,0xf4d9a1,.04],[.25,0xaf4735,.08],[.11,0xffcf6e,.12]]){
   let m=cone(c,0,y,off,r,r,.07,20,hinge);m.rotation.x=Math.PI/2;
   m.userData.targetId=j;targetHits.push(m);
  }
  plates.push({carrier,hinge,x,down:false,hitAt:0,moving:j===0||j===3});
 }
 function resetTargets(){
  plates.forEach(p=>{p.down=false;p.hitAt=0;p.hinge.rotation.x=0;p.carrier.position.x=p.x});
 }
 function knockTarget(id,now){
  let p=plates[id];if(!p||p.down)return false;p.down=true;p.hitAt=now;return true;
 }
 function updateTargets(now){
  plates.forEach((p,i)=>{
   if(p.moving&&!p.down)p.carrier.position.x=p.x+Math.sin(now*.0017+i)*.65;
   if(p.down)p.hinge.rotation.x=-Math.min(1,(now-p.hitAt)/350)*Math.PI*.48;
  });
 }
 // Decorative low-poly light-tag prop.
 let charm=new T.Group();camera.add(charm);scene.add(camera);charm.position.set(.46,-.37,-.85);
 function prop(geo,color,x,y,z,parent=charm,glow=0){
  let m=mesh(geo,color,x,y,z,parent);m.material.emissive.setHex(glow);return m;
 }
 let body=prop(new T.CylinderGeometry(.078,.105,.34,6),0x397d80,0,0,-.015);
 body.rotation.x=Math.PI/2;
 body.scale.z=.78;
 let grip=prop(new T.BoxGeometry(.085,.17,.09),0x855039,.005,-.105,.09);
 grip.rotation.x=-.25;
 let heel=prop(new T.BoxGeometry(.10,.032,.11),0xb58249,.005,-.19,.11);
 let top=prop(new T.BoxGeometry(.045,.025,.23),0xc99248,0,.073,-.015);
 for(let i=0;i<3;i++){
  let ring=prop(new T.TorusGeometry(.067+i*.006,.012,5,8),i===1?0xc99248:0xb6a28c,0,0,-.18-i*.028);
 }
 prop(new T.CircleGeometry(.058,8),0xffd47b,0,0,-.255,charm,0xa7540d).rotation.y=Math.PI;
 let wheel=new T.Group();charm.add(wheel);wheel.position.set(.082,0,.015);
 let dial=prop(new T.TorusGeometry(.044,.008,5,10),0xc4a171,0,0,0,wheel);
 dial.rotation.y=Math.PI/2;
 let cells=[];
 for(let j=0;j<6;j++){
  let a=j*Math.PI/3,m=prop(new T.OctahedronGeometry(.013),0xffc65e,.004,Math.cos(a)*.032,Math.sin(a)*.032,wheel,0x754414);
  cells.push(m);
 }
 let flash=mesh(new T.IcosahedronGeometry(.09),0xffe59b,0,.17,0,charm);flash.material.emissive.setHex(0xffaa33);flash.visible=false;
 let ray=new T.Raycaster();
 function cast(practice){ray.setFromCamera(new T.Vector2(0,0),camera);let hit=ray.intersectObjects(practice?targetHits.filter(m=>!plates[m.userData.targetId].down):rival.hits,false)[0];return hit?.object.userData}
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}addEventListener('resize',resize);
 let beams=[];
 function pulse(now){
  camera.updateMatrixWorld(true);
  let from=charm.localToWorld(new T.Vector3(0,0,-.26)),to=camera.localToWorld(new T.Vector3(0,0,-32));
  let d=to.clone().sub(from),g=new T.Group();scene.add(g);
  for(let [r,c,alpha] of [[.018,0xfff4c7,1],[.065,0xffb447,.48]]){
   let m=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),8),new T.MeshBasicMaterial({color:c,transparent:true,opacity:alpha,depthWrite:false}));
   m.position.copy(from).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());g.add(m);
  }
  beams.push({g,until:now+100});
 }
 function effects(now){for(let i=beams.length-1;i>=0;i--){let b=beams[i];if(now>b.until){scene.remove(b.g);b.g.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});beams.splice(i,1)}}}
 return {scene,camera,renderer,rival,targets,charm,wheel,cells,flash,rivalGlow,cast,pulse,effects,resetTargets,knockTarget,updateTargets};
}
