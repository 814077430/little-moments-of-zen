const $=id=>document.getElementById(id),rand=Math.random;
const points=[[110,165,1],[147,135,.73],[275,126,.9],[320,146,1.06],[355,108,.54],[326,248,.85],[464,160,1.13],[505,140,.62],[451,206,.57],[541,269,1],[591,259,.86],[633,210,.75],[669,228,.84],[714,209,.59],[791,213,.72],[822,188,.6],[471,366,.81],[505,395,.67]];
for(let [x,y,r] of [[82,193,7],[112,202,4],[132,218,10],[165,209,5],[235,116,9],[210,130,5],[397,133,8],[410,147,4],[424,132,6],[598,181,9],[575,192,5],[731,234,8],[750,222,5],[837,162,5],[854,149,4]]) $('spots').innerHTML+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+r*1.3+'" ry="'+r+'"/>';
function bubble(x,y,size,ambient=false){
 let el=document.createElement('i');if(ambient)el.className="ambient";el.style.cssText='left:'+x+'px;top:'+y+'px;width:'+size+'px';$('water').append(el);
 let dx=(rand()-.5)*110,dy=ambient?-innerHeight-90:-45-rand()*95;
 let a=el.animate([{opacity:0,transform:'scale(.3)'},{offset:.15,opacity:.9},{transform:'translate('+dx+'px,'+dy+'px)',opacity:0}],{duration:ambient?11000+rand()*9000:650+rand()*600,iterations:ambient?Infinity:1,delay:ambient?-rand()*19000:0});a.onfinish=()=>el.remove()
}
for(let i=0;i<42;i++)bubble(rand()*innerWidth,innerHeight+10,4+rand()**2*27,true);
let active=window.zenSaved.sound!==false,ctx,left,drag=null,last;
let masterGain, pendingSounds=[];
let backgroundMusic,backgroundGain,backgroundMusicStarted=false;
const backgroundVolume=.04;
let touchFeedbackUntil=0,lastHaptic=0,touchGesture=false;
function noteTouch(e){if(e.pointerType==='touch')touchFeedbackUntil=performance.now()+650;else touchFeedbackUntil=0}
function haptic(ms=10){
 const now=performance.now();
 if(now>touchFeedbackUntil||now-lastHaptic<80||window.zenPaused||document.hidden)return;
 lastHaptic=now;
 try{navigator.vibrate?.(ms)}catch{}
}
// Touchscreen tools work above the finger; ease the offset at the bottom
// edge so that every part of the original scene remains reachable.
function touchAim(x,y,height=innerHeight){
 const lift=Math.min(height<500?46:56,Math.max(0,(height-y-12)*.85),Math.max(0,y-10));
 return {x,y:y-lift};
}
function aimEvent(e){return e.pointerType==='touch'?touchAim(e.clientX,e.clientY):{x:e.clientX,y:e.clientY}}
function showTouchAim(point,visible=true,mode=''){
 const el=$('touch-aim');
 el.hidden=!visible;
 if(visible){el.dataset.mode=mode;Object.assign(el.style,{left:point.x+'px',top:point.y+'px'})}
}
function centerOf(p){
 const r=p.el.getBoundingClientRect();
 return {x:r.left+r.width/2,y:r.top+r.height/2};
}
function touchTarget(e){
 const a=aimEvent(e);
 return findTarget(e.clientX,e.clientY,e.pointerType==='touch'?7:0)||(e.pointerType==='touch'?findTarget(a.x,a.y,7):null);
}

// Mobile browsers grant audio playback permission during a trusted gesture.
// In particular, touch activation may arrive on pointerup/touchend, not pointerdown.
function unlockAudio(){
 if(!canPlayAudio())return;
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;
 if(!AudioContextClass)return;
 try{
   if(!ctx||ctx.state==='closed'){
     backgroundMusic?.pause();
     backgroundMusic=backgroundGain=null;
     ctx=new AudioContextClass();
     masterGain=ctx.createGain();
     masterGain.gain.value=canPlayAudio()?1:0;
     masterGain.connect(ctx.destination);
     ctx.addEventListener('statechange',flushSounds);
   }
   if(ctx.state==='running')flushSounds();
   else ctx.resume().then(flushSounds).catch(()=>{});
   syncBackgroundMusic();
 }catch{}
}
function flushSounds(){
 if(!canPlayAudio()||!ctx||ctx.state!=='running')return;
 const sounds=pendingSounds.splice(0);
 for(const sound of sounds)if(performance.now()-sound.time<2000)sound.play();
}
function playSound(play){
 if(!canPlayAudio())return;
 if(!ctx||ctx.state!=='running'){
   pendingSounds.push({play,time:performance.now()});
   // Keep a bounded queue if the browser has not granted audio access yet.
   if(pendingSounds.length>4)pendingSounds.shift();
   unlockAudio();
   return;
 }
 play();
}
for(const event of ['pointerdown','pointerup','touchend','click','keydown']){
 document.addEventListener(event,unlockAudio,{capture:true,passive:true});
}
function canPlayAudio(){return active&&window.zenAudioEnabled&&!window.zenPaused&&!adBusy&&!document.hidden}
function syncBackgroundMusic(){
 if(!backgroundMusicStarted||!canPlayAudio()){
   backgroundMusic?.pause();return;
 }
 if(!ctx||ctx.state==='closed')return;
 if(!backgroundMusic){
   const track=new Audio('cattails.mp3');
   track.loop=true;
   backgroundGain=ctx.createGain();
   backgroundGain.gain.value=backgroundVolume;
   ctx.createMediaElementSource(track).connect(backgroundGain).connect(masterGain);
   backgroundMusic=track;
 }
 if(backgroundMusic.paused)backgroundMusic.play().catch(()=>{});
}
function duckBackgroundMusic(duck){
 if(backgroundGain)backgroundGain.gain.setTargetAtTime(duck ? backgroundVolume*.15 : backgroundVolume,ctx.currentTime,.15);
}
function syncPlatformAudio(){
 if(!canPlayAudio()){
   pendingSounds=[];if(masterGain)masterGain.gain.value=0;
   if(typeof stopWashAudio==='function')stopWashAudio(true);
   if(typeof stopRadioMusic==='function')stopRadioMusic();
 }else if(masterGain)masterGain.gain.value=1;
 syncBackgroundMusic();
}
document.addEventListener('visibilitychange',syncPlatformAudio);
window.zenApplyPlatformState=()=>{
 document.body.inert=adBusy||window.zenPaused;
 if(window.zenPaused){stop();endReview();pausePlay()}
 syncPlatformAudio();
};
function pop(f){
 playSound(()=>{
   const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime;
   o.frequency.setValueAtTime(f*.48,t);o.frequency.exponentialRampToValueAtTime(f,t+.06);
   v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(.085,t+.012);v.gain.exponentialRampToValueAtTime(.001,t+.26);
   o.connect(v).connect(masterGain);o.start();o.stop(t+.28)
 });
}
$('sound').onclick=()=>{
 active=!active;
 pendingSounds=[];
 syncPlatformAudio();zenSave(['sound'],[JSON.stringify(active)]);
 $('waves').setAttribute('d',active?'M16 8Q20 12 16 16M19 5Q26 12 19 19':'M16 9L22 15M22 9L16 15');
 $('sound').ariaLabel=active?'关闭声音':'开启声音';
 if(active){unlockAudio();pop(660)}
 window.zenWelcomeRefresh?.();
};
if(!active){$('waves').setAttribute('d','M16 9L22 15M22 9L16 15');$('sound').ariaLabel='开启声音'}
const levels=[
 ['鲸鱼去藤壶','点一下或轻拉，用小铲子铲掉藤壶','鲸鱼干干净净啦！','sea'],
 ['双手挤痘痘','轻点痘痘，把它挤掉','肌肤清爽啦！','face'],
 ['修马掌','轻点泥块，用小铲子铲掉','新马掌装好啦！','hoof'],
 ['整理房间','把物品拖到对应的收纳箱','房间收好啦！','room'],
 ['高压洗车','移动水枪，冲掉泥浆','车身闪闪发亮！','car'],
 ['绵羊剪毛','滑动推剪，剪下羊毛','轻松又凉快！','sheep'],
 ['冰箱补货','拖动食物，填满对应位置','冰箱装满啦！','fridge'],
 ['清洁牙齿','来回刷掉牙垢','笑容亮晶晶！','mint-dental-v2'],
 ['清洗地毯','滑动刷子，洗掉污渍','地毯焕然一新！','rug'],
 ['小猫洗澡','轻轻搓洗，洗掉泥点','小猫香喷喷！','cat'],
 ['切彩虹肥皂','沿虚线向下划，切出彩虹条','切得真整齐！','soap'],
 ['宝剑翻新','滑动砂块，磨掉锈迹','剑身亮起来了！','sword'],
 ['清理泳池','滑动捞网，捞出落叶','泳池清澈见底！','pool'],
 ['整理行李箱','把用品拖到对应的位置','准备出发！','case'],
 ['海龟清理','点一下或轻拉，用手抠掉藤壶','海龟可以出发啦！','turtle']
];
let level=0,score,total,phase,held,offset,workshop,finished=new Set();
finished=new Set(window.zenSaved.done);
const stage=$('stage'),menu=$('menu');
$('choose').onclick=()=>{
 const cards=$('cards');
 pausePlay();stop();endReview();cards.replaceChildren();
 playOrder.forEach((i,pos)=>{
  const [name]=levels[i],b=document.createElement('button'),done=finished.has(i);
  b.className=i===level?'current':'';b.disabled=!done;
  b.innerHTML='<img alt="" width="320" height="180" decoding="async" loading="lazy" src="'+levelImage(i,true)+'">'+(done?'✓ ':'')+(pos+1)+' · '+name;
  if(done)b.onclick=()=>{if(!finished.has(i))return;menu.close();start(i)};
  else{const status=document.createElement('span');status.className='card-status';status.textContent=translate('未通关');b.append(status)}
  cards.append(b)
 });
 menu.showModal();cards.querySelector('.current')?.scrollIntoView({block:'nearest'})
};
$('close').onclick=()=>menu.close();
menu.addEventListener('close',()=>beginPlay());
$('reset').onclick=()=>start(level);
$('again').onclick=nextLevel;
function place(cls,x,y,html=''){
 let el=document.createElement('div');el.className=cls;el.style.left=x+'%';el.style.top=y+'%';el.innerHTML=html;stage.append(el);return el
}
function layout(){
 if(!level)return;
 if(level===42&&(innerWidth<=650||innerHeight<=520)){
   const width=Math.min(innerWidth*(innerWidth<innerHeight?1.18:1),innerHeight*.70*16/9),height=width*9/16;
   Object.assign(stage.style,{width:width+'px',height:height+'px',left:(innerWidth-width)/2+'px',top:((innerHeight-height)/2-Math.min(24,innerHeight*.08))+'px',right:'auto',bottom:'auto'});
   return
 }
 if(level>=4){
   const width=Math.min(innerWidth*1.08,innerHeight*1.6);
   const height=Math.min(innerHeight*.84,width*.64);
   Object.assign(stage.style,{width:width+'px',height:height+'px',left:(innerWidth-width)/2+'px',top:(innerHeight-height)/2+'px',right:'auto',bottom:'auto'});
   return
 }
 let w=Math.min(Math.max(innerWidth,Math.min(innerWidth*zoom[level],innerHeight*1.55)),innerHeight*ratio[level]*(level===2?.85:1)),h=w/ratio[level]*(level===3&&innerHeight>innerWidth?1.28:1);
 Object.assign(stage.style,{width:w+'px',height:h+'px',left:(innerWidth-w)/2+'px',right:'auto',top:(innerHeight-h)/2+'px',bottom:'auto'})
}
window.onresize=()=>{stop();layout()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
let loadVersion = 0;
let loading = false;
let upcoming;
const indicator = $('loading');

function prepareScene(index, priority) {
  const image = new Image();
  image.alt = '';
  image.draggable = false;
  image.fetchPriority = priority;
  image.src = levelImage(index);
  return image;
}

async function start(n) {
  if(!levelNumber(n))return;
  if(window.zenWelcome){document.body.classList.add('entry-loading');window.zenEnterGame?.();}
  const version = ++loadVersion;
  pausePlay();
  stop();
  endReview();
  loading = true;
  indicator.disabled = true;
  indicator.textContent = '正在加载…';
  indicator.hidden = version !== 1;
  const delay = setTimeout(() => { if (version === loadVersion) indicator.hidden = false }, 250);
  const image = upcoming?.index === n ? upcoming.image : prepareScene(n, 'high');
  upcoming = null;
  image.fetchPriority = 'high';
  try {
    await image.decode();
  } catch {
    if (version !== loadVersion) return;
    indicator.hidden = false;
    indicator.disabled = false;
    indicator.textContent = '加载失败，点击重试';
    indicator.onclick = () => start(n);
    loading = false;
    return;
  } finally {
    clearTimeout(delay);
  }
  if (version !== loadVersion) return;
  pausePlay();attempted=false;
  renderScene(n, image);
  window.zenRememberLevel?.(n);
  document.body.classList.remove('entry-loading');
  indicator.hidden = true;
  loading = false;
  window.zenReady();
  beginPlay();showSceneGuide();
  const next = nextLevelId(n) ?? playOrder[0];
  const prefetch=()=>{
    if(version!==loadVersion||window.zenWelcome||document.hidden||navigator.connection?.saveData)return;
    if(upcoming?.index!==next)upcoming={index:next,image:prepareScene(next,'low')};
  };
  if(window.requestIdleCallback)window.requestIdleCallback(prefetch,{timeout:1500});
  else setTimeout(prefetch,450);
}

function renderScene(n, image){
 stop();endReview();surface=workshop=null;
 $('compare').hidden=true;
 level=n;score=phase=0;left=[];stage.replaceChildren();stage.classList.remove('result-stars');delete stage.dataset.sortStyle;$('targets').replaceChildren();
 const [name,msg]=levels[n];document.body.classList.toggle('other',!!n);document.body.classList.toggle('wax-level',n===42);$('game').hidden=!!n;
 stage.hidden = !n;
 $('hint').hidden = false;
 $('back').replaceChildren();
 $('back').style.backgroundImage = n ? 'url('+levelImage(n)+')' : 'none';
 layout();
 $('level').textContent='第'+levelNumber(n)+'关 · '+name;$('hint').className='';$('msg').textContent=msg;
 if(!n){
 $('whale-scoop-icon').innerHTML=actionTools.shovel;
 left=points.map(([x,y,s])=>({x:x+rand()*10-5,y:y+rand()*10-5,s,barnacle:true}));
 $('targets').innerHTML=left.map(({x,y,s})=>'<g transform="translate('+x+' '+y+') rotate('+(rand()*50-25)+') scale('+s+')"><use href="#shell"/></g>').join('');
 left.forEach((p,i)=>p.el=$('targets').children[i])
 }else if(n<4) setup(n);else setupExtra(n);
 remember(image);
 if (n) stage.prepend(image);
 else $('back').append(image);
 total=workshop?.total??(surface?100:left.length+(n===2?nails.length:0));$('total').textContent=surface?'%':'/ '+total;$('num').textContent=0;$('bar').style.width='0%'
}
function hit(p,x,y){
 if(!p||!left.includes(p))return;
 haptic(level===1?14:10);
 left.splice(left.indexOf(p),1);score++;$('num').textContent=score;$('bar').style.width=100*score/total+'%';
 if(p.dock)[x,y]=seatSort(p);
 else if(p.stays||(level===2&&phase)||level===26||level===27)p.el.classList.add('fixed');
 else if(p.barnacle)animateBarnacle(p,x,y);
 else if(level===1)animatePimple(p,x,y);
 else if(level===2)clearHoofMud(p.el);
 else if(level===16)brushCorgiDebris(p.el);
 else p.el.animate([{scale:'1.16'},{translate:(rand()*80-40)+'px 130px',rotate:'165deg',scale:'0.2',opacity:0}],{duration:340,easing:'ease-in'}).onfinish=()=>p.el.remove();
 polishHit(p,x,y);
 if(left.length)return;
 stop();
 if(level===2&&score<total){shoe();return}
 if(washAfterTargets.has(level)){beginWash();showSceneGuide();return}
 complete()
}
function complete(material){
 pausePlay();recordLevel('completions');completions++;
 stop();
 finished.add(level);zenSave(['done'],[JSON.stringify([...finished])]);
 $('hint').className='done';$('msg').textContent=levels[level][2];$('again').textContent=nextLevelId(level)===undefined?'从头再玩':'下一关';
 hideSceneCues();$('compare').hidden=false;
 if(level===38)stage.classList.add('result-stars');
 showSceneFinish();playFinish(material||(level===2?'hoof':stage.dataset.sortStyle));
}
function findTarget(x,y,extra=0){
 let closest=null,best=1;
 for(const p of left){
  const r=p.el.getBoundingClientRect();
  const dx=(x-r.left-r.width/2)/Math.max(11,r.width/2+3+extra),dy=(y-r.top-r.height/2)/Math.max(11,r.height/2+3+extra);
  const distance=dx*dx+dy*dy;
  if(distance<best){closest=p;best=distance}
 }
 return closest;
}
function scrape(e){
 if(window.zenPaused||adBusy||drag!==e.pointerId)return;
 noteTouch(e);
 if(workshop){workshop.move?.(workshopPoint(e));return}
 const aim=aimEvent(e);
 if(held){const point=sortAim(e,held);moveSort(held,point.x,point.y);return}
 if(touchGesture&&surface?.tool!=='spray')showTouchAim(aim);
 const a=last||aim,b=aim;last=b;
 if(surface){wash(a,b);return}
 if(level===10){sliceSoap(a,b);return}
 strokeTargets(a,b);
}
function stop(){
 if(workshop){workshop.cancel?.();workshop.svg.classList.remove('workshop-dragging');stopRadioMusic?.()}
 if(typeof pauseWash==='function')pauseWash();
 if(typeof stopWashAudio==='function')stopWashAudio();
 if(held){clearSort(held);held.el.style.left=held.x+'%';held.el.style.top=held.y+'%';held=null}
 $('brush').setAttribute('hidden','');showTouchAim(null,false);
 drag=null;last=null;touchGesture=false;
}
window.onpointerdown=e=>{
 if(window.zenWelcome||window.zenPaused||adBusy||loading||menu.open||e.target.closest('header,footer,dialog,#loading,#compare')||(!left.length&&!surface&&!workshop?.active())||drag!==null||e.button!==0)return;
 noteTouch(e);
 if(workshop){
   if(!stage.contains(e.target))return;
   beginPlay();
   if(workshop.down(workshopPoint(e))&&workshop.active()){
     drag=e.pointerId;document.body.setPointerCapture(drag);workshop.svg.classList.add('workshop-dragging')
   }
   return
 }
 const touch=e.pointerType==='touch';
 if(level===1||level===2||newTapLevels.includes(level)||left[0]?.barnacle){
  const p=left.find(p=>p.el.contains(e.target))||findTarget(e.clientX,e.clientY,level===1?(touch?10:6):touch?7:0);
  tapTarget(p);
  return;
 }
 if(left[0]?.dock){
  held=left.find(p=>p.el.contains(e.target))||(touch?touchTarget(e):null);if(!held)return;
  const c=centerOf(held);
  held.grab=c;held.origin={x:e.clientX,y:e.clientY,center:c};
  offset=touch?{x:0,y:0}:{x:e.clientX-c.x,y:e.clientY-c.y};
  acceptSceneGuide();held.el.classList.add('lifted');held.bin.classList.add('glow');
  if(touch)held.bin.classList.add('touch-slot');
 }
 beginPlay();drag=e.pointerId;touchGesture=touch;
 document.body.setPointerCapture(drag);scrape(e)
};
window.onpointermove=scrape;
window.onpointerup=e=>{
 if(e.pointerId!==drag)return;
 noteTouch(e);
 if(workshop){
   if(workshop.active())workshop.up?.(workshopPoint(e));
   if(drag===e.pointerId)stop();
   return
 }
 if(held){
  const {x,y}=sortAim(e,held);
  if(sortFits(held,x,y)){const p=held;held=null;hit(p,x,y)}
  else nudgeSort(held,x,y);
 }else if(surface)flushWash(surface,false);
 stop()
};
window.onpointercancel=e=>{if(e.pointerId===drag)stop()};
window.onlostpointercapture=e=>{
 if(e.target===document.body&&e.pointerId===drag&&!document.body.hasPointerCapture(e.pointerId))stop()
};
window.onblur=()=>{stop();hideSceneCues()};
const ratio=[0,1.777,1.777,1.777],zoom=[0,2.08,2.05,1.18];
const nails=[[33.5,41],[33.2,57],[36.6,73],[42.3,84],[49.2,87.7],[56.4,84],[62,73],[65.4,57],[65,41]];
function shoe(){
 phase=1;$('msg').textContent='轻点每颗钉子，用小锤子敲紧';
 placeHorseshoe();
 left=nails.map(([x,y])=>({el:place('nail',x,y,'<span class="nail-head" aria-hidden="true"></span>'),tool:'hammer'}));
 showSceneGuide()
}
function setup(n){
 if(n===1){
 let pores=[[46,24],[50,21],[54,25],[43,28],[49,29],[57,29],[38,58],[36,64],[40,68],[46,58],[49,55],[52,59],[54,55],[62,58],[64,64],[60,68],[48,81],[52,81]];
 left=pores.map(([x,y])=>{let el=place('pore',x,y);el.style.scale=.8+rand()*.45;return {el}})
 }else if(n===2){
 left=placeHoofMud()
 }else tidyRoom()
}

