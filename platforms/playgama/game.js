const $=id=>document.getElementById(id),rand=Math.random;
const points=[[110,165,1],[147,135,.73],[156,178,.63],[275,126,.9],[320,146,1.06],[300,187,.62],[355,108,.54],[326,248,.85],[365,262,.63],[464,160,1.13],[505,140,.62],[511,189,.81],[451,206,.57],[541,269,1],[591,259,.86],[567,305,.69],[633,210,.75],[669,228,.84],[714,209,.59],[791,213,.72],[822,188,.6],[471,366,.81],[505,395,.67],[509,357,.5]];
for(let [x,y,r] of [[82,193,7],[112,202,4],[132,218,10],[165,209,5],[235,116,9],[210,130,5],[397,133,8],[410,147,4],[424,132,6],[598,181,9],[575,192,5],[731,234,8],[750,222,5],[837,162,5],[854,149,4]]) $('spots').innerHTML+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+r*1.3+'" ry="'+r+'"/>';
function bubble(x,y,size,ambient=false){
 let el=document.createElement('i');if(ambient)el.className="ambient";el.style.cssText='left:'+x+'px;top:'+y+'px;width:'+size+'px';$('water').append(el);
 let dx=(rand()-.5)*110,dy=ambient?-innerHeight-90:-45-rand()*95;
 let a=el.animate([{opacity:0,transform:'scale(.3)'},{offset:.15,opacity:.9},{transform:'translate('+dx+'px,'+dy+'px)',opacity:0}],{duration:ambient?11000+rand()*9000:650+rand()*600,iterations:ambient?Infinity:1,delay:ambient?-rand()*19000:0});a.onfinish=()=>el.remove()
}
for(let i=0;i<42;i++)bubble(rand()*innerWidth,innerHeight+10,4+rand()**2*27,true);
let active=window.zenSaved.sound!==false,ctx,left,drag=null,last,pinched=null;
let masterGain, pendingSounds=[];
let touchFeedbackUntil=0,lastHaptic=0,touchGesture=false,pendingTap=null;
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
     ctx=new AudioContextClass();
     masterGain=ctx.createGain();
     masterGain.gain.value=canPlayAudio()?1:0;
     masterGain.connect(ctx.destination);
     ctx.addEventListener('statechange',flushSounds);
   }
   if(ctx.state==='running')flushSounds();
   else ctx.resume().then(flushSounds).catch(()=>{});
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
function syncPlatformAudio(){
 if(!canPlayAudio()){
   pendingSounds=[];if(masterGain)masterGain.gain.value=0;
   if(typeof stopWashAudio==='function')stopWashAudio(true);
 }else if(masterGain)masterGain.gain.value=1;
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
 ['鲸鱼去藤壶','点一下或轻拉，用手抠掉藤壶','鲸鱼干干净净啦！','sea'],
 ['双手挤痘痘','双指合拢，或按住痘痘再松开','肌肤清爽啦！','face'],
 ['修马掌','拖动小铲子，铲掉泥块','新马掌装好啦！','hoof'],
 ['整理房间','把物品拖到对应的收纳箱','房间收好啦！','room'],
 ['高压洗车','移动水枪，冲掉泥浆','车身闪闪发亮！','car'],
 ['绵羊剪毛','滑动推剪，剪下羊毛','轻松又凉快！','sheep'],
 ['冰箱补货','拖动食物，填满对应位置','冰箱装满啦！','fridge'],
 ['清洁牙齿','来回刷掉牙垢','笑容亮晶晶！','teeth'],
 ['清洗地毯','滑动刷子，洗掉污渍','地毯焕然一新！','rug'],
 ['小猫洗澡','轻轻搓洗，洗掉泥点','小猫香喷喷！','cat'],
 ['切彩虹肥皂','沿虚线向下划，切出彩虹条','切得真整齐！','soap'],
 ['宝剑翻新','滑动砂块，磨掉锈迹','剑身亮起来了！','sword'],
 ['清理泳池','滑动捞网，捞出落叶','泳池清澈见底！','pool'],
 ['整理行李箱','把用品拖到对应的位置','准备出发！','case'],
 ['海龟清理','点一下或轻拉，用手抠掉藤壶','海龟可以出发啦！','turtle']
];
let level=0,score,total,phase,held,offset,finished=new Set();
finished=new Set(window.zenSaved.done);
const stage=$('stage'),menu=$('menu');
$('choose').onclick=()=>{
 pausePlay(); stop(); endReview(); $('cards').replaceChildren();
 levels.forEach(([name],i)=>{
 let b=document.createElement('button');b.className=i===level?'current':'';
 b.innerHTML='<img alt="" width="320" height="180" decoding="async" loading="lazy" src="'+levelImage(i,true)+'">'+(finished.has(i)?'✓ ':'')+(i+1)+' · '+name;
 b.onclick=()=>{menu.close();start(i)};$('cards').append(b)
 });menu.showModal();$('cards').querySelector('.current').scrollIntoView({block:'nearest'})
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
  const next = (n + 1) % levels.length;
  const prefetch=()=>{
    if(version!==loadVersion||window.zenWelcome||document.hidden||navigator.connection?.saveData)return;
    if(upcoming?.index!==next)upcoming={index:next,image:prepareScene(next,'low')};
  };
  if(window.requestIdleCallback)window.requestIdleCallback(prefetch,{timeout:1500});
  else setTimeout(prefetch,450);
}

function renderScene(n, image){
 stop();endReview();surface=null;
 $('compare').hidden=true;$('overview-open').hidden=true;
 level=n;score=phase=0;left=[];stage.replaceChildren();stage.classList.remove('result-stars');delete stage.dataset.sortStyle;$('targets').replaceChildren();
 const [name,msg]=levels[n];document.body.classList.toggle('other',!!n);$('game').hidden=!!n;
 stage.hidden = !n;
 $('hint').hidden = false;
 $('back').replaceChildren();
 $('back').style.backgroundImage = n ? 'url('+levelImage(n)+')' : 'none';
 layout();
 $('level').textContent='第'+(n+1)+'关 · '+name;$('hint').className='';$('msg').textContent=msg;
 if(!n){
 left=points.map(([x,y,s])=>({x:x+rand()*10-5,y:y+rand()*10-5,s,barnacle:true}));
 $('targets').innerHTML=left.map(({x,y,s})=>'<g transform="translate('+x+' '+y+') rotate('+(rand()*50-25)+') scale('+s+')"><use href="#shell"/></g>').join('');
 left.forEach((p,i)=>p.el=$('targets').children[i])
 }else if(n<4) setup(n);else setupExtra(n);
 remember();
 if (n) stage.prepend(image);
 else $('back').append(image);
 total=surface?100:left.length+(n===2?nails.length:0);$('total').textContent=surface?'%':'/ '+total;$('num').textContent=0;$('bar').style.width='0%'
}
function hit(p,x,y){
 if(!p||!left.includes(p))return;
 haptic(level===1?14:10);
 left.splice(left.indexOf(p),1);score++;$('num').textContent=score;$('bar').style.width=100*score/total+'%';
 if(p.dock)[x,y]=seatSort(p);
 else if(p.stays||(level===2&&phase)||level===26||level===27)p.el.classList.add('fixed');
 else if(p.barnacle)animateBarnacle(p);
 else if(level===1){
  pimpleBurst(x,y);
  p.el.animate([{transform:'scale(.72,1.08)'},{transform:'scale(1.3,.62)',opacity:.72,offset:.28},{transform:'scale(.35)',opacity:0}],{duration:380,easing:'ease-out'}).onfinish=()=>p.el.remove();
 }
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
 $('hint').className='done';$('msg').textContent=finished.size===levels.length?'全部关卡完成！':levels[level][2];$('again').textContent=level===levels.length-1?'从头再玩':'下一关';
 hideSceneCues();$('compare').hidden=false;$('overview-open').hidden=finished.size!==levels.length;
 if(level===38)stage.classList.add('result-stars');
 showSceneFinish();playFinish(material||stage.dataset.sortStyle);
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
function pluckBarnacle(){
 const p=pinched,{x,y}=centerOf(p);
 stop();hit(p,x,y);
}
function scrape(e){
 if(window.zenPaused||adBusy)return;
 if(level===1){movePimpleSqueeze(e);return}
 if(drag!==e.pointerId)return;
 noteTouch(e);
 const aim=aimEvent(e),{x,y}=aim;
 if(pendingTap)return;
 if(pinched){
  if(touchGesture){
   const c=centerOf(pinched);
   showTouchAim(c,true,'target');
   // Keep the real target selected and pluck only when the finger leaves.
   return;
  }
  last??={x,y};
  Object.assign($('finger').style,{left:x+'px',top:y+'px'});
  if(Math.hypot(x-last.x,y-last.y)>=8)pluckBarnacle();
  return;
 }
 if(held){const point=sortAim(e,held);moveSort(held,point.x,point.y);return}
 if(touchGesture&&surface?.tool!=='spray')showTouchAim(aim);
 const a=last||aim,b=aim;last=b;
 if(surface){wash(a,b);return}
 if(level===10){sliceSoap(a,b);return}
 strokeTargets(a,b);
}
function stop(){
 if(typeof pauseWash==='function')pauseWash();
 if(typeof stopWashAudio==='function')stopWashAudio();
 if(level===1)clearPimpleSqueeze();
 if(held){clearSort(held);held.el.style.left=held.x+'%';held.el.style.top=held.y+'%';held=null}
 if(pinched){pinched.el.classList.remove('pinched');pinched=null}
 if(pendingTap){pendingTap.p.el.classList.remove('touch-selected');pendingTap=null}
 $('finger').setAttribute('hidden','');
 $('brush').setAttribute('hidden','');showTouchAim(null,false);
 drag=null;last=null;touchGesture=false;document.body.style.cursor='';
}
window.onpointerdown=e=>{
 if(window.zenWelcome||window.zenPaused||adBusy||loading||menu.open||e.target.closest('header,footer,dialog,#loading,#compare')||(!left.length&&!surface)||drag!==null||e.button!==0)return;
 noteTouch(e);
 if(level===1){startPimpleSqueeze(e);return}
 const touch=e.pointerType==='touch';
 if((level===2&&phase)||newTapLevels.includes(level)){
  const p=touch?touchTarget(e):level===2?findTarget(e.clientX,e.clientY):left.find(p=>p.el.contains(e.target));
  if(!p)return;
  if(!touch){if(level===2)strikeHoof(e,p);else tapTarget(p);return}
  pendingTap={p,level};p.el.classList.add('touch-selected');
  beginPlay();drag=e.pointerId;touchGesture=true;document.body.setPointerCapture(drag);return;
 }
 if(left[0]?.barnacle){
  pinched=touchTarget(e);if(!pinched)return;
  acceptSceneGuide();pinched.el.classList.add('pinched');if(!touch)$('finger').removeAttribute('hidden');
 }else if(left[0]?.dock){
  held=left.find(p=>p.el.contains(e.target))||(touch?touchTarget(e):null);if(!held)return;
  const c=centerOf(held);
  held.grab=c;held.origin={x:e.clientX,y:e.clientY,center:c};
  offset=touch?{x:0,y:0}:{x:e.clientX-c.x,y:e.clientY-c.y};
  acceptSceneGuide();held.el.classList.add('lifted');held.bin.classList.add('glow');
  if(touch)held.bin.classList.add('touch-slot');
 }
 beginPlay();drag=e.pointerId;touchGesture=touch;
 document.body.setPointerCapture(drag);if(pinched)document.body.style.cursor='none';scrape(e)
};
window.onpointermove=scrape;
window.onpointerup=e=>{
 if(level===1){endPimpleSqueeze(e);return}
 if(e.pointerId!==drag)return;
 noteTouch(e);
 if(pendingTap){
  const {p,level:n}=pendingTap;
  stop();
  if(n===level&&left.includes(p)){if(n===2)strikeHoof(e,p);else tapTarget(p)}
  return;
 }
 if(pinched){pluckBarnacle();return}
 if(held){
  const {x,y}=sortAim(e,held);
  if(sortFits(held,x,y)){const p=held;held=null;hit(p,x,y)}
  else nudgeSort(held,x,y);
 }else if(surface)flushWash(surface,false);
 stop()
};
window.onpointercancel=window.onlostpointercapture=e=>{
 if(level===1){if(squeezePointers.has(e.pointerId))clearPimpleSqueeze()}
 else if(e.pointerId===drag)stop()
};window.onblur=()=>{stop();hideSceneCues()};
const ratio=[0,1.777,1.777,1.777],zoom=[0,2.08,2.05,1.18];
const nails=[[33.5,41],[33.2,57],[36.6,73],[42.3,84],[56.4,84],[62,73],[65.4,57],[65,41]];
function shoe(){
 phase=1;$('msg').textContent='用小锤子敲钉子，每颗两下';
 let iron=place('iron',50,50,'<svg viewBox="0 0 500 281" preserveAspectRatio="none" width="100%" height="100%"><defs><linearGradient id="steel" x2=".35" y2="1"><stop stop-color="#94b2cd"/><stop offset=".4" stop-color="#f6fcff"/><stop offset=".55" stop-color="#98acc6"/><stop offset="1" stop-color="#daedff"/></linearGradient></defs>'+['#465372','url(#steel)','#8198af'].map((color,i)=>'<path d="M183 85 C140 153 176 247 246 247 S353 153 310 85" fill="none" stroke="'+color+'" stroke-width="'+[32,28,3][i]+'" stroke-linecap="round"/>').join('')+'</svg>');
 iron.style.cssText+=';width:100%;height:100%;pointer-events:none';
 left=nails.map(([x,y])=>({el:place('nail',x,y),strikes:0}));
 showSceneGuide()
}
function setup(n){
 if(n===1){
 let pores=[[46,24],[50,21],[54,25],[43,28],[49,29],[57,29],[38,58],[41,61],[36,64],[40,68],[46,58],[49,55],[52,59],[54,55],[59,62],[62,58],[64,64],[60,68],[48,81],[52,81]];
 left=pores.map(([x,y])=>{let el=place('pore',x,y);el.style.scale=.8+rand()*.45;return {el}})
 }else if(n===2){
 left=[[39,36],[37,48],[43,51],[41,62],[36,60],[43,74],[50,72],[55,79],[58,64],[61,51],[59,36],[54,55]].map(([x,y])=>({el:place('mud',x,y,'<svg viewBox="0 0 60 60"><path d="M6 32Q-1 14 17 13Q25 -3 40 11Q58 9 54 28Q65 46 43 49Q28 60 18 49Q1 49 6 32" fill="#94512f" stroke="#653623" stroke-width="4"/><path d="M10 28Q16 13 31 14M38 18L44 22" fill="none" stroke="#cf8950" stroke-linecap="round" stroke-width="6"/><ellipse cx="34" cy="40" rx="12" ry="6" fill="#713822"/></svg>')}))
 }else tidyRoom()
}

