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
 let lastLevel=null;
 try{const saved=localStorage.getItem('zenLastLevel');if(saved!==null&&Number.isInteger(+saved)&&+saved>=0&&+saved<levels.length)lastLevel=+saved}catch{}
 function candidate(){
  if(levelNumber(lastLevel)&&!finished.has(lastLevel))return lastLevel;
  const next=nextLevelId(lastLevel);
  if(next!==undefined&&!finished.has(next))return next;
  return playOrder.find(id=>!finished.has(id))??playOrder[0];
 }
 function refresh(){
  const done=playOrder.filter(id=>finished.has(id)).length,total=playOrder.length;
  const continuing=Boolean(levelNumber(lastLevel)||done);
  $('welcome-start-text').textContent=translate(continuing?'继续游戏':'开始游戏');
  $('welcome-progress').hidden=!continuing;
  const copy={zh:'已完成 '+done+' / '+total+' 关',en:done+' / '+total+' levels complete',ru:'Пройдено '+done+' / '+total};
  $('welcome-progress').textContent=copy[language]||copy.en;
  $('welcome-restart').hidden=!continuing;
  $('welcome-language').textContent=$('language').textContent;
  $('welcome-waves').setAttribute('d',$('waves').getAttribute('d'));
  $('welcome-sound').setAttribute('aria-label',translate(active?'关闭声音':'开启声音'));
 }
 window.zenWelcomeRefresh=refresh;
 window.zenRememberLevel=n=>{lastLevel=n;try{localStorage.setItem('zenLastLevel',String(n))}catch{}};
 window.zenEnterGame=()=>{
  if(!window.zenWelcome)return;
  window.zenWelcome=false;welcome.hidden=true;
  document.body.classList.remove('welcome-open');
  backgroundMusicStarted=true;unlockAudio();pop(523);
 };
 $('welcome-start').onclick=()=>start(candidate());
 $('welcome-restart').onclick=()=>start(playOrder[0]);
 $('welcome-sound').onclick=()=>$('sound').click();
 $('welcome-language').onclick=()=>{$('language').click();refresh()};
 $('home').onclick=()=>{
  pausePlay();stop();endReview();window.zenWelcome=true;
  document.body.classList.add('welcome-open');welcome.hidden=false;refresh();
 };
 refresh();
 const n=candidate();upcoming={index:n,image:prepareScene(n,'low')};
})();
