import {key,parseList,asList,draw,encode,decode} from './draw.js?v=3';
const $=id=>document.getElementById(id);
const body=document.body;
let names=[],pairs=[],group,scene,context,timeout;
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
let sound=false, villageScene, loading;
function pressed(id,active) { $(id).setAttribute('aria-pressed',String(active)); }

function positionLights(){
  const {clientWidth:w,clientHeight:h}=$('art');
  const width=Math.max(w,1.5*h), height=width/1.5;
  const village=body.classList.contains('village');
  function place(id,x,y){
    $(id).style.left=(w-width)*(innerWidth<=860?.52:.58)+width*x+'px';
    $(id).style.top=(h-height)*.1+height*y+'px';
  }
  if(village){
    $('starlight').style.left='48.5%';
    $('starlight').style.top='13.5%';
    return;
  }
  place('starlight',.293,.093);
  place('lantern',.666,.277);
}
function style(village) {
  body.classList.toggle('village',village);
  pressed('wood',!village);
  pressed('village',village);
  positionLights();
  villageScene?.mode(village,paused);
  if(village && !loading){
    loading=import('./village.js').then(({buildVillage})=>{
      villageScene=buildVillage($('mountains'),paused);
      villageScene.mode(body.classList.contains('village'),paused);
    }).catch(()=>{
      style(false);loading=null;
      $('error').textContent='Das Alpendorf konnte nicht geladen werden. Bitte versuche es noch einmal.';
    });
  }
}
try{style(localStorage.getItem('wichteln.art')==='village')}catch{style(false)}
for(const id of ['wood','village']) $(id).onclick=()=>{
  style(id==='village');
  try{localStorage.setItem('wichteln.art',id)}catch{}
};
new ResizeObserver(positionLights).observe($('art'));
function motion(){
  pressed('motion',paused);
  body.classList.toggle('paused',paused);
  $('motion').title=paused?'Animation abspielen':'Animation pausieren';
  $('motion').setAttribute('aria-label',$('motion').title);
  scene?.pause(paused);
  villageScene?.mode(body.classList.contains('village'),paused);
}
motion();
$('motion').onclick=()=>{paused=!paused;motion()};
if (!$('snow').getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})) scene=canvasWinter();
else import('./snow.js?v=4').then(({winter})=>{
  scene=winter($('snow'),paused);
}).catch(()=>{scene=canvasWinter()});

function chime(){
  if(!sound) return;
  try{
    context??=new AudioContext();
    context.resume();
    [784,988,1175,1568].forEach((freq,i)=>{
      const start=context.currentTime+.17*i;
      const osc=context.createOscillator(),gain=context.createGain();
      osc.frequency.value=freq;
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(.043,start+.015);
      gain.gain.exponentialRampToValueAtTime(.0001,start+1.6);
      osc.connect(gain).connect(context.destination);
      osc.start(start);osc.stop(start+1.7);
    });
  }catch{}
}
$('sound').onclick=()=>{
  sound=!sound;pressed('sound',sound);
  if(sound) chime(); else context?.suspend();
};
function resetMessages(){$('error').textContent=$('status').textContent=''}
function show(id,focus=true){
  clearTimeout(timeout);
  body.classList.remove('busy');
  if(body.classList.contains('picture'))picture(false);
  $('content').inert=false;
  resetMessages();
  for(const section of document.querySelectorAll('section')) section.hidden=section.id!==id;
  body.dataset.page=id;
  if(id!=='result') $('receiver').textContent='';
  if(id==='home' && location.hash) history.replaceState(null,'',location.pathname);
  if(focus){
    const target=$(id).querySelector('h1,h2');
    target.tabIndex=-1;
    target.focus({preventScroll:true});
    target.style.outline='none';
    window.scrollTo(0,0);
  }
}
function route(){
  $('person').value='';
  $('backLink').hidden=true;
  if(!location.hash) return show('home',false);
  try{
    group=decode(location.hash);
    show('open',false);
  }catch{show('invalid',false)}
}
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',()=>{
  if(body.dataset.page==='result'||body.classList.contains('busy')) show('open',false);
});
route();
$('brand').onclick=()=>show('home');
$('start').onclick=()=>show('people');
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));
for(const [id,title] of [['help','So funktioniert’s'],['privacy','Datenschutz']]){
  $(id).onclick=()=>{
    $('guide').hidden=id!=='help';$('data').hidden=id!=='privacy';
    $('heading').textContent=title;
    $('details').showModal();
  };
}
$('namesForm').onsubmit=e=>{
  e.preventDefault();
  try {
    ({names,pairs}=parseList($('names').value));
  } catch(err) {
    $('error').textContent=err.message;
    return;
  }
  for(const id of ['first','second']){
    $(id).replaceChildren(...names.map((name,i)=>new Option(name,String(i))));
  }
  $('second').selectedIndex=1;
  $('count').textContent=names.length+' Personen';
  renderPairs();
  show('rules');
};
function syncPairs(){
  $('names').value=asList(names,pairs);
  renderPairs();
}
function renderPairs(){
  resetMessages();
  $('count').textContent=names.length+' Personen · '+pairs.length+(pairs.length===1?' Ausschluss':' Ausschlüsse');
  $('pairs').replaceChildren(...pairs.map(([a,b],i)=>{
    const chip=document.createElement('button');
    chip.textContent=names[a]+' ↔ '+names[b]+'  ×';
    chip.setAttribute('aria-label','Ausschluss für '+names[a]+' und '+names[b]+' entfernen');
    chip.onclick=()=>{pairs.splice(i,1);syncPairs()};
    return chip;
  }));
}
$('pairForm').onsubmit=e=>{
  e.preventDefault();
  const a=+$('first').value,b=+$('second').value;
  if(a===b) return $('error').textContent='Niemand zieht sich selbst. Wähle zwei verschiedene Namen.';
  if(pairs.some(pair=>pair.includes(a)&&pair.includes(b))) return $('error').textContent='Dieses Paar ist bereits ausgeschlossen.';
  pairs.push([a,b]);syncPairs();
  $('pairs').scrollTop=$('pairs').scrollHeight;
};
$('draw').onclick=()=>{
  const order=draw(names.length,pairs);
  if(!order) return $('error').textContent='So geht die Ziehung nicht auf. Entferne einen Ausschluss oder füge Personen hinzu.';
  const hash=encode(names,order);
  $('url').value=location.origin+location.pathname+hash;
  group=decode(hash);
  $('send').hidden=!navigator.share;
  show('share');
};
$('url').onclick=()=>$('url').select();
$('copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('url').value);
    $('status').textContent='Der Link ist kopiert.';
  }catch{
    $('url').select();
    $('status').textContent='Kopiere den markierten Link.';
  }
};
$('send').onclick=async()=>{
  try{await navigator.share({title:'Christkindlziehen',url:$('url').value})}
  catch(err){if(err.name!=='AbortError') $('error').textContent='Bitte kopiere den Link zum Teilen.'}
};
$('own').onclick=()=>{
  $('person').value='';$('backLink').hidden=false;show('open');
};
$('backLink').onclick=()=>show('share');
$('letterForm').onsubmit=e=>{
  e.preventDefault();
  const i=group.names.findIndex(name=>key(name)===key($('person').value));
  if(i<0) return $('error').textContent='Dieser Name ist nicht dabei. Prüfe bitte die Schreibweise.';
  resetMessages();
  const result=group.names[group.order[i]];
  $('person').value='';
  $('person').blur();
  chime();
  const reveal=()=>{$('receiver').textContent=result;show('result')};
  if(paused||!scene) return reveal();
  body.classList.add('busy');
  $('content').inert=true;
  window.scrollTo(0,0);
  const start=$('starlight').getBoundingClientRect(),end=$('content').getBoundingClientRect();
  timeout=setTimeout(reveal,1850);
  scene.fly(start,end);
  if(body.classList.contains('village'))villageScene?.fly();
};
$('hide').onclick=()=>show('open');
function picture(active){
  body.classList.toggle('picture',active);
  pressed('view',active);
  $('view').title=active?'Bild schließen':'Ganzes Bild ansehen';
  $('view').setAttribute('aria-label',$('view').title);
  window.scrollTo(0,0);
}
$('view').onclick=()=>picture(!body.classList.contains('picture'));
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&body.classList.contains('picture'))picture(false)});

// Keep the snow and reveal on phones and browsers without WebGL 2.
function canvasWinter(){
  const canvas=$('snow').cloneNode(false);
  $('snow').replaceWith(canvas);
  const ctx=canvas.getContext('2d');
  if(!ctx){canvas.hidden=true;return null}
  const flakes=Array.from({length:220},()=>[Math.random(),Math.random(),Math.random()]);
  let frame,w,h,last=0,flight,seconds=0,gust;
  function fit(){
    w=innerWidth;h=innerHeight;
    const scale=Math.min(devicePixelRatio,1.5);
    canvas.width=w*scale;canvas.height=h*scale;
    ctx.setTransform(scale,0,0,scale,0,0);
  }
  fit();window.addEventListener('resize',fit);
  const star=new Path2D();
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,r=i%2?.24:(i%4?.68:1);
    star.lineTo(r*Math.cos(a),r*Math.sin(a));
  }
  star.closePath();
  function drawStar(now){
    const t=Math.min(1,(now-flight.start)/1800);
    const {x,y,u,v}=flight;
    ctx.save();
    ctx.shadowColor='#ffbc52';ctx.shadowBlur=14;
    ctx.fillStyle='#ffdc87';
    for(let i=26;i>=0;i--){
      const s=t-i*.009;
      if(s<0)continue;
      const f=s*s*(3-2*s);
      const px=x+(u-x)*f+Math.sin(2*Math.PI*s)*Math.min(90,w*.12);
      const py=y+(v-y)*f-60*Math.sin(Math.PI*s);
      ctx.globalAlpha=Math.min(1,(1-t)*7)*(1-i/27);
      if(i){
        ctx.beginPath();ctx.arc(px+Math.sin(i*42)*i*.38,py,3,0,Math.PI*2);ctx.fill();
      }else{
        const size=68*Math.min(1,t*3,(1-t)*7);
        ctx.translate(px,py);ctx.rotate(t*Math.PI/2);ctx.scale(size,size);ctx.fill(star);
        ctx.scale(.55,.55);ctx.fillStyle='#fff7da';ctx.fill(star);
      }
    }
    ctx.restore();
    if(t>=1)flight=null;
  }
  function tick(now){
    frame=requestAnimationFrame(tick);
    if(now-last<(flight?15:32))return;
    seconds+=Math.min(.08,(now-last)/1000);last=now;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle='#fff';
    const count=Math.min(flakes.length,Math.floor(w*h/5800)+33);
    for(let i=0;i<count;i++){
      const [x,y,z]=flakes[i];
      let px=(x*(w+50)+6*seconds+16*Math.sin(.64*seconds+i))%(w+50)-25;
      let py=(y*(h+18)+seconds*(11+24*z))%(h+18)-9;
      if(gust)[px,py]=gust(px,py,now,z);
      ctx.globalAlpha=.25+.43*z;
      ctx.beginPath();ctx.arc(px,py,.55+1.6*z*z,0,Math.PI*2);ctx.fill();
    }
    if(flight)drawStar(now);
  }
  function pause(value){
    cancelAnimationFrame(frame);
    canvas.hidden=value;
    if(!value)frame=requestAnimationFrame(tick);
  }
  pause(paused);
  return {pause,wind(fn){gust=fn},fly(from,to){
    flight={start:performance.now(),x:from.left+from.width/2,y:from.top+from.height/2,u:to.left+to.width/2,v:to.top+to.height*.45};
  }};
}

// A short wind impulse displaces nearby flakes, then lets them settle.
// Pointer listeners are passive, so the browser retains scroll and zoom.
let previous,moveTime=0,returnTimer;
function interact(e){
  if(paused || $('details').open || e.target.closest('button,input,textarea,select,a,form,dialog'))return;
  const x=e.clientX,y=e.clientY,now=performance.now();
  const rect=$('art').getBoundingClientRect();
  if(y<rect.top||y>rect.bottom||x<rect.left||x>rect.right)return;
  const down=e.type==='pointerdown';
  if(!down && now-moveTime<32)return;
  const last=previous&&now-previous.time<220?previous:{x,y};
  previous={x,y,time:now};
  moveTime=now;
  const clamp=n=>Math.min(1,Math.max(-1,n));
  if(body.classList.contains('village')){
    villageScene?.move(clamp((x-rect.left)/rect.width*2-1),clamp((y-rect.top)/rect.height*2-1));
    clearTimeout(returnTimer);
    returnTimer=setTimeout(()=>villageScene?.move(0,0),2000);
  }
  const vx=down?0:clamp((x-last.x)/24),vy=down?0:clamp((y-last.y)/24);
  const reach=Math.min(innerWidth*.52,310);
  scene?.wind((px,py,t,depth)=>{
    const elapsed=Math.max(0,(t-now)/1300);
    if(elapsed>=1){scene?.wind(null);return [px,py]}
    const dx=px-x,dy=py-y,d=Math.hypot(dx,dy);
    if(d>reach)return [px,py];
    const force=(1-d/reach)**1.5*(1-elapsed)**2*(.55+depth)*Math.min(1,elapsed*13+.26);
    const push=(down?135:46)/(d+12);
    return [px+force*(dx*push+vx*124-dy*.27),py+force*(dy*push+vy*94+dx*.27-14)];
  });
  if(!down)return;
  for(const id of ['lantern','starlight']){
    const el=$(id),r=el.getBoundingClientRect();
    if(Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2)>Math.max(44,r.width*.52))continue;
    el.classList.remove('lit');
    void el.offsetWidth;
    el.classList.add('lit');
    el.addEventListener('animationend',()=>el.classList.remove('lit'),{once:true});
    chime();
    break;
  }
}
window.addEventListener('pointermove',interact,{passive:true});
window.addEventListener('pointerdown',interact,{passive:true});
