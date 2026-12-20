// Surface startup errors instead of leaving a blank scene.
function showError(error){
 console.error(error);
 const box=document.createElement('section');
 box.style.cssText='position:fixed;inset:0;z-index:100;background:#281d24;color:#ffe5bc;display:grid;place-content:center;padding:24px;font:16px system-ui';
 const title=document.createElement('h2');title.textContent='Desert Glow could not start';
 const detail=document.createElement('p');detail.textContent='Check that WebGL is enabled and open the game through npm start. See the browser console for details.';
 const retry=document.createElement('button');retry.textContent='Reload';retry.onclick=()=>location.reload();
 box.append(title,detail,retry);document.body.append(box);
}
import('./game.js').catch(showError);
