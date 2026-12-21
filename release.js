const glossary = new Map(`一点点治愈|Little Moments of Zen
选择关卡|Choose a level
关闭|Close
关闭声音|Mute
开启声音|Unmute
重新开始|Restart
再玩一次|Play again
按住看之前|Hold to see before
开局画面|Before
正在加载…|Loading…
加载失败，点击重试|Couldn't load. Tap to retry.
下一关|Next level
从头再玩|Play again
十五关全部完成！|All 15 levels complete!
鲸鱼去藤壶|Whale Spa
滑动刮板，清除藤壶|Swipe to scrape off the barnacles
滑动清理鲸鱼身上的藤壶|Whale with barnacles to remove
鲸鱼干干净净啦！|All clean, little whale!
女孩去黑头|Fresh Face
轻轻滑动，吸出黑头|Glide over each spot
肌肤清爽啦！|Fresh and glowing!
修马掌|Horseshoe Care
滑动蹄刀，清理泥块|Sweep away the mud
沿着金圈轻敲，固定新马掌|Tap the gold rings to fit the shoe
新马掌装好啦！|A perfect fit!
整理房间|Room Reset
把物品拖到对应的收纳箱|Drag each item into its matching bin
房间收好啦！|A tidy little room!
高压洗车|Car Wash
移动水枪，冲掉泥浆|Spray away the mud
冲掉车身泥浆|Spray the muddy bodywork
滑动海绵，擦净泡沫|Wipe away the suds
车身闪闪发亮！|Sparkling clean!
绵羊剪毛|Sheep Shearing
滑动推剪，剪下羊毛|Glide the clippers through the fleece
移动推剪，剪下羊毛|Glide the clippers through the fleece
轻松又凉快！|Light and breezy!
冰箱补货|Fridge Refill
拖动食物，填满对应位置|Drag each food to its shelf space
冰箱装满啦！|All stocked up!
清洁牙齿|Bright Smile
来回刷掉牙垢|Brush across each tooth
轻刷牙齿，清除泡沫|Brush away the foam
笑容亮晶晶！|What a bright smile!
清洗地毯|Rug Wash
滑动刷子，洗掉污渍|Scrub away the stains
刷掉地毯上的污渍|Scrub the stained rug
移动刮板，刮去污水|Squeegee away the dirty water
地毯焕然一新！|Good as new!
小猫洗澡|Kitten Bath
轻轻搓洗，洗掉泥点|Gently wash the muddy fur
冲掉小猫身上的泥巴|Rinse the muddy fur
洗掉泡泡|Rinse off the bubbles
用毛巾擦干水珠|Towel the kitten dry
小猫香喷喷！|One happy kitten!
切彩虹肥皂|Rainbow Soap
沿虚线向下划，切出彩虹条|Slice down each dotted line
切得真整齐！|Perfect little slices!
宝剑翻新|Sword Polish
滑动砂块，磨掉锈迹|Buff away the rust
沿剑身打磨锈迹|Buff the rust off the blade
擦亮剑身|Polish the blade
剑身亮起来了！|Back to a brilliant shine!
清理泳池|Pool Cleanup
滑动捞网，捞出落叶|Skim the fallen leaves
刷洗池底的青苔|Scrub the pool floor
泳池清澈见底！|Crystal clear!
整理行李箱|Pack a Suitcase
把用品拖到对应的位置|Drag each item into its space
准备出发！|Ready to travel!
海龟清理|Turtle Rescue
刮掉龟壳上的藤壶|Scrape the barnacles off the shell
刷掉龟壳上的青苔|Brush the algae off the shell
海龟可以出发啦！|Swim free, little turtle!
玩具|Toys
书本|Books
衣物|Clothes
牛奶|Milk
果汁|Juice
苹果|Apple
鸡蛋|Egg
西瓜|Melon
胡萝卜|Carrot
相机|Camera
帽子|Hat
衣服|Shirt
眼镜|Glasses
拖鞋|Slippers`.split('\n').map(line=>line.split('|')));
const englishToChinese=new Map([...glossary].map(([cn,en])=>[en,cn]));
let language=navigator.language.toLowerCase().startsWith('zh')?'zh':'en';
try{language=localStorage.zenLanguage||language}catch{}
function translate(value){
 const cleaned=value.trim();
 const match=cleaned.match(/^(?:第(\d+)关|Level (\d+)) · (.+)$/);
 if(match){
   const number=match[1]||match[2];
   return (language==='en'?'Level '+number:'第'+number+'关')+' · '+translate(match[3])
 }
 const card=cleaned.match(/^([✓ ]*\d+ · )(.+)$/);
 if(card)return card[1]+translate(card[2]);
 const replacement=(language==='en'?glossary:englishToChinese).get(cleaned);
 return replacement?value.replace(cleaned,replacement):value
}
function localize(node){
 if(node.nodeType===3){
   const next=translate(node.data);
   if(next!==node.data)node.data=next;
   return
 }
 if(node.nodeType!==1||['SCRIPT','STYLE','PATH','DEFS'].includes(node.tagName.toUpperCase()))return;
 if(node.hasAttribute('aria-label')){
   const old=node.getAttribute('aria-label'),next=translate(old);
   if(next!==old)node.setAttribute('aria-label',next)
 }
 for(const child of node.childNodes)localize(child)
}
function applyLanguage(){
 document.documentElement.lang=language==='en'?'en':'zh-CN';
 document.title=language==='en'?'Little Moments of Zen':'一点点治愈';
 document.getElementById('language').textContent=language==='en'?'中文':'EN';
 localize(document.body)
}
new MutationObserver(records=>{
 for(const record of records){
   if(record.type==='childList')record.addedNodes.forEach(localize);
   else localize(record.target)
 }
}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label']});
document.getElementById('language').onclick=()=>{
 language=language==='en'?'zh':'en';
 try{localStorage.zenLanguage=language}catch{}
 applyLanguage()
};
applyLanguage();
let sdk=null,playing=false,attempted=false,adBusy=false,lastAd=performance.now(),completions=0;
const sdkReady=(async()=>{
 try{if(window.CrazyGames){await window.CrazyGames.SDK.init();sdk=window.CrazyGames.SDK}}catch{}
})();
function sdkEvent(method,...args){
 try{sdk?.game[method]?.(...args)}catch{}
}
function recordLevel(event){
 try{
   const key='zenMetrics',data=JSON.parse(localStorage.getItem(key)||'{}');
   const stats=data[level+1]||{starts:0,completions:0};
   stats[event]++;
   data[level+1]=stats;
   localStorage.setItem(key,JSON.stringify(data))
 }catch{}
}
function beginPlay(){
 if(!attempted){recordLevel('starts');attempted=true}
 if(!playing){sdkEvent('setGameContext',{level:level+1});sdkEvent('gameplayStart');playing=true}
}
function pausePlay(){
 if(playing)sdkEvent('gameplayStop');
 playing=false
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausePlay()});
function nextLevel(){
 if(adBusy)return;
 const proceed=()=>start((level+1)%levels.length);
 if(!sdk||completions<3||performance.now()-lastAd<180000)return proceed();
 adBusy=true;lastAd=performance.now();
 document.body.inert=true;
 const finish=()=>{
   if(!adBusy)return;
   adBusy=false;document.body.inert=false;proceed()
 };
 try{sdk.ad.requestAd('midgame',{adStarted:()=>ctx?.suspend(),adFinished:finish,adError:finish})}catch{finish()}
}
