const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const lengthEl = document.getElementById('length');
const bestEl = document.getElementById('best');
const statusEl = document.getElementById('status');
const overlay = document.getElementById('overlay');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');

const N = 20, CELL = canvas.width / N;
let snake, food, direction, nextDirection, score, running = false, paused = false;
let timer = null, best = Number(localStorage.getItem('snake3dBest') || 0);
bestEl.textContent = best;

function reset() {
  snake = [{x:9,y:10},{x:8,y:10},{x:7,y:10}];
  direction = {x:1,y:0}; nextDirection = {x:1,y:0};
  score = 0; placeFood(); updateStats(); draw();
}
function placeFood() {
  do { food = {x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*N)}; }
  while (snake.some(p=>p.x===food.x && p.y===food.y));
}
function updateStats(){scoreEl.textContent=score;lengthEl.textContent=snake.length;bestEl.textContent=best;}
function start() {
  if (!running) reset();
  running=true;paused=false;overlay.classList.add('hidden');
  statusEl.textContent='EN COURS';pauseBtn.disabled=false;pauseBtn.textContent='Ⅱ  PAUSE';
  clearInterval(timer);timer=setInterval(tick,125);
}
function togglePause(){
  if(!running)return;
  paused=!paused;
  if(paused){clearInterval(timer);statusEl.textContent='EN PAUSE';pauseBtn.textContent='▶  REPRENDRE';overlay.classList.remove('hidden');overlay.querySelector('h3').textContent='Pause';overlay.querySelector('p').textContent='Reprends quand tu es prêt.';}
  else{statusEl.textContent='EN COURS';pauseBtn.textContent='Ⅱ  PAUSE';overlay.classList.add('hidden');timer=setInterval(tick,125);}
}
function endGame(){
  running=false;paused=false;clearInterval(timer);statusEl.textContent='PARTIE TERMINÉE';pauseBtn.disabled=true;
  overlay.classList.remove('hidden');overlay.querySelector('h3').textContent='Partie terminée';overlay.querySelector('p').textContent=`Score : ${score} · Appuie sur recommencer.`;
  startBtn.textContent='↻  REJOUER';
}
function setDirection(d){
  const dirs={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
  const v=dirs[d];if(!v || (v.x===-direction.x && v.y===-direction.y))return;
  nextDirection=v;
}
function tick(){
  if(paused||!running)return;
  direction=nextDirection;
  const head={x:snake[0].x+direction.x,y:snake[0].y+direction.y};
  if(head.x<0||head.y<0||head.x>=N||head.y>=N){endGame();return;}
  const eating=head.x===food.x&&head.y===food.y;
  const body=eating?snake:snake.slice(0,-1);
  if(body.some(p=>p.x===head.x&&p.y===head.y)){endGame();return;}
  snake.unshift(head);
  if(eating){score+=10;if(score>best){best=score;localStorage.setItem('snake3dBest',best);}placeFood();}
  else snake.pop();
  updateStats();draw();
}
function roundedRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function drawCell(x,y,color,highlight=true){
  const px=x*CELL,py=y*CELL,p=4;
  ctx.fillStyle='#07141d';roundedRect(px+p,py+p+4,CELL-2*p,CELL-2*p,7);ctx.fill();
  const grad=ctx.createLinearGradient(px,py,px+CELL,py+CELL);grad.addColorStop(0,highlight?'#9bffe0':color);grad.addColorStop(.45,color);grad.addColorStop(1,'#126c62');
  ctx.fillStyle=grad;roundedRect(px+p,py+p,CELL-2*p,CELL-2*p,7);ctx.fill();
  if(highlight){ctx.fillStyle='#ffffff55';roundedRect(px+p+3,py+p+2,CELL-2*p-6,4,2);ctx.fill();}
}
function draw(){
  const g=ctx.createLinearGradient(0,0,canvas.width,canvas.height);g.addColorStop(0,'#173744');g.addColorStop(1,'#0b202b');ctx.fillStyle=g;ctx.fillRect(0,0,720,720);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    ctx.fillStyle=(x+y)%2===0?'#ffffff06':'#00000008';ctx.fillRect(x*CELL,y*CELL,CELL,CELL);
    ctx.strokeStyle='#8debd00b';ctx.strokeRect(x*CELL,y*CELL,CELL,CELL);
  }
  // Food orb with glow and shadow
  const fx=(food.x+.5)*CELL,fy=(food.y+.5)*CELL;
  ctx.save();ctx.shadowColor='#ff647d';ctx.shadowBlur=22;
  const fg=ctx.createRadialGradient(fx-5,fy-6,2,fx,fy,13);fg.addColorStop(0,'#fff3d7');fg.addColorStop(.25,'#ff9b9f');fg.addColorStop(1,'#d92955');
  ctx.fillStyle=fg;ctx.beginPath();ctx.arc(fx,fy,11,0,Math.PI*2);ctx.fill();ctx.restore();
  ctx.strokeStyle='#8dffb5';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(fx+1,fy-10);ctx.quadraticCurveTo(fx+4,fy-18,fx+10,fy-14);ctx.stroke();
  snake.slice().reverse().forEach((p,i,arr)=>drawCell(p.x,p.y,i===arr.length-1?'#6df5bd':'#35c99b',i===arr.length-1));
  const h=snake[0],cx=(h.x+.5)*CELL,cy=(h.y+.5)*CELL;
  ctx.fillStyle='#06231e';
  const eyes=direction.x!==0?[[cx+direction.x*5,cy-5],[cx+direction.x*5,cy+5]]:[[cx-5,cy+direction.y*5],[cx+5,cy+direction.y*5]];
  eyes.forEach(([x,y])=>{ctx.beginPath();ctx.arc(x,y,2.3,0,Math.PI*2);ctx.fill();});
}
startBtn.addEventListener('click',()=>{startBtn.textContent='↻  RECOMMENCER';start();});
pauseBtn.addEventListener('click',togglePause);
document.addEventListener('keydown',e=>{
 const map={ArrowUp:'up',z:'up',Z:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',q:'left',Q:'left',ArrowRight:'right',d:'right',D:'right'};
 if(map[e.key]){e.preventDefault();setDirection(map[e.key]);}
 if(e.key===' '){e.preventDefault();if(running)togglePause();else start();}
});
document.querySelectorAll('[data-dir]').forEach(btn=>{
 btn.addEventListener('pointerdown',e=>{e.preventDefault();setDirection(btn.dataset.dir);});
});
let touchStart=null;
canvas.addEventListener('touchstart',e=>{const t=e.changedTouches[0];touchStart={x:t.clientX,y:t.clientY};},{passive:true});
canvas.addEventListener('touchend',e=>{
 if(!touchStart)return;const t=e.changedTouches[0],dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;
 if(Math.max(Math.abs(dx),Math.abs(dy))>20)setDirection(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
 touchStart=null;
},{passive:true});
reset();

// Installation de l'application (PWA)
const installBtn=document.getElementById('installBtn'),installHelp=document.getElementById('installHelp');
let installPrompt=null;
function showHelp(text){installHelp.textContent=text;installHelp.hidden=false;}
if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone)installBtn.hidden=true;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;installHelp.hidden=true;});
window.addEventListener('appinstalled',()=>{installBtn.hidden=true;showHelp('Jeu installé.');});
installBtn.addEventListener('click',async()=>{
  installBtn.blur();
  if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;return;}
  if(location.protocol==='file:')showHelp("Pour installer le jeu, mets d'abord le dossier en ligne (adresse https).");
  else if(/iphone|ipad|ipod/i.test(navigator.userAgent))showHelp("Dans Safari : Partager, puis « Sur l'écran d'accueil ».");
  else showHelp("Ouvre le menu du navigateur et choisis « Installer » ou « Ajouter à l'écran d'accueil ».");
});
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
