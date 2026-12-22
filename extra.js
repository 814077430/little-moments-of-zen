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
}
function showReview(){
 endReview();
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
const washGuidePaths={
 4:[151,108,237,112],5:[153,108,240,103],7:[151,69,236,71],8:[105,93,219,97],
 9:[167,130,239,123],11:[176,115,271,116],12:[120,116,219,118],14:[157,102,239,104],
 15:[141,112,164,138],17:[145,113,234,109],19:[143,113,239,108],20:[191,55,191,141],
 21:[177,166,209,164],23:[169,124,231,122],24:[145,138,218,132],30:[164,71,229,72],
 33:[163,64,228,59],35:[126,91,219,73],37:[204,64,204,139]
};
const repeatGuide=new Set(['sponge','toothbrush','brush','cloth','polish','eraser','grooves']);
for(const labels of Object.values(guideLabels))newTranslation(...labels);
let sceneGuide, residueCue;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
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
 if(seenGuides.has(sceneGuideKey())||document.hidden||window.zenPaused||window.zenWelcome||menu.open||$('hint').classList.contains('done'))return;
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
  kind=point.p.barnacle?'pluck':point.p.dock?'drop':({1:'pimple',2:phase?'knock':'scoop',10:'cutter',26:'key',32:'shears',38:'light'})[level]||targetTools[level];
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
 el.append(label)
}
function polishEffect(x,y,kind){
 const el=showPolishCue('zen-material',x,y,560);
 el.dataset.material=kind
}
function placeHoofMud(){
 const clumps=[[39,36,-32],[37,48,-17],[43,51,57],[41,62,20],[36,60,-49],[43,74,-21],[50,72,75],[55,79,14],[58,64,39],[61,51,25],[59,36,32],[54,55,-29]];
 const shapes=['M6 31L9 19 19 16 24 9 39 12 44 19 52 22 54 35 46 46 33 50 25 45 16 47 8 40Z','M5 34L11 25 11 17 25 11 34 14 42 10 50 20 48 27 55 33 50 44 37 47 28 52 19 46 10 46Z','M5 26L13 22 18 12 28 14 37 8 45 16 47 23 54 28 51 41 41 49 29 46 22 51 12 44 9 35Z'];
 return clumps.map(([x,y,angle],i)=>{
   const el=place('mud',x,y,`<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M1 37L3 24 15 13 34 7 49 13 59 25 56 42 46 53 23 56 7 49Z" fill="#704324" opacity=".45"/><path d="${shapes[i%3]}" fill="${['#785033','#89603c','#6e492d'][i%3]}" stroke="#533624" stroke-width="2.2" stroke-linejoin="round"/><path d="M16 25L20 21 27 21M34 34L30 29 33 22M30 29L24 32 23 39M34 34L42 35 46 31M34 34L32 43" fill="none" stroke="#4e3121" stroke-width="1.7" stroke-linecap="round" opacity=".68"/><path d="M12 29L16 21 20 20M35 16L42 19 44 24M39 43L45 40" fill="none" stroke="#c3966b" stroke-width="2.2" stroke-linecap="round" opacity=".76"/><path d="M15 34h1m6-14h1m15 7h1m4 11h1m-17 4h1m-13-1h1m31-21h1" stroke="#d1ae82" stroke-width="1.5" stroke-linecap="round" opacity=".65"/></svg>`);
   el.style.setProperty('--mud-angle',angle+'deg');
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
function animateBarnacle(p){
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
 if(kind==='light')pop([523,587,659,784][(score-1)%4]);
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
 spray:[1700,.7,.031],sponge:[650,1,.025],clippers:[420,1.8,.019],toothbrush:[2350,1.2,.018],
 brush:[1350,1.4,.023],squeegee:[820,1.6,.019],cloth:[490,.9,.024],polish:[1900,1.3,.022],
 eraser:[970,.8,.020],tea:[930,1.2,.024],tarnish:[1430,1.55,.025],sand:[2400,1.7,.019]
};
let washVoice,washNoise;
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
 const t=ctx.currentTime,[frequency,q,volume]=washVoices[kind];
 if(washVoice&&(washVoice.context!==ctx||washVoice.kind!==kind||t>=washVoice.until))stopWashAudio(true);
 if(!washVoice){
   if(washNoise?.context!==ctx){
     const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.63),ctx.sampleRate),data=buffer.getChannelData(0);
     for(let i=0;i<data.length;i++)data[i]=(rand()*2-1)*Math.min(1,i/70,(data.length-1-i)/70);
     washNoise={context:ctx,buffer};
   }
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
   source.buffer=washNoise.buffer;source.loop=true;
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
 gain.gain.setTargetAtTime(volume,t,.032);
 gain.gain.setTargetAtTime(0,t+.14,.038);
 washVoice.until=t+.33;source.stop(washVoice.until);
}
function playFinish(kind){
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
 const color=({water:'#74eaff',wool:'#fff4d8',polish:'#ffda78',foam:'#e5ffff',dry:'#ffe4bb',cut:'#ffa3cd',sludge:'#ad865a',chalk:'#fff5df',sand:'#e9c485',tea:'#dfae78',tarnish:'#ffe4a0',leaf:'#ffc281'})[kind]||'#fff9b0';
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
newTranslation('从上往下刮去污水','Pull the squeegee down to remove dirty water','Сгоните грязную воду скребком сверху вниз');
newTranslation('用刷子刷去玻璃上的藻斑','Brush the algae off the aquarium glass','Удалите водоросли со стекла щёткой');
const washes={
 4:[['water','冲掉车身泥浆','spray'],['lather','用海绵搓洗','sponge'],['foam','用清水冲掉泡沫','spray']],
 5:[['wool','移动推剪，剪下羊毛','clippers']],
 7:[['polish','来回刷掉牙垢','toothbrush'],['foam','轻刷牙齿，清除泡沫','toothbrush']],
 8:[['polish','刷掉地毯上的污渍','brush'],['sludge','从上往下刮去污水','squeegee']],
 9:[['water','冲掉小猫身上的泥巴','spray'],['lather','用海绵搓洗','sponge'],['foam','用清水冲掉泡沫','spray'],['dry','用毛巾擦干水珠','cloth']],
 11:[['polish','沿剑身打磨锈迹','polish'],['dry','擦亮剑身','cloth']],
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
 return Math.hypot(dx,dy)>.5&&(level!==11||Math.abs(dx)>=Math.abs(dy)*.65);
}
const outlines={
 4:'M64 145 Q61 98 130 95 L173 51 Q195 38 275 49 L328 101 Q352 109 348 148 L333 152 Q302 96 253 153 L157 154 Q120 96 83 150 Z',
 5:'M124 73 Q151 85 195 73 Q286 49 292 114 Q296 173 190 162 Q114 167 124 73',
 8:'M51 23H348V184H51Z',
 9:'M149 89 Q183 120 242 92 L264 147 Q260 184 159 177 Q126 160 149 89 M143 80L169 84L174 98L147 94Z M230 85L256 76L248 94L232 100Z',
 11:'M157 107L332 106L369 118L332 130L158 132Z',
 12:'M68 48H333V177H68Z',
 14:'M119 103C119 4 304 4 304 103S119 202 119 103',
 21:'M70 144Q60 119 82 109Q118 124 112 155Q94 171 70 144Z M155 159Q176 130 209 147Q223 167 193 183Q159 184 155 159Z M267 152Q269 123 309 122Q334 140 319 166Q294 180 267 152Z'
};
Object.assign(outlines,newMasks);
function maskPath(){
 if(level!==7)return new Path2D(outlines[level]);
 const path=new Path2D();
 for(const [x,y,w,h] of [[76,63,12,13],[96,65,12,16],[127,66,15,17],[171,70,22,19],[227,70,22,19],[271,66,15,17],[302,64,11,15],[327,61,9,12],[118,146,11,10],[140,155,14,13],[180,161,17,14],[220,161,17,14],[256,155,13,11],[280,147,10,8]]){
   path.moveTo(x+w,y);
   path.ellipse(x,y,w,h,0,0,Math.PI*2)
 }
 return path
}
function paintMaterial(c,kind){
 if(['tea','tarnish','chalk','sand'].includes(kind)){paintSceneMaterial(c,kind);return}
 const foam=kind==='foam'||kind==='lather'||kind==='rinse',wool=kind==='wool',wet=kind==='dry';
 const palette=foam?['#97d8ee','#ffffff','#c6efff']:wool?['#f0caa0','#fffef1','#ffedcd']:wet?['#91dff844','#eeffff','#8cd6ef']:[12,14,21].includes(level)&&kind==='water'?['#467c42','#a1b94d','#38683c']:level===7?['#e9b550','#fff19b','#dd9334']:['#965731','#da9652','#754531'];
 c.save();
 c.clip(maskPath());
 c.globalAlpha=wet?.52:kind==='sludge'?.63:kind==='lather'?.28:kind==='rinse'?.74:.94;
 c.fillStyle=palette[0];
 c.fillRect(0,0,400,225);
 for(let i=0;i<(wet?310:1150);i++){
   const x=rand()*400,y=rand()*225,r=wet?2+rand()*4:wool?9+rand()*9:2+rand()*11;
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
     tea:[[[150,68,20],[171,78,20],[202,79,24],[235,75,21],[251,64,14]],'#ae663bdb','#dc9a4d00','#aa6a44'],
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
// 每关的收尾线条贴合原画；固定 ID 与显示顺序分离。
const sceneCareArt={
 2:['#fff2c1','M151 141q16 35 42 47m52-44q-11 23-28 35','M172 171l4 2m56-4l4-4'],
 3:['#fff2cf','M24 173q69-18 112-15m126-1q52 3 103 18','M54 147l9-2m265-2l10 2'],
 5:['#fff0da','M180 105q21-8 45-7m-65 17q6-3 14-5','M177 128q9-3 17-1m10-7q11-2 19-1'],
 6:['#e3fffa','M113 73h132M114 126h131','M125 179h29m63 0h29'],
 7:['#f7ffff','M89 62q21-9 46-13m71-7q24 1 41 5m25 7 16 6','M113 150q21 5 45 8m110-5 19-5'],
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
 38:['#ffe5a0','M58 26Q90 174 200 174T331 27','M132 171q68 19 137-1'],
 39:['#fff3dd','M81 55q18-9 40-10m152 0q25 3 42 15','M100 180q16 4 34 3m140-2 26-6']
};
const animalBrows={
 5:['#845844',[[97,48,104,41,111,46]]],
 9:['#9e6535',[[165,58,173,53,182,49],[214,49,224,51,231,56]]],
 14:['#688241',[[66,89,73,84,81,86]]],
 16:['#925733',[[165,58,173,54,182,50],[214,49,220,54,227,57]]],
 23:['#a87526',[[170,53,178,50,187,46],[218,46,225,49,232,53]]]
};
const careCheeks={
 5:[[76,77,7,4]],
 9:[[159,87,9,4],[238,86,9,4]],
 14:[[88,115,8,4]],
 16:[[159,88,9,4],[238,88,9,4]],
 23:[[170,85,10,4],[232,85,10,4]]
};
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
 const layer=sceneOverlay('scene-care',`<svg viewBox="0 0 400 225" preserveAspectRatio="none" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${light}<path class="care-progress" pathLength="1" d="${progress}"/><path class="care-finish" pathLength="1" d="${finish}"/>${blush}${mood}</svg>`);
 stage.prepend(layer);advanceSceneCare(0);
}
function advanceSceneCare(value){
 const layer=stage.querySelector('.scene-care');if(!layer)return;
 const progress=Math.max(Number(layer.dataset.progress)||0,Math.min(1,value));
 if(Number(layer.dataset.progress)===progress)return;
 layer.dataset.progress=progress;layer.style.setProperty('--care-progress',progress);
 const animal=animalBrows[level];if(!animal)return;
 const brows=layer.querySelectorAll('.care-brows path');
 const paint=value=>{
   layer.dataset.browProgress=value;
   const ease=value*value*(3-2*value);
   animal[1].forEach(([x,y,cx,cy,endX,endY],i)=>{
     const mid=(y+endY)/2;
     brows[i].setAttribute('d',`M${x} ${y+(mid-y)*ease}Q${cx} ${cy+(mid-3-cy)*ease} ${endX} ${endY+(mid-endY)*ease}`)
   });
 };
 stopSceneBrows();
 if(!progress||reduceMotion.matches){paint(progress);return}
 const from=Number(layer.dataset.browProgress)||0,start=performance.now();
 const tick=now=>{
   const t=Math.max(0,Math.min(1,(now-start)/180));
   paint(from+(progress-from)*(1-(1-t)**2));
   sceneBrowsFrame=t<1?requestAnimationFrame(tick):undefined;
 };
 sceneBrowsFrame=requestAnimationFrame(tick);
}
function showSceneFinish(){
 if(!level)whaleScene.classList.add('whale-relieved');
 advanceSceneCare(1);stage.querySelector('.scene-care')?.classList.add('care-done');
 if(level===2)stage.querySelector('.iron').classList.add('hoof-finished');
 if(level===4)stage.querySelector('.car-glaze')?.classList.add('car-finished');
 if(stage.dataset.sortStyle)stage.querySelector('.sort-tray')?.classList.add('gift-empty');
 if(stage.dataset.sortStyle==='bento'){
   sceneOverlay('bento-finish','<svg viewBox="0 0 400 225" preserveAspectRatio="none"><path class="bento-rim" d="M58 132Q60 173 98 179Q192 191 295 168Q310 164 318 155" fill="none" stroke="#fff1bc" stroke-width="2.5" stroke-linecap="round"/><g class="bento-sprig" transform="translate(35 66) rotate(-23)"><path d="M-1 12Q1 3 12-5" fill="none" stroke="#397b62" stroke-width="1.5"/><path d="M4 4Q-5 2-5-6Q5-5 4 4M5 3Q12-5 17-2Q13 5 5 3" fill="#86bd78" stroke="#397b62" stroke-width=".75"/><circle cx="0" cy="1" r="2.3" fill="#fff1cb"/></g></svg>');
 }
 if(stage.dataset.sortStyle!=='macarons')return;
 sceneOverlay('package-ribbon','<svg viewBox="0 0 400 225" preserveAspectRatio="none"><path class="ribbon-left" d="M91 188Q173 201 249 170L254 175Q169 209 89 195Z"/><path class="ribbon-right" d="M248 171Q310 151 349 125L350 131Q304 161 251 178Z"/><g class="ribbon-bow"><path d="M247 174Q219 156 220 169Q221 180 247 175Q264 151 271 157Q275 170 247 175Z"/><path d="M245 174Q240 187 224 194L235 195 235 201Q249 190 249 176Q252 187 265 189L261 182 269 182Q256 176 251 173Z"/><ellipse cx="248" cy="174" rx="4.6" ry="3.8"/></g></svg>');
}
function beginWash(index=0){
 if(level===4&&index===0){
   sceneOverlay('car-glaze','<svg viewBox="0 0 400 225" preserveAspectRatio="none" fill="none" stroke-linecap="round"><path class="car-reflections" d="M81 110Q118 94 153 98M162 109Q217 101 253 106M266 106Q303 100 323 114M159 61Q218 42 267 51M174 153Q210 160 254 152" stroke="#fff3db" stroke-width="2.4"/><path class="car-finish-line" d="M166 117Q213 113 247 117M178 162Q209 169 252 160" stroke="#ffe7d5" stroke-width="1.5"/></svg>');
 }
 const canvas=document.createElement('canvas');
 canvas.className='surface';
 canvas.width=800;canvas.height=450;
 stage.append(canvas);
 const c=canvas.getContext('2d');
 c.scale(2,2);
 const [kind,msg,tool]=washes[level][index];
 paintMaterial(c,kind);
 const pixels=washPixels(c),initial=washAlpha(pixels);
 const detail=washDetails[kind]&&(kind!=='rinse'||level===30)?kind:null;
 const now=performance.now();
 surface={canvas,c,kind,tool,index,initial,detail,pixels,detailPixels:detail?pixels:null,stamp:-Infinity,lastRead:now,timer:null,contact:null,coaching:{alpha:initial,stalled:0,distance:0,wrong:0,last:now,nextHint:0}};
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
 hideSceneCues();canvas.remove();surface=null;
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
 place('sort-tray',50,83).setAttribute('aria-hidden','true')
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
 sortTray(theme);
 left=order.map((k,i)=>{
   const [art,label]=items[k],[x,y]=seats[k];
   const bin=place('sort-slot',x,y,sortSVG(art));
   bin.setAttribute('aria-hidden','true');
   return sortPiece(art,label,18+i*12.8,bin,[x,y])
 })
}
function tidyRoom(){
 sortTray('room');
 const labels=['玩具','书本','衣物'],centers=[29,50,71];
 const bins=labels.map((label,i)=>{
   const bin=place('sort-slot sort-bin',centers[i],57,'<span>'+label+'</span>');
   bin.style.setProperty('--bin',['#e79984','#87bdd4','#86c7aa'][i]);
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
 sortSlots(fridge?'fridge':'case',items,fridge?[35,46,57]:[29,50,71],fridge?[29,52]:[38,63],[2,4,0,5,1,3])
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
 const points=pruning?[[39,22],[48,17],[56,23],[61,31],[31,43],[39,44],[59,45],[69,48]]:[[20,31],[24,50],[32,66],[43,75],[55,75],[67,67],[76,49],[80,30]];
 const leaf=sortPaint('M23 76Q16 31 78 20Q79 58 44 75L33 80Z','#d9855f','#92593b')+'<path d="M24 83 67 29M33 70l-1-16m10 7 15-3m-8-7 1-12" stroke="#ffe1a2"/>';
 const star='<path d="M50 2v16" stroke="#e9c68b" stroke-width="3"/><path class="twilight-star" d="M50 15 61 36 85 40 68 57 72 81 50 70 28 81 32 57 15 40 39 36Z"/>';
 left=points.map(([x,y],i)=>{
   const el=place(pruning?'dry-sprig':'star-light',x,y,sortSVG(pruning?leaf:star));
   if(pruning)el.style.rotate=(-21+i%4*16)+'deg';
   else el.style.setProperty('--star-delay',i*58+'ms');
   return {el,stays:!pruning,tool:pruning?'shears':null}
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
  const frames=p.tool==='hammer'?[{rotate:'-26deg',transform:'translateY(-12px)'},{rotate:'8deg',transform:'none',offset:.52},{opacity:0,rotate:'0deg'}]:
   p.tool==='shovel'?[{transform:'translate(-8px,9px)',rotate:'18deg'},{transform:'none',rotate:'0deg',offset:.34},{transform:'translate(11px,-16px)',rotate:'-18deg',opacity:0}]:
   [{opacity:0,rotate:'16deg'},{opacity:1,rotate:'-9deg',offset:.28},{opacity:0,rotate:'-14deg'}];
  tool.animate(frames,{duration:230,easing:'ease-out'}).onfinish=()=>tool.remove();
 }
 hit(p,x,y)
}
function setupExtra(n){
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
// The welcome page starts play on a trusted user gesture.
