(()=>{
 const welcome=$('welcome');
 // Reuse the game's original clean whale, preserving its exact character design.
 const whale=$('scene').cloneNode(true);
 whale.querySelector('#targets')?.remove();
 whale.querySelector('#shell')?.remove();
 const ids=new Map([...whale.querySelectorAll('[id]'),whale].map(el=>[el.id,'home-'+el.id]));
 for(const el of [whale,...whale.querySelectorAll('*')]){
  for(const attr of [...el.attributes]){
   let value=attr.value;
   if(attr.name==='id')value=ids.get(value)||value;
   else if(attr.name==='href'&&value.startsWith('#'))value='#'+(ids.get(value.slice(1))||value.slice(1));
   else value=value.replace(/url\(#([^)]*)\)/g,(m,id)=>'url(#'+(ids.get(id)||id)+')');
   if(value!==attr.value)el.setAttribute(attr.name,value);
  }
 }
 whale.removeAttribute('aria-label');whale.setAttribute('aria-hidden','true');
 $('welcome').querySelector('.welcome-hero').append(whale);
 let lastLevel=null,entered=false;
 try{const saved=localStorage.getItem('zenLastLevel');if(saved!==null&&Number.isInteger(+saved)&&+saved>=0&&+saved<levels.length)lastLevel=+saved}catch{}
 function candidate(){
  if(lastLevel!==null&&!finished.has(lastLevel))return lastLevel;
  if(lastLevel!==null&&lastLevel+1<levels.length&&!finished.has(lastLevel+1))return lastLevel+1;
  const next=levels.findIndex((_,i)=>!finished.has(i));return next<0?0:next;
 }
 function refresh(){
  const continuing=lastLevel!==null||finished.size>0;
  $('welcome-start-text').textContent=translate(continuing?'继续游戏':'开始游戏');
  $('welcome-progress').hidden=!continuing;
  const copy={zh:'已完成 '+finished.size+' / '+levels.length+' 关',en:finished.size+' / '+levels.length+' levels complete',ru:'Пройдено '+finished.size+' / '+levels.length};
  $('welcome-progress').textContent=copy[language]||copy.en;
  $('welcome-restart').hidden=!continuing;
  $('welcome-language').textContent=$('language').textContent;
  $('welcome-waves').setAttribute('d',$('waves').getAttribute('d'));
  $('welcome-sound').setAttribute('aria-label',translate(active?'关闭声音':'开启声音'));
 }
 window.zenWelcomeRefresh=refresh;
 window.zenRememberLevel=n=>{lastLevel=n;try{localStorage.setItem('zenLastLevel',String(n))}catch{}};
 // A quiet procedural ambient melody, played through the existing master mute control.
 let noteIndex=0,musicTimer=null;
 const melody=[261.63,329.63,392,523.25,349.23,440,523.25,440,293.66,349.23,440,587.33,392,493.88,587.33,493.88];
 function note(){
  if(!entered||!canPlayAudio()||!ctx||ctx.state!=='running')return;
  const f=melody[noteIndex++%melody.length],t=ctx.currentTime;
  for(const [hz,volume] of [[f,.017],[f/2,.009]]){
   const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=hz;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.25);g.gain.exponentialRampToValueAtTime(.00001,t+2.45);
   o.connect(g).connect(masterGain);o.start(t);o.stop(t+2.5);
  }
 }
 function music(){if(!musicTimer){note();musicTimer=setInterval(note,1700)}}
 window.zenEnterGame=()=>{
  if(!window.zenWelcome)return;
  window.zenWelcome=false;entered=true;welcome.hidden=true;
  document.body.classList.remove('welcome-open');
  unlockAudio();music();pop(523);
 };
 $('welcome-start').onclick=()=>start(candidate());
 $('welcome-restart').onclick=()=>start(0);
 $('welcome-choose').onclick=()=>{level=candidate();$('choose').click()};
 $('welcome-sound').onclick=()=>$('sound').click();
 $('welcome-language').onclick=()=>{$('language').click();refresh()};
 $('home').onclick=()=>{
  pausePlay();stop();endReview();window.zenWelcome=true;
  document.body.classList.add('welcome-open');welcome.hidden=false;refresh();
 };
 refresh();
 const n=candidate();upcoming={index:n,image:prepareScene(n,'low')};
})();
