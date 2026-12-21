let surface=null, previous, timer, releaseTimer, audioTime=0;
function remember(){
 previous=level?document.createElement('div'):$('targets').cloneNode(true);
 if(!level){previous.removeAttribute('id');return}
 previous.className='before';
 for(const child of stage.children){
   const copy=child.cloneNode(true);
   if(child.tagName==='CANVAS')copy.getContext('2d').drawImage(child,0,0);
   previous.append(copy)
 }
}
function showReview(){
 endReview();
 if(level){stage.append(previous);stage.classList.add('review')}
 else $('scene').append(previous);
 $('compare').textContent='开局画面'
}
function endReview(){
 clearTimeout(timer);
 clearTimeout(releaseTimer);
 previous?.remove();
 stage.classList.remove('review');
 $('compare').textContent='按住看之前'
}
function autoReview(){
 timer=setTimeout(()=>{
   showReview();
   previous.animate([{opacity:0},{opacity:1}],{duration:220});
   releaseTimer=setTimeout(endReview,950)
 },900)
}
$('compare').onpointerdown=e=>{
 e.currentTarget.setPointerCapture(e.pointerId);
 showReview()
};
$('compare').onlostpointercapture=endReview;
$('compare').onkeydown=e=>{if(e.key===' ')showReview()};
$('compare').onkeyup=endReview;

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
 filter.frequency.value=({water:2600,wool:410,polish:1450,dry:620,foam:970,click:3800,cut:5300})[kind]||1900;
 filter.Q.value=kind==='wool'?3:.75;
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
 gain.gain.linearRampToValueAtTime(kind==='wool'?.24:.105,t+.012);
 gain.gain.exponentialRampToValueAtTime(.001,t+(kind==='click'?.05:.16));
 sound.start()
 });
}
function particle(x,y,kind){
 const el=document.createElement('span');
 el.className='fx';
 const size=kind==='wool'?13+rand()*15:4+rand()*8;
 const color=({water:'#74eaff',wool:'#fff4d8',polish:'#ffda78',foam:'#e5ffff',dry:'#ffe4bb',cut:'#ffa3cd',sludge:'#ad865a'})[kind]||'#fff9b0';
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
function feedback(x,y){
 const kind=[3,6,13,...newSortLevels,...newTapLevels].includes(level)?'click':level===2&&phase?'polish':level===1?'foam':level===12?'water':'cut';
 texture(kind);
 for(let i=0;i<4;i++)particle(x,y,kind)
}
const washes={
 4:[['water','冲掉车身泥浆'],['foam','滑动海绵，擦净泡沫']],
 5:[['wool','移动推剪，剪下羊毛']],
 7:[['polish','来回刷掉牙垢'],['foam','轻刷牙齿，清除泡沫']],
 8:[['polish','刷掉地毯上的污渍'],['sludge','移动刮板，刮去污水']],
 9:[['water','冲掉小猫身上的泥巴'],['foam','洗掉泡泡'],['dry','用毛巾擦干水珠']],
 11:[['polish','沿剑身打磨锈迹'],['dry','擦亮剑身']],
 12:[['water','刷洗池底的青苔']],
 14:[['water','刷掉龟壳上的青苔']]
};
Object.assign(washes,newWash);
const outlines={
 4:'M64 145 Q61 98 130 95 L173 51 Q195 38 275 49 L328 101 Q352 109 348 148 L333 152 Q302 96 253 153 L157 154 Q120 96 83 150 Z',
 5:'M124 73 Q151 85 195 73 Q286 49 292 114 Q296 173 190 162 Q114 167 124 73',
 8:'M51 23H348V184H51Z',
 9:'M149 89 Q183 120 242 92 L264 147 Q260 184 159 177 Q126 160 149 89 M143 80L169 84L174 98L147 94Z M230 85L256 76L248 94L232 100Z',
 11:'M157 107L332 106L369 118L332 130L158 132Z',
 12:'M68 48H333V177H68Z',
 14:'M119 103C119 4 304 4 304 103S119 202 119 103'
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
 const foam=kind==='foam',wool=kind==='wool',wet=kind==='dry';
 const palette=foam?['#97d8ee','#ffffff','#c6efff']:wool?['#f0caa0','#fffef1','#ffedcd']:wet?['#91dff844','#eeffff','#8cd6ef']:[12,14].includes(level)?['#467c42','#a1b94d','#38683c']:level===7?['#e9b550','#fff19b','#dd9334']:['#965731','#da9652','#754531'];
 c.save();
 c.clip(maskPath());
 c.globalAlpha=wet?.52:kind==='sludge'?.63:.94;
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
const sampleCanvas=document.createElement('canvas');
sampleCanvas.width=200;
sampleCanvas.height=112;
const sample=sampleCanvas.getContext('2d',{willReadFrequently:true});
sample.globalCompositeOperation='copy';
function remaining(c){
 sample.drawImage(c.canvas,0,0,200,112);
 const pixels=sample.getImageData(0,0,200,112).data;
 let sum=0;
 for(let i=3;i<pixels.length;i+=4)sum+=pixels[i];
 return sum
}
function beginWash(index=0){
 const canvas=document.createElement('canvas');
 canvas.className='surface';
 canvas.width=800;canvas.height=450;
 stage.append(canvas);
 const c=canvas.getContext('2d',{willReadFrequently:true});
 c.scale(2,2);
 const [kind,msg]=washes[level][index];
 paintMaterial(c,kind);
 surface={canvas,c,kind,index,initial:remaining(c),stamp:0};
 $('msg').textContent=msg;
 $('total').textContent='%';
 updateWash(0)
}
function updateWash(fraction){
 const progress=Math.floor(100*(surface.index+fraction)/washes[level].length);
 $('num').textContent=progress;
 $('bar').style.width=progress+'%'
}
function wash(a,b){
 const {canvas,c,kind,index,initial}=surface;
 const r=canvas.getBoundingClientRect();
 const local=p=>[(p.x-r.left)*400/r.width,(p.y-r.top)*225/r.height];
 const [x,y]=local(b);
 if(x<0||x>400||y<0||y>225)return;
 const brush=$('brush');
 brush.hidden=false;brush.className=kind;
 brush.style.left=b.x+'px';brush.style.top=b.y+'px';
 c.globalCompositeOperation='destination-out';
 c.lineWidth=Math.max(32,Math.min(49,17500/r.width));
 c.lineCap='round';
 c.beginPath();c.moveTo(...local(a));c.lineTo(x+.01,y);c.stroke();
 const now=performance.now();
 if(now-surface.stamp>35){
   texture(kind);
   for(let i=0;i<3;i++)particle(b.x,b.y,kind);
   surface.stamp=now
 }
 const fraction=Math.min(1,(1-remaining(c)/initial)/.93);
 updateWash(fraction);
 if(fraction<1)return;
 canvas.remove();surface=null;
 pop(880);
 if(index+1<washes[level].length){
   beginWash(index+1);
   last=null
 }else complete()
}
function packItems(){
 const fridge=level===6;
 const labels=fridge?['牛奶','果汁','苹果','鸡蛋','西瓜','胡萝卜']:['相机','帽子','衣服','书本','眼镜','拖鞋'];
 const pieces=fridge?[
  '<path fill="#fff" d="M29 13H70L80 30V90H21V30Z"/><path fill="#73c9ff" d="M21 30H80V44H21ZM21 72H80V90H21Z"/><circle cx="50" cy="57" r="10" fill="#85daff"/>',
  '<path fill="#ffaf34" d="M37 17H63V31Q78 39 78 50V88H22V50Q22 39 37 31Z"/><rect x="34" y="9" width="32" height="13" rx="3" fill="#88cc54"/><path fill="#fff3bf" d="M22 49H78V74H22Z"/>',
  '<path fill="#ef5747" d="M50 30C4 8 0 89 43 87Q50 83 57 87C100 89 96 8 50 30Z"/><path d="M50 30Q47 7 77 12Q70 30 50 30" fill="#8ed955"/>',
  '<path fill="#ffe3b4" d="M50 9C20 9 0 90 50 90S80 9 50 9Z"/>',
  '<path fill="#81cb67" d="M7 28H93C93 106 7 106 7 28Z"/><path fill="#ff6d71" d="M14 28H86C86 91 14 91 14 28Z"/><path d="M34 40v4M50 52v4M66 40v4"/>',
  '<path fill="#ff9336" d="M67 22Q97 30 76 52L18 90Q8 92 15 76L46 32Z"/><path fill="#82ce4e" d="M68 27Q39 0 70 14Q98 -2 84 22Q103 42 78 37Z"/>'
 ]:[
  '<rect x="9" y="27" width="82" height="58" rx="10" fill="#6785b3"/><circle cx="50" cy="56" r="22" fill="#bdf7ff"/><circle cx="50" cy="56" r="13" fill="#245675"/><path d="M22 25V16H40V25"/>',
  '<path fill="#ffd869" d="M20 57Q22 4 62 23Q80 30 80 57Z"/><ellipse cx="50" cy="64" rx="44" ry="14" fill="#f9c55e"/><path d="M23 48H77" stroke="#f47a65" stroke-width="9"/>',
  '<path fill="#ff839d" d="M33 10Q50 31 67 10L96 30L82 53L72 46V90H28V46L17 52L4 29Z"/>',
  '<rect x="19" y="10" width="62" height="80" rx="6" fill="#67cbbb"/><path d="M29 10V90M40 32H70M40 43H61"/>',
  '<path d="M6 35H94M42 45Q50 39 58 45"/><circle cx="25" cy="51" r="19" fill="#627298"/><circle cx="75" cy="51" r="19" fill="#627298"/>',
  '<rect x="12" y="12" width="32" height="76" rx="16" fill="#5bbfe9"/><rect x="56" y="12" width="32" height="76" rx="16" fill="#5bbfe9"/><path d="M13 48L28 30L43 48M57 48L72 30L87 48" stroke="#fff" stroke-width="6"/>'
 ];
 left=[2,4,0,5,1,3].map((type,i)=>{
   const tx=fridge?34+type%3*12:29+type%3*21;
   const ty=fridge?23+Math.floor(type/3)*23:35+Math.floor(type/3)*23;
   const bin=place('dock',tx,ty,labels[type]);
   const x=16+i*13.6,y=fridge?73:82;
   const el=place('cargo',x,y,'<svg viewBox="0 0 100 100" width="96%" stroke="#4d4861" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">'+pieces[type]+'</svg>');
   el.setAttribute('aria-label',labels[type]);
   return {el,bin,x,y,dock:true}
 })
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
     return {el}
   });
   return
 }
 beginWash()
}
function sliceSoap(a,b){
 const bounds=stage.getBoundingClientRect();
 const y=(b.y-bounds.top)/bounds.height*100;
 for(const p of [...left]){
   const r=p.el.getBoundingClientRect();
   if(b.x<r.left||b.x>r.right||y<20||y>92)continue;
   if(y>33&&!p.depth)continue;
   if(y<33)p.depth=1;
   if(b.y<a.y)continue;
   p.depth=Math.max(p.depth,y-23);
   p.el.style.backgroundImage='linear-gradient(to bottom,#fff9 '+Math.min(100,p.depth*2.2)+'%,transparent 0%),linear-gradient(#ff7a98 15%,#ffb847 18% 32%,#ffeb78 35% 48%,#63e4ae 52% 65%,#51c9ff 68% 82%,#b594fa 86%)';
   texture('cut');
   if(p.depth<39)return;
   p.el.classList.add('cut');p.el.style.backgroundImage='';
   left.splice(left.indexOf(p),1);
   score++;$('num').textContent=score;$('bar').style.width=score/total*100+'%';
   pop(400+score*65);
   for(let i=0;i<8;i++)particle(b.x,b.y,'cut');
   if(!left.length)complete();
   return
 }
}
// The welcome page starts play on a trusted user gesture.
