let surface=null, previous, beforeWhaleFace, audioTime=0;
const whaleFace=$('whale-face'),whaleScene=$('scene');
const whaleMouth=whaleFace.querySelector('.whale-mouth'),whaleBrow=whaleFace.querySelector('.whale-brow');
const whaleGaze=whaleFace.querySelector('.whale-gaze'),whaleSmile=whaleFace.querySelector('.whale-happy-eye'),whaleCheek=whaleFace.querySelector('.whale-cheek');
let whaleMood=0,whaleFrame;
function paintWhaleMood(mood){
 whaleMood=mood;
 const mix=(a,b)=>(a+(b-a)*mood).toFixed(2);
 whaleMouth.setAttribute('d',`M29 287Q${mix(79,68)} ${mix(273,331)} 150 ${mix(300,302)}M141 ${mix(293,294)}Q${mix(151,151)} ${mix(294,295)} 155 ${mix(304,308)}`);
 whaleBrow.setAttribute('d',`M194 ${mix(217,212)}Q205 ${mix(213,200)} 221 ${mix(198,207)}`);
 const smile=Math.max(0,(mood-.76)/.24);
 const open=.68+.31*Math.sin(Math.PI*mood*.84)-.58*smile;
 whaleGaze.setAttribute('transform',`translate(0 251) scale(1 ${open.toFixed(3)}) translate(0 -251)`);
 whaleGaze.setAttribute('opacity',(1-smile).toFixed(3));
 whaleSmile.setAttribute('opacity',smile.toFixed(3));
 whaleCheek.setAttribute('opacity',mix(.4,1));
}
function stopWhaleMood(){
 if(whaleFrame!==undefined)cancelAnimationFrame(whaleFrame);
 whaleFrame=undefined;
}
function easeWhaleMood(to){
 stopWhaleMood();
 if(reduceMotion.matches){paintWhaleMood(to);return}
 const from=whaleMood,start=performance.now();
 const tick=now=>{
   const t=Math.max(0,Math.min(1,(now-start)/240));
   paintWhaleMood(from+(to-from)*(1-(1-t)**2));
   whaleFrame=t<1?requestAnimationFrame(tick):undefined;
 };
 whaleFrame=requestAnimationFrame(tick);
}
// 底图已画好笑脸，只重建五官覆盖的窄条皮肤，保留周围光影。
const girlSkinBands=[
 [[531,366,384],[553,334,371],[598,303,344],[648,284,334],[701,282,332],[740,294,345],[754,321,349]],
 [[497,473,502],[511,438,514],[550,418,522],[579,416,517],[616,425,495],[663,426,484],[700,431,492],[731,454,506],[755,483,514],[766,495,515]]
];
let girlSkinPatch,girlFace;
function buildGirlSkin(image){
 const w=836,h=471;
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 ctx.drawImage(image,0,0,w,h);
 const source=ctx.getImageData(0,0,w,h).data,patch=ctx.createImageData(w,h);
 const mouth=[[716,617,653],[733,611,666],[765,615,704],[803,621,732],[844,621,737],[890,617,723],[924,614,685],[942,611,663],[952,617,642]];
 for(const [band,mirror] of [...girlSkinBands.map(b=>[b,false]),...girlSkinBands.map(b=>[b,true]),[mouth,false]]){
   for(let i=1;i<band.length;i++){
     const [from,top,bottom]=band[i-1],[to,nextTop,nextBottom]=band[i];
     for(let x=Math.ceil(from/2);x<to/2;x++){
       const t=(2*x-from)/(to-from),px=mirror?834-x:x;
       const minY=(top+(nextTop-top)*t)/2,maxY=(bottom+(nextBottom-bottom)*t)/2;
       const a=(Math.floor(minY)*w+px)*4,b=(Math.ceil(maxY)*w+px)*4;
       const skinA=source[a]>190?a:b,skinB=source[b]>190?b:skinA;
       for(let y=Math.ceil(minY);y<maxY;y++){
         const blend=(y-minY)/(maxY-minY),alpha=Math.min(1,(y-minY)/3,(maxY-y)/3,(x-band[0][0]/2)/3,(band[band.length-1][0]/2-x)/3);
         const p=(y*w+px)*4;
         for(let c=0;c<3;c++)patch.data[p+c]=source[skinA+c]+(source[skinB+c]-source[skinA+c])*blend;
         patch.data[p+3]=255*alpha;
       }
     }
   }
 }
 ctx.putImageData(patch,0,0);return canvas
}
function mountGirlFace(image){
 girlSkinPatch??=buildGirlSkin(image);if(!girlSkinPatch)return;
 const eye='<path class="girl-eye" fill="#ffefe1"/><g class="girl-iris" clip-path="url(#girl-eye-opening)"><g transform="translate(649 479)"><ellipse rx="32" ry="34" fill="#965533"/><ellipse rx="20" ry="24" fill="#49241c"/><ellipse cx="-8" cy="-10" rx="6" ry="5" fill="#fff3e2"/></g></g><path class="girl-lid" fill="#542116"/><path class="girl-lashes" fill="#542116" d="M12-14Q-18-9-32-33Q-28-8-11 0Q-27 3-42-10Q-34 15-3 16Z"/><path class="girl-brow" fill="#884422"/>';
 const layer=sceneOverlay('girl-expression',`<svg viewBox="0 0 1672 941" preserveAspectRatio="none"><defs><clipPath id="girl-eye-opening"><path/></clipPath></defs><g>${eye}</g><g transform="translate(1668) scale(-1 1)">${eye}</g><path class="girl-mouth" fill="#a83938"/><path class="girl-tongue" fill="#f16c79"/></svg>`);
 const canvas=document.createElement('canvas');canvas.width=girlSkinPatch.width;canvas.height=girlSkinPatch.height;
 canvas.getContext('2d').drawImage(girlSkinPatch,0,0);layer.prepend(canvas);stage.prepend(layer);
 const pair=cls=>layer.querySelectorAll('.girl-'+cls);
 girlFace={layer,value:0,target:0,brows:pair('brow'),eyes:pair('eye'),eyeClip:layer.querySelector('#girl-eye-opening path'),lids:pair('lid'),lashes:pair('lashes'),mouth:pair('mouth')[0],tongue:pair('tongue')[0]};
 paintGirlMood(girlFace,0)
}
function paintGirlMood(face,mood){
 face.value=mood;
 const m=(a,b)=>+(a+(b-a)*mood).toFixed(2);
 const relax=Math.min(1,mood/.46),smile=Math.max(0,(mood-.46)/.54);
 const squint=Math.max(0,Math.min(1,(mood-.4)/.46));
 const close=squint*squint*(3-2*squint),eyeMix=(a,b)=>a+(b-a)*close;
 const outerY=eyeMix(484,504),innerY=eyeMix(494,503);
 const x1=eyeMix(584,611),x2=eyeMix(691,681),y1=eyeMix(449,448),y2=eyeMix(435,445);
 const outer=`548 ${outerY}`,inner=`751 ${innerY}`;
 const opening=`M${outer} C${x1} ${y1} ${x2} ${y2} ${inner} C${x2} ${eyeMix(527,445)} ${x1} ${eyeMix(534,448)} ${outer}Z`;
 const lid=`M${outer} C${eyeMix(584,610)} ${eyeMix(440,417)} ${eyeMix(691,690)} ${eyeMix(427,409)} ${inner} C${x2} ${y2} ${x1} ${y1} ${outer}Z`;
 face.eyeClip.setAttribute('d',opening);
 for(let i=0;i<2;i++){
   face.brows[i].setAttribute('d',`M${m(545,538)} ${m(363,374)} C${m(603,583)} ${m(345,306)} ${m(670,716)} ${m(327,259)} ${m(733,741)} ${m(304,331)} C${m(725,668)} ${m(328,307)} ${m(625,593)} ${m(369,322)} ${m(545,538)} ${m(363,374)}Z`);
   face.eyes[i].setAttribute('d',opening);
   face.lids[i].setAttribute('d',lid);
   face.lashes[i].setAttribute('transform',`translate(548 ${outerY-8})`);
 }
 const left=773-15*relax-28*smile,right=897+16*relax+28*smile;
 const edge=664-10*relax-29*smile,top=634+19*relax-7*smile,base=667-10*relax+99*smile;
 const start=`M${left} ${edge}`,bottom=`C${868+49*smile} ${base} ${806-50*smile} ${base} ${left} ${edge}Z`;
 face.mouth.setAttribute('d',`${start} C${808-63*smile} ${top} ${860+65*smile} ${top} ${right} ${edge} ${bottom}`);
 face.tongue.setAttribute('d',`${start} C${808-63*smile} ${top+16*smile} ${860+65*smile} ${top+16*smile} ${right} ${edge} ${bottom}`);
 face.tongue.setAttribute('opacity',smile);
 face.layer.style.opacity=Math.min(1,Math.max(0,(1-mood)/.1));
}
function stopGirlMood(){
 if(girlFace?.frame!==undefined)cancelAnimationFrame(girlFace.frame);
 girlFace=null;
}
function easeGirlMood(to){
 const face=girlFace;if(!face||face.target===to)return;
 face.target=to;
 if(face.frame!==undefined)cancelAnimationFrame(face.frame);
 face.frame=undefined;
 if(reduceMotion.matches){paintGirlMood(face,to);return}
 const from=face.value,start=performance.now();
 const tick=now=>{
   const t=Math.max(0,Math.min(1,(now-start)/270));
   paintGirlMood(face,from+(to-from)*(1-(1-t)**2));
   face.frame=t<1?requestAnimationFrame(tick):undefined;
 };
 face.frame=requestAnimationFrame(tick);
}
function remember(image){
 stopWhaleMood();stopGirlMood();stopSceneBrows();beforeWhaleFace=null;whaleScene.classList.remove('whale-relieved');
 previous=level?document.createElement('div'):$('targets').cloneNode(true);
 if(!level){
   paintWhaleMood(0);
   beforeWhaleFace=whaleFace.cloneNode(true);beforeWhaleFace.removeAttribute('id');
   previous.removeAttribute('id');return
 }
 if(level===1)mountGirlFace(image);else mountSceneCare();
 previous.className='before';
 for(const child of stage.children){
   if(child.classList.contains('car-glaze'))continue;
   const copy=child.cloneNode(true);
   if(child.tagName==='CANVAS')copy.getContext('2d').drawImage(child,0,0);
   if(child.classList.contains('girl-expression')){
     copy.querySelector('canvas').getContext('2d').drawImage(child.querySelector('canvas'),0,0);
     copy.querySelector('#girl-eye-opening').id='girl-before-eye-opening';
     copy.querySelectorAll('.girl-iris').forEach(iris=>iris.setAttribute('clip-path','url(#girl-before-eye-opening)'));
   }
   previous.append(copy)
 }
 if(level===21)mountAquariumFronds();
}
function showReview(){
 stopRadioMusic?.();endReview();
 if(level){stage.append(previous);stage.classList.add('review')}
 else{
   whaleFace.after(beforeWhaleFace);
   whaleScene.append(previous);whaleScene.classList.add('whale-review');
 }
 $('compare').textContent='开局画面'
}
function endReview(){
 hideSceneCues();
 document.querySelectorAll('.tap-effect').forEach(el=>el.remove());
 previous?.remove();beforeWhaleFace?.remove();
 whaleScene.classList.remove('whale-review');stage.classList.remove('review');
 $('compare').textContent='按住看之前'
}
const compare=$('compare'),compareKeys=[' ','Enter'];
compare.onpointerdown=e=>{
 if(e.button!==0)return;
 e.currentTarget.setPointerCapture(e.pointerId);
 showReview()
};
compare.onpointerup=compare.onpointercancel=compare.onlostpointercapture=compare.onblur=endReview;
compare.onkeydown=e=>{
 if(compareKeys.includes(e.key)){e.preventDefault();if(!e.repeat)showReview()}
 else if(e.key==='Escape')endReview()
};
compare.onkeyup=e=>{if(compareKeys.includes(e.key))endReview()};

const washAfterTargets=new Set([12,14,21]);
const sceneCareWashStart=.4;
const guideKey='zenGestureGuideV1',seenGuides=new Set();
try{
 const saved=JSON.parse(localStorage.getItem(guideKey)||'[]');
 if(Array.isArray(saved))saved.forEach(key=>seenGuides.add(key));
}catch{}
const guideLabels={
 pluck:['轻点藤壶','Tap a barnacle','Нажмите на нарост'],
 scrapeShell:['用小铲子轻铲藤壶','Scoop off a barnacle','Снимите нарост лопаткой'],
 pimple:['轻点痘痘','Tap a spot','Нажмите на прыщик'],
 scoop:['轻点泥块','Tap a clump of mud','Нажмите на комок грязи'],
 knock:['轻点钉子','Tap a nail','Нажмите на гвоздь'],
 drop:['拖到对应位置','Drag to the matching spot','Перетащите на нужное место'],
 spray:['按住拖动冲洗','Hold and sweep to rinse','Удерживайте и ведите, чтобы смыть'],
 sponge:['用海绵来回擦','Move the sponge back and forth','Водите губкой туда и обратно'],
 clippers:['沿着羊毛慢慢推剪','Glide the clippers over the wool','Ведите машинку по шерсти'],
 toothbrush:['顺着牙齿轻刷','Brush gently along the teeth','Мягко ведите щёткой по зубам'],
 brush:['在污渍上来回轻刷','Brush back and forth over the marks','Проведите щёткой по пятнам'],
 squeegee:['从上往下刮','Pull the squeegee down','Ведите скребок сверху вниз'],
 cloth:['用软布来回擦','Wipe back and forth with the cloth','Протрите мягкой тканью'],
 polish:['沿着剑身横向打磨','Polish along the blade','Полируйте вдоль лезвия'],
 eraser:['用板擦来回擦','Move the eraser back and forth','Водите губкой по доске'],
 grooves:['沿贝壳纹路上下刷','Brush along the shell grooves','Ведите щёткой вдоль бороздок'],
 cutter:['沿虚线向下切','Slice down the dotted line','Режьте вниз по пунктиру'],
 net:['用捞网扫过落叶','Sweep the net over a leaf','Проведите сачком по листочку'],
 comb:['顺着毛流向下梳','Comb downward with the fur','Расчёсывайте шерсть сверху вниз'],
 glue:['沿裂纹慢慢划过','Trace along the crack','Медленно проведите вдоль трещины'],
 key:['轻按松动的键帽','Tap a loose keycap','Нажмите на расшатанную клавишу'],
 shears:['轻点枯叶剪掉','Tap a dry leaf to trim it','Нажмите на сухой лист, чтобы срезать'],
 light:['轻点一颗星星','Tap a star to light it','Нажмите на звезду, чтобы зажечь']
};
// 剑与地毯沿用各自底图，显示顺序不参与洗涤分支。
const swordWashId=levels[8][3]==='sword'?8:11,rugWashId=swordWashId===8?11:8;
const washGuidePaths={
 4:[151,108,237,112],5:[153,108,240,103],7:[168,142,231,142],[rugWashId]:[101,94,174,112],
 9:[167,130,239,123],[swordWashId]:[194,119,287,116],12:[118,94,185,113],14:[160,102,226,107],
 15:[141,112,164,138],17:[145,113,234,109],19:[143,113,239,108],20:[144,48,144,141],
 21:[177,166,209,164],23:[169,124,231,122],24:[145,138,218,132],30:[164,71,229,72],
 33:[163,64,228,59],35:[126,91,219,73],37:[204,64,204,139]
};
const repeatGuide=new Set(['sponge','toothbrush','brush','cloth','polish','eraser','grooves']);
for(const labels of Object.values(guideLabels))newTranslation(...labels);
let sceneGuide, residueCue;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
function appendPluckHand(container){
 const ns='http://www.w3.org/2000/svg';
 const hand=document.createElementNS(ns,'svg'),art=document.createElementNS(ns,'use');
 hand.setAttribute('class','pluck-hand');
 hand.setAttribute('viewBox','0 0 80 80');
 art.setAttribute('href','#pluck-hand');
 hand.append(art);container.append(hand)
}
function appendWhaleScoop(container){
 const scoop=document.createElementNS('http://www.w3.org/2000/svg','svg');
 scoop.setAttribute('class','whale-scoop');
 scoop.setAttribute('viewBox','-32 -32 64 64');
 scoop.innerHTML=actionTools.shovel;
 container.append(scoop)
}
function showPolishCue(cls,x,y,lifetime){
 const el=document.createElement('span');
 el.className=cls;
 el.setAttribute('aria-hidden','true');
 Object.assign(el.style,{left:x+'px',top:y+'px'});
 document.body.append(el);
 setTimeout(()=>el.remove(),lifetime);
 return el
}
function hideSceneCues(){
 sceneGuide?.remove();sceneGuide=null;
 residueCue?.remove();residueCue=null;
}
window.addEventListener('resize',hideSceneCues);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hideSceneCues()});
function sceneGuideKey(){return level+':'+(surface?surface.index+Number(washAfterTargets.has(level)):phase)+((level===1||level===2)?':tap':'')}
function acceptSceneGuide(){
 sceneGuide?.remove();sceneGuide=null;
 if(!level)return;
 const key=sceneGuideKey();
 if(seenGuides.has(key))return;
 seenGuides.add(key);
 try{localStorage.setItem(guideKey,JSON.stringify([...seenGuides]))}catch{}
}
function washScreenPoint(canvas,x,y){
 const r=canvas.getBoundingClientRect();
 return {x:r.left+r.width*x/400,y:r.top+r.height*y/225}
}
function showSceneGuide(){
 if((level&&seenGuides.has(sceneGuideKey()))||document.hidden||window.zenPaused||window.zenWelcome||menu.open||$('hint').classList.contains('done'))return;
 sceneGuide?.remove();
 let point,to,kind;
 if(surface){
  kind=level===37?'grooves':surface.tool;
  const [x,y,tx,ty]=washGuidePaths[level];
  point=washScreenPoint(surface.canvas,x,y);
  to=washScreenPoint(surface.canvas,surface.tool==='squeegee'?x:tx,surface.tool==='squeegee'?y+60:ty);
 }else{
  const targets=left.map(p=>({p,...centerOf(p)})).filter(({x,y})=>x>22&&x<innerWidth-22&&y>54&&y<innerHeight-52);
  targets.sort((a,b)=>Math.hypot(a.x-innerWidth/2,a.y-innerHeight/2)-Math.hypot(b.x-innerWidth/2,b.y-innerHeight/2));
  point=targets[0];if(!point)return;
  kind=point.p.barnacle?(level?'pluck':'scrapeShell'):point.p.dock?'drop':({1:'pimple',2:phase?'knock':'scoop',10:'cutter',26:'key',32:'shears',38:'light'})[level]||targetTools[level];
  if(kind==='drop')to=centerOf({el:point.p.bin});
  if(kind==='net'||kind==='comb'||kind==='glue'){
    const dx=kind==='net'?25:kind==='glue'?11:0,dy=kind==='net'?-8:kind==='glue'?15:24;
    to={x:point.x+dx,y:point.y+dy};point={x:point.x-dx,y:point.y-dy};
  }
  if(kind==='cutter'){
    const r=stage.getBoundingClientRect();
    to={x:point.x,y:r.top+r.height*.66};point={x:point.x,y:r.top+r.height*.27};
  }
 }
 if(!guideLabels[kind])return;
 const dx=(to?.x??point.x)-point.x,dy=(to?.y??point.y)-point.y;
 const el=sceneGuide=showPolishCue('zen-gesture',point.x,point.y,3650);
 el.dataset.gesture=kind;
 if(repeatGuide.has(kind))el.dataset.repeat='';
 el.style.setProperty('--gx',dx+'px');el.style.setProperty('--gy',dy+'px');
 el.style.setProperty('--run',Math.hypot(dx,dy)+'px');el.style.setProperty('--angle',Math.atan2(dy,dx)+'rad');
 const label=document.createElement('b');
 label.textContent=translate(guideLabels[kind][0]);
 const margin=Math.min(104,innerWidth/2);
 label.style.left=Math.max(margin-point.x,Math.min(innerWidth-margin-point.x,0))+'px';
 if(point.y>innerHeight-115)el.classList.add('above');
 el.innerHTML='<i class="zen-guide-track"></i><i class="zen-guide-contact"></i>';
 if(kind==='pluck')appendPluckHand(el);
 if(kind==='scrapeShell')appendWhaleScoop(el);
 el.append(label)
}
function polishEffect(x,y,kind){
 const el=showPolishCue('zen-material',x,y,560);
 el.dataset.material=kind
}
function placeHoofMud(){
 const clumps=[
   [39,36,-32],[37,51,-17,9],[40,68,57],[46,80,-21],
   [50,55,-29,8],[53,73,75,9],[59,37,32],[61,52,25],[60,68,39,9]
 ];
 const shapes=['M6 31L9 19 19 16 24 9 39 12 44 19 52 22 54 35 46 46 33 50 25 45 16 47 8 40Z','M5 34L11 25 11 17 25 11 34 14 42 10 50 20 48 27 55 33 50 44 37 47 28 52 19 46 10 46Z','M5 26L13 22 18 12 28 14 37 8 45 16 47 23 54 28 51 41 41 49 29 46 22 51 12 44 9 35Z'];
 return clumps.map(([x,y,angle,width],i)=>{
   const el=place('mud',x,y,`<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M1 37L3 24 15 13 34 7 49 13 59 25 56 42 46 53 23 56 7 49Z" fill="#704324" opacity=".45"/><path d="${shapes[i%3]}" fill="${['#785033','#89603c','#6e492d'][i%3]}" stroke="#533624" stroke-width="2.2" stroke-linejoin="round"/><path d="M16 25L20 21 27 21M34 34L30 29 33 22M30 29L24 32 23 39M34 34L42 35 46 31M34 34L32 43" fill="none" stroke="#4e3121" stroke-width="1.7" stroke-linecap="round" opacity=".68"/><path d="M12 29L16 21 20 20M35 16L42 19 44 24M39 43L45 40" fill="none" stroke="#c3966b" stroke-width="2.2" stroke-linecap="round" opacity=".76"/><path d="M15 34h1m6-14h1m15 7h1m4 11h1m-17 4h1m-13-1h1m31-21h1" stroke="#d1ae82" stroke-width="1.5" stroke-linecap="round" opacity=".65"/></svg>`);
   el.style.setProperty('--mud-angle',angle+'deg');
   if(width)el.style.width=width+'cqh';
   return {el,tool:'shovel'}
 });
}
function clearHoofMud(el){
 if(reduceMotion.matches){el.remove();return}
 el.animate([{transform:'scale(1)'},{transform:'translateY(-3px) scale(1.06)',offset:.24},{transform:'translate(6px,12px) rotate(12deg) scale(.66)',opacity:0}],{duration:190,easing:'ease-out'}).onfinish=()=>el.remove()
}
function placeHorseshoe(){
 const curve='M183 85 C140 153 176 247 246 247 S353 153 310 85';
 const metal=[['#383238',33],['#536275',31],['url(#steel)',27],['#eef9ff',2,.36]];
 place('iron',50,50,`<svg viewBox="0 0 500 281" preserveAspectRatio="none" width="100%" height="100%" fill="none" stroke-linecap="round" aria-hidden="true"><defs><linearGradient id="steel" x1=".15" y1="0" x2=".88" y2="1"><stop stop-color="#a6b7c2"/><stop offset=".26" stop-color="#f3f9fb"/><stop offset=".43" stop-color="#9aafbd"/><stop offset=".68" stop-color="#748a9c"/><stop offset="1" stop-color="#d5e4eb"/></linearGradient></defs>${metal.map(([color,width,opacity=1])=>`<path d="${curve}" stroke="${color}" stroke-width="${width}" opacity="${opacity}"/>`).join('')}<path class="hoof-glint" d="${curve}" pathLength="100" stroke="#fff8e5" stroke-width="5"/></svg>`);
}
function animateBarnacle(p,x,y){
 if(reduceMotion.matches){p.el.remove();return}
 if(!level)appendWhaleScoop(showPolishCue('whale-scoop-tap tap-effect',x,y,340));
 else appendPluckHand(showPolishCue('whale-hand-tap tap-effect',x,y,300));
 const frames=[{translate:'0 -2px',rotate:'-5deg',scale:'1.08'},{translate:'-2px -7px',rotate:'8deg',scale:'1.15',offset:.25},{translate:'0 -25px',rotate:'-28deg',scale:'.6',opacity:0}];
 p.el.firstElementChild.animate(frames,{duration:280,easing:'ease-out'}).onfinish=()=>p.el.remove()
}
const sortMaterials={case:'fabric',yarn:'fabric',garden:'earth',jewelry:'metal',buttons:'key',cupcakes:'treat',cake:'treat',macarons:'treat',bento:'treat'};
const targetMaterials={1:'soft',12:'water',16:'fabric',21:'water',26:'key',27:'ceramic',32:'leaf',38:'light'};
const materialDebris={earth:'sludge',water:'water',leaf:'leaf',cut:'cut'};
function polishHit(p,x,y){
 acceptSceneGuide();
 if(!level)easeWhaleMood(score/total);
 else if(level===1)easeGirlMood(score/total);
 else advanceSceneCare(score/total*(washAfterTargets.has(level)?sceneCareWashStart:1));
 if(p.dock){residueCue?.remove();residueCue=null}
 const kind=p.barnacle?'shell':p.dock?(sortMaterials[stage.dataset.sortStyle]||'slot'):level===2?(phase?'metal':'earth'):targetMaterials[level]||'slot';
 if(level===1)playPimplePop();
 else if(kind==='light')pop([523,587,659,784][(score-1)%4]);
 else if(!p.dock||left.length)texture(({yarn:'fabric',bento:'soft',macarons:'treat'})[stage.dataset.sortStyle]||kind);
 polishEffect(x,y,kind);
 const debris=materialDebris[kind];
 if(debris&&!reduceMotion.matches)for(let i=0;i<3;i++)particle(x,y,debris);
}
function nudgeSort(p,x,y){
 if(Math.hypot(x-p.grab.x,y-p.grab.y)<16)return;
 p.missed=(p.missed||0)+1;
 if(p.missed%2===0){
   const {x:bx,y:by}=centerOf({el:p.bin});
   residueCue?.remove();residueCue=showPolishCue('zen-residue zen-slot-cue',bx,by,1250);
 }
}

function animatePimple(p,x,y){
 if(reduceMotion.matches){p.el.remove();return}
 const hands=$('squeeze-hands').cloneNode(true);
 hands.removeAttribute('id');hands.removeAttribute('hidden');hands.classList.add('squeeze-hands','tap-effect');
 Object.assign(hands.style,{left:x+'px',top:y+'px'});document.body.append(hands);
 hands.animate([{opacity:1},{opacity:1,offset:.62},{opacity:0}],{duration:310}).onfinish=()=>hands.remove();
 p.el.animate([{transform:'scale(1)'},{transform:'scale(.72,1.08)',offset:.4},{transform:'scale(1.3,.62)',opacity:.72,offset:.55},{transform:'scale(.35)',opacity:0}],{duration:380,easing:'ease-out'}).onfinish=()=>p.el.remove();
 const el=document.createElement('span');el.className='pimple-burst tap-effect';
 Object.assign(el.style,{left:x+'px',top:y+'px'});document.body.append(el);
 el.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:0},{offset:.28,transform:'translate(-50%,-19px) scale(1.18)',opacity:1},{transform:'translate(8px,-65px) rotate(35deg) scale(.55)',opacity:0}],{delay:155,duration:460,easing:'ease-out',fill:'backwards'}).onfinish=()=>el.remove();
}
const actionTools={
 shovel:`<path d="M3-8 21-26c3-3 7-2 8 1 1 2 0 4-2 6L10 0Z" fill="url(#tool-wood)" stroke="#824c32"/>
  <path d="M8-10 22-24q2-2 4-1M13-11l10-10m-5 2 5-6" stroke="#ffdfa1" stroke-width=".85" opacity=".78"/><path d="M18-13q4-3 7-7" stroke="#975534" stroke-width=".8"/>
  <path d="m1-9 9-8 8 7-8 9Z" fill="url(#tool-forged)"/><path d="m10-16 6 6" stroke="#e8f5fa" opacity=".73"/>
  <path d="M9-4 1-13c-7 0-13 4-20 9-4 3-1 11 4 16s10 7 14 4C5 11 10 3 9-4Z" fill="url(#tool-forged)"/>
  <path d="M8-5 1-12c-6 1-12 4-18 9-3 3 1 9 4 12s8 6 11 3C2 8 8 3 8-5Z" fill="url(#tool-steel)" stroke="#627d92"/>
  <path d="M5-5C3 0-2 5-9 6q-4-2-4-6C-8-4-3-7 2-8Z" fill="#f3fdff" stroke="none" opacity=".38"/>
  <path d="M-17 1q3 8 11 11m0-11 7-5m-10 4 4-3" stroke="#f5fbff" stroke-width=".75" opacity=".86"/>
  <path d="m-6 8 3-2M-3 9l2-2" stroke="#405d74" stroke-width=".62" opacity=".56"/>`,
 hammer:`<path d="M6-10q3-3 7 0l15 28q3 6-2 8-5 2-8-4L5-3Z" fill="url(#tool-wood)" stroke="#70432d"/>
  <path d="M10-5q4 6 7 13t7 12m-8-3 2 4m1-7 5 8" stroke="#ffe2a1" opacity=".75" stroke-width=".85"/>
  <path d="m4-12 9-3 6 9-10 6Z" fill="url(#tool-forged)"/>
  <path d="M-8-5-9-13-2-21q9-4 19 0l7 6-7-1-5 6-10 4-3 5Z" fill="url(#tool-steel)" stroke="#475d74"/>
  <path d="M-9-13C0-11 6-16 11-18l6 2-5 6-10 4-3 5-7-4Z" fill="url(#tool-forged)" stroke="none"/>
  <path d="M-10-7Q-4-8 2-6L3-2Q-3 2-10 0L-12-3Z" fill="url(#tool-steel)"/>
  <path d="M-11-2q7 2 13-2m-7-11q4-5 11-6m9 1 5 4" stroke="#fff" stroke-width=".88" opacity=".77"/><path d="m-6-10 2 1m7-2 3-2m9-6 3 1" stroke="#a2bcca" stroke-width=".65"/>`,
 spray:`<g class="spray-stream" stroke="none">
  <path d="M9-10C-5-5-22-8-43-14c10 10 15 15 26 17-10 4-16 10-22 18C-21 16-4 2 11-4Z" fill="url(#tool-spray-water)"/>
  <path d="M9-7Q-8-1-33-7M8-6Q-9 2-30 13m38-18Q-4 4-18 5" fill="none" stroke="#eafcff" stroke-width="1.25"/>
  <path d="m-38-10-3-1m3 12-3 1m8 15-3 2m11-5-2 1m-2-22-3-.6" stroke="#9ae9ff" stroke-width="1.7"/>
  </g>
  <path d="M18-5c-7 2-9 7-6 12l6 12 6-3-6-10q-2-4 3-6Z" fill="url(#tool-peach)" stroke="#884a56"/>
  <path d="M15 1q-2 3-.6 6l4 7" stroke="#ffe4c4" opacity=".82"/>
  <path d="M15-19 34-28q7-3 11 3l2 5q4 8-4 11L36-6q-3 2-1 6l10 22q3 6-3 9l-7 3q-5 2-8-4L17 9q-2-5 1-10l3-4-6-3Z" fill="url(#tool-spray-enamel)" stroke="#245e65" stroke-width="1.4"/>
  <path d="M21 5q4-4 10-5l10 23q2 4-2 6l-3 1q-4 2-6-3Z" fill="url(#tool-rubber)" stroke="#365666"/>
  <path d="m25 7 5-2m-3 7 5-2m-3 7 5-2m-2 7 5-2" stroke="#c3e3df" opacity=".7" stroke-width="1.2"/>
  <path d="M19-18 35-25q7-3 9 4l.7 2q-3-4-8-2l-16 7Z" fill="#e1fff4" stroke="none" opacity=".83"/>
  <path d="M41-10 35-8q-6 2-6 6m-9 9 6 14" stroke="#9fe4d3" stroke-width="1.2" opacity=".78"/>
  <path d="M33-18c2 2 3.7 3.1 3.7 4.8a3.3 3.3 0 0 1-6.6-.2c0-1.7 1.6-3.4 2.9-4.6Z" fill="#fef7d9" stroke="none"/>
  <path d="M7-15 17-20q5 2 6 12L13-2Z" fill="url(#tool-spray-brass)" stroke="#95633b"/>
  <path d="m11-16 5-2m-2 11 6-3" stroke="#fff1bf" stroke-width="1.2"/>
  <ellipse cx="9.5" cy="-8.5" rx="4.4" ry="7.3" transform="rotate(-24 9.5 -8.5)" fill="url(#tool-spray-brass)" stroke="#986639"/>
  <ellipse cx="9.4" cy="-8.3" rx="2.4" ry="4.8" transform="rotate(-24 9.4 -8.3)" fill="#285468" stroke="#ffe5a4" stroke-width=".8"/>
  <path d="m8.5-8.1 1.9-.7" stroke="#d9faff" stroke-width="1.5"/>`,
 sponge:`<path d="M-25 0q0-7 7-9l31-3q7 0 10 5l3 9q2 7-5 11l-31 4q-11 1-13-5Z" fill="url(#tool-mint)" stroke="#4b8372"/>
  <path d="M-25 0q-2-7 5-11l31-5q8-1 11 4l3 8q3 7-5 10l-32 5q-9 1-11-5Z" fill="url(#tool-sponge)" stroke="#b78046"/>
  <path d="M-24 2q4 6 12 5l32-5q4-1 5-4v4q-1 5-7 6l-31 5q-8 0-10-6Z" fill="#df9b50" stroke="none" opacity=".62"/>
  <path d="M-22-4q1-5 7-6l24-4q5-1 8 1" stroke="#fff4bc" stroke-width="1.35"/>
  <g fill="#b97938" stroke="none" opacity=".5"><ellipse cx="-18" cy="1" rx="1.35" ry=".9"/><ellipse cx="-14" cy="-4" rx="1.7" ry="1.06"/><ellipse cx="-6" cy="-7" rx="1.1" ry=".7"/><ellipse cx="-7" cy="3" rx="1.9" ry="1.2"/><ellipse cx="1" cy="-2" rx="1.7" ry="1.1"/><ellipse cx="8" cy="2" rx=".95" ry=".7"/><ellipse cx="8" cy="-8" rx="1.6" ry=".8"/><ellipse cx="16" cy="-5" rx="2" ry="1.1"/><circle cx="20" cy="-1" r=".8"/></g>
  <path d="m-17 11 1 .8m4 1 1 .6m5-2 1 .5m7-2 1 .6m5-1 1 .5m5-2 1 .6m5-2 1 .5" stroke="#bdf5bb" stroke-width=".85" opacity=".7"/>`,
 clippers:`<path d="M-3 24q2 3 1 6" stroke="#394659" stroke-width="2.8"/>
  <path d="M-13-8q0-7 7-8H6q7 1 7 8l-3 28q-1 6-7 6h-6q-6 0-7-6Z" fill="url(#tool-blue)" stroke="#3d5277"/>
  <path d="M-11 5q4 1 5 5l2 12q-4 1-5-3Zm22 0q-4 1-5 5L4 22q4 1 5-3Z" fill="url(#tool-rubber)" stroke="none"/>
  <path d="M-10-7q.5-4 3-4m-2 7-1 7m4 16 .5 3" stroke="#c5e8fd" opacity=".85"/>
  <rect x="-3.4" y="-4" width="6.8" height="11" rx="2.5" fill="url(#tool-forged)"/><rect x="-2.1" y="-2.6" width="4.2" height="4.4" rx="1.1" fill="url(#tool-mint)" stroke="none"/><circle cy="13" r="1.3" fill="#b7ffdb" stroke="none"/>
  <path d="M-16-15h3l1-6q1-2 2 0l1 6h2l1-7q1-1 2 0l1 7h2l1-7q1-1 2 0l1 7h2l1-7q1-1 2 0l1 7h2l1-6q1-2 2 0l1 6h2v4q0 3-3 3h-26q-3 0-3-3Z" fill="url(#tool-steel)"/>
  <path d="M-14-12H14m-22 2H8" stroke="#f6fcff" opacity=".8"/>`,
 toothbrush:`<path d="M-25-5-26-11q1-2 3-1l2 7-1-9q2-2 4 0l1 9v-10q2-1 4 0v9l1-8q2-2 4 1l-1 8 2-6q2-2 4 0l-2 7Z" fill="url(#tool-glass)" stroke="#579f9a"/>
  <path d="m-23-5-1-6m5 6-1-8m6 7v-7m4 8 1-7m3 7 1-5" stroke="#dbfff2" stroke-width=".85"/>
  <path d="M-25-5q11-3 20-1c5 1 7 5 14 6l16 4q5 1 4 5-1 4-6 3L8 8C1 6-1 2-6 2l-16 1q-6 0-6-4 0-2 3-4Z" fill="url(#tool-peach)" stroke="#a34f5f"/>
  <path d="M12 3 25 6q3 .7 2 2.5-.5 1.4-3 .9L11 6q-2-1-1-2t2-1Z" fill="url(#tool-mint)" stroke="none"/>
  <path d="M-25-2q10-3 18-2 3 0 6 3m14 6 1.5 .35m2 .3 1.5 .35m2 .4 1.5 .35m2 .4 1.5 .35" stroke="#fff2dc" stroke-width=".8"/>`,
 brush:`<path d="M-8-7v-12q0-7 8-8 8 1 8 8v12l-4 3h-8Z" fill="url(#tool-wood)" stroke="#864f36"/>
  <path d="M-5-13v-7q1-3 5-4M2-22q3 4 2 11" stroke="#ffe6ad" opacity=".7"/>
  <path d="M-21 2h42l2 11-4 1-1-4-2 5-4 1-1-4-2 5-4 1-1-4-2 5h-5l-1-5-2 4h-4l-1-5-2 3-4-1-1-5-2 4-4-2Z" fill="url(#tool-fiber)" stroke="#8a6041"/>
  <path d="m-18 7-1 4m4-4-1 6m5-7-1 6m5-7-1 9m6-9-.5 11m5-10v10m5-11 .5 10m5-11 1 8m4-8 1 6" stroke="#fff0c4" stroke-width=".68" opacity=".74"/>
  <path d="M-20-7q20-4 40 0 4 1 4 5v5q0 4-4 4h-40q-4 0-4-4v-5q0-4 4-5Z" fill="url(#tool-mint)" stroke="#365f61"/>
  <path d="M-21-2q19-4 41-1m-41 6q15 2 26 1" stroke="#ccfff1" opacity=".75"/>`,
 squeegee:`<path d="M-5 0H5l2 23q0 5-7 5t-7-5Z" fill="url(#tool-peach)" stroke="#9a5350"/>
  <path d="M-4 8h8l1 14q0 3-5 3t-5-3Z" fill="url(#tool-rubber)" stroke="none"/>
  <path d="M-2 11v10m3-9v7" stroke="#a2beca" stroke-width=".8" opacity=".69"/>
  <path d="M-25-10H25l2 7-2 4h-50l-2-4Z" fill="url(#tool-rubber)"/>
  <path d="M-24-9h48" stroke="#c5d6dc" stroke-width=".8" opacity=".82"/>
  <path d="M-24-4h48q3 0 3 3t-3 3H8Q5 7 0 7t-8-5h-16q-3 0-3-3t3-3Z" fill="url(#tool-steel)" stroke="#4b6c81"/>
  <path d="M-23-2h46" stroke="#f4fcff" stroke-width=".9" opacity=".83"/><circle cy="3.2" r="1.2" fill="url(#tool-forged)" stroke="none"/>`,
 cloth:`<path d="M-25-9q6-1 13-5 12 1 31-4l3 13 5 9q-7 5-8 11-11-3-20 4-10-3-20-1 2-8-4-16Z" fill="url(#tool-fabric)" stroke="#a15f83"/>
  <path d="M-20 16Q-10 2 1 0q-6-3-9-11M1 0q9-2 17-14m-17 14q12 4 22 4" stroke="#a86083" stroke-width="1.3" opacity=".57"/>
  <path d="M-23-6q7-1 10-4 6 0 9 2M-18 13Q-6 4 3 3t17-5" stroke="#ffe5ed" stroke-width="1.4" opacity=".8"/>
  <path d="M-19 15q9-.5 18 1 10-5 19-4 2-6 6-8m-44-13 7-3q14 1 30-4" stroke="#fff2f3" stroke-width=".8" stroke-dasharray="1 1.7" opacity=".8"/>
  <path d="m-16-4 2 1m-4 2 3 1m3-6 2 1m-1 3 3 1m16-7 2 1m0-4 2 1m0 9 2 1m1 2 3 1m-15 4 2 1m2-2 2 1m2-2 2 1" stroke="#fbe0e8" stroke-width=".75" opacity=".77"/>`,
 polish:`<path d="M-25-3-20 8q1 3 4 3L23 1q4-1 2-4l-5-10Z" fill="url(#tool-rubber)" stroke="#51424a"/>
  <path d="M-24-2q-3 0-2-4l4-9q1-3 5-4l27-7q4-1 6 2l8 10q2 3-2 4l-39 11q-4 1-7-3Z" fill="url(#tool-sponge)" stroke="#9c704a"/>
  <path d="M-24-6q2 5 7 4l39-10-2-3-39 9Z" fill="url(#tool-wood)" stroke="none"/>
  <path d="M-21-12q1-3 5-4l23-6q3-.6 5 0m-33 23 4 6q1 1 3 .6l35-9" stroke="#fff1c3" opacity=".72"/>
  <path d="m-15 4 1 .5m4-3 1 .5m3 1 1 .5m3-4 1 .5m3 1 1 .5m3-4 1 .5m4 1 1 .5m3-4 1 .5" stroke="#c2a290" stroke-width=".75" opacity=".72"/>`,
 comb:`<path d="M-27-1q-1-6 3-9 21-5 44-2 7 1 8 6 1 2-1 3-1 1-3 0l-.5 11q0 2-2 2t-2-2L19-3h-2l-.5 13q0 2-2 2t-2-2L12-3h-2l-.5 14q0 2-2 2t-2-2L5-3H3l-.5 15q0 2-2 2t-2-2L-2-3h-2l-.5 15q0 2-2 2t-2-2L-9-2h-2l-.5 14q0 2-2 2t-2-2L-16-2h-2l-.5 13q0 2-2 2t-2-2L-23-1q-2 2-4 0Z" fill="url(#tool-wood)" stroke="#995a3d"/>
  <path d="M-24-6q16-5 44-3 2 0 4 2m-46 6 .3 10m7-11 .3 11m7-12 .3 12m7-12 .3 12m7-12 .3 11m7-11 .3 10m7-10 .3 9" stroke="#ffeab7" stroke-width=".85" opacity=".83"/>
  <path d="M-22-6q10-1 17-1m8-2 10 1m2 2 7 1" stroke="#b46d41" stroke-width=".74" opacity=".65"/>`,
 net:`<path d="m10 7 18 15q3 3 0 6-2 2-5 0L7 12Z" fill="url(#tool-wood)" stroke="#875435"/>
  <path d="m15 13 11 11m-8-5 5 5" stroke="#ffdfa5" stroke-width=".9"/>
  <path d="m10 6 8 7-4 5-9-7Z" fill="url(#tool-steel)"/>
  <path d="M-20-2q1 13 11 21 7 4 14-2Q14 9 16 0Z" fill="url(#tool-glass)" stroke="#528b89" opacity=".88"/>
  <path d="M-18 3q7 9 16 17M-13 4q5 9 15 14M-7 5q4 8 12 11M0 5q2 5 8 8M-17 8q16 3 31-3m-28 8q14 1 25-3m-20 7q7 0 15-3" stroke="#a3e2d4" stroke-width=".75" opacity=".9"/>
  <ellipse cx="-2" cy="-3" rx="19" ry="11" transform="rotate(8 -2 -3)" stroke="url(#tool-mint)" stroke-width="3.6"/>
  <path d="M-20-5q3-8 18-7 10 1 15 5m-31 8Q-7 10 8 7" stroke="#d1fff1" stroke-width="1" opacity=".89"/>`,
 scraper:`<path d="M-2-2 12-23q3-5 8-2 5 3 2 8L7 6Z" fill="url(#tool-wood)" stroke="#864a31"/>
  <path d="M7-8 16-22q2-2 4 0m-2 2-6 10" stroke="#ffe2a7" stroke-width=".85" opacity=".79"/>
  <path d="m-5-3 8-8 10 6-6 10Z" fill="url(#tool-forged)"/>
  <path d="M-14-8q1-1 4 0l22 12q3 2 1 5l-4 7-34-16 5-6Z" fill="url(#tool-steel)" stroke="#526b83"/>
  <path d="m-25 0 34 16 2-4L-22-3Z" fill="#d6edf8" stroke="none"/>
  <path d="M-23 .2 8 14.5m-20-20 21 11m-12-3 6 3" stroke="#fffaff" stroke-width=".77" opacity=".82"/><path d="m-17 1 4 2m2 0 3 1" stroke="#7194ae" stroke-width=".68"/>`,
 cutter:`<path d="M6-7 22-24q3-3 6 0 3 2 1 5L13-1Z" fill="url(#tool-wood)" stroke="#854b35"/>
  <path d="m12-9 9-10q3-3 5-3m-9 8 5-4" stroke="#ffe1a9" stroke-width=".85" opacity=".81"/>
  <path d="m3-7 6-6 8 7-7 8Z" fill="url(#tool-forged)"/>
  <path d="M-24 2-18-4 5-9 14-2 6 8l-25 7q-7 1-9-3 2-4 4-10Z" fill="url(#tool-steel)" stroke="#506c84"/>
  <path d="M-28 12q3 2 9-.2L6 3l5-5 3 0L6 8l-25 7q-7 1-9-3Z" fill="#eaf8ff" stroke="none"/>
  <path d="m-22 3 20-5m-19 15 25-8" stroke="#fff" stroke-width=".77" opacity=".84"/><circle cx="7" cy="-3.5" r="1.7" fill="url(#tool-forged)" stroke="#d3ebf6" stroke-width=".65"/>`,
 eraser:`<path d="M-25-3 15-13 25-7V4l-41 13-9-6Z" fill="url(#tool-fabric)" stroke="#745a78"/><path d="M-25-3 15-13 25-7-16 6Z" fill="url(#tool-wood)" stroke="#98694f"/><path d="M-19-3 14-11l6 3M-21 8l4 3 34-10m-29 8 5-1" stroke="#fff1dc" opacity=".8"/>`,
 shears:`<path d="M4-1 19-20Q14-22 1-7l-13-15q-3 7 9 20Z" fill="url(#tool-steel)" stroke="#5d7582"/><path d="M-3-1-10 11m12-12 8 12" stroke="url(#tool-mint)" stroke-width="6"/><ellipse cx="-14" cy="15" rx="6" ry="4" stroke="url(#tool-mint)" stroke-width="4"/><ellipse cx="14" cy="15" rx="6" ry="4" stroke="url(#tool-mint)" stroke-width="4"/><circle r="2.8" fill="url(#tool-forged)" stroke="#e8f5f8"/>`,
 glue:`<path d="m-2 3 2-12 8-3 2 6-9 10q-3 2-3-1Z" fill="url(#tool-sponge)" stroke="#9d6a45"/>
  <path d="m1 1 4-8" stroke="#fff3c4" stroke-width=".85"/>
  <path d="m2-12 4-6 11 7-4 6Z" fill="url(#tool-steel)"/>
  <path d="m6-17 6-10q1-2 3-1l14 9q2 1 .5 3L19-4q-2 2-5 .3L6-10q-3-3 0-7Z" fill="url(#tool-mint)" stroke="#396e71"/>
  <path d="m12-27 16 9 1-1-14-9q-2-1-3 1Z" fill="#c1fff0" stroke="none"/>
  <path d="M11-19 15-24 25-18 20-11Z" fill="url(#tool-glass)" stroke="#b4faf0" stroke-width=".8"/>
  <path d="m14-19 6 4m-7-2 3 2M7-15q-2 4 1 6l4 3" stroke="#e7fff6" stroke-width=".85" opacity=".84"/>`
};
function showActionTool(tool,x,y){
 const el=$('brush');
 el.classList.toggle('car-spray',level===4&&tool==='spray');
 if(el.dataset.tool!==tool){
  el.dataset.tool=tool;
  el.setAttribute('viewBox',tool==='spray'?'-50 -37.5 100 75':'-32 -32 64 64');
  el.innerHTML=actionTools[tool]
 }
 Object.assign(el.style,{left:x+'px',top:y+'px'});
 el.removeAttribute('hidden');
 return el;
}
const targetTools={12:'net',16:'comb',21:'net',27:'glue'};
function strokeTargets(a,b){
 const tool=targetTools[level];if(!tool)return;
 showActionTool(tool,b.x,b.y);
 const dx=b.x-a.x,dy=b.y-a.y,distance=Math.hypot(dx,dy);
 if(distance<.5||(tool==='comb'&&dy<=0)||(tool==='glue'&&Math.abs(dy)<Math.abs(dx)*.45))return;
 for(const p of [...left]){
  const r=p.el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  const t=Math.max(0,Math.min(1,((cx-a.x)*dx+(cy-a.y)*dy)/(distance*distance)));
  const radius=tool==='glue'?Math.max(9,Math.min(16,r.width*.3)):Math.max(10,Math.min(24,r.width*.55+4));
  if(Math.hypot(cx-a.x-t*dx,cy-a.y-t*dy)>radius)continue;
  acceptSceneGuide();
  p.work=(p.work||0)+Math.min(distance,radius);
  const required=tool==='glue'?Math.max(12,r.height*.58):5;
  if(tool==='glue')p.el.style.setProperty('--mended',String(Math.min(100,100*p.work/required)));
  if(p.work>=required){hit(p,cx,cy);if(drag===null)return}
 }
}

function playPimplePop(){
 const delay=reduceMotion.matches?0:.155;
 playSound(()=>{
   const t=ctx.currentTime+delay,voice=ctx.createOscillator(),gain=ctx.createGain();
   voice.type='triangle';
   voice.frequency.setValueAtTime(760,t);
   voice.frequency.exponentialRampToValueAtTime(410,t+.026);
   voice.frequency.exponentialRampToValueAtTime(260,t+.092);
   gain.gain.setValueAtTime(.001,t);
   gain.gain.exponentialRampToValueAtTime(.13,t+.007);
   gain.gain.exponentialRampToValueAtTime(.001,t+.10);
   voice.connect(gain).connect(masterGain);
   voice.onended=()=>{voice.disconnect();gain.disconnect()};
   voice.start(t);voice.stop(t+.11);
 });
}
function texture(kind){
 const now=performance.now();
 if(!active||now-audioTime<65)return;
 audioTime=now;
 playSound(()=>{
 const t=ctx.currentTime;
 const gain=ctx.createGain();
 gain.connect(masterGain);
 const filter=ctx.createBiquadFilter();
 filter.type='bandpass';
 const material=({shell:[2250,2,.086,.072],soft:[520,2,.07,.078],earth:[690,1,.089,.14],metal:[3000,4,.102,.09],slot:[930,2.8,.095,.082],sponge:[1030,1,.073,.14],fabric:[460,1.3,.08,.115],key:[2480,3,.09,.06],ceramic:[3140,3,.073,.12],leaf:[1920,1.2,.098,.075],treat:[780,1.9,.081,.062]})[kind];
 filter.frequency.value=material?.[0]||({water:2600,wool:410,polish:1450,dry:620,foam:970,click:3800,cut:5300,hammer:1850,chalk:2100,sand:980,tea:1450,tarnish:620})[kind]||1900;
 filter.Q.value=material?.[1]??(kind==='wool'?3:.75);
 filter.connect(gain);
 const sound=ctx.createBufferSource();
 const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.17),ctx.sampleRate);
 const samples=buffer.getChannelData(0);
 for(let i=0;i<samples.length;i++){
   samples[i]=rand()*2-1;
   if(kind==='wool')samples[i]+=.55*Math.sin(2*Math.PI*181*i/ctx.sampleRate)
 }
 sound.buffer=buffer;
 sound.connect(filter);
 gain.gain.setValueAtTime(.001,t);
 gain.gain.linearRampToValueAtTime(material?.[2]??(kind==='wool'?.24:.105),t+.012);
 gain.gain.exponentialRampToValueAtTime(.001,t+(material?.[3]??(kind==='click'?.05:.16)));
 sound.start()
 });
}
const washVoices={
 spray:[1700,.7,.031],sponge:[650,1,.025],clippers:[650,.85,.064],toothbrush:[2350,1.2,.018],
 brush:[1350,1.4,.023],squeegee:[820,1.6,.019],cloth:[490,.9,.024],polish:[1900,1.3,.022],
 eraser:[970,.8,.020],tea:[930,1.2,.024],tarnish:[1430,1.55,.025],sand:[2400,1.7,.019]
};
let washVoice,washNoise,clipperNoise;
function stopWashAudio(immediate=false){
 if(!washVoice)return;
 const {source,gain,context}=washVoice,t=context.currentTime;
 gain.gain.cancelScheduledValues(t);
 if(immediate){
   washVoice=null;gain.gain.setValueAtTime(0,t);source.stop(t);
 }else{
   gain.gain.setTargetAtTime(0,t,.025);
   washVoice.pulse=-Infinity;washVoice.until=Math.min(washVoice.until,t+.11);
   source.stop(washVoice.until);
 }
}
function washAudio(kind){
 if(!canPlayAudio()||ctx?.state!=='running')return;
 const clipping=kind==='clippers';
 const t=ctx.currentTime,[frequency,q,volume]=washVoices[kind];
 if(washVoice&&(washVoice.context!==ctx||washVoice.kind!==kind||t>=washVoice.until))stopWashAudio(true);
 if(!washVoice){
   let noise=clipping?clipperNoise:washNoise;
   if(noise?.context!==ctx){
     const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*(clipping?.2:.63)),ctx.sampleRate),data=buffer.getChannelData(0);
     for(let i=0;i<data.length;i++){
       const grit=(rand()*2-1)*Math.min(1,i/70,(data.length-1-i)/70);
       if(clipping){
         // Soft motor harmonics; an integer number of cycles keeps the loop seamless.
         const p=2*Math.PI*36*i/data.length;
         data[i]=.20*Math.sin(p)+.32*Math.sin(2*p)+.18*Math.sin(3*p)+.09*Math.sin(4*p)+.20*grit;
       }else data[i]=grit;
     }
     noise={context:ctx,buffer};
     if(clipping)clipperNoise=noise;else washNoise=noise;
   }
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
   source.buffer=noise.buffer;source.loop=true;
   filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=q;
   gain.gain.value=0;source.connect(filter).connect(gain).connect(masterGain);
   const voice=washVoice={source,gain,kind,context:ctx,pulse:-Infinity};
   source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();if(washVoice===voice)washVoice=null};
   source.start(t);
 }
 if(t-washVoice.pulse<.04)return;
 washVoice.pulse=t;
 const {source,gain}=washVoice;
 gain.gain.cancelScheduledValues(t);
 gain.gain.setTargetAtTime(volume,t,clipping?.012:.032);
 gain.gain.setTargetAtTime(0,t+(clipping?.055:.14),clipping?.023:.038);
 washVoice.until=t+(clipping?.16:.33);source.stop(washVoice.until);
}
let stopRadioMusic=null;
function playRadioMusic(){
 if(!canPlayAudio())return;
 let output;
 const stopMusic=stopRadioMusic=()=>{output?.disconnect();stopRadioMusic=null;duckBackgroundMusic(false)};
 playSound(()=>{
   if(stopRadioMusic!==stopMusic)return;
   output=ctx.createGain();output.connect(masterGain);
   duckBackgroundMusic(true);
   const phrase=[[0,392,.48],[.29,493.88,.45],[.58,587.33,.59],[1.03,659.25,.52],
     [1.44,587.33,.53],[1.75,493.88,.63],[2.23,440,.52],[2.59,523.25,.58],
     [2.97,493.88,.64],[3.39,392,1.02]];
   const start=ctx.currentTime+.12;
   phrase.forEach(([offset,frequency,duration],i)=>{
     const t=start+offset,note=ctx.createOscillator(),gain=ctx.createGain();
     note.type=i%2?'sine':'triangle';note.frequency.value=frequency;
     gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.042,t+.032);
     gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
     note.connect(gain).connect(output);
     note.onended=()=>{note.disconnect();gain.disconnect();if(i===phrase.length-1&&stopRadioMusic===stopMusic)stopMusic()};
     note.start(t);note.stop(t+duration+.01);
   })
 })
}
function playFinish(kind){
 if(kind==='radio'){playRadioMusic();return}
 const scene=loadVersion,metal=kind==='hoof';
 const [root,interval,type]=({hoof:[940,2.41,'sine'],tea:[622,1.5,'sine'],rinse:[622,1.5,'sine'],tarnish:[587,1.5,'triangle'],sand:[493,1.5,'sine'],yarn:[415,1.5,'sine'],bento:[466,1.5,'triangle'],macarons:[523,1.25,'sine']})[kind]||[523,1.5,'sine'];
 playSound(()=>{
   if(scene!==loadVersion||window.zenWelcome||menu.open)return;
   [root,root*interval].forEach((frequency,i)=>{
     const t=ctx.currentTime+.045+i*(metal?.008:.058),note=ctx.createOscillator(),gain=ctx.createGain();
     const release=metal?(i?.09:.19):.34;
     note.type=type;note.frequency.value=frequency;
     gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(i?.023:.038,t+(metal?.006:.022));
     gain.gain.exponentialRampToValueAtTime(.0001,t+release);
     note.connect(gain).connect(masterGain);
     note.onended=()=>{note.disconnect();gain.disconnect()};
     note.start(t);note.stop(t+release+.02);
   });
 });
}
function particle(x,y,kind){
 const el=document.createElement('span');
 el.className='fx';
 const size=kind==='wool'?13+rand()*15:4+rand()*8;
 const color=({water:'#74eaff',wool:'#fff4d8',polish:'#ffda78',foam:'#e5ffff',dust:'#f5dfb5',dry:'#ffe4bb',cut:'#ffa3cd',sludge:'#ad865a',chalk:'#fff5df',sand:'#e9c485',tea:'#dfae78',tarnish:'#ffe4a0',leaf:'#ffc281'})[kind]||'#fff9b0';
 Object.assign(el.style,{left:x+'px',top:y+'px',background:color,width:size+'px',height:size*(kind==='sludge'?2:1)+'px'});
 document.body.append(el);
 const dx=(rand()-.5)*125;
 const fall=kind==='wool'?125:65;
 const frames=Array.from({length:14},(_,i)=>{
   const t=i/13;
   return {transform:'translate('+dx*t+'px,'+(fall*t*t-48*t)+'px) rotate('+t*300+'deg)',opacity:Math.min(1,3-3*t)}
 });
 el.animate(frames,{duration:kind==='wool'?950:490}).onfinish=()=>el.remove()
}
newTranslation('用海绵搓洗','Scrub gently with the sponge','Потрите мягкой губкой');
newTranslation('用清水冲掉泡沫','Rinse the suds with clean water','Смойте пену чистой водой');
newTranslation('刷掉地毯上的灰尘','Brush the dust out of the rug','Выщетайте пыль из ковра');
newTranslation('用刷子刷去玻璃上的藻斑','Brush the algae off the aquarium glass','Удалите водоросли со стекла щёткой');
const washes={
 4:[['water','冲掉车身泥浆','spray'],['lather','用海绵搓洗','sponge'],['foam','用清水冲掉泡沫','spray']],
 5:[['wool','移动推剪，剪下羊毛','clippers']],
 7:[['polish','来回刷掉牙垢','toothbrush'],['foam','轻刷牙齿，清除泡沫','toothbrush']],
 [rugWashId]:[['dust','刷掉地毯上的灰尘','brush']],
 9:[['water','冲掉小猫身上的泥巴','spray'],['lather','用海绵搓洗','sponge'],['foam','用清水冲掉泡沫','spray'],['dry','用毛巾擦干水珠','cloth']],
 [swordWashId]:[['polish','沿剑身打磨锈迹','polish']],
 12:[['water','刷洗池底的青苔','brush']],
 14:[['water','刷掉龟壳上的青苔','brush']],
 21:[['water','用刷子刷去玻璃上的藻斑','brush']]
};
Object.assign(washes,newWash);
const toolWidths={spray:55,sponge:44,clippers:34,toothbrush:28,brush:40,squeegee:52,cloth:47,polish:36,eraser:44};
function washTravel(tool,a,b){
 const dx=b.x-a.x,dy=b.y-a.y;
 if(tool==='spray')return true;
 if(tool==='squeegee')return dy>0&&Math.abs(dx)<dy*2.5;
 if(level===37)return Math.abs(dy)>.5&&Math.abs(dx)<Math.abs(dy)*1.85;
 return Math.hypot(dx,dy)>.5&&(level!==swordWashId||Math.abs(dx)>=Math.abs(dy)*.65);
}
const outlines={
 4:'M54 158Q59 133 67 119Q85 98 126 92L165 54Q178 39 228 40Q275 37 297 53Q314 67 328 96Q345 108 352 126L359 154Q362 171 334 169Q335 139 307 135Q269 129 258 176L159 177Q152 134 122 134Q88 135 83 172L65 170Q54 169 54 158Z',
 5:'M116 91Q112 79 125 74Q133 72 141 80Q150 72 159 78Q168 71 177 75Q188 67 196 74Q206 65 216 71Q229 63 239 70Q251 64 261 72Q272 67 281 78Q294 75 300 91Q308 96 305 109Q311 119 301 131Q305 145 293 151Q290 167 271 165Q263 173 249 164Q232 172 224 163Q211 171 199 163Q182 170 173 160Q158 165 151 156Q136 157 131 145Q122 144 121 130Q110 120 117 110Q109 101 116 91Z',
 [rugWashId]:'M56 20H343Q352 20 352 30V178Q352 189 342 189H57Q47 189 47 179V31Q47 20 56 20Z',
 9:'M149 89 Q183 120 242 92 L264 147 Q260 184 159 177 Q126 160 149 89 M143 80L169 84L174 98L147 94Z M230 85L256 76L248 94L232 100Z',
 [swordWashId]:'M177 107Q239 104 331 104Q355 104 373 117Q356 129 332 132L177 132Z',
 12:'M87 56H178V68Q178 73 184 73H218Q223 73 223 67V56H310Q328 56 328 75V167Q328 183 312 183H86Q72 183 72 165V77Q72 56 87 56Z',
 14:'M118 102C118 54 161 23 213 23C266 23 305 54 308 100C311 143 272 181 215 181C161 181 118 148 118 102Z',
 21:'M16 40Q68 32 117 38T221 39Q275 42 316 37T383 40V192Q383 197 378 197H22Q16 197 16 192Z'
};
Object.assign(outlines,newMasks);
const toothRegions=[[166,141,2.1,2.4],[174,142,3.1,3.2],[182.5,143,3.7,3.5],[193.5,144,4.6,4],[205.5,144,4.5,4],[216,143,3.6,3.5],[225,142,3.1,3.2],[232,140.5,2.1,2.3],[177,150,2.4,1.9],[185,153,3.3,2.6],[194.5,154.5,3.8,3.2],[204.5,154.5,3.8,3.2],[214,153,3.3,2.6],[222,150,2.4,1.9]];
function maskPath(){
 if(level!==7)return new Path2D(outlines[level]);
 const path=new Path2D();
 for(const [x,y,w,h] of toothRegions){
   path.moveTo(x+w,y);
   path.ellipse(x,y,w,h,0,0,Math.PI*2)
 }
 return path
}
// 每个斑块的位置、长轴与方向贴合原画；颗粒只出现在污渍及其近旁。
const stainAreas={
 7:{kind:'polish',profile:'plaque',colors:['#b68045','#e5b66d','#f9d79b'],load:.78,areas:toothRegions.map(([x,y,w,h],i)=>[x+(i%2?.7:-.7),y+.5,w*1.12,h*.82,(i%3-1)*.34])},
 4:{kind:'water',colors:['#432a20','#825436','#d19b68'],load:.93,areas:[[73,151,16,8,-.5],[97,122,25,9,-.32],[120,112,13,5,-.24],[150,129,14,7,.24],[166,153,17,10,.34],[194,160,29,11,-.11],[223,146,19,6,-.35],[247,164,18,8,-.22],[277,125,24,9,-.25],[321,116,17,7,.3],[347,148,15,13,-.7],[287,88,12,4,.23],[189,81,9,3,-.3]]},
 9:{kind:'water',colors:['#57361f','#885936','#cc9a60'],load:.77,areas:[[145,76,11,6,.53],[171,45,7,4,-.2],[245,73,7,4,-.46],[151,120,10,15,-.27],[170,145,11,7,.8],[179,164,12,8,-.4],[217,158,10,12,.25],[238,131,10,16,-.4],[255,158,14,7,.1]]},
 12:{kind:'water',profile:'algae',colors:['#175742','#497e45','#bdd26b'],load:.77,areas:[[90,79,21,9,-.88],[110,103,29,14,.38],[141,73,18,6,-.25],[172,109,28,13,-.26],[216,86,18,8,.34],[264,72,28,10,.08],[300,96,25,13,.98],[290,135,25,12,-.5],[312,165,17,9,-.29],[239,160,35,13,.22],[195,145,17,6,-.4],[141,153,29,12,-.25],[90,161,16,9,.78]]},
 14:{kind:'water',profile:'algae',colors:['#254a25','#5b7832','#c2cc63'],load:.91,areas:[[159,59,17,8,-.58],[203,49,21,7,-.12],[250,59,16,8,.55],[279,84,19,9,.77],[268,115,23,11,.79],[250,145,17,8,-.49],[211,154,22,10,.11],[188,126,15,7,.42],[217,97,22,12,-.38],[156,106,23,11,-.31],[164,144,19,9,.65],[137,83,10,5,-1]]},
 15:{kind:'water',profile:'mud',colors:['#503129','#845639','#d5a979'],load:.89,areas:[[123,148,22,10,-.6],[113,169,16,5,.09],[146,170,24,8,-.17],[177,154,22,8,-.63],[147,119,14,5,-.86],[190,107,7,3,.54],[220,142,15,7,.5],[245,166,24,8,.52],[292,174,26,7,.02],[306,155,16,7,.48],[271,129,14,5,.72],[222,109,8,3,-.61]]},
 17:{kind:'polish',colors:['#431f19','#713c27','#a76945'],load:.72,areas:[[126,118,16,9,1.5],[137,154,21,11,.78],[165,178,18,8,.36],[195,149,24,13,-.18],[225,173,19,9,-.32],[260,139,22,10,-.8],[272,109,16,7,-1.45],[240,68,13,5,.48],[160,83,16,7,-.55]]},
 19:{kind:'polish',colors:['#a9622d','#c88e4d','#eec78a'],load:.61,areas:[[140,111,20,11,-.4],[156,135,30,13,.7],[184,147,20,9,.38],[213,137,19,7,-.38],[249,120,29,10,-.5],[237,89,13,8,.65],[165,85,11,5,-.71],[204,112,10,5,.66]]},
 20:{kind:'dust',profile:'dust',colors:['#9b8771','#e7d8b7','#fff2d4'],load:.72,areas:[[129,49,20,12,-.63],[167,68,25,13,.74],[236,42,25,14,-.13],[263,72,27,12,.73],[128,116,23,10,.15],[149,149,28,13,-.55],[113,163,16,9,1.1],[244,119,28,13,.19],[274,151,23,13,-.67],[283,172,20,7,.22]]},
 21:{kind:'water',profile:'glassAlgae',colors:['#274f3c','#6e8549','#b3b569'],load:.8,areas:[[22,148,11,5,-1.49,.67],[69,123,16,7,.76,.58],[90,142,24,12,.46,1],[110,153,13,6,-.27,.64],[173,159,17,6,-.43,.55],[194,166,30,10,-.14,1],[219,175,16,5,.21,.76],[268,155,17,8,-.48,.64],[290,141,27,12,-.43,.91],[310,129,15,6,-.63,.57],[327,157,15,7,.77,.6],[374,154,14,5,1.51,.74]]},
 23:{kind:'water',profile:'mud',colors:['#684021','#a96f38','#e2b26c'],load:.78,areas:[[171,47,8,4,-.71],[155,80,6,3,.61],[246,81,7,4,-.72],[152,122,9,6,.58],[167,130,13,7,-.6],[202,138,16,6,-.05],[238,125,12,7,.65],[218,114,10,4,-.38]]},
 24:{kind:'polish',profile:'mud',colors:['#69432e','#a77650','#daad76'],load:.88,areas:[[87,142,13,7,.67],[108,119,10,5,-.28],[126,148,16,7,.35],[168,157,17,5,-.18],[196,139,14,5,.28],[247,147,21,6,-.37],[270,115,11,5,-.49],[300,134,18,8,-.66],[307,160,14,6,-.15]]},
 [rugWashId]:{kind:'dust',profile:'pile',colors:['#806655','#c5a681','#f2ddb7'],load:.85,areas:[[76,62,19,10,-.65],[122,55,27,9,.29],[101,95,34,13,.24],[166,116,30,11,-.28],[213,67,27,10,-.19],[209,162,29,12,.2],[250,110,34,13,.52],[290,54,27,10,.44],[312,84,25,10,-.12],[320,138,24,11,.81],[273,162,29,10,-.34],[128,152,32,12,.44],[78,166,21,8,-.63]]},
 30:{kind:'tea',colors:['#7f4226','#ac693c','#d39d69'],load:.64,areas:[[136,75,10,4,.62],[154,85,17,5,.25],[179,89,13,4,.11],[210,91,18,3,-.12],[235,84,18,5,-.3],[256,74,11,5,-.62],[166,70,9,4,.51],[221,76,13,5,-.17]]},
 [swordWashId]:{kind:'polish',colors:['#613d30','#9c5734','#d18450'],load:.78,areas:[[188,116,18,6,.14],[208,125,13,4,.02],[235,114,23,6,-.14],[265,123,19,4,.03],[288,113,14,5,.1],[311,122,19,4,-.12],[335,115,17,5,.08],[352,119,11,3,.08]]}
};
const catCoat='M137 12Q140 3 152 9L177 30Q198 23 218 30L242 10Q257 4 260 15Q265 34 252 55Q264 67 265 83L259 91Q253 102 239 108L247 127Q265 122 273 149Q283 178 254 182Q240 184 224 178Q211 189 194 183Q181 188 167 182Q150 178 145 171Q138 154 150 135L153 111Q138 105 135 96L129 87L135 83Q132 72 145 58Q132 36 137 12Z';
const catFaceClear='M151 72Q150 56 171 55Q189 55 190 75Q186 86 166 83Q154 82 151 72Z M203 73Q203 55 222 55Q242 56 244 73Q243 86 223 84Q205 87 203 73Z M181 87Q194 81 208 86Q219 94 211 106Q199 115 185 105Q178 98 181 87Z';
const stainClips={
 9:catCoat+' '+catFaceClear,
 15:'M122 33Q155 20 207 33L203 130Q208 159 200 174Q165 192 105 187Q92 182 99 166Q101 146 124 132Q128 96 122 33Z M206 34Q244 19 286 31L289 131Q318 145 322 163Q326 182 308 185Q262 194 224 177Q209 175 209 161Z',
 17:'M94 111C94 55 139 14 194 14S290 54 290 111 246 205 194 205 94 166 94 111Z',
 19:'M115 112C115 72 147 32 200 32S283 71 283 112 252 195 200 195 115 155 115 112Z',
 23:'M186 25Q191 10 207 8Q214 6 213 13L225 10 217 22Q246 28 254 66Q264 92 240 103L250 108Q266 120 259 135L249 140Q234 150 203 146Q179 151 166 140Q143 142 141 124Q140 117 151 110L163 102Q137 90 149 60Q155 33 186 25Z',
 30:'M120 67C120 47 153 43 200 43S278 48 278 66 245 94 200 95 120 85 120 67Z'
};
const stainTracks={
 17:['M127 113Q129 147 157 168M229 170Q266 151 272 121M149 110Q150 99 158 91M181 159Q201 165 221 151','#522b22'],
 19:['M144 115Q136 132 154 143Q169 155 183 152M233 132Q249 128 260 111M179 100Q193 94 212 99','#ba824a'],
 30:['M127 70Q148 94 199 92Q239 93 264 76M148 80Q162 86 177 86M206 89Q232 89 250 82M156 64q-1 8 3 13','#9c5532']
};
function washRandom(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
function depositEdge(rng,x,y,rx,ry,n,roughness){
 const start=rng()*Math.PI*2,edge=Array.from({length:n},(_,i)=>{
   const a=start+i*Math.PI*2/n,r=1-roughness*rng();
   return [x+rx*r*Math.cos(a),y+ry*r*Math.sin(a)]
 });
 const path=new Path2D(),mid=([ax,ay],[bx,by])=>[(ax+bx)/2,(ay+by)/2];
 path.moveTo(...mid(edge[n-1],edge[0]));
 edge.forEach((p,i)=>path.quadraticCurveTo(...p,...mid(p,edge[(i+1)%n])));path.closePath();
 return path
}
function paintDeposits(c,stain){
 const [shadow,body,grain]=stain.colors,{profile}=stain;
 const glass=profile==='glassAlgae',algae=glass||profile==='algae',dust=profile==='dust'||profile==='pile';
 for(const [i,[x,y,rx,ry,angle,strength=1]] of stain.areas.entries()){
   const rng=washRandom((level+1)*5297+i*371),load=stain.load*strength;
   c.save();c.translate(x,y);c.rotate(angle);c.scale(rx,ry);
   const fringe=depositEdge(rng,0,0,1.22,1.18,22,.3);
   const halo=c.createRadialGradient(-.1,-.15,.13,0,0,1.18);
   halo.addColorStop(0,body);halo.addColorStop(.55,body+'8c');halo.addColorStop(1,body+'00');
   c.fillStyle=halo;c.globalAlpha=load*(dust?.62:.36);c.fill(fringe);
   const main=depositEdge(rng,0,.06,1.07,1.03,algae?28:21,glass?.62:algae?.5:.4);
   const base=c.createLinearGradient(-.24,-.92,.19,.98);
   base.addColorStop(0,body+'37');base.addColorStop(.32,body);base.addColorStop(.66,dust?body:shadow);base.addColorStop(1,shadow+'42');
   c.fillStyle=base;c.globalAlpha=load*(glass?.58:dust?.83:1);c.fill(main);
   // Overlapping islands leave the original surface visible between the deposits.
   for(let j=0;j<(algae?15:9);j++){
     const a=rng()*Math.PI*2,r=Math.sqrt(rng())*.88;
     const px=Math.cos(a)*r,py=Math.sin(a)*r;
     const w=.13+rng()*.27,h=.18+rng()*.28;
     const g=c.createRadialGradient(px-w*.16,py-h*.24,.014,px,py,Math.max(w,h));
     const tint=j%3?body:grain;
     g.addColorStop(0,tint);g.addColorStop(.61,tint+'83');g.addColorStop(1,tint+'15');
     c.fillStyle=g;c.globalAlpha=load*(dust?.48:.73);c.fill(depositEdge(rng,px,py,w,h,9,.52));
   }
   c.restore();
   const grains=Math.ceil(rx*ry*(algae?.48:dust?.38:.27)),cos=Math.cos(angle),sin=Math.sin(angle);
   c.lineCap='round';
   for(let j=0;j<grains;j++){
     const a=rng()*Math.PI*2,r=Math.sqrt(rng())*(j%7?1.03:1.37);
     const dx=Math.cos(a)*r*rx,dy=Math.sin(a)*r*ry;
     const px=x+dx*cos-dy*sin,py=y+dx*sin+dy*cos;
     const size=.32+rng()**1.9*(algae?1.46:dust?.81:1.32);
     c.globalAlpha=load*(.2+rng()*.57)*(r>1?.65:1);
     c.fillStyle=j%3===0?grain:j%3===1?shadow:body;
     c.beginPath();
     if((algae||profile==='pile')&&j%5===0){
       c.strokeStyle=c.fillStyle;c.lineWidth=size*.6;
       c.moveTo(px-size,py+size*.3);c.quadraticCurveTo(px,py-size,px+size*1.6,py+size*(algae?.5:-.85));c.stroke();
     }else{
       c.ellipse(px,py,size,size*(.5+rng()*.5),angle,0,Math.PI*2);c.fill();
     }
   }
 }
}
function paintStains(c,stain){
 const [shadow,body,grain]=stain.colors;
 c.save();c.clip(stainClips[level]?new Path2D(stainClips[level]):maskPath(),'evenodd');
 if(stain.profile){paintDeposits(c,stain);c.restore();return}
 const tracks=stainTracks[level];
 if(tracks){
   const path=new Path2D(tracks[0]);c.lineCap='round';c.strokeStyle=tracks[1];
   c.globalAlpha=.16;c.lineWidth=3.4;c.stroke(path);
   c.globalAlpha=.44;c.lineWidth=.86;c.setLineDash([4,1.5,1,1]);c.stroke(path);c.setLineDash([]);
   if(level===19){c.globalAlpha=.59;c.strokeStyle='#fff4d7';c.lineWidth=.75;c.stroke(new Path2D('M141 129Q145 143 163 149M241 128q11-5 17-14'))}
 }
 for(const [x,y,rx,ry,angle] of stain.areas){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(1,ry/rx);
   const edge=Array.from({length:20},(_,i)=>{
     const a=i*Math.PI/10,r=rx*(.72+rand()*.36);return [r*Math.cos(a),r*Math.sin(a)];
   });
   const lump=new Path2D(),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
   lump.moveTo(...mid(edge[19],edge[0]));
   edge.forEach((p,i)=>lump.quadraticCurveTo(...p,...mid(p,edge[(i+1)%20])));lump.closePath();
   const g=c.createRadialGradient(-rx*.22,-rx*.22,rx*.06,0,0,rx*1.06);
   g.addColorStop(0,body);g.addColorStop(.46,shadow);g.addColorStop(.76,body+'ae');g.addColorStop(1,body+'00');
   c.fillStyle=g;c.globalAlpha=stain.load;c.fill(lump);
   const grains=Math.ceil(rx*ry/(level===4?8:12));
   for(let i=0;i<grains;i++){
     const a=rand()*Math.PI*2,r=Math.sqrt(rand())*(i%6?rx*.88:rx*1.48);
     const s=(.36+rand()*.96)*Math.min(1.6,rx/ry);
     c.globalAlpha=stain.load*(.18+rand()*.53);c.fillStyle=i%3===0?grain:i%3===1?shadow:body;
     c.beginPath();c.ellipse(Math.cos(a)*r,Math.sin(a)*r,s,s*(.62+rand()*.38),0,0,Math.PI*2);c.fill();
   }
   c.restore();
 }
 c.restore();
}
function paintBodySuds(c,kind){
 const cat=level===9,lather=kind==='lather';
 c.save();c.clip(cat?new Path2D(catCoat+' '+catFaceClear):maskPath(),'evenodd');
 const veil=c.createLinearGradient(0,40,0,184);
 veil.addColorStop(0,'#eefbff');veil.addColorStop(.55,'#d4f5fc');veil.addColorStop(1,'#b9e3ef');
 c.fillStyle=veil;c.globalAlpha=lather?.27:.61;c.fillRect(0,0,400,225);
 for(let row=0;row<20;row++)for(let col=0;col<40;col++){
   const x=col*10+(rand()-.5)*11,y=5+row*9+(rand()-.5)*10;
   if(x<(cat?123:48)||x>(cat?279:363)||y>(cat?189:181)||(!cat&&y<39))continue;
   const r=1.6+rand()*(row<8?5.1:8.3);
   c.globalAlpha=(lather?.34:.87)*(.54+rand()*.46);
   const g=c.createRadialGradient(x-r*.32,y-r*.48,0,x,y,r);
   g.addColorStop(0,'#fff');g.addColorStop(.52,'#effcff');g.addColorStop(.83,'#e0f5fc');g.addColorStop(1,'#85cbe48f');
   c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
   if(r<3.8)continue;
   c.globalAlpha=lather?.43:.86;c.strokeStyle='#fff';c.lineWidth=.64;
   c.beginPath();c.arc(x,y,r*.68,3.62,4.77);c.stroke();
   c.fillStyle='#fff';c.beginPath();c.arc(x+r*.69,y-r*.8,.4+rand(),0,Math.PI*2);c.fill();
 }
 c.restore();
}
// Foam drifts follow the surface, leaving clear gaps between patches.
const raisedSuds={
 15:[[134,67,8,16,-.14],[182,100,11,18,.18],[145,133,14,13,-.38],[124,156,16,10,-.22],[171,166,12,7,-.12],[224,75,9,18,.12],[269,107,11,17,-.21],[241,142,13,13,.33],[279,157,16,9,.28],[301,169,11,8,.14]],
 17:[[146,77,19,10,-.6],[190,62,17,9,-.13],[236,72,16,11,.37],[264,105,11,19,-.24],[228,118,18,12,-.28],[170,114,18,10,.22],[143,143,12,16,-.39],[181,162,18,12,.31],[220,169,17,9,-.25],[253,150,14,9,-.55]],
 19:[[151,74,19,10,-.44],[192,65,14,9,-.08],[235,77,19,11,.38],[251,107,15,13,.26],[179,114,21,11,.18],[221,116,13,9,-.22],[147,130,14,14,.35],[168,158,19,11,.38],[210,165,20,9,-.12],[245,146,15,10,-.49]],
 23:[[162,117,10,7,.34],[179,132,12,7,.47],[201,114,13,7,.12],[208,136,13,7,-.11],[233,131,10,7,-.32],[249,117,7,6,-.42]],
 24:[[92,126,15,8,-.39],[117,151,14,8,.17],[155,128,10,8,-.22],[176,154,14,9,-.28],[209,141,12,7,.16],[249,142,16,8,-.42],[275,120,14,8,-.34],[301,137,12,12,-.21]],
 30:[[137,71,11,5,.38],[157,79,15,6,.25],[179,84,12,4,.15],[190,70,12,4,-.13],[211,83,17,6,-.07],[237,79,15,5,-.26],[257,71,10,4,-.41],[228,65,9,4,.18]]
};
const duckSudsClip='M171 101Q203 110 231 101L243 106Q253 101 252 111Q266 118 258 131Q251 142 232 142Q208 150 182 143Q168 137 157 137Q147 132 144 121L145 111Q149 105 156 111Z';
function paintRaisedSuds(c,areas){
 const outline=level===23?duckSudsClip:level===30?outlines[level]:stainClips[level]||outlines[level];
 c.save();c.clip(new Path2D(outline));
 for(const [i,[x,y,rx,ry,angle]] of areas.entries()){
   const rng=washRandom(level*12971+i*467);
   c.save();c.translate(x,y);c.rotate(angle);
   const bed=depositEdge(rng,0,0,rx,ry,23,.44);
   c.save();c.translate(0,.7);c.fillStyle='#56645b28';c.fill(bed);c.restore();
   const cream=c.createLinearGradient(-rx*.18,-ry,rx*.12,ry);
   cream.addColorStop(0,'#fffdf1f5');cream.addColorStop(.49,'#f8f7eedf');cream.addColorStop(.82,'#e5ece4db');cream.addColorStop(1,'#c9d7cfbf');
   c.fillStyle=cream;c.fill(bed);c.clip(bed);
   // Jittered microcells share the foam bed; none float outside the drift.
   c.lineWidth=.36;c.lineCap='round';
   for(let row=0,dy=-ry;dy<=ry;row++,dy+=1.55)for(let dx=-rx;dx<=rx;dx+=1.72){
     const px=dx+(row%2)*.74+(rng()-.5)*1.32,py=dy+(rng()-.5)*1.38;
     if((px/rx)**2+(py/ry)**2>1||rng()<.11)continue;
     const r=.38+rng()**1.26*1.16,h=r*(.66+rng()*.34),tilt=(rng()-.5)*1.08;
     c.fillStyle=rng()<.29?'#8daba150':'#bacdc243';
     c.beginPath();c.ellipse(px,py,r,h,tilt,0,Math.PI*2);c.fill();
     c.strokeStyle=rng()<.57?'#fffae5ed':'#fffffff0';
     c.beginPath();c.ellipse(px,py,r,h,tilt,3.08,5.57);c.stroke();
   }
   c.restore();
 }
 c.restore();
}
function paintDuckLather(c){
 c.save();c.clip(new Path2D(duckSudsClip));
 raisedSuds[23].forEach(([x,y,rx,ry],i)=>{
   const rng=washRandom(2461+i*193);
   c.save();c.translate(x,y);c.scale(rx+5,ry+4);
   const cream=c.createRadialGradient(-.16,-.14,.07,0,0,1.1);
   cream.addColorStop(0,'#fff8e6de');cream.addColorStop(.59,'#fff3c6ad');cream.addColorStop(1,'#f6dcad08');
   c.fillStyle=cream;c.fill(depositEdge(rng,0,0,1.18,1.1,16,.38));c.restore();
 });
 c.restore();
}
function paintFleece(c){
 c.save();c.clip(maskPath());
 const bed=c.createLinearGradient(0,71,0,174);
 bed.addColorStop(0,'#ffeedb');bed.addColorStop(.52,'#ead0b9');bed.addColorStop(1,'#bc8f76');
 c.fillStyle=bed;c.fillRect(110,60,205,117);
 const tuft=new Path2D('M-.98 .28Q-1.15-.28-.66-.52Q-.61-.98-.14-.83Q.16-1.12.43-.76Q.91-.79 1-.32Q1.18-.04.91.32Q.92.67.55.7Q.29 1-.08.76Q-.52.91-.67.6Q-.97.59-.98.28Z');
 // 羊毛从腹部向背部逐层覆盖，细卷跟着每撮毛团的弧线走。
 for(let row=0;row<8;row++)for(let col=0;col<13;col++){
   const x=113+col*16+(rand()-.5)*13+(row%2)*6,y=173-row*14+(rand()-.5)*12;
   const rx=8+rand()*10,ry=7+rand()*9;
   c.save();c.translate(x,y);c.rotate((rand()-.5)*.73);c.scale(rx,ry);
   c.fillStyle='#87604c56';c.beginPath();c.ellipse(0,.26,1.05,.82,0,0,Math.PI*2);c.fill();
   const g=c.createRadialGradient(-.32,-.47,.03,0,0,1.12);
   g.addColorStop(0,row>=4?'#fffaf0':'#fff1d9');g.addColorStop(.52,row>=4?'#f8e5cd':'#ebceb3');g.addColorStop(1,row>=4?'#c9a38b':'#ad8067');
   c.fillStyle=g;c.fill(tuft);c.clip(tuft);
   for(let i=0;i<11;i++){
     const fx=(rand()-.5)*1.78,fy=(rand()-.5)*1.42,s=.07+rand()*.24;
     c.strokeStyle=i%3?'#fff9edbd':'#9e72596e';c.lineWidth=.027+rand()*.027;
     c.beginPath();c.moveTo(fx-.08,fy+s*.62);c.bezierCurveTo(fx-s,fy-s,fx+s,fy-s,fx+s*.65,fy+s*.28);c.stroke();
   }
   c.restore();
 }
 c.restore();
}
function paintMaterial(c,kind){
 const stain=stainAreas[level];
 if(stain?.kind===kind){paintStains(c,stain);return}
 if(level===23&&kind==='lather'){paintDuckLather(c);return}
 if(raisedSuds[level]&&kind===(level===30?'rinse':'foam')){paintRaisedSuds(c,raisedSuds[level]);return}
 if(kind==='wool'){paintFleece(c);return}
 if((level===4||level===9)&&(kind==='foam'||kind==='lather')){paintBodySuds(c,kind);return}
 if(['tarnish','chalk','sand'].includes(kind)){paintSceneMaterial(c,kind);return}
 const foam=kind==='foam'||kind==='lather'||kind==='rinse',wet=kind==='dry';
 const palette=foam?['#97d8ee','#ffffff','#c6efff']:wet?['#91dff844','#eeffff','#8cd6ef']:[12,14,21].includes(level)&&kind==='water'?['#467c42','#a1b94d','#38683c']:level===7?['#e9b550','#fff19b','#dd9334']:['#965731','#da9652','#754531'];
 c.save();
 c.clip(maskPath());
 c.globalAlpha=wet?.52:kind==='sludge'?.63:kind==='lather'?.28:kind==='rinse'?.74:.94;
 c.fillStyle=palette[0];
 c.fillRect(0,0,400,225);
 for(let i=0;i<(wet?310:1150);i++){
   const x=rand()*400,y=rand()*225,r=wet?2+rand()*4:2+rand()*11;
   const g=c.createRadialGradient(x-r*.3,y-r*.4,0,x,y,r);
   g.addColorStop(0,palette[1]);
   g.addColorStop(.78,palette[2]);
   g.addColorStop(1,palette[0]);
   c.fillStyle=g;
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 c.restore()
}
function paintSceneMaterial(c,kind){
 c.save();c.clip(maskPath());
 if(kind==='chalk'){
   const doodles=[['#f2b6c3','M129 124C106 108 119 88 133 101C145 81 167 97 152 113L129 124Z'],['#fbe6ae','M198 67 208 88 232 90 214 105 219 128 198 116 178 128 182 105 165 90 189 88Z'],['#b8e6df','M252 82Q258 65 271 74Q278 66 284 76Q300 73 304 89Q304 100 289 100H251Q238 99 241 89Q243 82 252 82Z'],['#d5d0ed','M123 148Q154 138 183 146M228 142Q252 120 290 122M141 158L151 151M266 131L277 130']];
   c.lineCap='round';c.lineJoin='round';
   for(const [color,d] of doodles){
     const mark=new Path2D(d);c.strokeStyle=color;
     c.lineWidth=7;c.globalAlpha=.21;c.stroke(mark);
     c.setLineDash([2,1,.8,1.7]);c.lineWidth=3.5;c.globalAlpha=.9;c.stroke(mark);
     c.lineDashOffset=2;c.lineWidth=1.4;c.globalAlpha=.5;c.stroke(mark);c.setLineDash([])
   }
 }else{
   const [spots,center,edge,grain]=({
     tarnish:[[[152,73,21],[180,60,20],[208,57,26],[234,61,22],[254,75,20]],'#655149c9','#79623e00','#755f51'],
     sand:[[[119,107,21],[147,141,25],[173,108,25],[197,164,24],[224,122,26],[256,147,23],[281,105,21]],'#c59858a6','#e7bc7800','#ac7748']
   })[kind];
   for(const [x,y,r] of spots){
     const g=c.createRadialGradient(x,y,r*.22,x,y,r);
     g.addColorStop(0,center);g.addColorStop(1,edge);
     c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
     c.fillStyle=grain;
     for(let i=0;i<(kind==='sand'?95:30);i++){
       const a=rand()*Math.PI*2,len=Math.sqrt(rand())*r;
       c.globalAlpha=.18+rand()*.37;
       c.beginPath();c.arc(x+len*Math.cos(a),y+len*Math.sin(a),.45+rand()*.95,0,Math.PI*2);c.fill()
     }
     c.globalAlpha=1
   }
 }
 c.restore()
}
const sampleCanvas=document.createElement('canvas');
sampleCanvas.width=200;
sampleCanvas.height=112;
const sample=sampleCanvas.getContext('2d',{willReadFrequently:true});
sample.globalCompositeOperation='copy';
function washPixels(c){
 sample.drawImage(c.canvas,0,0,200,112);
 return sample.getImageData(0,0,200,112).data
}
function washAlpha(pixels){
 let sum=0;
 for(let i=3;i<pixels.length;i+=4)sum+=pixels[i];
 return sum
}
function residuePoint(pixels){
 let best,weight=0;
 for(let y=0;y<112;y+=12)for(let x=0;x<200;x+=12){
   let mass=0,peak=0,nearest=Infinity,point;
   for(let j=y;j<Math.min(y+12,112);j++)for(let i=x;i<Math.min(x+12,200);i++){
     const alpha=pixels[(j*200+i)*4+3];if(alpha<12)continue;
     mass+=alpha;
     const distance=(i-x-5.5)**2+(j-y-5.5)**2;
     if(alpha>peak||(alpha===peak&&distance<nearest)){peak=alpha;nearest=distance;point=[i,j]}
   }
   if(mass>weight){weight=mass;best=point}
 }
 return best&&[(best[0]+.5)*2,(best[1]+.5)*225/112]
}
function resetWashEffort(guide){guide.stalled=guide.distance=guide.wrong=0;guide.near=null}
function nearbyResidue(pixels,x,y,radius){
 const px=x/2-.5,py=y*112/225-.5,range=radius/2;
 let best=null,closest=range**2;
 for(let j=Math.max(0,Math.ceil(py-range));j<Math.min(112,py+range);j++){
   for(let i=Math.max(0,Math.ceil(px-range));i<Math.min(200,px+range);i++){
     const d=(i-px)**2+(j-py)**2;
     if(d<closest&&pixels[(j*200+i)*4+3]>=12){closest=d;best=[2*(i+.5),225*(j+.5)/112]}
   }
 }
 return best;
}
function trackWash(s,a,b,now,near){
 const guide=s.coaching,d=Math.hypot(b.x-a.x,b.y-a.y),elapsed=now-guide.last;
 if(d<=.5)return;
 if(elapsed>550)resetWashEffort(guide);
 else guide.stalled+=Math.min(120,elapsed);
 guide.distance+=Math.min(48,d);
 if(near){guide.near=near;guide.wrong+=Math.min(48,d)}
 guide.last=now;
}
function coachWash(s,now){
 const guide=s.coaching;
 if(guide.stalled<1300||guide.distance<28||now<guide.nextHint)return;
 const direction=guide.near&&guide.wrong>=guide.distance*.55;
 const patch=direction?guide.near:residuePoint(s.pixels);
 if(patch){
   const {x,y}=washScreenPoint(s.canvas,...patch);
   residueCue?.remove();
   residueCue=showPolishCue(direction?'zen-residue zen-direction':'zen-residue',x,y,direction?1700:1250);
   if(direction){
     const vertical=s.tool==='squeegee'||level===37;
     const label=document.createElement('b');
     const kind=s.tool==='squeegee'?'squeegee':vertical?'grooves':'polish';
     label.textContent=translate(guideLabels[kind][0]);
     label.style.left=Math.max(85-x,Math.min(innerWidth-85-x,0))+'px';
     residueCue.dataset.axis=s.tool==='squeegee'?'down':vertical?'vertical':'horizontal';
     if(y<74)residueCue.dataset.label='below';
     residueCue.removeAttribute('aria-hidden');residueCue.append(label);
   }
   guide.nextHint=now+3600;
 }
 resetWashEffort(guide);
}
const washDetails={
 tea:'<svg viewBox="0 0 60 30"><path pathLength="1" d="M4 10Q25 28 56 17"/><path pathLength="1" d="M15 7Q31 18 46 13"/></svg>',
 rinse:'<svg viewBox="0 0 60 30"><path pathLength="1" d="M5 13Q30 30 55 13"/><path pathLength="1" d="M12 7Q30 21 48 8"/></svg>',
 tarnish:'<svg viewBox="0 0 60 30"><path d="M3 21Q28 4 57 11Q28 8 3 24Z"/><path d="M39 4l2 5 6 1-6 2-2 5-2-5-6-2 6-1Z"/></svg>',
 sand:'<i></i><i></i><i></i><i></i>'
};
function clearedPatch(before,after){
 let x=0,y=0,weight=0;
 for(let i=3;i<after.length;i+=4){
   const removed=before[i]-after[i];if(removed<=0)continue;
   const p=(i-3)/4;
   x+=((p%200)+.5)*removed;y+=(Math.floor(p/200)+.5)*removed;weight+=removed;
 }
 return weight&&[2*x/weight,225*y/(112*weight)];
}
function washDetail(kind,x,y){
 const el=place('wash-detail',x/4,y/2.25,washDetails[kind]);
 el.dataset.finish=kind;el.setAttribute('aria-hidden','true');
 if(kind==='tea')el.style.rotate=(Math.max(-16,Math.min(16,(200-x)*.31)))+'deg';
 if(kind==='sand')el.style.setProperty('--sand-drift',Math.max(-24,Math.min(24,(200-x)*.46))+'px');
 setTimeout(()=>el.remove(),540);
}
function sceneOverlay(cls,art){
 const el=document.createElement('div');el.className=cls;el.innerHTML=art;
 el.setAttribute('aria-hidden','true');stage.append(el);return el
}
function mountAquariumFronds(){
 const patches=[[98,214,83,148],[733,217,70,144],[322,286,88,75],[561,292,68,68]];
 const masks=patches.map(([x,y,rx,ry],i)=>`<mask id="frond-mask-${i}" maskUnits="userSpaceOnUse" x="${x-rx}" y="${y-ry}" width="${rx*2}" height="${ry*2}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#frond-fade)"/></mask>`).join('');
 const images=patches.map(([x,y,rx,ry],i)=>`<g mask="url(#frond-mask-${i})"><image href="${levelImage(21)}" width="830" height="465" style="transform-origin:${x}px ${y+ry-21}px;--frond-period:${5+i*.68}s;--frond-delay:${i*-1.37}s"/></g>`).join('');
 stage.prepend(sceneOverlay('aquarium-fronds',`<svg viewBox="0 0 830 465" preserveAspectRatio="none"><defs><radialGradient id="frond-fade"><stop offset=".77" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>${masks}</defs>${images}</svg>`));
}
// 每关的收尾线条贴合原画；固定 ID 与显示顺序分离。
const sceneCareArt={
 2:['#fff2c1','M151 141q16 35 42 47m52-44q-11 23-28 35','M172 171l4 2m56-4l4-4'],
 3:['#fff2cf','M24 173q69-18 112-15m126-1q52 3 103 18','M54 147l9-2m265-2l10 2'],
 5:['#fff0da','M180 105q21-8 45-7m-65 17q6-3 14-5','M177 128q9-3 17-1m10-7q11-2 19-1'],
 6:['#e3fffa','M113 73h132M114 126h131','M125 179h29m63 0h29'],
 7:['#f7ffff','M174 141l3 1m14 1 5 1m9 0 5-1m13-1 3-1','M182 151q3 2 6 2m23 0q4 0 7-2'],
 8:['#ffe9bd','M77 49q-9 0-9 9v18m14 87q0 8 10 8h27m193-120h18q7 0 7 9','M107 71l16 5m157 78 16 5'],
 9:['#fff5e5','M143 93q6-4 12-1m82 0q6-4 11 0','M147 100l8 1m81 0 8-1'],
 10:['#fff7d7','M82 112q18-3 32-3m159 0 39 2','M99 159l14 2m85 8 11-2m64-5 13-3'],
 11:['#fff5d9','M153 117Q241 110 337 117','M232 126q48 0 86-5'],
 12:['#c7fff3','M93 114q20-7 40 0t42 0m55 35q25-7 47 0t48 0','M116 133q21-5 43 0m86-13q20-5 40 0'],
 13:['#eaf6ff','M91 44q21-8 42-8m129 4q30 1 47 13','M118 177h23m115 0h24'],
 14:['#edffc1','M56 106q4-4 8-2m58-31q26-30 56-37','M192 35q33 0 55 16m59 76q15-4 24-12'],
 15:['#e8fbff','M133 58q-8 27-10 47m93-50q3 26 5 46','M117 150q17 5 34 3m109-5q19 0 37-4'],
 16:['#fff2d6','M160 90q6-3 11-1m52 0q6-3 11 0m-54 35q10 6 20 6','M169 147q7 7 17 10m42-9q-6 5-13 8'],
 17:['#ffdaad','M112 97q12-37 44-53m-32 78q2 40 37 64','M224 187q38-7 60-47'],
 18:['#eeffdb','M100 54h20m68 0h20m67 0h20','M109 157h16m64 0h16m65 0h16'],
 19:['#f6ffff','M104 97q8-43 57-64m-42 101q9 25 30 40','M236 187q30-9 49-38'],
 20:['#fff2c8','M123 47l34-26m-21 46 52-40m18 134 51-36','M236 163l30-23m3-19 12-9'],
 21:['#d4fff1','M90 143q17-5 35 0m92-38q21-4 40 1','M91 155q34-4 55 3m108-34q22-7 45-1'],
 22:['#d9ffc4','M92 162q9-11 20-12m58 36q9-12 18-14m78-20q12-13 21-14','M76 144q6-10 13-9m231 9q-7-10-14-9'],
 23:['#fff4cd','M161 86q6-3 12-2m53 0q7 0 12 3','M108 117q-9-9-3-17m180 12q10-6 8-16'],
 24:['#e9ffff','M109 128q25 5 47-2m83-34 35 8','M106 147q45 9 81 1m34 0 44-5'],
 25:['#fff1ce','M91 57l9-4m119 1 8 5m76 1 7 4','M92 148l7-6m178 8 5-8m-101 4 5-7'],
 26:['#d1ffed','M77 195q14 11 27 11h185q23-1 32-14','M146 36h46m8 0h35'],
 27:['#c9f8ff','M147 75q8-9 19-12m-23 33q-2 15 5 25','M153 165q31 12 63 2'],
 28:['#ffefdb','M92 59q21-9 40-8m130 0q22 2 39 10','M97 165q17 5 32 3m141-2q18 1 31-5'],
 29:['#fff0c2','M138 68q54-15 112 0m-115 86q64 16 131-1','M171 158q27 4 58 0'],
 30:['#fff2dc','M140 64q22-18 51-18m28 0q29 2 48 17','M169 133q30 10 63 2'],
 31:['#fff4d4','M125 128q23 14 50 17m58 0q27-3 50-17','M136 154q59 20 119 3'],
 32:['#d8f5a4','M150 46q16-11 33-14m48 9q14 3 25 14m-146 38q12-9 25-10','M224 103q17-10 34-6m-91 66q34 9 66 0'],
 33:['#fff0b3','M146 77q24-17 53-22m-43 26q21-9 45-11','M177 90q32-7 62-4'],
 35:['#f2d2a6','M79 82l39-8m139-28 19-4m-155 123 35-7','M274 141l34-8'],
 36:['#fff1da','M102 49q20-7 38-9m100-3q25 1 43 6','M120 156q14 5 33 5m102-1 23-4'],
 37:['#fff6e6','M145 70q3 58 49 119m-4-140q-3 59 10 119m53-98q-8 60-43 119','M168 158q32 25 63 0'],
 38:['#ffe5a0','M60 17Q94 164 197 164T332 17','M132 148q64 31 131 0'],
 39:['#fff3dd','M81 55q18-9 40-10m152 0q25 3 42 15','M100 180q16 4 34 3m140-2 26-6']
};
const animalBrows={
 5:['#956449',[[99,43,103,39,109,37]]],
 9:['#ac6c32',[[171,51,176,48,182,44],[213,44,220,48,226,51]]],
 14:['#557620',[[72,83,78,80,85,77]]],
 16:['#a96422',[[176,53,181,50,187,46],[212,47,218,50,223,54]]],
 23:['#b47720',[[172,43,178,39,184,36],[223,36,229,39,234,43]]]
};
const careCheeks={
 7:[[144,124,15,7],[256,124,15,7]],
 5:[[111,74,10,5]],
 9:[[159,85,11,5],[237,85,11,5]],
 14:[[88,114,9,5]],
 16:[[159,87,11,5],[236,87,11,5]],
 23:[[163,80,10,5],[245,79,10,5]]
};
// 坐标取自 830px 宽原图。只覆盖画好的上眼睑和笑线，开心时露回原画。
// 眼睑：[颜色, 贴合原眼上缘的轮廓, 皱起时的两端和控制点, 放松时的控制点]。
// 嘴角：[原笑线的底色补片, 线色, 两端坐标, 不开心/放松的弧度]。
const careFaces={
 5:{eyes:[['#f5cbb5','#593724','M198 117C199 105 207 96 217 96C229 96 236 108 235 119',[198,118,217,119,235,112],103]],
    mouths:[['M140 163Q147 170 150 172Q165 178 177 161L184 162Q185 173 176 181Q163 190 151 183Q144 180 140 174Z','#f9d6c1','#f2c9b8','#754031',[145,171,179,173],159,193]]},
 9:{eyes:[['#f9ae60','#643719','M327 144Q335 139 339 129Q354 109 376 120Q387 128 387 147',[330,145,360,148,387,136],124],
         ['#f9b263','#643719','M433 146Q434 121 453 117Q474 114 485 130L492 137',[433,135,457,149,491,143],123]],
    mouths:[['M380 176Q390 179 400 180L410 182L420 180Q431 179 439 175Q443 185 432 190Q425 205 420 210Q410 218 401 212Q393 207 390 192Q380 190 380 176Z','#ffead9','#f6d5c4','#794538',[391,194,429,194],174,211]]},
 14:{eyes:[['#dff54b','#506523','M136 202C136 194 143 183 154 181C167 177 184 189 184 207',[136,203,158,209,182,194],184]],
     mouths:[['M102 232Q109 231 118 234Q126 238 136 230Q142 229 145 233Q141 245 128 246Q112 244 104 241Z','#eff975','#f1f68c','#617423',[106,236,140,239],225,247]]},
 16:{eyes:[['#f3a142','#683916','M346 139Q351 120 361 115Q373 109 383 118Q389 125 390 143',[347,141,366,145,388,129],118],
          ['#f3a13e','#683916','M432 146Q431 125 443 120Q453 112 465 122Q472 128 477 143',[433,132,451,149,476,145],121]],
     mouths:[['M365 171Q368 166 374 170Q383 186 399 178Q405 175 409 170Q416 179 424 181Q439 182 447 170Q452 166 455 173Q455 183 443 190Q428 196 426 213Q422 227 407 226Q394 225 389 209Q387 195 374 187Q367 181 365 171Z','#fce1ca','#d8a589','#744436',[382,195,435,196],171,220]]},
 21:{eyes:[['#f8ba0b','#89450a','M260 175Q260 165 267 165Q273 164 278 174',[260,176,269,177,277,171],168],
          ['#fee63b','#8f6a16','M583 175Q584 165 591 165Q598 164 601 178',[584,171,591,177,600,177],167]],
     mouths:[['M273 184Q282 187 291 181L294 185Q291 193 282 196Q276 195 273 184Z','#ffab12','#f68b0a','#96460c',[276,191,290,187],182,198],
             ['M568 187Q574 189 581 185Q587 182 589 189Q585 198 577 197Q572 195 568 187Z','#ffdf1f','#f8bd15','#9d6709',[571,190,585,192],184,198]]},
 23:{eyes:[['#ffd442','#805320','M350 132Q357 96 379 102Q399 104 401 135',[351,132,374,139,400,123],100],
          ['#ffd442','#805320','M450 133Q454 94 477 100Q498 103 504 130',[451,122,475,140,503,132],102]],
     mouths:[['M393 166Q415 171 426 166Q445 163 460 165Q448 197 426 197Q405 198 393 166Z','#ffad27','#ee8010','#ad4b11',[396,169,456,168],160,195]]}
};
const careBrowCover={
 5:['M206 83Q208 78 224 80Q229 83 225 88Q215 90 206 86Z','#fae0d0','#fadac5'],
 9:['M354 99Q353 90 365 85Q377 84 381 95Q380 106 371 105Z M441 96Q446 86 454 86Q464 85 469 96L463 104L442 103Z','#ffb45a','#fdbc63'],
 14:['M151 160Q163 152 174 157Q183 162 181 170L175 174Q168 164 152 168Z','#daf44d','#e1f74b'],
 16:['M364 101Q368 94 381 91Q391 92 394 102Q393 109 383 111L364 105Z M436 105Q436 95 447 92Q459 92 465 104Q464 112 452 113Z','#f8a83d','#f9aa42'],
 23:['M356 90Q359 73 378 74Q393 75 390 89Z M456 87Q460 70 477 72Q492 73 493 87Z','#ffdb49','#ffd039']
};
function careCover(d,top,bottom,feather=1.45){
 // 渐变的小遮罩是独立 SVG：比较开局画面时可直接克隆，不会复制文档中的引用 ID。
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 830 465"><defs><linearGradient id="tone" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient><filter id="soft"><feGaussianBlur stdDeviation="${feather}"/></filter></defs><path d="${d}" fill="url(#tone)" filter="url(#soft)"/></svg>`;
 return `<image width="830" height="465" href="data:image/svg+xml,${encodeURIComponent(svg)}"/>`
}
function careFaceArt(id){
 const face=careFaces[id];if(!face)return '';
 const brow=careBrowCover[id];
 const eyes=face.eyes.map(([fill,ink])=>`<g class="care-eye"><path fill="${fill}" style="filter:blur(.55px)"/><path stroke="${ink}" stroke-width="2.1" opacity=".72"/></g>`).join('');
 const mouths=face.mouths.map(([d,top,bottom,ink])=>`<g class="care-mouth">${careCover(d,top,bottom)}<path stroke="${ink}" stroke-width="2.8"/></g>`).join('');
 return (brow?`<g class="care-brow-cover">${careCover(...brow)}</g>`:'')+eyes+mouths
}
// 鱼友先后游入鱼缸中间的留白；露出原画两条鱼的笑脸之前，就能看到一队鱼回应。
const careShoal=[
 [324,174,393,139,.88,1,.19,'#ffbc55','#dc762c','#fff3c0'],
 [535,211,455,180,.76,-1,.42,'#8bebd5','#248f9d','#caffee'],
 [395,230,408,212,.63,1,.65,'#eaa4d1','#ae61a4','#ffe1ee']
];
const careFishBubbles=[[307,162,4,.10],[320,148,6,.26],[547,172,4,.36],[533,152,6,.53],[469,139,4,.72],[442,123,5,.83]];
const careToothGlints=[[361,293,7,.18],[402,296,9,.29],[426,296,10,.43],[467,292,7,.58],[444,315,7,.70],[384,315,7,.77],[482,289,8,.85]];
function careRewardArt(id){
 if(id===21)return careShoal.map(([, , , , , , ,body,edge,shine])=>`<g class="care-reward" opacity="0">
   <path d="M-21-3Q-31-13-36-10Q-39-8-34 0Q-38 8-34 10Q-27 8-21 4Z M-10-7Q-5-17 6-12L13-7Z M-5 7Q1 16 10 12L12 8Z" fill="${body}" stroke="${edge}" stroke-width="1.8"/>
   <path d="M-24 1C-17-10 3-14 17-7Q29 0 20 7C7 15-12 12-24 1Z" fill="${body}" stroke="${edge}" stroke-width="1.5"/>
   <path d="M-13-6Q-6 1-14 8M-2-9Q5-4 3 3" stroke="${shine}" stroke-width="3.5" opacity=".76"/>
   <ellipse cx="13" cy="-2.5" rx="3.2" ry="3.7" fill="#332b35"/><circle cx="14" cy="-4" r="1.2" fill="#fff9ef"/><path d="M16 4Q19 6 22 3" stroke="${edge}" stroke-width="1.3"/>
 </g>`).join('')+careFishBubbles.map(([,,r])=>`<g class="care-reward" opacity="0"><circle r="${r}" fill="#b9fff7" fill-opacity=".17" stroke="#e2ffff" stroke-width="1.5"/><circle cx="${-r*.3}" cy="${-r*.4}" r="1" fill="#fff"/></g>`).join('');
 if(id===7)return careToothGlints.map(()=>'<g class="care-reward" opacity="0"><path d="M0-1 0.25-.27 1 0 .25.25 0 1-.25.25-1 0-.25-.27Z" fill="#fff" stroke="#edc991" stroke-opacity=".68" stroke-width=".12"/><circle cx=".81" cy="-.71" r=".12" fill="#f1ce9a"/></g>').join('');
 return ''
}
let sceneBrowsFrame;
function stopSceneBrows(){
 if(sceneBrowsFrame!==undefined)cancelAnimationFrame(sceneBrowsFrame);
 sceneBrowsFrame=undefined;
}
function mountSceneCare(){
 const art=sceneCareArt[level];if(!art)return;
 const [color,progress,finish]=art,animal=animalBrows[level];
 const mood=animal?`<g class="care-brows" stroke="${animal[0]}" stroke-width="1.9">${animal[1].map(()=>'<path/>').join('')}</g>`:'';
 const cheeks=careCheeks[level]?.map(([x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join('');
 const blush=cheeks?`<g class="care-cheeks" fill="#f39480" stroke="none">${cheeks}</g>`:'';
 const light=level===38?'<rect class="care-dusk" width="400" height="225" fill="#271b63" stroke="none"/><ellipse class="care-light" cx="200" cy="154" rx="155" ry="65" fill="#ffd77b" stroke="none"/>':level===20?'<path class="care-light" d="M115 19H197L288 170H230Z" fill="#ffe6ad" stroke="none"/>':'';
 const expression=careFaceArt(level)+careRewardArt(level);
 const overlay=expression?`<svg class="care-expression" width="400" height="225" viewBox="0 0 830 ${level===7||level===14?464:465}" preserveAspectRatio="none" stroke="none" stroke-width="1">${expression}</svg>`:'';
 const layer=sceneOverlay('scene-care',`<svg viewBox="0 0 400 225" preserveAspectRatio="none" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${light}<path class="care-progress" pathLength="1" d="${progress}"/>${overlay}<path class="care-finish" pathLength="1" d="${finish}"/>${blush}${mood}</svg>`);
 stage.prepend(layer);advanceSceneCare(0);
}
function careEase(value,start=0,end=1){
 const t=Math.min(1,Math.max(0,(value-start)/(end-start)));
 return t*t*(3-2*t)
}
function paintCareFace(face,eyes,mouths,value){
 const open=careEase(value,.07,.58),relax=careEase(value,.11,.70);
 face.eyes.forEach(([, ,edge,[x,y,cx,cy,endX,endY],lift],i)=>{
   const eye=eyes[i],curveY=cy+(lift-cy)*open;
   const leftY=y+(endY-y)*open*.34,rightY=endY+(y-endY)*open*.34;
   eye.firstElementChild.setAttribute('d',`${edge}L${endX} ${rightY}Q${cx} ${curveY} ${x} ${leftY}Z`);
   eye.lastElementChild.setAttribute('d',`M${x} ${leftY}Q${cx} ${curveY} ${endX} ${rightY}`);
   eye.setAttribute('opacity',1-careEase(value,.38,.75));
 });
 face.mouths.forEach(([, , , ,[x,y,endX,endY],worry,smile],i)=>{
   const mouth=mouths[i],cy=worry+(smile-worry)*relax;
   mouth.lastElementChild.setAttribute('d',`M${x} ${y}Q${(x+endX)/2} ${cy} ${endX} ${endY}`);
   mouth.setAttribute('opacity',1-careEase(value,.44,.91));
 });
}
function paintCareRewards(id,rewards,value,still){
 if(id===21){
   careShoal.forEach(([x,y,endX,endY,size,facing,at],i)=>{
     const show=careEase(value,at,at+.15),swim=still?1:careEase(value,at,at+.28);
     const fish=rewards[i];
     fish.setAttribute('opacity',show*.9);
     fish.setAttribute('transform',`translate(${x+(endX-x)*swim} ${y+(endY-y)*swim}) rotate(${(1-swim)*-12*facing}) scale(${size*facing} ${size})`);
   });
   careFishBubbles.forEach(([x,y,,at],i)=>{
     const rise=careEase(value,at,at+.13),bubble=rewards[careShoal.length+i];
     bubble.setAttribute('opacity',rise*.77);
     bubble.setAttribute('transform',`translate(${x} ${y+(still?0:12*(1-rise))})`);
   });
 }else if(id===7) careToothGlints.forEach(([x,y,size,at],i)=>{
   const reveal=careEase(value,at,at+.15),star=rewards[i];
   star.setAttribute('opacity',reveal*.88);
   star.setAttribute('transform',`translate(${x} ${y}) scale(${size*(still?1:.6+.4*reveal)})`);
 });
}
function advanceSceneCare(value){
 const layer=stage.querySelector('.scene-care');if(!layer)return;
 const progress=Math.max(Number(layer.dataset.progress)||0,Math.min(1,value));
 if(Number(layer.dataset.progress)===progress)return;
 layer.dataset.progress=progress;layer.style.setProperty('--care-progress',progress);
 const id=level,animal=animalBrows[id],face=careFaces[id];
 const rewards=layer.querySelectorAll('.care-reward');
 if(!animal&&!face&&!rewards.length)return;
 const brows=layer.querySelectorAll('.care-brows path'),eyes=layer.querySelectorAll('.care-eye'),mouths=layer.querySelectorAll('.care-mouth');
 const browCover=layer.querySelector('.care-brow-cover');
 const paint=(value,still)=>{
   layer.dataset.moodProgress=value;
   const ease=careEase(value),browOpacity=1-careEase(value,.44,.86);
   browCover?.setAttribute('opacity',browOpacity);
   animal?.[1].forEach(([x,y,cx,cy,endX,endY],i)=>{
     const mid=(y+endY)/2;
     brows[i].setAttribute('d',`M${x} ${y+(mid-y)*ease}Q${cx} ${cy+(mid-3-cy)*ease} ${endX} ${endY+(mid-endY)*ease}`);
     brows[i].setAttribute('opacity',browOpacity);
   });
   if(face)paintCareFace(face,eyes,mouths,value);
   if(rewards.length)paintCareRewards(id,rewards,value,still);
 };
 stopSceneBrows();
 if(!progress||reduceMotion.matches){paint(progress,reduceMotion.matches);return}
 const from=Number(layer.dataset.moodProgress)||0,start=performance.now();
 const tick=now=>{
   const still=reduceMotion.matches,t=still?1:Math.max(0,Math.min(1,(now-start)/180));
   paint(t===1?progress:from+(progress-from)*(1-(1-t)**2),still);
   sceneBrowsFrame=t<1?requestAnimationFrame(tick):undefined;
 };
 sceneBrowsFrame=requestAnimationFrame(tick);
}

// Finish rewards use the same stretched 400 × 225 coordinates as the scene art.
function rewardGlint(x,y,size,tint='#fff9db',delay=0){
 return `<g transform="translate(${x} ${y}) scale(${size})"><path class="reward-glint" style="--reward-delay:${delay}s" fill="${tint}" d="M0-9Q.8-1.6 8 0Q.8.8 0 9Q-.8.8-8 0Q-.8-1.6 0-9Z"/></g>`
}
function rewardTravel(x,y,dx,dy,time,delay,art){
 return `<g transform="translate(${x} ${y})"><g class="reward-travel" style="--reward-x:${dx}px;--reward-y:${dy}px;--reward-time:${time}s;--reward-delay:${delay}s">${art}</g></g>`
}
function rewardFish(body,shade){
 return `<g stroke="${shade}" stroke-width=".8" stroke-linejoin="round">
 <path class="reward-tail" d="M-8 0Q-13-5-18-6Q-18 0-15 1Q-18 3-18 7Q-13 6-8 1Z" fill="${body}"/>
 <path d="M-6-4Q-4-9 2-9L5-5M-5 4Q-3 8 2 7L4 4" fill="${body}"/>
 <path d="M-10 0C-5-7 6-8 10-2Q14 1 9 4C4 8-6 6-10 0Z" fill="${body}"/>
 <path d="M-8 .8Q.5 4 10-.2Q9 5 4 5.5Q-4 6-8 .8Z" fill="${shade}" stroke="none" opacity=".44"/>
 <path d="M3-3Q.5 0 3 3M0 1Q-5 0-4 3Q-1 4 0 1" fill="none"/>
 <path d="M-5-1.7Q-1-4 2-4" stroke="#fff4cc" opacity=".83" fill="none" stroke-linecap="round"/>
 <circle cx="7.1" cy="-1.7" r="1" fill="#3c405a" stroke="none"/><circle cx="7.4" cy="-2" r=".34" fill="#fff" stroke="none"/>
 </g>`
}
function rewardPetal(color,edge){
 return `<path d="M-5 1Q-7-4-2-5Q2-6 5-2Q4 2-1 4Q-3 5-5 1Z" fill="${color}" stroke="${edge}" stroke-width=".7"/><path d="M-3 2Q-.5-.9 3-2" fill="none" stroke="#fff2db" stroke-width=".75" stroke-linecap="round"/>`
}
function rewardBlossom(x,y,size,color='#fff9dc',edge='#dca96d'){
 return `<g transform="translate(${x} ${y}) scale(${size})"><ellipse cy="1.2" rx="6" ry="3.8" fill="#a55b39" opacity=".27"/><g fill="${color}" stroke="${edge}" stroke-width=".42">${Array.from({length:5},(_,i)=>`<path transform="rotate(${72*i})" d="M0 1Q-4-1-2.8-4.7Q-1.9-7 .5-5.6Q3-4 1.9-1.7Z"/>`).join('')}</g><circle r="1.55" fill="#f3bd54"/><circle cx="-.4" cy="-.5" r=".56" fill="#fff3aa"/></g>`
}
function rewardButterfly(size,color,dark){
 const wings=side=>`<g class="reward-wing" transform="scale(${side} 1)"><g class="reward-wing-leaf">
 <path d="M0 2C2-6 10-13 14-10Q18-7 13-1Q11 2 7 3Q13 3 12 7C11 12 3 10 0 2Z" fill="${color}" stroke="${dark}" stroke-width=".8"/>
 <path d="M1 1Q4-8 13-9Q10-6 8-3Q6-1 1 1ZM1 3Q8 2 10 6Q9 9 6 8Z" fill="#fff0c6" opacity=".72"/>
 <path d="M1 2Q6 1 10-3M2 3Q5 5 7 7" fill="none" stroke="${dark}" stroke-width=".62"/>
 <circle cx="12" cy="-6" r="1.35" fill="#fff8e0"/><circle cx="10" cy="5" r=".85" fill="${dark}"/></g></g>`;
 return `<g transform="scale(${size})">${wings(-1)}${wings(1)}<path d="M0-2Q-2-7-4-6M0-2Q2-7 4-6" fill="none" stroke="#59405d" stroke-width=".7" stroke-linecap="round"/><ellipse cy="1" rx="1.1" ry="4.2" fill="#59405d"/><circle cy="-2.5" r="1.25" fill="#59405d"/></g>`
}
const sceneFinishRewards={
 10:()=>`<g class="reward-reveal" fill="none" stroke="#fff5f6" stroke-linecap="round">
 <path d="M97 146q6 5 14 3m41-2q6 4 13 3m41-3q6 5 14 2m41-2q6 5 13 2m13-2q6 4 12 2" opacity=".67" stroke-width="1.2"/>
 <path d="M101 84l9-9m45 9 9-9m44 9 9-9m46 9 10-9m18 9 9-9" opacity=".74"/>
 </g>${[[90,155,-9,-11,-26,'#f789ad'],[120,164,-6,-15,17,'#facf77'],[144,172,6,-19,40,'#c2a3f6'],[194,162,8,-10,-12,'#88e5c5'],[228,174,-9,-16,21,'#f9a3ba'],[256,164,2,-13,-25,'#91dce6'],[300,157,-3,-12,12,'#ffe786'],[313,169,-13,-19,56,'#c899e5']].map(([x,y,dx,dy,angle,color],i)=>rewardTravel(x,y,dx,dy,.67,i*.035,`<g transform="rotate(${angle})"><path d="M-4-1 1-3 4-1 3 2-2 3Z" fill="${color}" stroke="#ae547e" stroke-width=".55"/><path d="M-3-1 1-2.4 3-1.1" fill="none" stroke="#fff8f3" stroke-width=".8"/></g>`)).join('')}${rewardGlint(126,85,.81)}${rewardGlint(230,143,1,'#fff9f0',.28)}${rewardGlint(290,96,.68,'#fffcdf',.12)}`,
 12:()=>`<defs><clipPath id="reward-pool"><rect x="62" y="49" width="276" height="132" rx="18"/></clipPath></defs><g clip-path="url(#reward-pool)">
 ${[[176,108,1,'#ffcc80','#b86756',6.3,0,91],[201,150,.8,'#fff1c7','#bb8172',7.8,-2,99],[152,83,.67,'#ffc6cf','#b06885',8.7,-4,102]].map(([x,y,s,fill,edge,time,delay,range])=>`<g transform="translate(${x} ${y})"><g class="reward-pool-swim" style="--fish-time:${time}s;--fish-delay:${delay}s;--fish-range:${range}px"><g class="reward-pool-turn"><g transform="scale(${s})">${rewardFish(fill,edge)}</g></g></g></g>`).join('')}
 <g fill="none" stroke="#c1f9ff" opacity=".82"><circle cx="279" cy="105" r="1.8"/><circle cx="284" cy="98" r="1.14"/><circle cx="235" cy="140" r="1.25"/></g></g>`,
 22:()=>`<g fill="none" stroke-linecap="round" class="reward-reveal"><path d="M301 58Q206 44 111 103M300 59Q238 53 188 105M300 58Q278 56 260 104M301 60Q293 72 287 101" stroke="#b4f5ff" stroke-width="1.35" stroke-dasharray="2 5" opacity=".69" class="reward-water"/>
 <path d="M299 58Q223 48 139 115M300 59Q251 63 216 117M299 59Q290 74 279 121" stroke="#e3ffff" stroke-width=".85" stroke-dasharray="1 6" class="reward-water"/>
 <path d="M99 156q10-6 24-2m9 11q11-5 24-3m26-7q11-7 24-3m6 12q11-5 24-3m20-5q12-6 25-2m2 9q11-5 24-3" stroke="#90dae2" stroke-width="1.1" opacity=".7"/></g>
 ${[[110,122,-16],[129,135,-8],[141,151,-12],[191,114,-18],[205,131,-10],[221,149,3],[262,113,-10],[283,132,-8],[272,151,9],[296,147,8]].map(([x,y,angle],i)=>rewardTravel(x,y,Math.round((299-x)*.28),-31,.72,.049*i,`<path transform="rotate(${angle})" d="M0-5Q-4-.3-2.5 2Q0 4 2.5 2Q4-.3 0-5Z" fill="#b5f4ff" stroke="#49b8cb" stroke-width=".75"/><path d="M-1 0q-.6 1.5 .8 2" fill="none" stroke="#fff" stroke-width=".7" stroke-linecap="round"/>`)).join('')}`,
 26:()=>[[103,83,-20,'#f49fbc','#be6389'],[65,139,19,'#ffe1a2','#c99955'],[118,157,-26,'#f8bbc8','#c97293'],[159,99,29,'#fff0c1','#c8976b'],[188,154,-14,'#d5b6ea','#9e71b0'],[219,89,11,'#f5a4b5','#b8597f'],[239,183,-37,'#ffcf94','#c88665'],[275,152,30,'#f7abba','#b8597f'],[297,87,-19,'#dad0ff','#9d7fb4'],[322,181,40,'#ffd4a4','#c78d5b'],[346,113,-20,'#f8a6c5','#bc6694'],[357,156,19,'#ffd9dd','#c6758c']].map(([x,y,angle,color,edge],i)=>rewardTravel(x,y,Math.round((200-x)*.68),39-y,1.12+i%4*.15,i%3*.09,`<g transform="rotate(${angle}) scale(${i%3===0?1.13:.9})">${i%4===2?rewardBlossom(0,0,1.08,color,edge):rewardPetal(color,edge)}</g>`)).join(''),
 20:()=>`<defs><clipPath id="reward-window"><path d="M118 17H196V94H101Q112 59 118 17ZM206 17H282Q287 59 301 94H206Z"/></clipPath></defs>
 <g clip-path="url(#reward-window)">${rewardTravel(266,53,-181,24,2.48,0,`<g transform="rotate(-9)">
 <path d="M-6-1Q-8-5-16-4L-13 0-17 3Q-9 3-5 1" fill="#486d92"/>
 <path d="M-8 0Q-2 4 3 3Q8 2 10-3L13-3.6 10-5Q7-8 3-4Q-3-3-8 0Z" fill="#517ca2"/>
 <path d="M-7 1Q1 5 7 .5L9-2Q5 0 2-1Z" fill="#ffefd2"/>
 <g class="reward-bird-wing"><path d="M3 0Q0-7-9-13Q-12-15-14-17Q-14-6-8-2Q-5 1 3 0Z" fill="#5a8ead" stroke="#385e82" stroke-width=".7"/><path d="M-11-11q3 5 9 9" fill="none" stroke="#b0e1ec" stroke-width=".75" stroke-linecap="round"/></g>
 <circle cx="8" cy="-4.5" r=".73" fill="#28354c"/></g>`)}</g>`,
 [rugWashId]:()=>[[76,45,.72],[133,96,.86],[193,97,1.1],[234,152,.68],[273,98,.78],[316,156,.87],[327,50,.62]].map(([x,y,size],i)=>rewardGlint(x,y,size,i%2?'#fff4cc':'#efffff',i*.08)).join(''),
 27:()=>`<g fill="none" stroke="#d9faff" stroke-linecap="round"><path d="M145 108q3-16 16-23m-20 36 1-6m103-82q-7 3-15 3" opacity=".68" stroke-width="1.35"/><path d="M250 80q9 5 15 14m3 5 2 4" opacity=".58"/></g>${rewardGlint(159,91,1.6,'#f1ffff')}${rewardGlint(248,34,.89,'#fff8dc',.19)}${rewardGlint(271,107,1.02,'#e9ffff',.38)}${rewardGlint(167,190,.58,'#fff4c9',.27)}`,
 17:()=>`<defs><radialGradient id="reward-egg-white" cx=".43" cy=".42" r=".62"><stop offset=".51" stop-color="#fffbee"/><stop offset=".83" stop-color="#fff0c9"/><stop offset="1" stop-color="#e6aa65"/></radialGradient><radialGradient id="reward-yolk" cx=".35" cy=".28" r=".73"><stop stop-color="#fff27d"/><stop offset=".49" stop-color="#ffcb4b"/><stop offset="1" stop-color="#e98b21"/></radialGradient></defs>
 <ellipse cx="200" cy="130" rx="69" ry="42" fill="#6e321e" opacity=".28"/>
 <path d="M142 105C146 91 163 89 176 83C190 77 203 82 211 86C225 91 247 85 256 98C265 109 255 118 259 131C264 146 250 154 235 158C221 161 208 153 196 158C175 166 158 152 148 149C133 144 130 132 135 123Q141 112 142 105Z" fill="url(#reward-egg-white)" stroke="#ab6337" stroke-width="1.2"/>
 <g fill="none" stroke-linecap="round"><path d="M146 111q6-14 22-17m64 4q13-2 19 10m-99 32q11 2 17 9m42 4q17 5 29-3" stroke="#d5894d" opacity=".65" stroke-width="1.3"/><path d="M151 106q6-9 17-11m61 44q12-3 15-11m-74 18q7 5 12 5" stroke="#fffeee" stroke-width="2"/></g>
 <ellipse cx="198" cy="125" rx="25" ry="19" fill="#c98939" opacity=".28"/><path d="M175 121C173 106 183 97 197 97C211 96 221 107 222 119C224 131 214 138 199 139C185 140 176 133 175 121Z" fill="url(#reward-yolk)" stroke="#d88c38" stroke-width=".8"/>
 <path d="M180 114q2-9 10-11m3-1 3-.6" fill="none" stroke="#fff8ab" stroke-width="2" stroke-linecap="round" opacity=".82"/>
 <g fill="#a86031" opacity=".67"><circle cx="156" cy="131" r="1.3"/><circle cx="162" cy="128" r=".72"/><circle cx="235" cy="114" r="1.13"/><circle cx="244" cy="120" r=".74"/><circle cx="221" cy="145" r="1.04"/><circle cx="181" cy="91" r=".73"/></g>
 <path class="reward-steam" d="M177 88c-9-9 8-11 3-22m36 21c8-11-6-13-2-23" fill="none" stroke="#fff9e3" stroke-width="2" stroke-linecap="round" opacity=".7"/>`,
 19:()=>`<defs><linearGradient id="reward-steak-crust" x2=".25" y2="1"><stop stop-color="#c77c45"/><stop offset=".46" stop-color="#8a4731"/><stop offset="1" stop-color="#5e2f2c"/></linearGradient><linearGradient id="reward-steak-meat" x2=".7" y2="1"><stop stop-color="#d59254"/><stop offset=".54" stop-color="#ad623d"/><stop offset="1" stop-color="#804231"/></linearGradient></defs>
 <ellipse cx="201" cy="145" rx="69" ry="21" fill="#924a3e" opacity=".17"/>
 <g stroke-linejoin="round"><path d="M143 105C146 86 167 79 184 77C205 73 229 74 245 88C251 94 247 106 252 111C260 120 259 135 252 143C243 155 220 158 204 156C194 155 183 152 173 152C154 151 139 132 143 105Z" fill="url(#reward-steak-crust)" stroke="#6f3528" stroke-width="1.4"/>
 <path d="M144 104C148 87 164 81 183 77C203 73 229 74 244 87C251 94 244 102 251 110C262 126 247 143 231 147C206 155 192 143 173 143C151 143 139 123 144 104Z" fill="url(#reward-steak-meat)" stroke="#f3b77a" stroke-width="1.35"/>
 <path d="M147 110q8-19 32-23m-29 35q12 14 29 13t38 4q13 3 27-9m-32-49q18 3 27 12" fill="none" stroke="#efad75" stroke-width="2" opacity=".7"/>
 <path d="M159 96q15 12 28 37m-17-43q21 19 34 47m-20-51q22 18 36 52m-20-54q22 17 36 47m-20-44q18 17 28 35" fill="none" stroke="#65382d" stroke-width="3.5" stroke-linecap="round" opacity=".81"/>
 <path d="M152 117q23-22 61-30m-53 43q26-27 67-37m-51 44q25-24 61-34m-43 34q18-13 49-25" fill="none" stroke="#763e30" stroke-width="1.8" stroke-linecap="round" opacity=".77"/>
 <path d="M151 132q8 13 22 14m46 6 12-1m6-1 9-4" fill="none" stroke="#e89b69" opacity=".66" stroke-width="1.3" stroke-linecap="round"/></g>
 <g transform="translate(213 110) rotate(-23)" stroke="#397044" stroke-width=".8" stroke-linecap="round"><path d="M-12 5Q2 1 15-6" fill="none" stroke-width="1.4"/><path d="M-6 3Q-12-3-11-6Q-3-6-3 2M0 2Q4 8 10 7Q9 2 3 1M2-1Q0-9 5-11Q10-7 6-3M8-2Q14 1 18-3Q14-6 10-4" fill="#83b86b"/></g>
 <g fill="#fff1c2"><circle cx="228" cy="120" r="1.1"/><circle cx="220" cy="121" r=".8"/><circle cx="192" cy="105" r="1.2"/><circle cx="184" cy="116" r=".7"/></g>`,
 29:()=>`<defs><radialGradient id="reward-flame-glow"><stop stop-color="#ffdf80" stop-opacity=".73"/><stop offset="1" stop-color="#ffc257" stop-opacity="0"/></radialGradient><linearGradient id="reward-flame-color" x2="0" y2="1"><stop stop-color="#fff18a"/><stop offset="1" stop-color="#ff8c34"/></linearGradient></defs>
 ${[[174,68,'#6accc2',-.12],[225,69,'#ffad65',.08],[200,98,'#bda0ed',.22]].map(([x,y,color,delay])=>`<g transform="translate(${x} ${y})">
 <ellipse cy="1" rx="6.4" ry="2.5" fill="#b34b79" opacity=".42"/>
 <rect x="-3.7" y="-21" width="7.4" height="21" rx="2.2" fill="${color}" stroke="#a9577a" stroke-width=".65"/>
 <path d="M-3.1-15 3-18m-6.1 10L3-11m-6.1 10L3-4" fill="none" stroke="#fff0d3" stroke-width="1.7"/>
 <path d="M0-20v-4" stroke="#724757" stroke-width="1.25" stroke-linecap="round"/>
 <g class="reward-flame" style="--reward-delay:${delay}s"><circle cy="-30" r="15" fill="url(#reward-flame-glow)"/><path d="M0-39C1-34 6-32 5-28C5-22-4-22-5-27C-6-31-2-34 0-39Z" fill="url(#reward-flame-color)" stroke="#f6a83c" stroke-width=".55"/><path d="M0-33q5 8 0 9q-4-1 0-9Z" fill="#fff8c0"/></g></g>`).join('')}`,
 [swordWashId]:()=>`<defs><clipPath id="reward-blade"><path d="M140 101Q152 110 168 101Q177 104 190 104L328 105Q351 106 372 118Q351 128 327 131L183 133Q164 131 154 139Q148 132 138 129Z"/></clipPath><linearGradient id="reward-steel" x2="0" y2="1"><stop stop-color="#f8ffff" stop-opacity=".84"/><stop offset=".4" stop-color="#c6f9ff" stop-opacity=".34"/><stop offset=".53" stop-color="#fff" stop-opacity=".75"/><stop offset=".56" stop-color="#9dd8fa" stop-opacity=".17"/><stop offset="1" stop-color="#ccf9ff" stop-opacity=".56"/></linearGradient><linearGradient id="reward-steel-sweep"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".49" stop-color="#fff" stop-opacity=".86"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
 <g clip-path="url(#reward-blade)"><rect x="134" y="101" width="238" height="38" fill="url(#reward-steel)"/><path d="M207 117 372 117M205 130 326 128Q351 128 371 118" fill="none" stroke="#ecffff" stroke-width="1.2" opacity=".8"/><path class="reward-blade-sweep" d="M113 95h45l-23 51H90Z" fill="url(#reward-steel-sweep)"/></g>${rewardGlint(317,106,1.4,'#edffff',.55)}${rewardGlint(366,119,.54,'#fff',.78)}${rewardGlint(129,116,.91,'#e9ffff',.17)}`,
 24:()=>`<defs><linearGradient id="reward-shoe-gold" x2="0" y2="1"><stop stop-color="#fff7cb"/><stop offset="1" stop-color="#ffc874"/></linearGradient></defs>
 ${[[189,130,1,-10],[257,116,.91,15],[274,127,.72,22],[288,116,.56,-12]].map(([x,y,s,r],i)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><g class="reward-pop" style="--reward-delay:${i*.12}s"><path d="M0-8 2.3-2.8 8-2.2 3.9 1.7 4.9 7.2 0 4.6-4.9 7.2-3.9 1.7-8-2.2-2.3-2.8Z" fill="url(#reward-shoe-gold)" stroke="#a65c68" stroke-width=".9" stroke-linejoin="round"/><path d="M0-5 1.6-1.4 5.3-1 .6.6-2.6 3.7-2 0-5.1-1-1.2-1.8Z" fill="#fff8d9" opacity=".8"/><circle cy=".3" r=".88" fill="#dc9c66"/></g></g>`).join('')}${rewardGlint(298,111,.52,'#fff3c7',.39)}`,
 30:()=>`<defs><radialGradient id="reward-tea" cx=".61" cy=".68" r=".65"><stop stop-color="#ffdf9a"/><stop offset=".62" stop-color="#eeb674"/><stop offset="1" stop-color="#b96d40"/></radialGradient></defs>
 <path d="M122 73C128 64 158 58 200 58C241 58 269 64 278 72C264 87 234 95 200 95C169 95 135 88 122 73Z" fill="url(#reward-tea)" stroke="#c38557" stroke-width=".8"/>
 <path d="M128 73q17 16 55 20m21 0q25 0 45-6m-93-20q36-10 75-4" fill="none" stroke="#fff3bd" stroke-width="1.25" opacity=".8" stroke-linecap="round"/>
 <path d="M208 79q8-7 15-5q-3 7-15 5m-35 1q-9-1-12-5q9-4 12 5" fill="#a0a063" stroke="#7e844f" stroke-width=".65"/>
 ${rewardBlossom(176,79,.95)}${rewardBlossom(207,78,.78)}${rewardBlossom(228,83,.62)}
 <path class="reward-steam" d="M180 61c8-7-7-14 0-23m23 21c-9-7 9-16 4-27m16 29c9-8-5-13 1-19" fill="none" stroke="#fffbed" stroke-width="2.4" stroke-linecap="round" opacity=".68"/>`,
 32:()=>[[131,46],[166,32],[206,27],[236,51],[107,93],[136,80],[264,87],[302,106],[201,181]].map(([x,y],i)=>rewardGlint(x,y,i%2?.74:1.08,'#fff3ad',.18+i*.07)).join(''),
 35:()=>`<g transform="translate(100 107) skewY(-9) scale(1.37)" fill="none" stroke="#fff3dc" stroke-linecap="round" stroke-linejoin="round"><title>祝你一切都好！</title>
 <text class="reward-chalk-text" x="69" y="22" text-anchor="middle" fill="#fff3dc" stroke-width=".22">祝你一切都好！</text>
 <g class="reward-chalk-hand" stroke-width="1.95">
 <path class="reward-chalk" pathLength="1" d="M1 21Q3 4 6 1Q8 1 7 4L4 16Q9 8 13 12Q16 16 11 21Q7 25 4 21M16 18Q23 18 25 13Q25 10 22 11Q15 12 16 19Q17 24 24 21M35 12Q31 9 28 13Q25 16 31 17Q37 19 32 22Q29 24 26 22M41 6Q38 15 38 20Q39 24 44 20M35 12l10-1"/>
 <path class="reward-chalk" pathLength="1" style="--reward-delay:.27s" d="M51 12Q49 22 54 22Q57 21 60 14Q58 23 62 23Q66 22 69 12M75 12Q70 20 73 22Q75 24 79 20M76 7l.4-.8M88 12q-5-3-7 1q-2 3 3 4q6 1 2 5q-3 2-7 0M91 22Q94 4 98 2Q101 1 99 6L94 16Q100 9 103 12Q105 14 102 20Q102 24 107 20M109 18Q116 18 118 13Q118 10 115 11Q110 11 108 17Q107 25 116 21M128 12q-4-4-7 1q-2 2 3 4q5 2 1 5q-3 2-7 0M136 3l-4 13m-.8 5-.2.7"/>
 </g><path class="reward-chalk" pathLength="1" style="--reward-delay:.64s" d="M22 33q36-6 80-5m-36 7q11-2 23-1M6 4 1 2m-.3 7-3 1m145 1 5-3m-3 7 3 1" stroke-width="1.15" opacity=".86"/>
 <g fill="#fff6db" stroke="none" opacity=".66"><circle cx="17" cy="26" r=".45"/><circle cx="29" cy="26" r=".63"/><circle cx="47" cy="24" r=".46"/><circle cx="70" cy="29" r=".61"/><circle cx="103" cy="27" r=".42"/><circle cx="122" cy="26" r=".56"/></g></g>`,
 33:()=>`<defs><radialGradient id="reward-lamp-light" cx=".5" cy=".12" r=".85" gradientTransform="translate(0 .03) scale(1 .78)"><stop stop-color="#fff8c0" stop-opacity=".94"/><stop offset=".45" stop-color="#ffe898" stop-opacity=".41"/><stop offset="1" stop-color="#ffdb86" stop-opacity="0"/></radialGradient><linearGradient id="reward-lamp-rim" x2="0" y2="1"><stop stop-color="#fffbd2"/><stop offset="1" stop-color="#ffe78f" stop-opacity=".2"/></linearGradient></defs>
 <g class="reward-lamp-glow"><path d="M124 91Q199 97 276 91L347 190Q234 220 53 190Z" fill="url(#reward-lamp-light)"/><path d="M129 91Q198 84 270 91Q204 101 129 91Z" fill="url(#reward-lamp-rim)"/><path d="M184 89Q200 88 217 89Q215 98 201 99Q189 99 184 89Z" fill="#fff3c1"/><path d="M139 82Q153 54 180 50" fill="none" stroke="#fff4c6" stroke-width="2.8" stroke-linecap="round" opacity=".63"/></g>${rewardGlint(163,62,1.12,'#fff5b4',.2)}${rewardGlint(254,88,.55,'#fff9cb',.48)}`,
 37:()=>`<defs><radialGradient id="reward-pearl" cx=".31" cy=".25" r=".78"><stop stop-color="#fffef5"/><stop offset=".33" stop-color="#fff2df"/><stop offset=".64" stop-color="#ecdaee"/><stop offset=".84" stop-color="#b7cde3"/><stop offset="1" stop-color="#a587af"/></radialGradient></defs>
 ${[[155,143,.42],[177,147,.57],[208,139,.55],[234,142,.48],[249,154,.38],[159,160,.53],[181,167,.66],[218,166,.67],[239,169,.48],[200,167,.92],[213,182,.43]].map(([x,y,s],i)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="reward-pop" style="--reward-delay:${i*.065}s"><ellipse cy="16" rx="20" ry="5" fill="#a34e74" opacity=".2"/><circle r="16" fill="url(#reward-pearl)" stroke="#a88caf" stroke-width=".8"/><path d="M-11 5Q-8 14 4 12Q10 11 13 5" fill="none" stroke="#f2fff8" stroke-width="1.9" opacity=".82" stroke-linecap="round"/><ellipse cx="-5" cy="-7" rx="6.2" ry="3.8" transform="rotate(-30 -5 -7)" fill="#fff" opacity=".82"/><circle cx="-9" cy="-3.9" r="1.2" fill="#fff"/></g></g>`).join('')}${rewardGlint(195,151,1.03,'#fff7e5',.44)}${rewardGlint(234,137,.62,'#fffaff',.48)}${rewardGlint(157,155,.56,'#ffeeff',.65)}`,
 38:()=>[[104,74,-116,24,1.06,'#f4a9bd','#a75083',-13],[153,128,-164,55,.81,'#afc1ff','#6d5caa',17],[258,79,150,-31,.94,'#ffcf82','#ab6870',19],[289,127,119,45,1.14,'#d6a9f4','#8b579e',-17],[209,105,87,105,.69,'#b4ece7','#507b9c',12]].map(([x,y,dx,dy,size,color,dark,angle],i)=>rewardTravel(x,y,dx,dy,1.76+i*.09,i*.17,`<g transform="rotate(${angle})">${rewardButterfly(size,color,dark)}</g>`)).join('')
};
function showSceneReward(){
 const reward=sceneFinishRewards[level];
 if(!reward||stage.querySelector('.scene-reward'))return;
 sceneOverlay('scene-reward',`<svg viewBox="0 0 400 225" preserveAspectRatio="none">${reward()}</svg>`);
}
function showSceneFinish(){
 if(!level)whaleScene.classList.add('whale-relieved');
 advanceSceneCare(1);stage.querySelector('.scene-care')?.classList.add('care-done');
 if(level===2)stage.querySelector('.iron').classList.add('hoof-finished');
 if(level===4)stage.querySelector('.car-glaze')?.classList.add('car-finished');
 showSceneReward();
 if(stage.dataset.sortStyle)stage.querySelector('.sort-tray')?.classList.add('gift-empty');
 if(stage.dataset.sortStyle==='bento'){
   sceneOverlay('bento-finish','<svg viewBox="0 0 400 225" preserveAspectRatio="none"><path class="bento-rim" d="M58 132Q60 173 98 179Q192 191 295 168Q310 164 318 155" fill="none" stroke="#fff1bc" stroke-width="2.5" stroke-linecap="round"/><g class="bento-sprig" transform="translate(35 66) rotate(-23)"><path d="M-1 12Q1 3 12-5" fill="none" stroke="#397b62" stroke-width="1.5"/><path d="M4 4Q-5 2-5-6Q5-5 4 4M5 3Q12-5 17-2Q13 5 5 3" fill="#86bd78" stroke="#397b62" stroke-width=".75"/><circle cx="0" cy="1" r="2.3" fill="#fff1cb"/></g></svg>');
 }
 if(stage.dataset.sortStyle!=='macarons')return;
 sceneOverlay('package-ribbon','<svg viewBox="0 0 400 225" preserveAspectRatio="none"><path class="ribbon-left" d="M91 188Q173 201 249 170L254 175Q169 209 89 195Z"/><path class="ribbon-right" d="M248 171Q310 151 349 125L350 131Q304 161 251 178Z"/><g class="ribbon-bow"><path d="M247 174Q219 156 220 169Q221 180 247 175Q264 151 271 157Q275 170 247 175Z"/><path d="M245 174Q240 187 224 194L235 195 235 201Q249 190 249 176Q252 187 265 189L261 182 269 182Q256 176 251 173Z"/><ellipse cx="248" cy="174" rx="4.6" ry="3.8"/></g></svg>');
}
function revealDuckLather(s){
 const {c,foam}=s.lather;
 c.globalCompositeOperation='copy';c.drawImage(foam,0,0);
 c.globalCompositeOperation='destination-out';c.drawImage(s.canvas,0,0);
}
function beginWash(index=0){
 if(level===4&&index===0){
   sceneOverlay('car-glaze','<svg viewBox="0 0 400 225" preserveAspectRatio="none" fill="none" stroke-linecap="round"><path class="car-reflections" d="M81 110Q118 94 153 98M162 109Q217 101 253 106M266 106Q303 100 323 114M159 61Q218 42 267 51M174 153Q210 160 254 152" stroke="#fff3db" stroke-width="2.4"/><path class="car-finish-line" d="M166 117Q213 113 247 117M178 162Q209 169 252 160" stroke="#ffe7d5" stroke-width="1.5"/></svg>');
 }
 const canvas=document.createElement('canvas');
 canvas.className='surface';
 canvas.width=800;canvas.height=450;
 // Any leaves still animating out float above the pool-floor algae.
 stage.insertBefore(canvas,level===12?stage.querySelector(':scope > .leaf'):null);
 const c=canvas.getContext('2d');
 c.scale(2,2);
 const [kind,msg,tool]=washes[level][index];
 paintMaterial(c,kind);
 const pixels=washPixels(c),initial=washAlpha(pixels);
 const detail=washDetails[kind]&&(kind!=='rinse'||level===30)?kind:null;
 const now=performance.now();
 surface={canvas,c,kind,tool,index,initial,detail,pixels,detailPixels:detail?pixels:null,stamp:-Infinity,lastRead:now,timer:null,contact:null,coaching:{alpha:initial,stalled:0,distance:0,wrong:0,last:now,nextHint:0}};
 if(level===23&&kind==='lather'){
   // Scrubbing uncovers the rinse foam; only the scrub layer counts toward progress.
   const foam=canvas.cloneNode(),foamContext=foam.getContext('2d');
   foamContext.scale(2,2);paintRaisedSuds(foamContext,raisedSuds[23]);
   const visible=canvas.cloneNode();canvas.before(visible);
   surface.lather={foam,c:visible.getContext('2d')};
   revealDuckLather(surface);
 }
 $('msg').textContent=msg;
 $('total').textContent='%';
 updateWash(0)
}
function updateWash(fraction){
 const progress=Math.floor(100*(surface.index+fraction)/washes[level].length);
 if(surface.shown===progress)return;
 surface.shown=progress;$('num').textContent=progress;
 $('bar').style.width=progress+'%';
 if(level===4)stage.querySelector('.car-glaze')?.style.setProperty('--car-gloss',progress/100);
 const early=washAfterTargets.has(level)?sceneCareWashStart:0;
 advanceSceneCare(early+(1-early)*progress/100);
}
// 每笔仍立即擦除；合并像素读取，松手时结算最后一笔。
const washSampleInterval=48;
function flushWash(s=surface,activeStroke=true){
 if(!s?.contact)return;
 clearTimeout(s.timer);s.timer=null;
 if(s!==surface||loading||window.zenWelcome||window.zenPaused||adBusy||document.hidden||menu.open)return;
 const b=s.contact;s.contact=null;
 const {canvas,c,kind,tool,index,initial,detail,coaching}=s;
 const now=s.lastRead=performance.now(),pixels=s.pixels=washPixels(c),alpha=washAlpha(pixels);
 const fraction=initial?Math.min(1,(1-alpha/initial)/.93):1;
 const contact=tool==='spray'?'water':kind==='lather'?'foam':kind;
 if(alpha<coaching.alpha){
   if(s.lather)revealDuckLather(s);
   acceptSceneGuide();
   resetWashEffort(coaching);
   residueCue?.remove();residueCue=null;
   if(activeStroke&&fraction<1)washAudio(({tea:'tea',tarnish:'tarnish',sand:'sand'})[detail]||tool);
   if(now-s.stamp>=(detail?145:95)||fraction===1){
     if(detail){
       const point=clearedPatch(s.detailPixels,pixels);
       if(point)washDetail(detail,...point);
       s.detailPixels=pixels;
     }else{
       const material=({spray:'water',sponge:'sponge',cloth:'fabric',eraser:'chalk',squeegee:'water',clippers:'fabric',polish:'metal'})[tool]||({foam:'sponge',water:'water'})[kind]||'earth';
       polishEffect(b.x,b.y,material);
       if(!reduceMotion.matches)for(let i=0;i<2;i++)particle(b.x,b.y,contact);
     }
     s.stamp=now;
   }
 }else if(activeStroke)coachWash(s,now);
 coaching.alpha=alpha;
 updateWash(fraction);
 const tick=Math.floor(fraction*10);if(tick>(s.hapticStep||0)){s.hapticStep=tick;haptic(7)}
 if(fraction<1)return;
 hideSceneCues();s.lather?.c.canvas.remove();canvas.remove();surface=null;
 if(!detail&&level!==4){
   const [x0,y0,x1,y1]=washGuidePaths[level];
   const point=washScreenPoint(stage,(x0+x1)/2,(y0+y1)/2);
   polishEffect(point.x,point.y,'shine');
 }
 if(index+1<washes[level].length){
   beginWash(index+1);
   stop();showSceneGuide();
 }else complete(kind)
}
function pauseWash(){
 if(!surface)return;
 clearTimeout(surface.timer);surface.timer=null;surface.rect=null;
 resetWashEffort(surface.coaching);surface.coaching.last=performance.now();
}
function wash(a,b){
 const s=surface,{canvas,c,tool}=s;
 const r=s.rect??=canvas.getBoundingClientRect();
 const local=p=>[(p.x-r.left)*400/r.width,(p.y-r.top)*225/r.height];
 const [x,y]=local(b);
 if(x<0||x>400||y<0||y>225){
   $('brush').setAttribute('hidden','');showTouchAim(null,false);resetWashEffort(s.coaching);return;
 }
 showActionTool(tool,b.x,b.y);
 if(tool==='spray')showTouchAim(b,true,'spray');
 const now=performance.now(),valid=washTravel(tool,a,b),width=toolWidths[tool];
 const strokeWidth=Math.max(width*.82,Math.min(width*1.35,width*410/r.width));
 const moving=Math.hypot(b.x-a.x,b.y-a.y)>.5;
 if(moving){
   const near=valid?null:nearbyResidue(s.pixels,x,y,strokeWidth*.6);
   trackWash(s,a,b,now,near);
 }
 if(!valid){if(moving&&s.timer===null)coachWash(s,now);return}
 c.globalCompositeOperation='destination-out';
 c.lineWidth=strokeWidth;
 c.lineCap='round';
 if(tool==='squeegee'){
   const [ax,ay]=local(a),half=width*.46;
   c.beginPath();c.moveTo(ax-half,ay);c.lineTo(ax+half,ay);c.lineTo(x+half,y);c.lineTo(x-half,y);c.closePath();c.fill();
 }else{c.beginPath();c.moveTo(...local(a));c.lineTo(x+.01,y);c.stroke()}
 s.contact=b;
 const wait=washSampleInterval-(now-s.lastRead);
 if(wait<=0)flushWash(s);
 else if(s.timer===null)s.timer=setTimeout(()=>flushWash(s),wait);
}
function sortPaint(d,color,edge){
 return `<path d="${d}" fill="${color}"/><path d="${d}" fill="url(#sort-coat)" stroke="${edge}"/>`
}
const sortArt={
 ball:color=>sortPaint('M50 14A36 36 0 1 1 49.9 14Z',color,'#885a6c')+'<path d="M18 39Q49 29 79 70M33 18Q46 53 72 80M17 65Q48 49 71 21" stroke="#ffedc5" stroke-width="5"/><path d="M29 32q7-9 16-10" stroke="#fff7df" stroke-width="4"/>',
 book:color=>sortPaint('M24 15H76Q82 15 82 21V82H29Q18 83 18 75V24Q18 17 24 15Z',color,'#435c65')+'<path d="M29 74H82V86H29Q21 86 21 80t8-6Z" fill="#fff1cd" stroke="#7e7171"/><path d="M31 19V70M38 36H68M39 44H61" stroke="#fff5df"/>',
 shirt:color=>sortPaint('M33 18Q50 29 67 18L91 33 79 54 69 49V84Q50 89 31 84V49L21 54 9 33Z',color,'#82566c')+'<path d="M33 19q17 25 34 0M15 36l10 13m31 30 11-2" stroke="#fff4df" opacity=".72"/><path d="M52 46q-5-6-10 0-4 6 10 14 13-8 9-14-4-6-9 0Z" fill="#fff3d1"/>',
 pencil:()=>sortPaint('M22 62 70 14Q78 9 86 17t-1 15L37 80 12 88Z','#ffd47b','#9d6446')+'<path d="M22 62 37 80 12 88Z" fill="#fbe6b7" stroke="#9d6446"/><path d="M16 75l9 8-13 5Z" fill="#515472"/><path d="m29 66 47-46m-40 51 47-46" stroke="#fff0b4"/>',
 ruler:()=>'<g transform="rotate(-26 50 50)">'+sortPaint('M12 37H88V63H12Z','#efbc76','#956540')+'<path d="M21 38v12m10-12v8m10-8v12m10-12v8m10-8v12m10-12v8m10-8v12" stroke="#a26643"/></g>',
 scissors:()=>'<path d="M44 53 21 12q-6 19 19 49m8-10 29-36q1 23-28 45" fill="url(#tool-steel)" stroke="#63708a"/><path d="M43 54 31 69m16-12 13 13" stroke="#c26a80" stroke-width="7"/><circle cx="23" cy="75" r="12" stroke="url(#tool-peach)" stroke-width="8"/><circle cx="68" cy="75" r="12" stroke="url(#tool-peach)" stroke-width="8"/><circle cx="45" cy="53" r="4" fill="#77758a"/>',
 crayon:()=>'<g transform="rotate(31 50 50)">'+sortPaint('M38 85V32L45 16Q50 11 55 16L62 32V85Z','#ce91d7','#805c8b')+'<path d="M38 41H62V74H38Z" fill="#f5d3e5"/><path d="M40 46H60M40 68H60" stroke="#986ba5"/></g>',
 paintbrush:()=>'<g transform="rotate(32 50 50)">'+sortPaint('M44 81V39H56V81Q50 91 44 81Z','#69baae','#4a796b')+'<path d="M41 42q-5-14 10-28 13 14 8 28Z" fill="url(#tool-fiber)" stroke="#9b6649"/><path d="M41 38H59V49H41Z" fill="url(#tool-steel)" stroke="#677c8b"/></g>',
 clip:()=>'<path d="M34 61V28a16 16 0 0 1 32 0v44a11 11 0 0 1-22 0V37a6 6 0 0 1 12 0v30" transform="rotate(30 50 50)" stroke="url(#tool-steel)" stroke-width="8"/>',
 ring:()=>'<ellipse cx="50" cy="62" rx="24" ry="23" stroke="url(#tool-sponge)" stroke-width="9"/>'+sortPaint('M29 34 40 21H61L72 34 50 53Z','#c6c2f7','#776997')+'<path d="M29 34H72M40 21l10 32 11-32" stroke="#fff9f3"/>',
 beads:()=>Array.from({length:14},(_,i)=>{const t=i*Math.PI/7;return `<circle cx="${(50+30*Math.cos(t)).toFixed(1)}" cy="${(51+30*Math.sin(t)).toFixed(1)}" r="6.6" fill="url(#tool-peach)" stroke="#a36d85"/>`}).join('')+'<path d="M50 75l6 7-6 9-6-9Z" fill="url(#tool-sponge)"/>',
 gem:()=>sortPaint('M17 39 32 22H68L83 39 50 79Z','#83d9e4','#556891')+'<path d="M17 39H83M32 22l18 57 18-57M40 39l10-17 10 17" stroke="#e7fcff"/>',
 star:()=>sortPaint('M50 16 61 38 86 42 68 59 72 84 50 72 28 84 32 59 14 42 39 38Z','#f7c765','#a26847')+'<path d="m49 23-8 19-19 3m29 20 16 10" stroke="#fff1b9" stroke-width="3"/>',
 butterfly:()=>sortPaint('M50 51C32 18 8 22 14 47q4 12 25 12-25 6-16 17 11 13 27-9 16 22 27 9 9-11-16-17 21 0 25-12 6-25-36 4Z','#c79be6','#86618f')+'<path d="M50 46v24m-9-31 9 8 9-8" stroke="#895876" stroke-width="3"/><path d="M21 41q9-5 17 5m41-5q-9-5-17 5" stroke="#fff2eb" stroke-width="3"/>',
 heart:()=>sortPaint('M50 34C30 10 8 29 19 49q8 15 31 30 23-15 31-30C92 29 70 10 50 34Z','#ee8aa8','#a35477')+'<path d="M25 41q4-11 14-8m21 32 10-11" stroke="#ffe4d5" stroke-width="3"/>',
 berry:()=>sortPaint('M50 28C28 18 13 32 23 55q18 32 27 31 9 1 27-31C87 32 72 18 50 28Z','#ef6683','#a4445a')+'<path d="M25 27q13-2 24-8l21 7-14 8-6-5-7 6Z" fill="url(#tool-mint)"/><path d="m33 42 2 4m13-7v5m16-2-1 3m-23 10 2 4m15-4-1 4m-7 8 1 4" stroke="#ffe3ba" stroke-width="2.5"/>',
 blue:()=>'<circle cx="41" cy="59" r="20" fill="url(#tool-blue)" stroke="#4b578b"/><circle cx="63" cy="52" r="18" fill="url(#tool-blue)" stroke="#4b578b"/><path d="m60 40 4 6 6-3m-36 9 6 5 4-7" stroke="#cecff4"/>',
 cherry:()=>'<path d="M34 59q1-26 21-36 5 16 13 36M55 23q11-9 23-3" stroke="#658c61" stroke-width="4"/><circle cx="34" cy="65" r="17" fill="url(#tool-peach)" stroke="#a45362"/><circle cx="68" cy="64" r="16" fill="url(#tool-peach)" stroke="#a45362"/><path d="M27 60q2-5 6-5m29 4q2-5 6-5" stroke="#fff2d8" stroke-width="3"/>',
 citrus:(color='#ffd06a')=>sortPaint('M15 44H85Q82 76 50 78 18 76 15 44Z',color,'#bc8047')+'<path d="M22 45H78Q73 69 50 70 27 69 22 45ZM50 46v24M50 46l17 16M50 46 33 62" stroke="#fff5c5" stroke-width="3"/>'
};
function sortFlower(color,shape){
 const petals=shape===0?sortPaint('M35 42 30 22 42 28 50 18 58 28 70 22 65 42Q50 58 35 42Z',color,'#945675'):
 Array.from({length:shape===2?8:6},(_,i)=>`<ellipse cx="50" cy="${shape===2?23:27}" rx="${shape===2?7:10}" ry="13" transform="rotate(${i*(shape===2?45:60)} 50 38)" fill="${color}" stroke="#945675"/>`).join('')+'<circle cx="50" cy="38" r="8" fill="url(#tool-sponge)" stroke="#a27a4d"/>';
 return `<path d="M50 40Q47 66 51 87" stroke="#497d56" stroke-width="4"/><path d="M49 72Q28 71 27 55 45 55 49 72m1 8q4-20 20-21-1 16-20 21" fill="url(#tool-mint)" stroke="#548658"/>${petals}<path d="M43 24q4-3 7-4" stroke="#fff2cf" opacity=".65"/>`
}
function sortCupcake(color,k){
 const topper=['<circle cx="50" cy="23" r="5" fill="#ffb3b9"/>','<path d="M43 17h14v15H43Z" fill="#91584f" stroke="#6e4244"/>','<path d="M43 23q7-6 14 0l-7 12Z" fill="#d45973"/>','<path d="M41 24q10-7 19 1l-12 9Z" fill="#f9dc79"/>','<circle cx="48" cy="24" r="5" fill="#7991bf"/><circle cx="56" cy="27" r="5" fill="#6279a9"/>','<circle cx="50" cy="24" r="5" fill="#df647c"/><path d="M50 21q1-6 6-8" stroke="#60855f"/>'][k];
 return sortPaint('M22 52H78L69 81Q50 89 31 81Z',color,'#a87568')+'<path d="M31 59l5 20m5-21 3 24m6-24v25m8-25-2 24m11-23-4 20" stroke="#fff0d0" opacity=".7"/>'+sortPaint('M21 53q0-9 11-11-1-8 9-11 4-8 10-9 9 1 11 10 10 2 9 10 8 3 8 11-3 8-29 9-25-1-29-9Z',color,'#a87583')+'<path d="M29 51q17 7 38 0M37 41q12 5 24 0M45 33q5 3 10 0" stroke="#fff7e2" opacity=".8"/>'+topper
}
function sortSVG(art){
 return '<svg class="sort-art" viewBox="0 0 100 100" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+art+'</svg>'
}
function sortTray(theme){
 stage.dataset.sortStyle=theme;
 const tray=place('sort-tray',50,83);
 tray.setAttribute('aria-hidden','true');
 return tray
}
function sortPiece(art,label,x,bin,seat){
 const el=place('sort-piece',x,83,sortSVG(art));
 if(label)el.setAttribute('aria-label',label);
 return {el,bin,x,y:83,seat,dock:true}
}
function sortSlots(theme,items,xs,ys,order){
 sortSeats(theme,items,items.map((_,i)=>[xs[i%3],ys[Math.floor(i/3)]]),order)
}
function sortSeats(theme,items,seats,order){
 const tray=sortTray(theme);
 left=order.map((k,i)=>{
   const [art,label]=items[k],[x,y]=seats[k];
   const bin=place('sort-slot',x,y,sortSVG(art));
   bin.setAttribute('aria-hidden','true');
   return sortPiece(art,label,18+i*12.8,bin,[x,y])
 });
 // Keep the opening decoration out of the saved before scene.
 if(theme!=='fridge'&&Object.hasOwn(sortClosures,theme)&&!reduceMotion.matches)requestAnimationFrame(()=>{
   if(tray.parentNode===stage&&!stage.querySelector(':scope > .sort-cover'))mountSortClosure(theme,true)
 })
}
// Coordinates follow the source illustration, including its hinge and the visible rim.
const sortClosures={
 fridge:{height:464,axis:'X',hinge:'65% 50%',
  open:'M538 19Q582 8 643 3Q692 0 692 51V389Q692 431 660 432Q624 436 537 404L528 390V38Z',
  patch:photo=>photo(526,0,167,442,693,0,26,442)+'<path d="M552 0v52m63 0v57m57 0v57m-116 0v59" fill="none" stroke="#ffcfb4" stroke-width="2" opacity=".64"/>',
  colors:['#c7ffed','#73dcc0','#32a996'],
  face:`<path d="M539 34Q533 16 493 14H274Q221 16 218 70V370Q219 413 254 413H503Q542 411 544 376V54Z" fill="url(#sort-lid-finish)" stroke="#268e7d" stroke-width="3"/>
  <path d="M529 49Q524 26 493 26H274Q232 27 231 71V369Q232 397 259 401H500Q530 400 531 370V58Z" fill="none" stroke="#d9fff0" stroke-width="4" opacity=".68"/>
  <path d="M248 119Q245 114 245 128V226Q245 240 255 239Q264 238 264 227V128Q264 118 256 117Z" fill="#388e80" opacity=".5"/>
  <rect x="242" y="113" width="16" height="120" rx="8" fill="#ddfff1" stroke="#4ba696" stroke-width="2"/>
  <path d="M248 124v94M478 59h25" fill="none" stroke="#f4fff7" stroke-width="4" stroke-linecap="round"/>`},
 case:{height:465,axis:'Y',hinge:'50% 15%',
  open:'M101 0H729Q723 56 691 66Q677 75 622 73H199Q150 75 132 66Q106 54 101 0Z',
  patch:photo=>photo(98,0,318,76,0,0,77,76)+photo(416,0,313,76,747,0,83,76),
  colors:['#8bdaf3','#38a9da','#166d9e'],
  lining:`<g stroke-linecap="round" stroke-linejoin="round">
   <g transform="translate(230 35) rotate(-6)">
    <rect x="-29" y="-10" width="58" height="20" rx="5" fill="#f6deb2" stroke="#fff2d5" stroke-width="2"/>
    <path d="M-21 4l8-10 7 10 5-6 5 6Z" fill="#678f83"/><path d="M11-4h10M11 1h7" stroke="#aa745c" stroke-width="1.5"/>
   </g>
   <g transform="translate(589 36) rotate(8)">
    <rect x="-20" y="-10" width="40" height="20" rx="4" fill="#d99273" stroke="#ffebcf" stroke-width="2"/>
    <path d="M-12 2 11-5 2 6-1 0m0 0 12-5" fill="#ffe8bf" stroke="#ffe8bf" stroke-width="1.4"/>
   </g>
  </g>`,
  face:`<path d="M170 69H656Q718 69 726 136Q730 185 730 320Q731 387 676 394H154Q102 390 100 325V165Q101 70 170 69Z" fill="url(#sort-lid-finish)" stroke="#12577e" stroke-width="4"/>
  <path d="M171 80H653Q704 80 715 138Q719 188 719 320Q720 376 671 383H157Q114 379 112 324V165Q113 82 171 80Z" fill="none" stroke="#a4e8fa" stroke-width="5" opacity=".84"/>
  <path d="M172 128Q414 112 658 128M160 176Q414 160 670 176M156 226Q414 210 676 226M156 277Q414 261 676 277M164 329Q414 313 667 329" fill="none" stroke="#226e9e" stroke-opacity=".45" stroke-width="11" stroke-linecap="round"/>
  <path d="M172 124Q414 108 658 124M160 172Q414 156 670 172M156 222Q414 206 676 222M156 273Q414 257 676 273M164 325Q414 309 667 325" fill="none" stroke="#9de3fa" stroke-opacity=".56" stroke-width="4" stroke-linecap="round"/>
  <g class="case-travel-stickers" stroke-linecap="round" stroke-linejoin="round">
   <g transform="translate(245 170) rotate(-11)">
    <path d="M-33 19V-3Q-33-25 0-26Q33-25 33-3V19Q33 24 28 24H-28Q-33 24-33 19Z" fill="#df9c7d" stroke="#fff0ce" stroke-width="3.5"/>
    <circle cx="13" cy="-11" r="6.5" fill="#ffe0a0"/>
    <path d="M-29 14-10-13 6 8 16-3 29 15V20H-29Z" fill="#648779"/><path d="m-17-3 7-10 8 10-7-3-3 4Z" fill="#fff0d1"/>
    <path d="M-24 15q15-4 26 0t22 0" fill="none" stroke="#b8c4a1" stroke-width="1.6"/>
   </g>
   <g transform="translate(571 260) rotate(10)">
    <rect x="-35" y="-23" width="70" height="46" rx="9" fill="#f5d69a" stroke="#fff0ce" stroke-width="3.5"/>
    <circle cx="-12" cy="-2" r="10" fill="#d4866b"/>
    <path d="M-30 5Q-21-2-11 6T8 6 30 3V14Q30 18 26 18H-26Q-30 18-30 14Z" fill="#60918c"/>
    <path d="M-23 12q6-3 13 0t13 0m7-14 4-2 4 1m2-5 3-2 4 1" fill="none" stroke="#fff0ce" stroke-width="1.6"/>
   </g>
  </g>`},
 cupcakes:{height:465,axis:'Y',hinge:'50% 30.5%',
  open:'M203 11H635Q647 11 649 28L653 64Q651 73 613 151H220Q207 116 183 65L190 29Q192 11 203 11Z',
  patch:photo=>Array.from({length:5},(_,i)=>photo(182+i*94,0,94,74,i%2?647:95,0,i%2?35:84,74)).join('')+
   photo(180,74,476,78,152,74,26,78)+'<path d="M329 95v56m167-56v56" stroke="#2c5e67" stroke-width="4" opacity=".5"/>',
  colors:['#ffe5e8','#ffb4ce','#ec77a6'],
  face:`<path d="M232 142H598Q609 143 613 156L654 351Q658 366 643 371H194Q178 369 181 356L217 156Q219 144 232 142Z" fill="url(#sort-lid-finish)" stroke="#b74f7c" stroke-width="3"/>
  <path d="M233 150H597Q604 151 606 160L647 352Q649 360 639 362H196Q187 362 189 354L225 161Q227 152 233 150Z" fill="none" stroke="#fff2df" stroke-width="5"/>
  <path d="M204 338 234 170H597L631 338Z" fill="none" stroke="#d46493" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>
  <path d="M417 291C396 276 364 259 364 231C364 202 400 195 417 219C434 195 470 202 470 231C470 259 438 276 417 291Z" fill="#fff3e9" stroke="#df729b" stroke-width="2"/>
  <path d="M391 251H443L436 267H398Z" fill="#ed87aa"/><path d="M389 250q-4-9 8-13-1-7 9-10 5-12 12-12 4 9 12 12 7 3 7 10 11 5 7 13Z" fill="#f7bc86"/>`,
  trim:'M337 392Q337 360 352 359Q377 359 417 385Q458 359 482 359Q498 359 498 392Z'}
};
function mountSortClosure(theme,intro=false){
 const {height,axis,hinge,open,patch,colors,face,trim,lining}=sortClosures[theme];
 const bounds=`0 0 830 ${height}`,source=`<image href="${levelImage(level)}" width="830" height="${height}"/>`;
 const photo=(x,y,w,h,sx,sy,sw,sh)=>`<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${sx} ${sy} ${sw} ${sh}" preserveAspectRatio="none" overflow="hidden">${source}</svg>`;
 sceneOverlay(intro?'sort-cover sort-cover-intro':'sort-cover',`<svg viewBox="${bounds}" preserveAspectRatio="none" style="--sort-hinge:${hinge};--sort-fold:scale${axis}(0)">
  <defs><clipPath id="sort-lid-cut"><path d="${open}"/></clipPath>
  <linearGradient id="sort-lid-finish" x2=".28" y2="1">${colors.map((color,i)=>`<stop offset="${i/2}" stop-color="${color}"/>`).join('')}</linearGradient>
  ${trim?`<clipPath id="sort-lid-trim"><path d="${trim}"/></clipPath>`:''}</defs>
  <g class="sort-cover-patch" clip-path="url(#sort-lid-cut)">${patch(photo)}</g>
  <g class="sort-cover-fold"><g clip-path="url(#sort-lid-cut)">${source}${lining??''}</g></g>
  <g class="sort-cover-face">${face}</g>
  ${trim?`<g class="sort-cover-trim" clip-path="url(#sort-lid-trim)">${source}</g>`:''}
 </svg>`)
}
function tidyRoom(){
 sortTray('room');
 const labels=['玩具','书本','衣物'],centers=[29,50,71];
 const bins=labels.map((label,i)=>{
   const bin=place('sort-slot sort-bin',centers[i],57,'<span>'+label+'</span>');
   const lid=place('sort-bin-lid',centers[i],48);
   const color=['#e79984','#87bdd4','#86c7aa'][i];
   bin.style.setProperty('--bin',color);
   lid.style.setProperty('--bin',color);
   lid.setAttribute('aria-hidden','true');
   return bin
 });
 left=[1,0,2,1,2,0].map((k,i)=>{
   const art=[sortArt.ball,sortArt.book,sortArt.shirt][k](['#a1b7ed','#76c9b0','#eda49c','#d6a2df','#f7c37b','#f7bd6e'][i]);
   const p=sortPiece(art,labels[k],18+i*12.8,bins[k],[centers[k]+(i<3?-4:4),55]);
   p.el.style.rotate=(i%2?9:-8)+'deg';
   return p
 })
}
function sortAim(e,p){
 const aim=aimEvent(e);
 if(e.pointerType!=='touch')return aim;
 const {x,y,center}=p.origin,dx=e.clientX-x,dy=e.clientY-y;
 const lift=Math.min(1,Math.hypot(dx,dy)/38);
 return {x:aim.x+(center.x-x)*(1-lift),y:e.clientY+(center.y-y)*(1-lift)+(aim.y-e.clientY)*lift};
}
function sortFits(p,x,y){
 const r=p.bin.getBoundingClientRect();
 const dx=Math.abs(x-offset.x-r.left-r.width/2),dy=Math.abs(y-offset.y-r.top-r.height/2);
 const px=Math.min(10,r.width*.16),py=Math.min(10,r.height*.18);
 return dx<=r.width/2+px&&dy<=r.height/2+py
}
function moveSort(p,x,y){
 const r=stage.getBoundingClientRect(),ready=sortFits(p,x,y);
 p.el.style.left=(x-offset.x-r.left)/r.width*100+'%';
 p.el.style.top=(y-offset.y-r.top)/r.height*100+'%';
 p.bin.classList.toggle('ready',ready)
}
function clearSort(p){
 p.el.classList.remove('lifted');
 p.bin.classList.remove('glow','ready','touch-slot')
}
function seatSort(p){
 clearSort(p);
 const [x,y]=p.seat;
 Object.assign(p.el.style,{left:x+'%',top:y+'%',rotate:'0deg'});
 p.el.classList.add('packed');
 if(!p.bin.classList.contains('sort-bin'))p.bin.classList.add('filled');
 stage.querySelector('.sort-tray')?.style.setProperty('--sort-tray',.32+.68*left.length/total);
 if(!left.length){
   const theme=stage.dataset.sortStyle;
   if(theme==='room')stage.querySelectorAll(':scope > .sort-bin-lid').forEach(lid=>lid.classList.add('sort-sealed'));
   else if(Object.hasOwn(sortClosures,theme)){
     stage.querySelector(':scope > .sort-cover-intro')?.remove();
     mountSortClosure(theme)
   }
 }
 const r=stage.getBoundingClientRect();
 return [r.left+r.width*x/100,r.top+r.height*y/100]
}
function packItems(){
 const fridge=level===6;
 const labels=fridge?['牛奶','果汁','苹果','鸡蛋','西瓜','胡萝卜']:['相机','帽子','衣服','书本','眼镜','拖鞋'];
 const pieces=fridge?[
  sortPaint('M30 12H67L79 32V84L62 91 23 84V32Z','#f5f1e1','#637b8a')+'<path d="M24 46L62 52 79 45V73L62 80 24 72Z" fill="#6bacdf"/><path d="M62 35V91M25 33l37 5 16-6M31 13v14l9 4" stroke="#80a6bc"/><path d="M43 51q-13 16 0 19 13-3 0-19Z" fill="#fff8e6" stroke="none"/>',
  sortPaint('M38 20H62V32Q76 40 76 51V83Q76 90 69 90H31Q24 90 24 83V51Q24 40 38 32Z','#efb452','#aa754c')+'<rect x="35" y="10" width="30" height="14" rx="4" fill="url(#tool-mint)" stroke="#608a69"/><path d="M41 14v6m6-6v6m6-6v6m6-6v6M33 44q1-5 7-8" stroke="#fff1c7"/><path d="M25 52Q50 57 75 52V72Q50 77 25 72Z" fill="#fff3cc" stroke="none"/><circle cx="50" cy="64" r="8" fill="#efad55" stroke="none"/><path d="M50 57v7l6-4m-6 4-5 4" stroke="#fff5dd"/>',
  sortPaint('M50 34C11 14 10 74 32 85q8 4 18-1 11 5 19 1C91 74 89 14 50 34Z','#ea7078','#904358')+'<path d="M50 36q-5-8-3-18" stroke="#88604e" stroke-width="3"/><path d="M50 28Q54 10 76 16 65 31 50 28Z" fill="url(#tool-mint)" stroke="#548660"/><path d="M27 53q1-11 9-13" stroke="#ffe4be" opacity=".85" stroke-width="3"/>',
  sortPaint('M50 13C24 13 9 87 50 88s26-75 0-75Z','#f6deb5','#ad8269')+'<ellipse cx="41" cy="42" rx="8" ry="16" fill="#fff8e1" opacity=".58"/><path d="m52 66 2 1m10-2 2 1m-13 8 1 1m-16-6 2 1" stroke="#bd9371" opacity=".7"/>',
  sortPaint('M9 29H91C90 93 10 93 9 29Z','#83bc77','#537c59')+'<path d="M15 30H85C83 81 17 81 15 30Z" fill="#fff0bb" stroke="none"/>'+sortPaint('M20 30H80C78 72 22 72 20 30Z','#ec828a','#c56d77')+'<path d="m34 40 1 4m15-7v5m14-2-1 4m-18 8 2 4m11-4-2 4" stroke="#633b50"/>',
  sortPaint('M65 28Q87 28 82 46C78 55 42 72 16 87Q10 88 14 80L48 36Q57 28 65 28Z','#eda25d','#a9684b')+'<path d="M68 34q-16-10-12-21 9 0 15 12 1-16 16-16 4 5-6 17 13-3 14 5-10 8-25 4Z" fill="url(#tool-mint)" stroke="#577d5b"/><path d="m51 39 7 4m-20 11 6 4m-16 8 4 3M24 75l15-14" stroke="#ffe1a0"/>'
 ]:[
  '<rect x="21" y="22" width="17" height="10" rx="3" fill="url(#tool-steel)"/>'+sortPaint('M17 28H83Q91 28 91 36V73Q91 81 83 81H17Q9 81 9 73V36Q9 28 17 28Z','#7790ad','#435473')+'<path d="M10 41H90V66H10Z" fill="#495c79" stroke="none"/><rect x="70" y="32" width="14" height="7" rx="2" fill="#fff1d2"/><circle cx="49" cy="55" r="22" fill="url(#tool-steel)"/><circle cx="49" cy="55" r="15" fill="#324568"/><circle cx="49" cy="55" r="10" fill="url(#tool-blue)"/><path d="M43 53q2-5 7-5m-5 13 5 1" stroke="#e8f4ff"/>',
  '<ellipse cx="50" cy="65" rx="42" ry="14" fill="url(#tool-fiber)" stroke="#997057"/>'+sortPaint('M21 57Q21 27 39 22q11-5 22 0 18 5 18 35-29 15-58 0Z','#edc483','#977452')+'<path d="M22 49q28 11 56 0l1 8q-29 15-58 0Z" fill="#ce8493" stroke="none"/><path d="M30 44q5-12 14-15m-28 37q16 12 42 9" stroke="#ffefd2"/><path d="M64 29q9 7 11 16M25 67q22 11 48 2" stroke="#a97c58" stroke-dasharray="2 3"/>',
  sortArt.shirt('#e89aaa'),
  sortArt.book('#78c2ad'),
  '<path d="M8 49 18 29h17m57 20L82 29H65" stroke="#795970" stroke-width="4"/><path d="M44 49q6-8 12 0" stroke="#835775" stroke-width="4"/><path d="M8 47Q28 39 45 49l-4 14Q28 77 13 64Zm47 2Q72 39 92 47l-5 17q-15 13-28-1Z" fill="url(#tool-blue)" stroke="#665571" stroke-width="3"/><path d="m17 51 14-3m33 3 14-3" stroke="#f0f7ff" opacity=".75"/>',
  '<g transform="rotate(-12 35 51)">'+sortPaint('M35 16Q50 16 50 39L48 69Q47 85 35 85 22 85 21 69L20 39Q20 16 35 16Z','#88c8d8','#5d8297')+'<path d="M23 55l12-15 13 15" stroke="#fff3d6" stroke-width="5"/><path d="M29 68q0 8 6 11" stroke="#dbf8f9"/></g><g transform="rotate(12 68 53)">'+sortPaint('M68 18Q83 18 83 41L81 71Q80 87 68 87 55 87 54 71L53 41Q53 18 68 18Z','#88c8d8','#5d8297')+'<path d="M56 57l12-15 13 15" stroke="#fff3d6" stroke-width="5"/><path d="M62 70q0 8 6 11" stroke="#dbf8f9"/></g>'
 ];
 const items=pieces.map((art,i)=>[art,labels[i]]);
 sortSlots(fridge?'fridge':'case',items,fridge?[35,46,57]:[29,50,71],fridge?[29,52]:[38,63],[2,4,0,5,1,3]);
 if(!fridge){
   // The still lining is also captured for the before view and used without an intro in reduced motion.
   const {height,lining}=sortClosures.case;
   sceneOverlay('case-lid-lining',`<svg viewBox="0 0 830 ${height}" preserveAspectRatio="none">${lining}</svg>`)
 }
}
function yarnArt(color){
 return sortPaint('M16 53C16 32 31 18 51 18 72 18 87 33 86 53 85 73 69 86 49 86 30 86 16 73 16 53Z',color,'#886c88')+
 '<path d="M21 40Q50 37 71 25M18 50Q55 45 77 30M18 62Q57 54 82 36M24 72Q61 62 85 44M33 80Q67 67 85 55M47 84Q72 74 82 66" stroke="#59445b" opacity=".38"/><path d="M27 31Q40 23 58 22M22 54Q56 49 79 34M29 74Q61 63 82 48M72 79q12 8 18 1" stroke="#fff8e8" opacity=".7"/>'
}
function bentoArt(color,i){
 if(i%3===1){
   return sortPaint('M15 39Q15 28 50 28T85 39V64Q84 78 50 78T15 64Z','#517567','#3e6158')+
   '<ellipse cx="50" cy="40" rx="34" ry="15" fill="#fff3d5" stroke="#718f75"/><ellipse cx="50" cy="40" rx="17" ry="7" fill="'+color+'" stroke="#b3846c"/><path d="M22 41l6 2m4 5 5 1m18-19 5 1m7 13 4-1m-50 7v13m56-14v14" stroke="#eee0b8" opacity=".76"/>'
 }
 return sortPaint('M18 48Q25 34 62 36 81 39 83 56V65Q80 75 63 77H33Q17 75 17 65Z','#f7e9cb','#b29d7a')+
 sortPaint('M11 46Q17 33 44 27 67 22 87 38L87 51Q76 45 66 49L29 62Q18 61 11 54Z',color,'#9f6b60')+
 (i%3===2?'<path d="M45 27l12-1 4 25-2 26H47l2-24Z" fill="#53746a" stroke="#385a50"/>':'<path d="M23 49q20-18 37-18M35 53q20-17 37-17M49 53q19-14 32-11" stroke="#fff0d4" opacity=".8"/>')+
 '<path d="m25 65 3 2m6 2h4m25 0 5-1m6-5 4-2" stroke="#fffaf0"/>'
}
function buttonArt(color,i){
 const shapes=['M50 17a33 33 0 1 0 .1 0Z','M21 30q0-9 9-9h40q9 0 9 9v40q0 9-9 9H30q-9 0-9-9Z','M50 17 76 29 84 56 65 80H35L16 56 24 29Z'];
 const holes=i%2?[[50,43],[50,57]]:[[43,43],[57,43],[43,57],[57,57]];
 return sortPaint(shapes[i%3],color,'#896a79')+'<path d="M25 45Q30 24 53 24m-23 43q14 14 37 2" stroke="#fff0d8" opacity=".65"/>'+
 holes.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5" fill="#625064" stroke="#fff5df" stroke-width="1.4"/>`).join('')
}
function macaronArt(color,i){
 return sortPaint('M12 56Q50 67 88 56Q88 77 51 79 14 78 12 56Z',color,'#a8767a')+
 '<path d="M15 54Q49 62 85 54L85 62Q52 70 15 62Z" fill="#fff1d3" stroke="#ae8381" stroke-width="1.3"/>'+
 sortPaint('M9 49Q9 27 51 25 91 27 91 49L88 55Q52 64 12 55Z',color,'#a8767a')+
 '<path d="M23 42q12-11 34-10m-41 22 4-1 4 2 5-1 4 2 5-1 6 2 6-1 6 1 6-2 5 1 6-2 6 1 5-2" stroke="#fff5dc" opacity=".8"/>'+
 (i%2?'<path d="m64 34 4 2m4 1 3 2m-14 0 3 1" stroke="#fff5dc" opacity=".8"/>':'')
}
const laterSorts={
 31:['yarn',[[43,37],[56,31],[69,39],[34,45],[49,53],[61,49]],['#bd86e4','#f479a3','#77d9a4','#ffd36b','#72c9ef','#f79d6c'],yarnArt],
 34:['bento',[[30,34],[49,34],[68,34],[30,57],[49,57],[68,57]],['#fa9a78','#f29d4e','#ffdc73','#e97286','#79cd98','#f7b080'],bentoArt],
 36:['buttons',[[30,42],[51,38],[72,34],[31,63],[52,59],[73,55]],['#f27aa6','#71cdaa','#b797e9','#ffcb5f','#78c7eb','#fa9a80'],buttonArt],
 39:['macarons',[[33,45],[50,40],[68,35],[30,66],[49,60],[67,54]],['#f784ae','#b58ce5','#8ed49a','#ffd273','#7ecbeb','#f8aa78'],macaronArt]
};
function laterSort(n){
 const [theme,seats,colors,art]=laterSorts[n];
 sortSeats(theme,colors.map((color,i)=>[art(color,i)]),seats,[2,5,0,3,1,4])
}
function laterTargets(n){
 const pruning=n===32;
 const points=pruning?[[36,22],[46,14],[54,23],[63,21],[27,44],[38,40],[61,43],[72,46]]:[[20,31],[25,50],[33,64],[43,73],[55,73],[66,64],[73,49],[79,30]];
 const leaf=`<g class="prune-flower">
  <g fill="#ff9ea2" stroke="#c45156" stroke-width="2.5">${Array.from({length:5},(_,k)=>'<g transform="rotate('+k*72+' 50 50)"><path d="M50 52C24 38 33 13 45 18Q50 20 50 24Q55 14 63 20C75 32 61 48 50 52Z"/><path d="M50 46Q38 34 41 26Q47 35 50 30Q55 35 60 25Q62 37 50 46" fill="#ffe2cb" stroke="none"/></g>').join('')}</g>
  <circle cx="50" cy="50" r="10" fill="#ffbb30" stroke="#d97828"/><ellipse cx="47" cy="47" rx="5" ry="3" fill="#fff7a0"/></g>
  <g class="prune-leaf"><path d="M17 87Q23 74 37 63" stroke="#6c371f" stroke-width="7"/>
  <path d="M24 77Q8 53 25 30L32 36L31 25Q47 12 88 12Q80 24 83 42L73 44L81 49Q70 85 24 77Z" fill="#df7024" stroke="#793b1c" stroke-width="4"/>
  <path d="M25 71Q14 52 25 36L36 42L35 27Q54 16 82 16Q47 38 25 71" fill="#ffbd43"/>
  <path d="M28 76Q53 72 76 51Q60 79 28 76" fill="#b44317"/>
  <path d="M20 82Q42 47 73 25M39 57L38 42M51 44L52 31M35 62L56 60M52 44L66 43" stroke="#fff1a5" stroke-width="3.4"/></g>`;
 const star='<path d="M50 2v16" stroke="#e9c68b" stroke-width="3"/><path class="twilight-star" d="M50 15 61 36 85 40 68 57 72 81 50 70 28 81 32 57 15 40 39 36Z"/>';
 left=points.map(([x,y],i)=>{
   const el=place(pruning?'dry-sprig':'star-light',x,y,sortSVG(pruning?leaf:star));
   if(pruning){el.style.rotate=[-78,-26,5,34,-87,-32,9,43][i]+'deg'; el.style.setProperty('--drift',i%2?'34px':'-34px')}
   else el.style.setProperty('--star-delay',i*58+'ms');
   return {el,stays:true,tool:pruning?'shears':null}
 })
}
function tapTarget(p){
 if(!p||!left.includes(p))return;
 beginPlay();
 const {x,y}=centerOf(p);
 if(p.tool&&!reduceMotion.matches){
  const tool=document.createElementNS('http://www.w3.org/2000/svg','svg');
  tool.setAttribute('class','tap-tool tap-effect');tool.setAttribute('aria-hidden','true');tool.setAttribute('viewBox','-34 -34 68 68');
  tool.innerHTML=actionTools[p.tool];Object.assign(tool.style,{left:x+'px',top:y+'px'});document.body.append(tool);
  if(p.tool==='shears'){
   tool.style.translate='-50% -32%';
   tool.innerHTML=[-1,1].map(side=>`<g transform="scale(${side} 1)"><g class="blade"><path d="M-3 1L-14-28Q-5-26 3-1L13 14" fill="#e4f9ff" stroke="#46708a" stroke-width="2"/><ellipse cx="13" cy="16" rx="6" ry="9" fill="none" stroke="#266354" stroke-width="7"/><ellipse cx="13" cy="16" rx="6" ry="9" fill="none" stroke="#55e1ba" stroke-width="4"/></g></g>`).join('')+'<circle r="3.6" fill="#ffcb5f" stroke="#915e30"/>';
   for(const blade of tool.querySelectorAll('.blade'))blade.animate([{transform:'rotate(-5deg)'},{transform:'rotate(27deg)',offset:.42},{transform:'rotate(2deg)'}],{duration:350});
  }
  const frames=p.tool==='hammer'?[{rotate:'-26deg',transform:'translateY(-12px)'},{rotate:'8deg',transform:'none',offset:.52},{opacity:0,rotate:'0deg'}]:
   p.tool==='shovel'?[{transform:'translate(-8px,9px)',rotate:'18deg'},{transform:'none',rotate:'0deg',offset:.34},{transform:'translate(11px,-16px)',rotate:'-18deg',opacity:0}]:
   [{opacity:0,rotate:'16deg'},{opacity:1,rotate:'16deg',offset:.24},{opacity:1,rotate:'-9deg',offset:.66},{opacity:0,rotate:'-14deg'}];
  tool.animate(frames,{duration:p.tool==='shears'?380:230,easing:'ease-out'}).onfinish=()=>tool.remove();
 }
 hit(p,x,y)
}
function setupExtra(n){
 if(n>=40){workshop=mountWorkshop(n);return}
 if(n>=15)return setupNew(n);
 if(n===6||n===13)return packItems();
 if(n===10){
   left=Array.from({length:8},(_,i)=>({el:place('soap',26.2+6.8*i,46),depth:0}));
   return
 }
 if(n===12||n===14){
   const pool=n===12;
   const coords=pool?[[22,31],[40,36],[68,30],[57,46],[79,52],[31,58],[47,69],[63,73],[24,73],[72,66]]:[[39,37],[45,29],[53,37],[62,29],[65,48],[56,57],[45,54],[38,64],[50,70],[61,65]];
   left=coords.map(([x,y])=>{
     const el=pool?place('leaf',x,y):place('crust',x,y,'<svg viewBox="-34 -34 68 68"><use href="#shell"/></svg>');
     el.style.rotate=rand()*90-45+'deg';
     return {el,barnacle:!pool}
   });
   return
 }
 beginWash()
}
function sliceSoap(a,b){
 showActionTool('cutter',b.x,b.y);
 if(b.y<=a.y)return;
 const bounds=stage.getBoundingClientRect();
 const startY=(a.y-bounds.top)/bounds.height*100,y=(b.y-bounds.top)/bounds.height*100;
 for(const p of [...left]){
   const r=p.el.getBoundingClientRect();
   if(b.x<r.left||b.x>r.right||y<20||startY>92)continue;
   if(!p.depth&&startY>33)continue;
   acceptSceneGuide();p.depth=Math.max(p.depth,y-23);
   p.el.style.backgroundImage='linear-gradient(to bottom,#fff9 '+Math.min(100,p.depth*2.2)+'%,transparent 0%),linear-gradient(#ff7a98 15%,#ffb847 18% 32%,#ffeb78 35% 48%,#63e4ae 52% 65%,#51c9ff 68% 82%,#b594fa 86%)';
   texture('cut');
   if(p.depth<39)return;
   haptic(10);p.el.classList.add('cut');p.el.style.backgroundImage='';
   left.splice(left.indexOf(p),1);
   score++;$('num').textContent=score;$('bar').style.width=score/total*100+'%';
   advanceSceneCare(score/total);
   polishEffect(b.x,b.y,'cut');
   if(!reduceMotion.matches)for(let i=0;i<4;i++)particle(b.x,b.y,'cut');
   if(!left.length)complete();
   return
 }
}
function workshopPoint(e){
 const r=stage.getBoundingClientRect();
 return {x:(e.clientX-r.left)*1000/r.width,y:(e.clientY-r.top)*562.5/r.height,touch:e.pointerType==='touch'}
}
function mountWorkshop(n){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 1000 562.5');svg.setAttribute('preserveAspectRatio','none');
 svg.classList.add('workshop-scene');svg.setAttribute('aria-hidden','true');stage.append(svg);
 const enabled=()=>svg.parentNode===stage&&!svg.classList.contains('workshop-done')&&!window.zenPaused&&!adBusy&&!menu.open&&!document.hidden;
 const note=(frequency,volume=.055)=>playSound(()=>{
   if(!enabled())return;
   const t=ctx.currentTime,voice=ctx.createOscillator(),gain=ctx.createGain();
   voice.type='sine';voice.frequency.value=frequency;
   gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.018);gain.gain.exponentialRampToValueAtTime(.001,t+.42);
   voice.connect(gain).connect(masterGain);voice.start(t);voice.stop(t+.43)
 });
 const scene=[workshopRabbit,workshopSquirrel,workshopWax,workshopRadio,workshopGlass,workshopChime][n-40]({
   svg,
   add(markup){
     const fragment=new DOMParser().parseFromString(`<svg>${markup}</svg>`,'text/html');
     const nodes=Array.from(fragment.querySelector('svg').children,child=>document.importNode(child,true));
     svg.append(...nodes);return nodes[0]
   },
   step(x,y,{frequency,kind='soft',haptic:duration=10}={}){
     if(!enabled()||score>=total)return;
     const r=stage.getBoundingClientRect();
     if(duration)haptic(duration);
     if(frequency)note(frequency);else texture(kind);
     if(!reduceMotion.matches)polishEffect(r.left+x*r.width/1000,r.top+y*r.height/562.5,kind);
     score++;$('num').textContent=score;$('bar').style.width=score/total*100+'%';
     if(score===total){svg.classList.add('workshop-done');complete(kind)}
   },
   note,reducedMotion:()=>reduceMotion.matches,hint:cn=>{$('msg').textContent=cn},active:enabled
 });
 return {...scene,svg,active:enabled}
}

// Level 40 (display 35). Overlay for the front-facing rabbit illustration.
function workshopRabbit(ui) {
  ui.hint('按住向下梳开兔兔身上的打结软毛');

  const tufts = [
    [424, 311, -14, .94], [500, 304, 7, 1.06], [576, 312, 14, .92],
    [456, 373, -9, 1.08], [544, 375, 9, .98],
    [419, 438, -16, 1.02], [576, 439, 15, 1.04]
  ].map(([x, y, tilt, size]) => {
    const root = ui.add(`<g transform="translate(${x} ${y})" aria-hidden="true">
      <g>
        <g transform="rotate(${tilt}) scale(${size})" stroke-linecap="round" stroke-linejoin="round">
          <path fill="#aa938b" opacity=".19" d="M-28 8Q-36-6-18-15Q-12-27 1-20Q16-26 26-13Q37 0 23 13Q12 25-5 18Q-20 22-28 8Z"/>
          <path fill="#f1e8e3" stroke="#b2a095" stroke-opacity=".72" stroke-width="1.3" d="M-27 1Q-24-7-17-10Q-20-13-24-13Q-13-18-6-13Q1-22 11-19Q8-16 8-14Q20-19 27-9Q19-10 18-7Q30-4 27 7Q23 2 19 3Q25 11 16 15Q14 10 8 11Q0 19-10 14Q-5 12-5 9Q-17 15-23 6Q-17 7-16 3Q-22-1-27 1Z"/>
          <path fill="#fffaf3" d="M-17-7Q-9-12-3-8Q-2-15 5-16Q4-12 9-10Q17-14 22-9Q12-8 12-5Q8-1 17 3Q8 3 5 7Q-3 12-9 7Q-5 2-12-1Q-15-1-19 1Q-17-4-13-4Z"/>
          <path fill="none" stroke="#ae948b" stroke-opacity=".85" stroke-width="1.4" d="M-18 2C-7-9 12-11 11-1C10 5-1 7-3 1C-5-4 6-5 5-1M-12 10Q-6 8-6 5M11 8Q18 8 21 4"/>
          <path fill="none" stroke="#c0a9a0" stroke-width="1.1" stroke-opacity=".78" d="M-25-2Q-30-3-33 1M-12-12Q-16-18-20-18M14-13Q19-20 25-19M22 7Q29 8 32 13M-8 14Q-14 19-20 16"/>
          <path fill="none" stroke="#fffdf6" stroke-width="1.6" d="M-11-5Q-6-9-1-9M-2 11Q1 10 4 8M16-5Q19-4 21-1"/>
        </g>
        <path d="m-5 23 5 4 5-4" fill="none" stroke="#987c74" stroke-opacity=".68" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g opacity="0" transform="rotate(${tilt * .55})" fill="none" stroke-linecap="round">
        <path stroke="#beaaa0" stroke-opacity=".36" stroke-width="1.5" d="M-18-10Q-23 0-19 11M-7-12Q-13 1-9 13M5-13Q-2 0 1 15M16-10Q9 1 11 14M24-6Q18 2 21 10"/>
        <path stroke="#fffdf5" stroke-opacity=".9" stroke-width="2.1" d="M-16-14Q-22 0-18 9M-3-16Q-10-3-7 11M8-15Q1-3 4 13M20-13Q13-1 15 10"/>
      </g>
      <g opacity="0" fill="none" stroke-linecap="round">
        <path d="M-17-6q-6-7-12-5M13-10q4-9 11-10M19 2q8-5 13-2M-11 12q-7 2-11 8" stroke="#fff8ea" stroke-width="2.3"/>
        <path d="M-17-6q-6-7-12-5M13-10q4-9 11-10M19 2q8-5 13-2M-11 12q-7 2-11 8" stroke="#c7a999" stroke-width="1"/>
      </g>
    </g>`);
    const [knot, smooth, wisps] = root.children;
    return {x, y, knot, smooth, wisps, done: false};
  });

  const joy = ui.add(`<g opacity="0" aria-hidden="true">
    <g><g transform="translate(363 202) rotate(-19)">
      <path d="M0 12C-5 7-14 2-13-5C-12-12-4-13 0-7C4-13 12-12 13-5C14 2 5 8 0 12Z" fill="#dc998b" stroke="#a86661" stroke-opacity=".56" stroke-width="1.3"/>
      <path d="M-9-5Q-8-9-4-7" fill="none" stroke="#fff0df" stroke-width="1.7" stroke-linecap="round"/>
    </g></g>
    <g><g transform="translate(644 178) rotate(16) scale(.78)">
      <path d="M0 13C-4 8-13 3-13-4C-13-11-4-13 0-6C4-13 13-11 13-4C13 3 4 8 0 13Z" fill="#e7ae91" stroke="#ab6e62" stroke-opacity=".52" stroke-width="1.35"/>
      <path d="M-9-4Q-8-8-4-7" fill="none" stroke="#fff2db" stroke-width="1.7" stroke-linecap="round"/>
    </g></g>
    <g fill="#f0bd9b" stroke="#aa766a" stroke-opacity=".46" stroke-width="1.1">
      <path d="M379 167Q372 157 381 150Q386 160 379 167Z"/>
      <path d="M344 241Q332 241 332 231Q343 232 344 241Z"/>
      <path d="M653 229Q646 222 654 213Q659 222 653 229Z"/>
      <path d="M625 254Q627 246 635 247Q634 255 625 254Z"/>
    </g>
    <path d="M351 170v10m-5-5h10m310 24v10m-5-5h10" fill="none" stroke="#efc188" stroke-width="1.7" stroke-linecap="round"/>
  </g>`);

  const relaxed = ui.add(`<g opacity="0" aria-hidden="true">
    <defs><radialGradient id="bunnyFur"><stop stop-color="#fff9ef"/><stop offset=".76" stop-color="#fff9ef"/><stop offset="1" stop-color="#fff9ef" stop-opacity="0"/></radialGradient></defs>
    <g fill="url(#bunnyFur)"><ellipse cx="446" cy="199" rx="41" ry="42"/><ellipse cx="559" cy="199" rx="41" ry="42"/></g>
    <path d="M424 204q21-23 44-3m69 0q21-20 44 3" fill="none" stroke="#603a39" stroke-width="5" stroke-linecap="round"/>
  </g>`);
  const brush = ui.add(`<g visibility="hidden" aria-hidden="true">
    <g transform="rotate(29)" stroke-linejoin="round">
      <ellipse cx="5" cy="5" rx="27" ry="12" fill="#613b33" opacity=".13"/>
      <path d="M12-9C25-6 34-8 46-9C53-9 56-2 51 2C46 7 32 2 13 5Z" fill="#aa6b50" stroke="#765042" stroke-width="1.3"/>
      <path d="M19-7C31-4 41-8 48-7Q53-6 51-3C41-5 33 0 19-3Z" fill="#eab389"/>
      <path d="M-19 0Q-19 11-8 11H9Q18 10 19 0Z" fill="#f3d8ad" stroke="#98775f" stroke-width="1.2"/>
      <path d="M-14 3v5m5-5v6m5-6v7m5-7v7m5-7v6m5-6v5m5-5v3" fill="none" stroke="#b28a6f" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M-19-1Q-23-5-21-10Q-19-15-10-15H10Q20-15 22-9Q24-4 19-1Q0 3-19-1Z" fill="#8aa497" stroke="#546b62" stroke-width="1.4"/>
      <path d="M-17-8Q-17-12-9-12H11Q16-12 18-9Q1-11-17-8Z" fill="#c6d6bb"/>
      <path d="M-15-4Q0-2 16-4" fill="none" stroke="#e3c5a1" stroke-width="1.5" stroke-linecap="round"/>
      <ellipse cx="47" cy="-3.5" rx="2" ry="1.35" fill="#805543"/>
    </g>
  </g>`);

  const total = tufts.length;
  let brushed = 0, held = null, target = null, entryY = 0, peakY = 0, blockedY = null;

  function play(el, frames, duration) {
    // ui.reducedMotion() is the reduced-motion flag. Base attributes are the resting frame.
    if (ui.active() && !ui.reducedMotion() && typeof el.animate === 'function') {
      el.animate(frames, {duration, easing: 'ease-out'});
    }
  }

  function findEntry(p) {
    let nearest = null, score = Infinity;
    for (const tuft of tufts) {
      const dx = p.x - tuft.x, dy = p.y - tuft.y;
      if (tuft.done || Math.abs(dx) > 35 || dy < -44 || dy > 11) continue;
      const d = dx * dx + .45 * dy * dy;
      if (d < score) { nearest = tuft; score = d; }
    }
    return nearest;
  }

  function arm(tuft, y) {
    target = tuft;
    entryY = peakY = y;
  }

  function inLane(tuft, p) {
    return Math.abs(p.x - tuft.x) <= 35 && p.y >= tuft.y - 46 && p.y <= tuft.y + 42;
  }

  function showBrush(p) {
    brush.setAttribute('transform', `translate(${p.x} ${p.y})`);
    brush.setAttribute('visibility', 'visible');
  }

  function cancel() {
    held = target = blockedY = null;
    brush.setAttribute('visibility', 'hidden');
  }

  function clearTuft(tuft, strokeEnd) {
    tuft.done = true;
    tuft.knot.setAttribute('opacity', '0');
    tuft.smooth.setAttribute('opacity', '1');
    play(tuft.wisps, [
      {opacity: .9, transform: 'translate(0px, 2px)'},
      {opacity: 0, transform: 'translate(8px, -17px)'}
    ], 350);
    target = null;
    blockedY = strokeEnd;
    brushed++;
    if (brushed === total) {
      cancel();
      relaxed.setAttribute('opacity', '1');
      play(relaxed,[{opacity:0},{opacity:1}],220);
      joy.setAttribute('opacity', '1');
      play(joy.children[0], [{opacity: 0, transform: 'translate(6px, 18px)'}, {opacity: 1, transform: 'translate(0px, 0px)'}], 460);
      play(joy.children[1], [{opacity: 0, transform: 'translate(-7px, 24px)'}, {opacity: 1, transform: 'translate(0px, 0px)'}], 560);
      play(joy.children[2], [{opacity: .15, transform: 'translateY(11px)'}, {opacity: 1, transform: 'translateY(0px)'}], 490);
    }
    // The last step may synchronously snapshot the SVG and deactivate this level.
    ui.step(tuft.x, tuft.y, {frequency: [392, 440, 494, 523, 587, 659, 784][brushed - 1], haptic: 11});
  }

  function down(p) {
    if (held || !ui.active() || p.x < 370 || p.x > 630 || p.y < 260 || p.y > 488) return false;
    held = {x: p.x, y: p.y};
    arm(findEntry(p), p.y);
    showBrush(p);
    return true;
  }

  function move(p) {
    if (!held) return;
    if (!ui.active()) { cancel(); return; }
    const from = held;
    held = {x: p.x, y: p.y};
    showBrush(p);
    if (blockedY !== null) {
      blockedY = Math.max(blockedY, p.y);
      if (p.y > blockedY - 16) return;
      blockedY = null; // Lift back up to start a fresh pass without releasing.
    }

    const dx = p.x - from.x, dy = p.y - from.y;
    if (dy <= 0 || dy < Math.abs(dx) * .55) {
      if (target && (!inLane(target, p) || p.y < peakY - 8 ||
          (dy >= 0 && Math.abs(dx) > 7))) target = null;
      return;
    }
    const distance = Math.hypot(dx, dy);
    const local = distance <= 132;
    // A sparse event still sweeps the armed tuft. A large jump may finish that
    // local sweep, but cannot search the space it jumped over for new tufts.
    if (!local && !target) return;
    const span = local ? 1 : 104 / distance;
    const samples = Math.ceil(distance * span / 4);
    for (let i = 0; i <= samples; i++) {
      const t = i * span / samples;
      const q = {x: from.x + dx * t, y: from.y + dy * t};
      if (target && !inLane(target, q)) target = null;
      if (!target) {
        if (!local) break;
        arm(findEntry(q), q.y);
      }
      if (!target) continue;
      peakY = Math.max(peakY, q.y);
      if (q.y >= target.y + 14 && q.y - entryY >= 24) {
        clearTuft(target, p.y);
        return; // Never credit more than one tuft on a single downward pass.
      }
    }
    if (!local) target = null;
  }

  function up(p) {
    if (held && p) move(p); // Include the last segment even if no move event came in.
    cancel();
  }

  return {total, down, move, up, cancel};
}

// Level 41 (display 36). Overlay for the squirrel and its empty tabletop.
function workshopSquirrel(ui) {
  ui.hint('轻点榛果两次，先敲裂外壳，再剥出果仁');

  const kernelArt = `<ellipse cy="16" rx="20" ry="5" fill="#78553c" opacity=".16"/>
    <path d="M-17-7C-15-16-3-21 5-19C16-17 21-8 18 2C15 12 8 18 1 18C-11 16-21 4-17-7Z" fill="#eac07f" stroke="#9c6442" stroke-width="1.45"/>
    <path d="M0-18C14-18 21-8 18 2C15 13 8 18 1 18C-6 17-13 11-16 5C-8 12 0 13 7 7Q18-2 9-10Q7-14 0-18Z" fill="#bd7d4e" opacity=".6"/>
    <path d="M-14-8C-8-17 3-18 10-11C1-13-3-8-3-3C-5 3-11 6-15 1Q-17-3-14-8Z" fill="#f8dfaa"/>
    <path d="M-10-8Q-12-3-10 0M3-12Q-5-5-4 4Q-3 10 1 14M10-8Q11-1 6 6" fill="none" stroke="#a87958" stroke-opacity=".7" stroke-width="1.25" stroke-linecap="round"/>
    <path d="M-7-11Q-4-14 1-14" fill="none" stroke="#fff0cc" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M-9-15Q-6-18-2-17Q-4-13-8-12Z" fill="#a36b49" opacity=".7"/>`;

  const nuts = [
    [320, 402, -18, 1.00, '#a75c3c', '#713e31', '#d79561', '#b88d5c'],
    [412, 372,  11,  .92, '#b26b42', '#794535', '#e5a66a', '#c59e6b'],
    [503, 439,  -8, 1.04, '#8f4d3a', '#65372e', '#ca825b', '#ae855b'],
    [594, 373, -12,  .96, '#be794a', '#84503a', '#e8ad72', '#c8a271'],
    [681, 410,  20, 1.01, '#a46148', '#713d35', '#d89368', '#b9936c']
  ].map(([x, y, turn, scale, shellColor, shade, light, cap]) => {
    const root = ui.add(`<g transform="translate(${x} ${y})" aria-hidden="true">
      <g>
        <ellipse cy="23" rx="30" ry="8" fill="#6f4831" opacity=".12"/>
        <ellipse cx="2" cy="24" rx="20" ry="5" fill="#6f4831" opacity=".16"/>
        <g transform="rotate(${turn}) scale(${scale})" stroke-linecap="round" stroke-linejoin="round">
          <path d="M-26-10C-24-22-12-28 1-27C16-27 27-19 28-7C29 5 21 14 12 22Q3 31-2 30Q-7 29-15 22C-24 14-29 3-26-10Z" fill="${shellColor}" stroke="${shade}" stroke-width="1.8"/>
          <path d="M7-25Q27-20 28-7C29 7 18 18 8 26Q2 33-4 28C13 17 21 3 18-7Q17-17 7-25Z" fill="${shade}" opacity=".70"/>
          <path d="M-23-8C-20-16-12-19-4-20C4-21 10-18 13-15C2-15-8-11-11-1Q-15 9-12 16C-21 12-26 1-23-8Z" fill="${light}" opacity=".77"/>
          <path d="M-23-15C-17-26-3-29 10-26Q21-23 25-16C17-18 12-16 5-13Q-9-8-15-14Q-19-17-23-15Z" fill="${cap}" stroke="${shade}" stroke-width="1.3"/>
          <path d="M-21-17Q-11-27 2-25Q12-25 17-21Q6-24-1-21Q-9-18-15-18Z" fill="#ecd1a3" opacity=".69"/>
          <path d="M-12-12C-22-3-15 15-5 23M-3-12C-11 0-6 15 0 25M7-14C13-3 7 14 4 22M15-15C24-7 17 10 10 16" fill="none" stroke="${shade}" stroke-opacity=".77" stroke-width="1.15"/>
          <path d="M-18-8Q-21-1-16 7M-8-8Q-12-2-9 9M3-11Q7-2 3 5M19-11Q23-6 21-1" fill="none" stroke="${light}" stroke-width="1.7"/>
          <path d="M-12-21l2-1m4 3 2-1m8-1 2 .5m4 2h1m-25 7h.1m5 11h.1m14 11h.1" fill="none" stroke="#6e4533" stroke-opacity=".72" stroke-width="1.7"/>
          <path d="M-26-27Q-31-27-33-22M-32-32l-3-3" fill="none" stroke="#f7d49b" stroke-width="1.7" opacity=".88"/>
          <g opacity="0">
            <path d="M-21-9Q-8-12 1-16Q11-21 22-17L19-9Q11-4 5 5L-4 3Q-10 3-14 13Q-22 6-21-9Z" fill="#ecc28b" opacity=".36"/>
            <path d="M-2-26 2-17-4-8 4 1-3 11 4 18 0 29" fill="none" stroke="#f6ce91" stroke-width="4.8" opacity=".92"/>
            <path d="M-2-26 2-17-4-8 4 1-3 11 4 18 0 29m4-28 9-4 6 2M-3 11l-9 3-4 5" fill="none" stroke="#573329" stroke-width="2.2"/>
            <path d="M24-19l6-6m0 11 6-2M-28 5l-6 3" fill="none" stroke="#f7d396" stroke-width="2.15"/>
          </g>
        </g>
      </g>
      <g opacity="0"><g transform="rotate(${turn * .65})">${kernelArt}</g></g>
      <g opacity="0" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="m-22-4-7-4 2 8Zm43-7 9-3-3 7ZM19 13l8 2-5 4Z" fill="${cap}" stroke="${shade}" stroke-width="1"/>
        <path d="M-23-17l-5-5m46 4 4-6m-46 35-4 3" stroke="#f7d596" stroke-width="1.8"/>
      </g>
    </g>`);
    const [shell, kernel, flakes] = root.children;
    return {x, y, turn, scale, shellColor, shade, light, cap, shell, kernel, flakes,
      crack: shell.lastElementChild.lastElementChild, state: 0};
  });

  const worriedEyes = ui.add(`<g class="squirrel-eyes" transform="translate(-5 3)" opacity="1" stroke-linecap="round">
    <path d="M425 186C427 175 434 167 445 166C458 163 469 172 471 187Q451 181 425 186Z" fill="#efb47b"/>
    <path d="M530 187C532 173 543 163 556 166C567 168 575 176 576 186Q550 181 530 187Z" fill="#dfa06d"/>
    <path d="M425 186Q449 181 471 187M530 187Q552 181 576 186" fill="none" stroke="#704339" stroke-width="2"/>
    <path d="M441 160Q451 156 459 149M543 149Q551 156 561 160" fill="none" stroke="#955641" stroke-width="2.3"/>
  </g>`);
  const mouth = ui.add(`<g class="squirrel-mouth" transform="translate(-3 7)" opacity="1">
    <path d="M474 224Q488 220 501 220Q516 220 528 224Q529 251 501 251Q473 251 474 224Z" fill="url(#squirrel-muzzle)"/>
    <path d="M501 220V225M484 239Q501 221 518 239" fill="none" stroke="#89564c" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M493 241Q501 238 509 241" fill="none" stroke="#e6b183" stroke-width="1.6" stroke-linecap="round"/>
  </g>`);
  const feeding = ui.add(`<g opacity="0" aria-hidden="true">
    <ellipse cx="496" cy="371" rx="64" ry="12" fill="#855439" opacity=".12"/>
    <path d="M437 370Q447 379 473 381M517 381Q543 379 554 371" fill="none" stroke="#ffdfa9" stroke-opacity=".65" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M488 345l3-3 3 3-2 3Zm24-9 4-2 2 4-4 1Zm-34 3 2-2 3 2-2 3Z" fill="#e6b77c" stroke="#986447" stroke-width=".9"/>
    <g><g transform="translate(556 306) rotate(23)">
      <path d="M0 10Q-12 3-8-10Q7-8 5 4Z" fill="#eab67e" stroke="#9c614f" stroke-width="1.15"/>
      <path d="M-5-6Q-1-1 0 10" fill="none" stroke="#ffead3" stroke-width="1.4" stroke-linecap="round"/>
    </g></g>
    <path d="M449 318v10m-5-5h10m128-37v8m-4-4h8" fill="none" stroke="#f4d394" stroke-width="1.7" stroke-linecap="round"/>
    <circle cx="567" cy="327" r="2" fill="#eab580"/>
  </g>`);

  const hands = ui.add('<g aria-hidden="true"></g>');
  const splitShell = [
    ['M-2-27C-14-28-24-20-26-10C-29 3-24 14-15 22Q-7 29 0 30L4 18-3 11 4 1-4-8 2-17Z',
      'M-17-13C-24-3-17 12-8 20M-10-12C-15 1-10 13-6 16', 'M-22-16Q-16-26-2-27L2-17Q-9-11-22-16Z'],
    ['M-2-27C14-28 27-19 28-7C29 5 21 14 12 22Q4 30 0 30L4 18-3 11 4 1-4-8 2-17Z',
      'M13-14C22-6 17 11 8 20M7-12Q12-4 8 7', 'M-2-27Q16-29 24-16Q14-19 2-17Z']
  ];

  function workShell(nut, action) {
    const {x, y, turn, scale, shellColor, shade, light, cap} = nut;
    hands.setAttribute('transform', `translate(${x} ${y}) rotate(${turn}) scale(${scale})`);
    // Replacing the one pair restarts its animation even on a quick second tap.
    hands.innerHTML = `<g class="squirrel-grip-action" data-action="${action}">
      ${splitShell.map(([shell, grain, top], i) => {
        const side = i === 0 ? -1 : 1;
        return `<g class="squirrel-grip" style="--squirrel-side:${side}">
          ${action === 'peel' ? `<g stroke-linecap="round" stroke-linejoin="round">
            <path d="${shell}" fill="${shellColor}" stroke="${shade}" stroke-width="1.8"/>
            <path d="${top}" fill="${cap}" stroke="${shade}" stroke-width="1.3"/>
            <path d="${grain}" fill="none" stroke="${light}" stroke-width="1.4"/>
          </g>` : ''}
          <use href="#pluck-hand" transform="translate(${side * 20} -4) scale(${side * .58} .58) translate(-13 -18)"/>
        </g>`;
      }).join('')}
    </g>`;
    const pose=hands.firstElementChild;
    setTimeout(()=>pose.remove(),ui.reducedMotion()?420:540);
  }

  const total = nuts.length;
  const serving = [[453, 369], [474, 361], [496, 370], [518, 361], [539, 369]];
  let opened = 0;

  function play(el, frames, duration) {
    if (ui.active() && !ui.reducedMotion() && typeof el.animate === 'function') {
      el.animate(frames, {duration, easing: 'ease-out'});
    }
  }

  function serve() {
    feeding.setAttribute('opacity', '1');
    for (let i = 0; i < total; i++) {
      const nut = nuts[i];
      const [x, y] = serving[i];
      // Move only the kernel and its shadow, leaving shell flakes at the tap.
      const dx = x - nut.x, dy = y - nut.y;
      nut.kernel.setAttribute('transform', `translate(${dx} ${dy})`);
      nut.kernel.firstElementChild.setAttribute('transform', `rotate(${(i - 2) * 13}) scale(.68)`);
      play(nut.kernel, [
        {transform: 'scale(1.46)'},
        {transform: `translate(${dx * .65}px, ${dy * .65 - 19}px) scale(1.12)`, offset: .61},
        {transform: `translate(${dx}px, ${dy}px)`}
      ], 415 + i * 22);
    }
    play(feeding.children[3], [
      {opacity: 0, transform: 'translate(-9px, 20px)'},
      {opacity: .4, transform: 'translate(-5px, 12px)', offset: .44},
      {opacity: 1, transform: 'translate(0px, 0px)'}
    ], 610);
  }

  function down(p) {
    if (!ui.active()) return false;
    let nut = null, nearest = 1;
    for (const candidate of nuts) {
      if (candidate.state === 2) continue;
      const d = ((p.x - candidate.x) / 43) ** 2 + ((p.y - candidate.y) / 41) ** 2;
      if (d <= nearest) { nut = candidate; nearest = d; }
    }
    if (!nut) return false;
    if (nut.state === 0) {
      nut.state = 1;
      workShell(nut, 'crack');
      nut.crack.setAttribute('opacity', '1');
      play(nut.crack, [{opacity: 0}, {opacity: 0, offset: .42}, {opacity: 1, offset: .6}, {opacity: 1}], 430);
      play(nut.shell, [{transform: 'none'}, {transform: 'none', offset: .46},
        {transform: 'rotate(-5deg)', offset: .60}, {transform: 'rotate(3deg)', offset: .75}, {transform: 'none'}], 390);
      ui.note(294 + nuts.indexOf(nut) * 21, .10);
    } else {
      nut.state = 2;
      workShell(nut, 'peel');
      nut.shell.setAttribute('opacity', '0');
      nut.kernel.setAttribute('opacity', '1');
      opened++;
      const progress = opened / total;
      worriedEyes.setAttribute('opacity', 1 - progress);
      if (opened === total) {
        mouth.setAttribute('opacity', '0');
        serve();
      } else {
        const corners = 239 - 10 * progress;
        mouth.children[1].setAttribute('d', `M501 220V225M484 ${corners}Q501 ${221 + 26 * progress} 518 ${corners}`);
        play(nut.kernel, [{transform: 'scale(.78)'}, {transform: 'scale(1.06)', offset: .62}, {transform: 'scale(1)'}], 250);
      }
      play(nut.flakes, [{opacity: .9}, {opacity: 0, transform: `translate(${nut.x < 500 ? -14 : 14}px, -10px)`}], 255);
      // Update both the shell and the finished offering before the host's step.
      ui.step(nut.x, nut.y, {frequency: [440, 494, 554, 659, 784][opened - 1], haptic: 14});
    }
    return false;
  }

  return {total, down};
}

// Workshop scenes: provide the background illustration separately. Geometry is in
// stage coordinates (0 0 1000 562.5). No SVG IDs, so before/after clones are safe.

// Internal 42 / display 37 — Wax Seal. Keep the ivory envelope clear at (295,242)–(715,475).
function workshopWax(ui) {
  const HOLD_MS = 650;
  const HIT_R = 48;
  const LEASH_R = 62; // allow finger drift without letting one hold seal another spot
  const INITIAL = '按住融化印蜡，圆环满后松手盖印';
  const READY = '印蜡已融化，松手盖印';
  const seals = [
    { x: 382, y: 363, angle: -10, wax: '#a04452', edge: '#652d3e', rim: '#d5767a', light: '#ffd1be', hz: 349.23,
      stamp: 'M0 13C-2 4 0-7 7-14M-1 5C-10 5-13 0-13-6C-6-5-1-2-1 5ZM1-1C2-8 7-9 13-9C12-3 8 0 1-1ZM-1 10C4 4 8 4 13 4C10 10 6 13-1 10Z' },
    { x: 505, y: 347, angle: 6, wax: '#b96933', edge: '#783f28', rim: '#e89952', light: '#ffdfaa', hz: 440,
      stamp: 'M4-13A14 14 0 1 0 12 6A11 11 0 0 1 4-13ZM9-10V-2M5-6H13' },
    { x: 628, y: 371, angle: 12, wax: '#59745d', edge: '#344938', rim: '#8da380', light: '#e0ecc2', hz: 523.25,
      stamp: 'M0 13V7M0 0C-10-7-3-15 0-11C3-15 10-7 0 0ZM0 0C9-8 15 1 9 3C11 9 2 9 0 0ZM0 0C-9-8-15 1-9 3C-11 9-2 9 0 0Z' }
  ];
  const waxRim = 'M-32-8C-34-19-24-23-17-28C-10-33-6-29 1-32C10-35 13-29 19-27C30-26 32-17 31-10C38-2 34 6 31 12C29 22 21 30 11 29C3 35-4 31-11 30C-21 31-26 24-28 17C-35 12-36 3-32-8Z';
  const bead = 'M-13-1C-12-7-7-11-2-14C2-16 7-11 10-7C15-3 16 4 12 8C8 14-3 15-9 10C-12 8-15 3-13-1Z';
  const star = 'M0-7Q1-1 7 0Q1 1 0 7Q-1 1-7 0Q-1-1 0-7Z';
  const root = ui.add(`<g data-workshop="wax" aria-hidden="true">
    ${seals.map(s => `<g transform="translate(${s.x} ${s.y})">
      <g data-wax-target>
        <circle r="36" fill="#fff5dc" fill-opacity=".87" stroke="${s.edge}" stroke-opacity=".64" stroke-width="1.5"/>
        <circle r="30.5" fill="none" stroke="${s.edge}" stroke-width="1.5" stroke-opacity=".58" stroke-dasharray="1 4" stroke-linecap="round"/>
        <g data-wax-melt transform="scale(1)">
          <path d="${bead}" transform="translate(0 2)" fill="#613b35" opacity=".23"/>
          <path d="${bead}" fill="${s.wax}" stroke="${s.edge}" stroke-width="1.5"/>
          <path d="M-9-2Q-7-8-2-10M5-8l1.5 1.5" fill="none" stroke="${s.light}" stroke-width="2" stroke-opacity=".8" stroke-linecap="round"/>
        </g>
        <g data-wax-progress visibility="hidden">
          <circle class="wax-progress-back" r="43" fill="#fff2d9" stroke="${s.edge}" stroke-width="1.5"/>
          <circle r="36" fill="none" stroke="${s.edge}" stroke-opacity=".19" stroke-width="7"/>
          <circle data-wax-arc r="36" pathLength="100" transform="rotate(-90)" fill="none" stroke="${s.wax}" stroke-width="7" stroke-dasharray="0 100"/>
          <g data-wax-ready visibility="hidden" transform="translate(0 -36)">
            <circle r="11" fill="${s.edge}" stroke="#fff6dc" stroke-width="2"/>
            <path d="m-4 .1 2.9 3.1L4.7-3" fill="none" stroke="#fff6dc" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </g>
      </g>
      <g data-wax-print visibility="hidden" transform="rotate(${s.angle})">
        <path d="${waxRim}" transform="translate(1 4)" fill="#4b2c27" opacity=".23"/>
        <path d="${waxRim}" fill="${s.wax}" stroke="${s.edge}" stroke-width="1.6"/>
        <path d="${waxRim}" transform="translate(-1 -1.4) scale(.93)" fill="${s.rim}" opacity=".56"/>
        <path d="M-29 1C-31-10-21-23-13-24M-8-27l4-1M18 23l4-3" fill="none" stroke="${s.light}" stroke-width="2.3" stroke-linecap="round" opacity=".64"/>
        <circle r="23" fill="${s.wax}" stroke="${s.edge}" stroke-width="1.9"/>
        <path d="M-20 10A22 22 0 0 0 20 9" fill="none" stroke="${s.light}" stroke-width="1.45" opacity=".78"/>
        <circle r="18.2" fill="none" stroke="${s.light}" stroke-opacity=".43" stroke-dasharray=".9 2.6" stroke-linecap="round"/>
        <g fill="none" stroke-linejoin="round" stroke-linecap="round">
          <path d="${s.stamp}" transform="translate(.55 1.35)" stroke="${s.edge}" stroke-width="3.15"/>
          <path d="${s.stamp}" stroke="${s.light}" stroke-opacity=".91" stroke-width="1.8"/>
        </g>
      </g>
      <g data-wax-puff opacity="0" fill="${s.rim}" stroke="${s.edge}" stroke-width=".65">
        <path d="${star}" transform="translate(-41 -19)"/>
        <path d="${star}" transform="translate(37 -26) scale(.7)"/>
        <path d="${star}" transform="translate(40 17) scale(.5)"/>
        <circle cx="-31" cy="-36" r="2.5"/><circle cx="31" cy="-37" r="2"/><circle cx="-43" cy="13" r="2"/>
      </g>
    </g>`).join('')}
    <g data-wax-finish visibility="hidden">
      <path d="M335 440Q365 441 393 422M670 445Q639 448 613 428" fill="none" stroke="#788260" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M354 438Q340 430 344 421Q355 425 354 438ZM360 437Q369 428 378 434Q372 441 360 437ZM369 433Q357 424 363 418Q372 421 369 433ZM380 429Q381 420 392 416Q391 425 380 429ZM650 443Q660 433 655 426Q645 430 650 443ZM642 441Q629 437 628 446Q638 451 642 441ZM635 439Q640 428 630 424Q628 432 635 439ZM623 434Q623 426 611 421Q611 430 623 434Z" fill="#83906c" stroke="#6e795a" stroke-width=".85"/>
      <g fill="#ffe3a3" stroke="#a37753" stroke-width=".9">
        <path d="${star}" transform="translate(401 415) scale(.76)"/>
        <path d="${star}" transform="translate(482 403) scale(.65)"/>
        <path d="${star}" transform="translate(565 392) scale(.86)"/>
        <path d="${star}" transform="translate(672 420) scale(.74)"/>
        <circle cx="412" cy="423" r="1.75"/><circle cx="555" cy="404" r="1.6"/><circle cx="680" cy="428" r="1.6"/>
      </g>
      <text class="wax-message" x="500" y="451" text-anchor="middle" fill="#77434c">愿你今天有个好心情。</text>
    </g>
  </g>`);
  const nodes = name => [...root.querySelectorAll(`[data-wax-${name}]`)];
  const targets = nodes('target'), melts = nodes('melt'), progress = nodes('progress');
  const arcs = nodes('arc'), checks = nodes('ready'), prints = nodes('print'), puffs = nodes('puff');
  const finish = root.querySelector('[data-wax-finish]');
  const sealed = seals.map(() => false);
  let count = 0, held = null, frame = null;

  const inside = (p, s, r) => p && Math.hypot(p.x - s.x, p.y - s.y) <= r;
  const visible = (el, show) => el.setAttribute('visibility', show ? 'visible' : 'hidden');

  function resetHold(restoreHint) {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    if (!held) return;
    const { i, ready } = held;
    held = null;
    visible(progress[i], false);
    progress[i].classList.remove('wax-touch-progress');
    visible(checks[i], false);
    arcs[i].setAttribute('stroke-dasharray', '0 100');
    melts[i].setAttribute('transform', 'scale(1)');
    if (ready && restoreHint && ui.active()) ui.hint(INITIAL);
  }

  function tick() {
    frame = null;
    if (!held) return;
    if (!ui.active()) { resetHold(false); return; }
    const t = Math.min(1, (performance.now() - held.start) / HOLD_MS);
    const i = held.i;
    arcs[i].setAttribute('stroke-dasharray', `${(100 * t).toFixed(2)} 100`);
    if (held.motion) melts[i].setAttribute('transform', `scale(${(1 + .47 * t).toFixed(3)} ${(1 + .23 * t).toFixed(3)})`);
    if (t < 1) {
      frame = requestAnimationFrame(tick);
    } else {
      held.ready = true;
      visible(checks[i], true);
      ui.hint(READY);
    }
  }

  function down(p) {
    if (held || count === seals.length || !ui.active()) return false;
    const hitRadius = p.touch ? Math.max(HIT_R, 22 * 1000 / ui.svg.clientWidth) : HIT_R;
    let nearest = hitRadius, i = -1;
    seals.forEach((s, index) => {
      const distance = Math.hypot(p.x - s.x, p.y - s.y);
      if (!sealed[index] && distance <= nearest) { nearest = distance; i = index; }
    });
    if (i < 0) return false;
    held = { i, leash: LEASH_R + hitRadius - HIT_R, start: performance.now(), ready: false, motion: !ui.reducedMotion() };
    progress[i].classList.toggle('wax-touch-progress', !!p.touch);
    visible(progress[i], true);
    frame = requestAnimationFrame(tick);
    return true;
  }

  function move(p) {
    if (held && (!ui.active() || !inside(p, seals[held.i], held.leash))) resetHold(true);
  }

  function up(p) {
    if (!held) return;
    const { i, start, leash } = held;
    const s = seals[i];
    const valid = ui.active() && inside(p, s, leash) && performance.now() - start >= HOLD_MS;
    resetHold(true);
    if (!valid) return;
    sealed[i] = true;
    count++;
    visible(targets[i], false);
    visible(prints[i], true);
    if (count === seals.length) visible(finish, true);
    if (!ui.reducedMotion() && typeof puffs[i].animate === 'function') {
      puffs[i].animate([
        { opacity: 0, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'translateY(0)', offset: .20 },
        { opacity: 0, transform: 'translateY(-10px)' }
      ], { duration: 570, easing: 'ease-out' });
    }
    ui.step(s.x, s.y, { frequency: s.hz });
  }

  return { total: seals.length, down, move, up, cancel: () => resetHold(true) };
}

// Internal 43 / display 38 — Radio. Keep the receiver's right panel clear;
// the illustration supplies the cabinet, tabletop, rain and left-hand speaker.
function workshopRadio(ui) {
  const OFFSET = { x: 3, y: -1 }; // move all panel artwork and hit areas together
  const PANEL = { x: 482, y: 232, w: 264, h: 186 };
  const TRACK = { min: 503, max: 725, y: 345, hitTop: 307, hitBottom: 366 };
  const DIAL = { x: 614, y: 389, r: 26, hitR: 34, gain: 1.65 };
  const SNAP = 11, DRAG_MIN = 5;
  const INITIAL = '拖动调频旋钮，依次锁定三段电台信号';
  const LOCKED = '信号已锁定，松手后继续调频';
  const stations = [
    { x: 539, tile: 505, light: '#f9c47c', sky: '#67506a', hz: 261.63,
      view: `<circle cx="48" cy="11" r="7.5" fill="#ffbb73"/>
        <path d="M0 28Q15 19 35 26T69 27V43H0Z" fill="#5d828b"/>
        <path d="M0 38Q9 31 26 36T52 43H0Z" fill="#334c59"/>
        <path d="M18 34l1.8-18h6l2.3 18Z" fill="#ffe9c4"/><path d="M19 22h7l.6 5h-8Z" fill="#bc5d51"/>
        <path d="M18 16l5-5 5 5Z" fill="#462c39"/><path d="M24 17l18-5-16 9Z" fill="#ffe8a2" opacity=".72"/>
        <path d="M39 34q5-2 11 0m4-5q3-1 8 0M32 40q6-2 14 0" fill="none" stroke="#d4d6b8" stroke-width="1.3"/>` },
    { x: 614, tile: 581, light: '#d6df9a', sky: '#506669', hz: 329.63,
      view: `<circle cx="50" cy="10" r="7" fill="#f1d3a1"/>
        <path d="M0 36L24 8l20 21L54 17l15 16v10H0Z" fill="#8d9a91"/>
        <path d="M16 17l8-9 9 10-7-2-3 3-2-4-5 2M49 22l5-5 6 7-5-2-3 2Z" fill="#e1ded1"/>
        <path d="M0 36q18-3 35 0 25 3 34-7v14H0Z" fill="#667e68"/>
        <path d="M8 39H1l5-8H3l6-12 6 12h-3l5 8h-7v4H8Zm49 1h-5l4-6h-2l5-9 5 9h-2l4 6h-6v3h-3Z" fill="#294b49"/>
        <path d="M33 38q-7 2-6 5h9q-2-1 4-5Z" fill="#bad2a4"/>` },
    { x: 690, tile: 657, light: '#ffdda0', sky: '#3e476d', hz: 392,
      view: `<path d="M49 5a9 9 0 1 0 11 13A9 9 0 0 1 49 5Z" fill="#ffe7a6"/>
        <path d="M13 9v6m-3-3h6m15-5h.1m6 11h.1m26 6h.1" stroke="#fbebcc" stroke-width="1.25" stroke-linecap="round"/>
        <path d="M0 34l12-7 10 4 19-13 17 17 5-5 6 4v9H0Z" fill="#6f627e"/>
        <path d="M8 43V34l11-7 12 7v9Zm29 0V32l11-8 11 8v11Z" fill="#383047"/>
        <path d="M16 37h5v5h-5Zm27-2h4v5h-4Zm7 0h4v5h-4Z" fill="#ffcf7b"/>` }
  ];
  const { x, y, w, h } = PANEL;
  const root = ui.add(`<g data-workshop="radio" aria-hidden="true" transform="translate(${OFFSET.x} ${OFFSET.y})">
    <rect x="${x}" y="${y + 2}" width="${w}" height="${h}" rx="19" fill="#221c23" opacity=".42"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="19" fill="#51382d" stroke="#281d20" stroke-width="2"/>
    <rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="16" fill="#b08051" stroke="#edbe86" stroke-width="1.15"/>
    <rect x="493" y="243" width="242" height="64" rx="10" fill="#392b2d" stroke="#78533d" stroke-width="2.5"/>
    <rect x="498" y="247" width="232" height="55" rx="7" fill="#231f2b" stroke="#e6b880" stroke-width="1.35"/>
    ${stations.map(s => `<g transform="translate(${s.tile} 253)">
      <rect width="67" height="43" rx="3" fill="${s.sky}"/>
      <svg x="0" y="0" width="67" height="43" viewBox="0 0 67 43" overflow="hidden">${s.view}</svg>
      <rect data-radio-veil width="67" height="43" rx="3" fill="#231f2b" opacity=".8"/>
      <rect data-radio-tile width="67" height="43" rx="3" fill="none" stroke="${s.light}" stroke-width="1.6" opacity=".15"/>
      <g data-radio-check visibility="hidden" transform="translate(57 10)">
        <circle r="6.2" fill="#30242b" stroke="${s.light}" stroke-width="1.25"/>
        <path d="m-2.8 0 1.8 1.9 3.8-3.8" fill="none" stroke="${s.light}" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>`).join('')}
    <path d="M503 249h209l-30 9H502Z" fill="#fff5d9" opacity=".1"/>
    <path d="M498 316H730" stroke="#f3d199" stroke-width="1" opacity=".57"/>
    <g stroke="#634432" stroke-width="1.1" stroke-linecap="round">
      ${Array.from({ length: 33 }, (_, i) => {
        const u = TRACK.min + (TRACK.max - TRACK.min) * i / 32;
        return `<path d="M${u.toFixed(2)} ${i % 4 ? 329 : 325}v${i % 4 ? 4 : 8}"/>`;
      }).join('')}
    </g>
    ${stations.map(s => `<g transform="translate(${s.x} 322)">
      <path data-radio-marker d="M0-5 5 0 0 5-5 0Z" fill="#865c41" stroke="#5b3a2c" stroke-width="1.4"/>
      <path data-radio-arrow d="M-6-12H6L0-6Z" fill="#fff0bd" stroke="#603a2b" stroke-width="1.25" visibility="hidden"/>
    </g>`).join('')}
    <path d="M${TRACK.min} ${TRACK.y + 1}H${TRACK.max}" fill="none" stroke="#ecc28a" stroke-width="13" stroke-linecap="round"/>
    <path d="M${TRACK.min} ${TRACK.y}H${TRACK.max}" fill="none" stroke="#433032" stroke-width="9" stroke-linecap="round"/>
    <path data-radio-fill d="M${TRACK.min} ${TRACK.y}H${TRACK.min}" fill="none" stroke="#f4be77" stroke-width="3" stroke-linecap="round"/>
    <g data-radio-needle>
      <path d="M-6-23 0-30 6-23V6Q0 12-6 6Z" fill="#3a282a" stroke="#442c2b" stroke-width="2"/>
      <path d="M-5-24 0-30 5-24V4Q0 10-5 4Z" fill="#f0b46f" stroke="#6f4536" stroke-width="1.15"/>
      <path d="M0-23V3" stroke="#ffefcd" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="-9" y="-4" width="18" height="11" rx="4.5" fill="#c5804c" stroke="#744a37" stroke-width="1.4"/>
      <path d="M-4-1V4m4-5v5m4-5v5" stroke="#ffe1a7" stroke-width="1.1" stroke-linecap="round"/>
    </g>
    <path d="M499 363H570m87 0h72" stroke="#704c37" stroke-width="1.3" opacity=".6"/>
    <path d="M499 364H570m87 0h72" stroke="#f0c18b" stroke-width="1" opacity=".55"/>
    ${[490, 738].map(sx => [240, 410].map(sy => `<g transform="translate(${sx} ${sy})"><circle r="2.6" fill="#684a3d" stroke="#eab782" stroke-width=".8"/><path d="M-1 1l2-2" stroke="#efc38e" stroke-width=".75"/></g>`).join('')).join('')}
    <g transform="translate(${DIAL.x} ${DIAL.y})">
      <circle cy="2" r="${DIAL.r}" fill="#4c332d" stroke="#79553f" stroke-width="1.8"/>
      <circle r="${DIAL.r - 1}" fill="#473236" stroke="#e0ab72" stroke-width="1.25"/>
      <g data-radio-dial>
        ${Array.from({ length: 24 }, (_, i) => `<path d="M0-23v3" transform="rotate(${i * 15})" stroke="${i % 2 ? '#91674d' : '#dab080'}" stroke-width="1.4" stroke-linecap="round"/>`).join('')}
        <circle r="18.75" fill="#795144" stroke="#30252d" stroke-width="1.4"/>
        <circle r="15.5" fill="#9d6b51" stroke="#ba8661" stroke-width=".9"/>
        <path d="M0-19V-10" stroke="#fff0c4" stroke-width="2.9" stroke-linecap="round"/>
      </g>
      <circle r="3.2" fill="#72483a" stroke="#c08c61" stroke-width="1"/>
      <path d="M-38-3l-4 3 4 3m76-6 4 3-4 3" fill="none" stroke="#fff0c4" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <rect x="508" y="373" width="55" height="32" rx="8" fill="#604135" stroke="#cf9d6a" stroke-width="1.35"/>
    ${stations.map((s, i) => `<g transform="translate(${520 + i * 15} 390)">
      <circle r="5.5" fill="#33252b" stroke="#bc9067" stroke-width="1.1"/>
      <circle data-radio-lamp r="3.6" fill="${s.light}" opacity=".18"/>
      <circle data-radio-shine cx="-1" cy="-1" r="1.2" fill="#fff8dd" visibility="hidden"/>
    </g>`).join('')}
    <rect x="666" y="373" width="54" height="32" rx="8" fill="#604135" stroke="#cf9d6a" stroke-width="1.35"/>
    ${Array.from({ length: 5 }, (_, i) => `<rect data-radio-bar x="${675 + i * 8}" y="${394 - i * 3}" width="5" height="${5 + i * 3}" rx="1.4" fill="#ffe4ab" opacity=".25"/>`).join('')}
    <g data-radio-finish visibility="hidden">
      <g fill="none" stroke="#ffd5a0" stroke-width="2" stroke-linecap="round">
        <path class="radio-wave" d="M307 298a42 42 0 0 0 0 52m66-52a42 42 0 0 1 0 52"/>
        <path class="radio-wave" style="--beat:.16s" d="M291 284a62 62 0 0 0 0 80m98-80a62 62 0 0 1 0 80" opacity=".59"/>
      </g>
      <g transform="translate(322 325)" fill="#ffe2a0" stroke="#7f594c" stroke-width="1" stroke-linejoin="round">
        <path class="radio-song-note" d="M0 8v-23l25-5v21c0 6-12 8-12 3 0-4 5-6 9-6v-12L3-10V9c0 5-11 8-11 3 0-3 4-5 8-4Z"/>
      </g>
      <g transform="translate(369 283)" fill="#a4eadc" stroke="#466c6d" stroke-width="1" stroke-linejoin="round">
        <path class="radio-song-note" style="--beat:.45s" d="M0 6v-18q7 0 13 8l-10-3V7c0 5-10 7-10 3 0-3 4-5 7-4Z"/>
      </g>
      <path d="M728 371q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6Z" fill="#ffdf9c" stroke="#674134"/>
    </g>
    <g data-radio-glint opacity="0" fill="#fff2c6">
      <path d="M524 366q1 4 5 5-4 1-5 5-1-4-5-5 4-1 5-5ZM698 361q1 3 4 4-3 1-4 4-1-3-4-4 3-1 4-4Z"/>
      <circle cx="547" cy="368" r="1.6"/><circle cx="713" cy="367" r="1.8"/>
    </g>
  </g>`);
  const nodes = name => [...root.querySelectorAll(`[data-radio-${name}]`)];
  const veils = nodes('veil'), tiles = nodes('tile'), checks = nodes('check');
  const markers = nodes('marker'), arrows = nodes('arrow'), lamps = nodes('lamp');
  const shines = nodes('shine'), bars = nodes('bar');
  const [needle] = nodes('needle'), [dial] = nodes('dial'), [fill] = nodes('fill');
  const [finish] = nodes('finish'), [glint] = nodes('glint');
  const clamp = v => Math.max(TRACK.min, Math.min(TRACK.max, v));
  const visible = (el, show) => el.setAttribute('visibility', show ? 'visible' : 'hidden');
  const opacity = (el, value) => el.setAttribute('opacity', value.toFixed(3));
  let tuned = TRACK.min + 7, locked = 0, drag = null;

  function render() {
    const u = (tuned - TRACK.min) / (TRACK.max - TRACK.min);
    const target = stations[locked];
    const signal = target ? Math.max(0, 1 - Math.abs(tuned - target.x) / 59) : 1;
    needle.setAttribute('transform', `translate(${tuned} ${TRACK.y})`);
    dial.setAttribute('transform', `rotate(${(-140 + 280 * u).toFixed(2)})`);
    fill.setAttribute('d', `M${TRACK.min} ${TRACK.y}H${tuned}`);
    stations.forEach((s, i) => {
      const found = i < locked, next = i === locked;
      opacity(veils[i], found ? 0 : next ? .69 - .65 * signal : .83);
      opacity(tiles[i], found ? .96 : next ? .55 + .4 * signal : .16);
      opacity(lamps[i], found ? 1 : next ? .25 + .31 * signal : .15);
      visible(checks[i], found);
      visible(shines[i], found);
      visible(arrows[i], next);
      markers[i].setAttribute('fill', found ? s.light : next ? '#fff0bd' : '#865c41');
      markers[i].setAttribute('stroke-width', next ? '2.2' : '1.4');
    });
    const strength = drag && drag.latched ? 1 : signal;
    bars.forEach((bar, i) => opacity(bar, strength * 5 > i + .12 ? .98 : .23));
    visible(finish, !target);
  }

  function down(p) {
    if (drag || locked === stations.length || !ui.active()) return false;
    const px = p.x - OFFSET.x, py = p.y - OFFSET.y;
    const onTrack = px >= PANEL.x - 5 && px <= PANEL.x + PANEL.w + 5 && py >= TRACK.hitTop && py <= TRACK.hitBottom;
    const onDial = Math.hypot(px - DIAL.x, py - DIAL.y) <= DIAL.hitR;
    if (!onTrack && !onDial) return false;
    const absolute = onTrack && Math.abs(px - tuned) > 19;
    drag = { startX: px, lastX: px, origin: tuned, previous: absolute ? clamp(px) : tuned,
      absolute, gain: onTrack ? 1 : DIAL.gain, moving: false, latched: false };
    return true;
  }

  function move(p) {
    if (!drag || !p || !ui.active() || drag.latched) return;
    const px = p.x - OFFSET.x;
    const d = drag, dx = px - d.startX;
    if (px === d.lastX) return;
    d.lastX = px;
    if (!d.moving && Math.abs(dx) < DRAG_MIN) return;
    d.moving = true;
    const next = clamp(d.absolute ? p.x : d.origin + dx * d.gain);
    const target = stations[locked];
    // A swept interval catches fast/far-apart touch samples. One detent per drag
    // keeps an overshoot from skipping the individual station reveals.
    if (Math.min(d.previous, next) <= target.x + SNAP && Math.max(d.previous, next) >= target.x - SNAP) {
      tuned = target.x;
      d.latched = true;
      locked++;
      render();
      if (locked < stations.length) {
        ui.hint(LOCKED);
      } else {
        if (!ui.reducedMotion() && typeof glint.animate === 'function') {
          glint.animate([{ opacity: 0 }, { opacity: 1, offset: .22 }, { opacity: 0 }], { duration: 640 });
        }
      }
      ui.step(target.x + OFFSET.x, TRACK.y + OFFSET.y, { frequency: target.hz, kind: locked === stations.length ? 'radio' : 'soft' });
    } else {
      tuned = d.previous = next;
      render();
    }
  }

  function cancel() {
    if (!drag) return;
    const { latched } = drag;
    drag = null;
    if (latched && locked < stations.length) {
      render();
      if (ui.active()) ui.hint(INITIAL);
    }
  }

  function up(p) {
    // Pointer-up may provide the first sample inside the detent.
    move(p);
    cancel();
  }

  render();
  return { total: stations.length, down, move, up, cancel };
}

// Workshop Glass — stable ID 44, display 39. Backdrop: pale window (290,70)–(710,465).
// Initial hint: 沿虚线描过花瓣边缘，让彩窗逐片亮起来
function workshopGlass(ui) {
  const cx = 500, cy = 265, tolerance = 19;
  const palette = [
    [160, '#eca750', '#ffe3a2', 523.25], [154, '#e78674', '#ffd4ba', 587.33],
    [153, '#da839e', '#f8cede', 659.25], [153, '#a590cd', '#e5d5fa', 698.46],
    [155, '#7fadd8', '#d1ecfb', 783.99], [153, '#62b8b9', '#c4f3ee', 880],
    [153, '#91bd78', '#e0f3b8', 987.77], [154, '#e3be59', '#fff0ac', 1046.5]
  ];
  const petals = palette.map(([r, color, light, frequency], i) => {
    const angle = i * Math.PI / 4, sin = Math.sin(angle), cos = Math.cos(angle);
    const project = ([x, y]) => ({x: cx + cos*x - sin*y, y: cy + sin*x + cos*y});
    const curves = [
      [[0,-26], [43,-65], [48,-r+26], [0,-r]],
      [[0,-r], [-48,-r+26], [-43,-65], [0,-26]]
    ];
    const points = [{...project(curves[0][0]), s: 0}];
    // The same cubics define the SVG and the arclength hit map. Model-space sampling
    // keeps this independent of SVG layout, scale and browser path measurement.
    for (const curve of curves) {
      for (let j = 1; j <= 48; j++) {
        const t = j/48, u = 1-t, w = [u*u*u, 3*u*u*t, 3*u*t*t, t*t*t];
        const next = project([0, 1].map(axis => curve.reduce((sum, p, k) => sum+w[k]*p[axis], 0)));
        const prev = points[points.length-1];
        next.s = prev.s + Math.hypot(next.x-prev.x, next.y-prev.y);
        points.push(next);
      }
    }
    const length = points[points.length-1].s, count = Math.ceil(length/8), spacing = length/count;
    const dots = Array.from({length: count}, (_, j) => {
      const s = (j+.5)*spacing, k = points.findIndex(p => p.s >= s);
      const a = points[k-1], b = points[k], t = (s-a.s)/(b.s-a.s);
      return [(a.x+t*(b.x-a.x)).toFixed(2), (a.y+t*(b.y-a.y)).toFixed(2)];
    });
    const d = 'M0 -26' + curves.map(c => 'C'+c.slice(1).map(p => p.join(' ')).join(' ')).join('') + 'Z';
    return {r, color, light, frequency, points, length, spacing, dots, d,
      tip: project([0,-r]), center: project([0,-r*.65]), inked: new Uint8Array(count), covered: 0, done: false};
  });
  const root = ui.add(`<g class="wg-vitrail" aria-hidden="true">
    <g class="wg-rays" opacity="0">
      <path d="M426 154L552 113 990 553 751 561Z" fill="#ffdf98" opacity=".13"/>
      <path d="M470 143L496 125 884 560 817 560Z" fill="#fff2bc" opacity=".24"/>
      <path d="M530 157L552 142 958 532 898 526Z" fill="#ffbc92" opacity=".22"/>
      <path d="M388 249L422 208 767 561 693 561Z" fill="#f7acbd" opacity=".18"/>
      <path d="M454 291L487 274 804 562 733 562Z" fill="#a1dfd6" opacity=".2"/>
      <ellipse cx="812" cy="531" rx="119" ry="15" transform="rotate(6 812 531)" fill="#fff1bf" opacity=".19"/>
      <g fill="#fff5d3" opacity=".9"><circle cx="639" cy="347" r="2.2"/><circle cx="669" cy="361" r="1.7"/>
        <circle cx="637" cy="400" r="1.5"/><circle cx="747" cy="448" r="2.4"/><circle cx="785" cy="486" r="1.7"/>
        <circle cx="812" cy="457" r="1.9"/><circle cx="853" cy="510" r="2.2"/></g>
    </g>
    <circle cx="500" cy="265" r="160" fill="#fff1c7" fill-opacity=".12" stroke="#927251" stroke-opacity=".62" stroke-width="2"/>
    <circle cx="500" cy="265" r="152" fill="none" stroke="#ad9066" stroke-opacity=".5" stroke-width="1"/>
    <g class="wg-rosette">
    ${petals.map((petal, i) => {
      const {r, d, color, light, dots} = petal;
      return `<g class="wg-petal">
        <g transform="translate(500 265) rotate(${i*45})">
          <path d="${d}" fill="#fff8df" fill-opacity=".44" stroke="#86694f" stroke-width="1.8"/>
          <path class="wg-color" d="${d}" fill="${color}" opacity="0"/>
          <path d="M0 ${-r+9}C-23 ${-r+28} -33 -83 0 -34C-11 -70 -16 ${-r+31} 0 ${-r+9}Z" fill="#fffbe4" opacity=".41"/>
          <path d="M2 ${-r+23}Q24 ${-r+42} 24 -91M5 -47Q12 -58 15 -64" fill="none" stroke="#fff8db" stroke-width="2" stroke-linecap="round" opacity=".57"/>
          <path class="wg-seam" d="${d}" fill="none" stroke="#8c663e" stroke-width="2" stroke-opacity=".65"/>
          <path class="wg-shine" d="M0 ${-r+24}l1.8 5.2 5.2 1.8 -5.2 1.8 -1.8 5.2 -1.8 -5.2 -5.2 -1.8 5.2 -1.8Z" fill="${light}" opacity="0"/>
          <path d="M59 -126q7 -10 8 -19q-9 4 -16 12l1 6Z" fill="#e7bc72" fill-opacity=".45" stroke="#aa8a60" stroke-width=".9"/>
        </g>
        <g class="wg-dots" fill="#846144" stroke="#fffae7" stroke-width=".75">
          ${dots.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="1.95"/>`).join('')}
        </g>
      </g>`;
    }).join('')}
    <circle cx="500" cy="265" r="23" fill="#faf0ca" stroke="#86694f" stroke-width="2"/>
    <circle class="wg-heart" cx="500" cy="265" r="17" fill="#ffc96c" opacity=".14"/>
    <path d="M500 251Q503 261 514 265Q503 269 500 279Q497 269 486 265Q497 261 500 251Z" fill="#fff0a9" stroke="#ab8153" stroke-width="1.2"/>
    </g>
    <g class="wg-start"><circle r="9" fill="#fff6d4" fill-opacity=".82" stroke="#926339" stroke-width="1.3"/>
      <circle r="3.4" fill="#a86b37"/></g>
    <circle class="wg-contact" r="6" fill="#fff6db" stroke="#89582f" stroke-width="1.75" opacity="0"/>
  </g>`);
  const start = root.querySelector('.wg-start'), contact = root.querySelector('.wg-contact');
  const heart = root.querySelector('.wg-heart'), rays = root.querySelector('.wg-rays');
  Array.from(root.querySelectorAll('.wg-petal')).forEach((el, i) => {
    Object.assign(petals[i], {fill: el.querySelector('.wg-color'), seam: el.querySelector('.wg-seam'),
      shine: el.querySelector('.wg-shine'), marks: el.querySelector('.wg-dots').children});
  });
  let done = 0, held = false, pen = null, chosen = null, last = null, guided = false;
  function suggest() {
    const next = petals.find(petal => !petal.done);
    start.setAttribute('opacity', next ? 1 : 0);
    if (next) start.setAttribute('transform', `translate(${next.tip.x} ${next.tip.y})`);
  }
  suggest();
  function near(p, petal) {
    let hit = null, min = tolerance*tolerance;
    for (let i = 1; i < petal.points.length; i++) {
      const a = petal.points[i-1], b = petal.points[i], dx = b.x-a.x, dy = b.y-a.y;
      const t = Math.max(0, Math.min(1, ((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy)));
      const x = a.x+t*dx, y = a.y+t*dy, dist = (p.x-x)**2+(p.y-y)**2;
      if (dist < min) { min = dist; hit = {x, y, dist, s: a.s+t*(b.s-a.s)}; }
    }
    return hit;
  }
  function lightDot(petal, i) {
    if (petal.inked[i]) return;
    petal.inked[i] = 1;
    petal.covered++;
    petal.marks[i].setAttribute('fill', petal.light);
    petal.marks[i].setAttribute('stroke', '#fff8dd');
    petal.marks[i].setAttribute('r', '2.25');
  }
  function finish(petal) {
    petal.done = true;
    petal.fill.setAttribute('opacity', '.92');
    petal.seam.setAttribute('stroke-opacity', '1');
    petal.shine.setAttribute('opacity', '.9');
    // Once enough distinct edge is traced, snap the remaining tiny gaps shut.
    for (let i = 0; i < petal.inked.length; i++) lightDot(petal, i);
    done++;
    chosen = last = null;
    contact.setAttribute('opacity', '0');
    if (done === petals.length) {
      rays.setAttribute('opacity', '1');
      heart.setAttribute('opacity', '1');
      held = false;
    }
    suggest();
    ui.step(petal.center.x, petal.center.y, {frequency: petal.frequency});
  }
  function sample(p, hop) {
    let hit = null;
    if (chosen) hit = near(p, chosen);
    else {
      for (const petal of petals) {
        if (petal.done) continue;
        const candidate = near(p, petal);
        if (candidate && (!hit || candidate.dist < hit.dist)) { hit = candidate; chosen = petal; }
      }
      if (hit && !guided) {
        guided = true;
        ui.hint('按住沿边缘描，松手也会保留进度');
      }
    }
    if (!hit) {
      last = null; // No credit for crossing the middle or leaving the edge.
      contact.setAttribute('opacity', '0');
      return;
    }
    contact.setAttribute('cx', hit.x);
    contact.setAttribute('cy', hit.y);
    contact.setAttribute('opacity', '1');
    const previous = last;
    last = hit.s;
    if (previous === null || !hop) return;
    const {length, spacing, inked} = chosen;
    let delta = hit.s-previous;
    if (delta > length/2) delta -= length;
    else if (delta < -length/2) delta += length;
    if (Math.abs(delta) > 5+2.8*hop) return; // Reject a jump to the opposite edge.
    const a = Math.min(previous, previous+delta), b = Math.max(previous, previous+delta);
    const before = chosen.covered;
    for (let i = Math.ceil(a/spacing-.5); (i+.5)*spacing <= b; i++) {
      lightDot(chosen, (i+inked.length)%inked.length);
    }
    if (chosen.covered === before) return;
    const progress = Math.min(1, chosen.covered/Math.ceil(inked.length*.86));
    chosen.fill.setAttribute('opacity', (.92*progress).toFixed(3));
    heart.setAttribute('opacity', (.14+.86*(done+progress)/petals.length).toFixed(3));
    if (progress === 1) finish(chosen);
  }
  function cancel() {
    held = false;
    pen = chosen = last = null;
    contact.setAttribute('opacity', '0');
  }
  function move(p) {
    if (!held) return;
    if (!ui.active()) { cancel(); return; }
    const from = pen, dx = p.x-from.x, dy = p.y-from.y, distance = Math.hypot(dx, dy);
    pen = p;
    if (!distance) return;
    // Subdivide sparse/coalesced pointer events, but don't connect teleports.
    if (distance > 140) { last = null; sample(p, 0); return; }
    const n = Math.ceil(distance/5);
    for (let i = 1; i <= n && held && ui.active(); i++) {
      sample({x: from.x+dx*i/n, y: from.y+dy*i/n}, distance/n);
    }
  }
  return {
    total: petals.length,
    down(p) {
      if (!ui.active() || done === petals.length || p.x < 325 || p.x > 675 || p.y < 88 || p.y > 443) return false;
      cancel(); held = true; pen = p; sample(p, 0);
      return true;
    },
    move,
    up(p) { if (p) move(p); cancel(); },
    cancel
  };
}

// Workshop Chime — stable ID 45, display 40. Backdrop: no painted chime in (250,80)–(750,440).
// Initial hint: 照着亮起的顺序轻点风铃，不用赶时间
function workshopChime(ui) {
  const tubes = [
    [340, 200, 367, 261.63, '#c48b49', '#f4d292'], [420, 203, 350, 293.66, '#c88959', '#f8d39d'],
    [500, 206, 333, 329.63, '#b47a48', '#efc582'], [580, 203, 315, 392, '#d5a05f', '#ffe1a4'],
    [660, 200, 299, 440, '#bf815b', '#f8cfa4']
  ].map(([x, y, bottom, frequency, bronze, shine]) => ({x, y, bottom, frequency, bronze, shine}));
  const phrases = [[1,3,0], [2,4,3,1], [0,2,4,1,3]];
  const total = phrases.reduce((n, phrase) => n+phrase.length, 0);
  const onTrack = '金圈标出下一铃，点回放箭头可重看音序';
  const tryAgain = '没关系，进度还在。试试有金圈的风铃';
  const root = ui.add(`<g class="wc-instrument" aria-hidden="true">
    <g class="wc-finale" opacity="0" fill="#fff0b0">
      <ellipse cx="500" cy="258" rx="213" ry="142" fill="#fbd48e" opacity=".07"/>
      <ellipse cx="500" cy="258" rx="180" ry="125" fill="#ffd99a" opacity=".075"/>
      ${[[291,166,-12],[705,166,11],[305,318,-12],[707,292,15],[387,379,11],[606,365,-9]].map(([x,y,a]) =>
        `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cx="-2" cy="12" rx="6" ry="4" transform="rotate(-15 -2 12)"/>
          <path d="M3 11V-8Q6 -5 12 -3" fill="none" stroke="#fff0b0" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="-12" cy="-6" r="1.65"/></g>`).join('')}
    </g>
    <path d="M500 95L356 131M500 95L644 131" fill="none" stroke="#44313e" stroke-width="3.8"/>
    <path d="M500 94L356 130M500 94L644 130" fill="none" stroke="#c7aa80" stroke-width="1.7"/>
    <path d="M500 93v39" fill="none" stroke="#f5cf93" stroke-opacity=".55" stroke-width="1.8"/>
    <ellipse cx="500" cy="89" rx="8" ry="7" fill="#4a3544" stroke="#d5a56c" stroke-width="3"/>
    <path d="M500 51v32" stroke="#674b56" stroke-width="4" stroke-linecap="round"/>
    <path d="M499 51v30" stroke="#f7d3a0" stroke-width="1.7" stroke-linecap="round"/>
    <g class="wc-sail" style="transform-box:view-box;transform-origin:539px 143px">
      <path d="M539 144v176" fill="none" stroke="#58404d" stroke-width="2.6"/>
      <path d="M539 145v175" fill="none" stroke="#d9ac73" stroke-width="1"/>
      <path d="M539 320v24" stroke="#dda977" stroke-width="1.8"/>
      <ellipse cx="539" cy="316" rx="12.5" ry="7.5" fill="#713f36" stroke="#e4ae69" stroke-width="2"/>
      <path d="M529 315q10 -6 20 0" fill="none" stroke="#f5cc88" stroke-opacity=".8" stroke-width="1.4"/>
      <path d="M539 341c-21 13 -24 39 0 53c24 -14 21 -40 0 -53Z" fill="#a9b4ce" stroke="#493c55" stroke-width="2"/>
      <path d="M539 345c-10 12 -12 29 0 45c12 -16 10 -33 0 -45Z" fill="#e8dceb" opacity=".83"/>
      <path d="M539 354q-11 10 0 15q11 -5 0 -15ZM539 369v10M529 373l10 6 10 -6" fill="none" stroke="#806c98" stroke-width="1.4"/>
      <circle cx="539" cy="346" r="2.1" fill="#594a66"/>
      <path d="M528 357q-5 10 -2 18" fill="none" stroke="#fff4e8" stroke-opacity=".68" stroke-width="1.8" stroke-linecap="round"/>
    </g>
    ${tubes.map(({x,y,bottom,bronze,shine}, i) => `<g class="wc-tube" transform="translate(${x} 0)">
      <rect class="wc-target" x="-27" y="${y-47}" width="54" height="${bottom-y+59}" rx="27" fill="#ffd584" fill-opacity=".19" stroke="#ffe7ab" stroke-opacity=".96" stroke-width="2.5" opacity="0"/>
      <rect class="wc-echo" x="-32" y="${y-52}" width="64" height="${bottom-y+69}" rx="32" fill="#c7e8ff" fill-opacity=".16" stroke="#d6ecff" stroke-width="2" stroke-dasharray="3 5" opacity="0"/>
      <ellipse class="wc-miss" cy="${y-24}" rx="21" ry="18" fill="#c4add8" fill-opacity=".35" stroke="#e9dcf5" stroke-width="1.8" opacity="0"/>
      <g class="wc-swing" style="transform-box:view-box;transform-origin:0px 143px">
        <path d="M0 143v${y-143}" fill="none" stroke="#482f43" stroke-width="3"/>
        <path d="M0 143v${y-143}" fill="none" stroke="#e2bc8c" stroke-width="1.3"/>
        <path d="M-19 ${y}Q0 ${y-7} 19 ${y}V${bottom}Q0 ${bottom+10} -19 ${bottom}Z" fill="${bronze}" stroke="#503443" stroke-width="2"/>
        <path d="M-14 ${y+1}V${bottom-1}Q-10 ${bottom+1} -6 ${bottom+1}V${y-1}Z" fill="${shine}"/>
        <path d="M-10 ${y+10}V${bottom-13}" fill="none" stroke="#ffedd0" stroke-width="1.9" stroke-linecap="round" opacity=".74"/>
        <path d="M12 ${y-1}V${bottom+1}l6 -2V${y+1}Z" fill="#6c4142" opacity=".48"/>
        <ellipse cy="${y}" rx="19" ry="5.5" fill="${shine}" stroke="#714d48" stroke-width="1.3"/>
        <ellipse cy="${y}" rx="6.4" ry="2.3" fill="#5e4041"/>
        <path d="M0 ${y-8}v9" fill="none" stroke="#e9c78e" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M-18 ${y+13}Q0 ${y+20} 18 ${y+13}M-18 ${y+17}Q0 ${y+24} 18 ${y+17}M-18 ${bottom-14}Q0 ${bottom-7} 18 ${bottom-14}" fill="none" stroke="#745043" stroke-opacity=".62" stroke-width="1.3"/>
        <path d="M0 ${y+37}l4 5 -4 5 -4 -5Z" fill="${shine}" stroke="#83564e" stroke-width="1"/>
        <ellipse cy="${bottom}" rx="18" ry="5.6" fill="#6c4846" stroke="${shine}" stroke-width="1.9"/>
        <ellipse cy="${bottom}" rx="12.5" ry="2.9" fill="#403143"/>
        <circle cy="${y-24}" r="12.2" fill="#3c344f" stroke="${shine}" stroke-width="1.6"/>
        <text y="${y-19}" text-anchor="middle" fill="#fff0d4" font-family="sans-serif" font-size="15" font-weight="700">${i+1}</text>
      </g>
    </g>`).join('')}
    <path d="M301 135Q500 103 699 135L699 143Q500 176 301 143Z" fill="#543847" stroke="#382c3b" stroke-width="2.4"/>
    <path d="M301 135Q500 103 699 135Q500 169 301 135Z" fill="#a57255" stroke="#d3a270" stroke-width="2"/>
    <path d="M316 135Q500 109 684 135Q500 158 316 135Z" fill="#885546" stroke="#70463f" stroke-width="1.3"/>
    <path d="M331 137Q424 150 487 143M669 137Q576 150 513 143M365 132Q421 123 486 128M635 132Q579 123 514 128" fill="none" stroke="#e7b37e" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>
    <path d="M500 124q-4 7 -14 12q10 0 14 7q4 -7 14 -7q-10 -5 -14 -12Z" fill="#e5b87f" stroke="#6e473f" stroke-width="1.2"/>
    ${tubes.map(({x}) => `<circle cx="${x}" cy="${138+Math.round(10*(1-((x-500)/200)**2))}" r="3.1" fill="#65444b" stroke="#e2b17b" stroke-width="1.1"/>`).join('')}
    <g class="wc-score">
      <rect x="274" y="398" width="452" height="42" rx="21" fill="#2c273f" fill-opacity=".9" stroke="#af91aa" stroke-width="1.2"/>
      <path d="M379 406v26m264 -26v26" fill="none" stroke="#aa90a9" stroke-opacity=".52"/>
      ${[308,331,354].map(x => `<path class="wc-round" d="M${x} 412l7 7 -7 7 -7 -7Z" stroke="#dac5db" stroke-width="1.3"/>`).join('')}
      ${Array.from({length: 5}, (_,i) => `<g class="wc-token" transform="translate(${511+40*(i-2)} 419)">
        <circle r="13.7" stroke-width="1.4"/><circle class="wc-token-echo" r="16.8" fill="none" stroke="#d6ecff" stroke-width="1.8" opacity="0"/>
        <text y="5" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="700"></text>
      </g>`).join('')}
      <g class="wc-replay" transform="translate(687 419)">
        <rect x="-26" y="-14" width="52" height="28" rx="14" fill="#655376" stroke="#cbb6cf" stroke-width="1.2"/>
        <path d="M-7 -5a8 8 0 1 1 -1 9M-8 -10v6h6" fill="none" stroke="#fff1d7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>
  </g>`);
  const rounds = root.querySelectorAll('.wc-round');
  const tokens = Array.from(root.querySelectorAll('.wc-token'), el => ({el,
    disk: el.querySelector('circle'), text: el.querySelector('text'), echo: el.querySelector('.wc-token-echo')}));
  const finale = root.querySelector('.wc-finale'), replay = root.querySelector('.wc-replay');
  const sail = root.querySelector('.wc-sail');
  Array.from(root.querySelectorAll('.wc-tube')).forEach((el, i) => {
    Object.assign(tubes[i], {target: el.querySelector('.wc-target'), echo: el.querySelector('.wc-echo'),
      miss: el.querySelector('.wc-miss'), swing: el.querySelector('.wc-swing')});
  });
  let round = 0, next = 0, echo = -1, wrong = -1, timer = null, finished = false;
  const swings = new Map();
  function sway(el, angle, duration, delay = 0) {
    if (!ui.active() || ui.reducedMotion() || !el.animate) return;
    swings.get(el)?.cancel();
    swings.set(el, el.animate([0, angle, -angle*.65, angle*.34, -angle*.12, 0].map(a => ({
      transform: `rotate(${a}deg)`, easing: 'ease-in-out'
    })), {duration, delay}));
  }
  function draw() {
    const phrase = phrases[round];
    tubes.forEach((tube, i) => {
      tube.target.setAttribute('opacity', finished ? '.57' : +(i === phrase[next]));
      tube.echo.setAttribute('opacity', +(i === phrase[echo]));
      tube.miss.setAttribute('opacity', +(i === wrong));
    });
    rounds.forEach((el, i) => el.setAttribute('fill', finished || i < round ? '#e7bc80' : i === round ? '#fff0b8' : '#534760'));
    tokens.forEach(({el, disk, text, echo: ring}, i) => {
      const number = phrase[i], current = i === next, solved = i < next;
      el.setAttribute('opacity', number === undefined ? 0 : 1);
      el.setAttribute('transform', `translate(${511+40*(i-(phrase.length-1)/2)} 419)`);
      disk.setAttribute('fill', current ? '#ffe6a1' : solved ? '#a37857' : '#52455f');
      disk.setAttribute('stroke', current ? '#ffecc1' : solved ? '#e6b879' : '#a38aa8');
      text.setAttribute('fill', current ? '#463044' : '#fff0dd');
      text.textContent = number === undefined ? '' : String(number+1);
      ring.setAttribute('opacity', +(i === echo));
    });
    replay.setAttribute('opacity', finished ? '.34' : timer !== null || echo >= 0 ? '1' : '.87');
    finale.setAttribute('opacity', finished ? '1' : '0');
  }
  function stopEcho() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    echo = -1;
  }
  function playEcho(delay = 0) {
    stopEcho();
    const phrase = phrases[round];
    const light = i => {
      if (!ui.active() || finished) { stopEcho(); draw(); return; }
      if (i === phrase.length) { stopEcho(); draw(); return; }
      echo = i;
      const tube = tubes[phrase[i]];
      ui.note(tube.frequency, .2);
      sway(tube.swing, i%2 ? -2 : 2, 470);
      draw();
      if (ui.active()) timer = setTimeout(() => { timer = null; light(i+1); }, 600);
    };
    if (!ui.active() || finished) return;
    if (delay) timer = setTimeout(() => { timer = null; light(0); }, delay);
    else light(0);
  }
  draw(); // Fully readable before snapshot; replay is optional, even for the first phrase.
  return {
    total,
    down(p) {
      if (!ui.active() || finished) return false;
      if (p.x >= 654 && p.x <= 725 && p.y >= 395 && p.y <= 442) {
        wrong = -1;
        ui.hint(onTrack);
        playEcho();
        return false;
      }
      const index = tubes.findIndex(tube => Math.abs(p.x-tube.x) <= 36 && p.y >= 150 && p.y <= tube.bottom+19);
      if (index < 0) return false;
      stopEcho();
      const tube = tubes[index];
      if (index !== phrases[round][next]) {
        wrong = index;
        draw();
        ui.hint(tryAgain);
        ui.note(tube.frequency, .09);
        return false;
      }
      wrong = -1;
      next++;
      const advance = next === phrases[round].length && round < phrases.length-1;
      finished = next === phrases[round].length && !advance;
      if (advance) { round++; next = 0; }
      draw();
      if (finished) {
        // Finite, non-scripted settle; the notes and all five halos also read in a static snapshot.
        tubes.forEach(({swing}, i) => sway(swing, (i%2 ? -1 : 1)*(3+i*.42), 2000+i*105, i*32));
        sway(sail, -6, 2500);
      } else {
        sway(tube.swing, index%2 ? -3 : 3, 600);
        ui.hint(onTrack);
      }
      // The host may clone/display the result or cancel inputs inside step().
      ui.step(tube.x, (tube.y+tube.bottom)/2, {frequency: tube.frequency});
      if (advance && ui.active()) playEcho(410);
      return false;
    },
    cancel() {
      stopEcho();
      if (!finished) {
        swings.forEach(animation => animation.cancel());
        swings.clear();
        wrong = -1;
        draw();
      }
    }
  };
}
