import {clean,key,validate,draw,encode,decode} from './draw.js';
const $=id=>document.getElementById(id);
const body=document.body;
let names=[],pairs=[],group,scene,context,timeout;
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
let sound=false;
function pressed(id,active) { $(id).setAttribute('aria-pressed',String(active)); }

function positionLights(){
  const {clientWidth:w,clientHeight:h}=$('art');
  const width=Math.max(w,1.5*h), height=width/1.5;
  const oil=body.classList.contains('oil');
  function place(id,x,y){
    $(id).style.left=(w-width)*(innerWidth<=860?.52:.58)+width*x+'px';
    $(id).style.top=(h-height)*.1+height*y+'px';
  }
  place('starlight',oil?.254:.293,.093);
  place('lantern',oil?.675:.666,oil?.235:.277);
}
function style(oil) {
  body.classList.toggle('oil',oil);
  pressed('wood',!oil);
  pressed('oil',oil);
  positionLights();
}
try{style(localStorage.getItem('wichteln.art')==='oil')}catch{style(false)}
for(const id of ['wood','oil']) $(id).onclick=()=>{
  style(id==='oil');
  try{localStorage.setItem('wichteln.art',id)}catch{}
};
new ResizeObserver(positionLights).observe($('art'));
function motion(){
  pressed('motion',paused);
  body.classList.toggle('paused',paused);
  $('motion').title=paused?'Animation abspielen':'Animation pausieren';
  $('motion').setAttribute('aria-label',$('motion').title);
  scene?.pause(paused);
}
motion();
$('motion').onclick=()=>{paused=!paused;motion()};
import('./snow.js').then(({winter})=>{
  scene=winter($('snow'),paused);
}).catch(()=>{$('snow').hidden=true});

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
  body.classList.remove('busy','picture');pressed('view',false);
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
  const next=$('names').value.split(/[\n,;]+/).map(clean).filter(Boolean);
  try{validate(next)}catch(err){$('error').textContent=err.message;return}
  const indices=names.map(s=>next.findIndex(v=>key(v)===key(s)));
  pairs=pairs.map(pair=>pair.map(i=>indices[i])).filter(pair=>pair.every(i=>i>=0));
  names=next;
  for(const id of ['first','second']){
    $(id).replaceChildren(...names.map((name,i)=>new Option(name,String(i))));
  }
  $('second').selectedIndex=1;
  $('count').textContent=names.length+' Personen · freiwillige Angaben';
  renderPairs();
  show('rules');
};
function renderPairs(){
  resetMessages();
  $('pairs').replaceChildren(...pairs.map(([a,b],i)=>{
    const chip=document.createElement('button');
    chip.textContent=names[a]+' ↔ '+names[b]+'  ×';
    chip.setAttribute('aria-label','Ausschluss für '+names[a]+' und '+names[b]+' entfernen');
    chip.onclick=()=>{pairs.splice(i,1);renderPairs()};
    return chip;
  }));
}
$('pairForm').onsubmit=e=>{
  e.preventDefault();
  const a=+$('first').value,b=+$('second').value;
  if(a===b) return $('error').textContent='Niemand zieht sich selbst. Wähle zwei verschiedene Namen.';
  if(pairs.some(pair=>pair.includes(a)&&pair.includes(b))) return $('error').textContent='Dieses Paar ist bereits ausgeschlossen.';
  pairs.push([a,b]);renderPairs();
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
