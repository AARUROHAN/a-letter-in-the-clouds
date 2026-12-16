const byId=id=>document.getElementById(id);
const {body}=document;
const lessMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const lights=byId('lights');
const starMap=[[8,23,22],[18,41,38],[24,29,20],[34,40,13],[6,59,27],[27,62,24],[21,86,34],[32,78,16],[55,8,17],[80,12,23],[78,36,31],[92,43,19],[90,65,32],[69,59,19],[77,79,33],[67,87,20],[41,91,23],[60,57,23],[17,9,13],[63,31,18]];
function spark(kind,x,y,size,i){
 const light = document.createElement('i');
 light.className=kind;
 light.style.cssText='left:'+x+'%;top:'+y+'%;--size:'+size+'px;--s:'+(1.7+i%8*.38)+'s;--d:-'+(i%9*.6)+'s';
 if(kind==='mote') light.innerHTML='<svg viewBox="0 0 32 32"><path d="M16 29 4 17C-6 5 9-3 16 8 23-3 38 5 28 17Z"/></svg>';
 lights.append(light);
}
starMap.forEach(([x,y,size],i)=>spark('star',x,y,size,i));
for(let i=0;i<44;i++) spark('dust',(i*13.13+3)%99,(i*29.36+17)%98,3+i%5,i);
[[11,46],[22,17],[11,73],[36,61],[63,39],[76,24],[93,57],[74,70],[68,12],[32,86]].forEach(([x,y],i)=>spark('mote',x,y,10+(i*5)%9,i));

// Keep transient effects scoped to the current scene.
const effects=byId('effects');
const hero=byId('hero');
const finalStage=byId('final-stage');
const heading=byId('headline');
const question=byId('question');
const figure=hero.querySelector('.figure');
const firstTitle=heading.innerHTML;
const firstQuestion=question.textContent;
const shyDescription=figure.getAttribute('aria-label');
const finalDescription=finalStage.getAttribute('aria-label');
const lastKiss=byId('kiss').cloneNode();
lastKiss.removeAttribute('id');
finalStage.prepend(lastKiss);
const scheduled=new Set();
function after(delay,callback){
 const timer=setTimeout(()=>{scheduled.delete(timer);callback()},delay);
 scheduled.add(timer);
}
function clearEffects(){
 scheduled.forEach(clearTimeout);
 scheduled.clear();
 effects.replaceChildren();
}
function fly(kind,x,y,dx,dy,size,duration,delay=0){
 if(lessMotion.matches||!effects.animate)return;
 const piece=document.createElement('i');
 piece.className=kind;
 if(kind==='lip')piece.textContent='💋';
 piece.style.cssText='left:'+(x-size/2)+'px;top:'+(y-size/2)+'px;font-size:'+size+'px;width:'+size+'px';
 effects.append(piece);
 const angle=Math.random()*80-40;
 const at=(x,y,scale,rot)=>'translate3d('+x+'px,'+y+'px,0) scale('+scale+') rotate('+rot+'deg)';
 const movement=piece.animate([
  {opacity:0,transform:at(0,0,.12,-angle)},
  {opacity:1,offset:.19,transform:at(dx*.35,dy*.34-11,.72,angle*.2)},
  {opacity:.96,offset:.68,transform:at(dx*.87,dy*.86-15,1,angle)},
  {opacity:0,transform:at(dx,dy,kind==='lip'?1.45:1.12,angle+8)}
 ],{duration,delay,fill:'both',easing:'ease-out'});
 movement.onfinish=()=>piece.remove();
}
function celebrate(stage,count){
 if(lessMotion.matches)return;
 const {left,top,width:w}=stage.getBoundingClientRect();
 const reach=Math.min(innerWidth*.46,w*1.07);
 for(let i=0;i<count;i++){
  const a=(i+.25)*Math.PI*2/count;
  if(Math.abs(Math.cos(a))<.19)continue;
  const dx=Math.cos(a)*reach*(.72+Math.random()*.44);
  const dy=Math.sin(a)*w*.45;
  const kind=['star','coral','pink','star','lilac','coral'][i%6];
  fly(kind,left+w*.5+dx*.32,top+w*.52+dy*.26,dx,dy,12+Math.random()*Math.min(w*.058,21),920+Math.random()*550,Math.random()*180);
 }
}
function sendKiss(stage,dir){
 if(lessMotion.matches)return;
 const {left,top,width:w}=stage.getBoundingClientRect();
 for(let i=0;i<5;i++){
  const dx=dir*(.16+i*.12)*Math.min(w,innerWidth*.53);
  fly(['star','pink','lip','coral','star'][i],left+w*.41,top+w*.43,dx,(-.51+.085*i)*w,i===2?43:19+Math.random()*14,830,i*44);
 }
}
function pop(...nodes){
 if(lessMotion.matches)return;
 nodes.forEach((node,i)=>node.animate?.([
  {opacity:0,transform:'translateY(12px) scale(.93)'},
  {opacity:1,transform:'translateY(-2px) scale(1.018)',offset:.72},
  {opacity:1,transform:'translateY(0) scale(1)'}
 ],{duration:440,delay:35*i,easing:'cubic-bezier(.2,.7,.16,1)',fill:'backwards'}));
}
const scenes={
 open:{title:firstTitle,question:firstQuestion,alt:shyDescription,buttons:['yes','no']},
 sad:{title:'Awww, nooooo <span class="emoji">🥺</span>',question:'Please baby, ek baar padh lo na...',alt:'The little boy holding the letter, with tears rolling down his cheeks',buttons:['okay','back']},
 happy:{title:'YAYYYYY! <span class="emoji">🥹❤️</span>',question:'I love you so much, baby!',alt:'The boy jumps for joy and blows you kisses',buttons:['continue']}
};
function showScene(name){
 clearEffects();
 const scene=scenes[name];
 body.dataset.scene=name;
 byId('letter').hidden=true;
 byId('welcome').hidden=false;
 heading.innerHTML=scene.title;
 question.textContent=scene.question;
 figure.setAttribute('aria-label',scene.alt);
 for(const id of ['yes','no','okay','continue','back'])byId(id).hidden=!scene.buttons.includes(id);
 window.scrollTo(0,0);
 heading.focus({preventScroll:true});
 pop(heading,question,byId('yes').parentElement);
 if(name==='happy'){
  celebrate(hero,26);
  after(875,()=>sendKiss(hero,1));
  after(1500,()=>sendKiss(hero,-1));
  after(2070,()=>sendKiss(hero,1));
  after(2710,openLetter);
 }
}
function openLetter(){
 clearEffects();
 byId('welcome').hidden=true;
 body.dataset.scene='letter';
 byId('letter').hidden=false;
 window.scrollTo(0,0);
 byId('hello').focus({preventScroll:true});
 updateProgress();
}
byId('yes').onclick=byId('okay').onclick=()=>showScene('happy');
byId('no').onclick=()=>showScene('sad');
byId('back').onclick=()=>showScene('open');
byId('continue').onclick=openLetter;
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&body.dataset.scene==='sad')showScene('open');
});

let progressPending=false;
function updateProgress(){
 progressPending=false;
 if(body.dataset.scene!=='letter')return;
 const end=Math.max(1,byId('ending').offsetTop+byId('letter').offsetTop-innerHeight+64);
 const amount=Math.max(0,Math.min(1,scrollY/end));
 byId('read').style.transform='scaleX('+amount+')';
}
function requestProgress(){
 if(!progressPending){
   progressPending=true;
   requestAnimationFrame(updateProgress);
 }
}
addEventListener('scroll',requestProgress,{passive:true});
addEventListener('resize',requestProgress);
const balloons=byId('balloons');
document.addEventListener('pointermove',event=>{
 if(event.pointerType!=='mouse'||lessMotion.matches)return;
 balloons.style.setProperty('--dx',(event.clientX/innerWidth-.5)*-17+'px');
 balloons.style.setProperty('--dy',(event.clientY/innerHeight-.5)*-12+'px');
},{passive:true});
function arrive(){
 if(finalStage.classList.contains('arrived') || body.dataset.scene!=='letter')return;
 finalStage.classList.add('arrived');
 celebrate(finalStage,18);
 after(260,()=>sendKiss(finalStage,-1));
}
if('IntersectionObserver' in window){
 const onArrival=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting && entry.intersectionRatio>=.55)arrive();
 },{threshold:.55});
 onArrival.observe(finalStage);
}else{
 window.addEventListener('scroll',()=>{if(finalStage.getBoundingClientRect().top<innerHeight*.55)arrive()},{passive:true});
}
const hugButton=byId('hug');
const hugLabel=hugButton.innerHTML;
hugButton.onclick=()=>{
 clearEffects();
 finalStage.classList.remove('hugging');
 void finalStage.offsetWidth;
 finalStage.classList.add('arrived','hugging');
 finalStage.setAttribute('aria-label','Two smiling characters in a warm hug');
 hugButton.innerHTML='One more hug? <span>❤️</span>';
 byId('status').textContent='';
 after(lessMotion.matches?0:600,()=>{
  byId('status').textContent='A big hug for you ❤️';
  celebrate(finalStage,24);
 });
 after(1200,()=>{
  const {left,top,width:w}=finalStage.getBoundingClientRect();
  for(let i=0;i<12;i++)fly(i%2?'pink':'coral',left+(i%2?.15:.85)*w,top+w*.6,(Math.random()-.5)*w,-w*(.46+Math.random()*.32),13+Math.random()*20,1400+i*48,i*98);
 });
};
byId('restart').onclick=()=>{
 finalStage.classList.remove('arrived','hugging');
 finalStage.setAttribute('aria-label',finalDescription);
 byId('status').textContent='';
 hugButton.innerHTML=hugLabel;
 showScene('open');
};

// A small music-box arrangement. No audio context exists until the first press.
const music=byId('music');
let audio,bus,beat=0,nextNote=0,metronome,playing=false;
const harmony=[
 [48,55,60,64],[43,50,59,62],[45,52,60,64],[41,48,57,60],
 [48,55,60,64],[40,47,55,59],[41,48,57,60],[43,50,59,62]
];
const melody=[
 [76,0,79,0,83,81,79,0],[74,0,0,0,71,0,74,0],
 [72,0,76,0,79,76,72,0],[69,0,0,0,0,72,74,0],
 [76,0,79,0,84,83,79,0],[76,0,0,0,71,0,67,0],
 [69,0,72,76,77,0,76,0],[74,0,0,0,0,0,0,0]
];
function tone(midi,t,volume,life){
 const frequency=440*Math.pow(2,(midi-69)/12);
 for(const [factor,gain,duration] of [[1,volume,life],[2.001,volume*.16,life*.43]]){
  const oscillator=audio.createOscillator(),envelope=audio.createGain();
  oscillator.frequency.value=frequency*factor;
  envelope.gain.setValueAtTime(0,t);
  envelope.gain.linearRampToValueAtTime(gain,t+.023);
  envelope.gain.exponentialRampToValueAtTime(.0001,t+duration);
  oscillator.connect(envelope).connect(bus);
  oscillator.start(t);oscillator.stop(t+duration+.02);
 }
}
function compose(){
 if(!playing)return;
 if(nextNote<audio.currentTime)nextNote=audio.currentTime+.03;
 while(nextNote<audio.currentTime+.45){
  const bar=Math.floor(beat/8)%8,index=beat%8;
  const high=melody[bar][index];
  if(high)tone(high,nextNote,.09,2.9);
  if(index%2===0)tone(harmony[bar][index/2],nextNote,.082,3.8);
  nextNote+=.392;
  beat++;
 }
}
function indicateMusic(on){
 playing=on;
 music.setAttribute('aria-pressed',String(on));
 music.querySelector('span').textContent=on?'Music on':'Music off';
}
function silence(){
 if(!playing)return;
 indicateMusic(false);
 clearInterval(metronome);
 const oldBus=bus;
 oldBus.gain.setTargetAtTime(0,audio.currentTime,.045);
 setTimeout(()=>{oldBus.disconnect();if(!playing && audio.state==='running')audio.suspend().catch(()=>{});},290);
}
music.onclick=async()=>{
 if(playing)return silence();
 try{
  audio ||= new (window.AudioContext || window.webkitAudioContext)();
  await audio.resume();
  if(playing)return;
  bus=audio.createGain();bus.gain.value=.56;bus.connect(audio.destination);
  nextNote=audio.currentTime+.04;
  indicateMusic(true);
  compose();
  metronome=setInterval(compose,170);
 }catch{
  silence();
  music.querySelector('span').textContent='Audio unavailable';
  music.setAttribute('aria-label','Audio unavailable');
 }
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
