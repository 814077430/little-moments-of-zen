// Run from platforms/wechat with @napi-rs/canvas installed: node tests/scene-smoke.cjs
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), Module=require('node:module');
const {createCanvas,Image}=require('@napi-rs/canvas');
const dir=path.resolve(__dirname,'..');process.chdir(dir);
let canvas=createCanvas(1000,563);canvas.createImage=()=>new Image();
let time=Date.now(),handlers={},saved={};
const realNow=Date.now;let offset=0;Date.now=()=>realNow()+offset;global.performance={now:()=>Date.now()};
global.requestAnimationFrame=()=>0;global.cancelAnimationFrame=()=>{};
global.wx={createCanvas:()=>canvas,createOffscreenCanvas:({width,height})=>createCanvas(width,height),createImage:()=>new Image(),getStorageSync:()=>saved,setStorageSync:(_,s)=>saved=s,getWindowInfo:()=>({windowWidth:1000,windowHeight:563,pixelRatio:1}),loadSubpackage:o=>o.success(),createInnerAudioContext:()=>({play(){},pause(){}}),vibrateShort(){},onTouchStart:f=>handlers.down=f,onTouchMove:f=>handlers.move=f,onTouchEnd:f=>handlers.up=f,onTouchCancel(){},onHide(){},onShow(){}};
const f=path.join(dir,'game.js'),mod=new Module(f,module);mod.filename=f;mod.paths=module.paths;
mod._compile(fs.readFileSync(f,'utf8')+`
module.exports={start,frame,finish,hit,down,up,move,scene,drawTarget,drawTool,binLabel,setLang:v=>lang=v,get:()=>({state,m,targets,wash,workshop,sceneEffects,root,score,total}),setReview:v=>review=v,setFinishedAt:v=>finishedAt=v,
clearWash(){while(wash){wash.ctx.clearRect(0,0,800,450);washStroke({x:0,y:0},{x:m.stage[0]+20,y:m.stage[1]+20},true)}},
completeTargets(){for(const t of [...targets])hit(t,t.x,t.y)},
forceWorkshop(){finish()}};`,f);
const game=mod.exports,levels=require('../levels.js'),SVG=require('../svg.js'),effects=require('../scene-effects.js');
const output=process.env.ZEN_SCREENSHOTS;if(output)fs.mkdirSync(output,{recursive:true});
function screenshot(name){game.frame();if(output)fs.writeFileSync(path.join(output,name+'.png'),canvas.toBuffer('image/png'))}
function rawPixels(){return Buffer.from(canvas.getContext('2d').getImageData(0,0,1000,563).data)}
async function main(){
 const labels=['玩具','书本','衣物'];
 for(const [lang,expected] of [['0',labels],['1',['Toys','Books','Clothes']],['2',['Игрушки','Книги','Одежда']]]){
  game.setLang(Number(lang));assert.deepEqual(labels.map(game.binLabel),expected);
 }
 game.setLang(0);
 // Draw the net over a transparent surface to detect the opaque black fill regression.
 const ctx=canvas.getContext('2d');ctx.clearRect(0,0,1000,563);game.drawTool({tool:'net',x:500,y:280});
 const opening=ctx.getImageData(488,270,20,10).data;
 assert(opening.some((v,i)=>i%4===3&&v<60),'net opening is not transparent');
 assert(!opening.some((v,i)=>i%4===3&&v>220&&opening[i-3]<15&&opening[i-2]<15&&opening[i-1]<15),'net has an opaque black fill');
 console.log('3-language bin labels and transparent net opening OK');

 for(let i=0;i<levels.length;i++){
  let l=levels[i];for(const t of l.targets){assert(t.sprite, 'missing sprite: '+(i+1));assert(fs.existsSync(t.sprite),t.sprite)}
  await game.start(i);assert.equal(game.get().state,'play','load '+(i+1));screenshot('before-'+(i+1));
  if(i>=18&&i<34){
   if(l.mode==='sort'||l.mode==='targets')game.completeTargets();
   if(game.get().wash)game.clearWash();
   assert.equal(game.get().state,'done','completion '+(i+1));
   offset+=1200;screenshot('after-'+(i+1));let after=rawPixels();
   game.setReview(true);screenshot('review-'+(i+1));assert(!after.equals(rawPixels()),'same before and after '+(i+1));game.setReview(false);
  }
  if(i>=34){
   const w=game.get().workshop; assert(w.total>0);assert(game.get().sceneEffects);screenshot('workshop-'+(i+1));
   const point=(x,y)=>({x,y,touch:true});
   if(i===34){for(const [x,y] of [[424,311],[500,304],[576,312],[456,373],[544,375],[419,438],[576,439]]){w.down(point(x,y-30));for(let p=y-25;p<=y+25;p+=5)w.move(point(x,p));w.up(point(x,y+25));}}
   if(i===35){for(const [x,y] of [[320,402],[412,372],[503,439],[594,373],[681,410]]){w.down(point(x,y));w.down(point(x,y));}}
   if(i===36){for(const [x,y] of [[382,363],[505,347],[628,371]]){w.down(point(x,y));offset+=700;w.up(point(x,y));}}
   if(i===37){for(const [x,y] of [[542,344],[617,344],[693,344]]){w.down(point(x-22,y));w.move(point(x,y));w.up(point(x,y));}}
   if(i===38){for(const [k,r] of [160,154,153,153,155,153,153,154].entries()){
     const a=k*Math.PI/4,proj=([x,y])=>point(500+Math.cos(a)*x-Math.sin(a)*y,265+Math.sin(a)*x+Math.cos(a)*y);
     const curves=[[[0,-26],[43,-65],[48,-r+26],[0,-r]],[[0,-r],[-48,-r+26],[-43,-65],[0,-26]]];
     // Start near tip to avoid adjacent petal ambiguity at center.
     w.down(proj([0,-r]));
     for(const curve of [curves[1],curves[0]])for(let n=1;n<=48;n++){let t=n/48,u=1-t,weights=[u*u*u,3*u*u*t,3*u*t*t,t*t*t];w.move(proj([0,1].map(axis=>curve.reduce((v,b,j)=>v+b[axis]*weights[j],0))));}
     w.up(proj([0,-r]));
   }}
   if(i===39){for(const index of [1,3,0,2,4,3,1,0,2,4,1,3])w.down(point(340+80*index,235));}
   assert.equal(game.get().state,'done','workshop completion '+(i+1)+' '+game.get().score+'/'+game.get().total);
   offset+=1200;screenshot('after-'+(i+1));
   if(i===38){w.renderResult(0);const rosette=game.get().root.querySelector('.wg-rosette');assert.equal(rosette.getAttribute('transform'),'rotate(0 500 265)');w.renderResult(5000);assert.equal(rosette.getAttribute('transform'),'rotate(90 500 265)');w.renderResult(20000);assert.equal(rosette.getAttribute('transform'),'rotate(0 500 265)');game.setFinishedAt(Date.now());screenshot('glass-start');const a=rawPixels();offset+=5000;screenshot('glass-quarter');assert(!a.equals(rawPixels()),'glass rosette did not rotate');}
   game.setReview(true);screenshot('review-'+(i+1));game.setReview(false);
  }
  console.log(i+1,l.names[0], 'OK');
 }
 // Render the copied reward layer itself at multiple timestamps, assert real visible pixels.
 for(const id of [20,27,17,32,19,29,8,24,30,35,33,37,38]){
  let cv=createCanvas(800,450),c=cv.getContext('2d'),e=effects.create(id);c.scale(2,2);
  const render=t=>{c.clearRect(0,0,400,225);effects.drawReward(c,e,t,0);return Buffer.from(c.getImageData(0,0,800,450).data)};
  let early=render(450),later=render(1200);assert(later.some((v,i)=>i%4===3&&v>0),'invisible reward '+id);if(id===20||id===29||id===38)assert(!early.equals(later),'missing animation '+id);
 }
 console.log('40 level loads, 22 completion/review checks, 13 reward checks passed.');
}
main().catch(e=>{console.error(e);process.exitCode=1});
