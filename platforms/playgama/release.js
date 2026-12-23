const glossary = new Map(`返回首页|Home
从第一关开始|Start from Level 1
继续游戏|Continue
开始游戏|Start Game
给自己一点轻松时光|Take a little time for yourself
一点点治愈|Little Moments of Zen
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
点一下或轻拉，用手抠掉藤壶|Tap or pull gently to pluck off a barnacle
点一下或轻拉，用小铲子铲掉藤壶|Tap or pull gently to scoop off a barnacle
用小铲子铲掉鲸鱼身上的藤壶|Use a small scoop to remove the barnacles from the whale
鲸鱼干干净净啦！|All clean, little whale!
双手挤痘痘|Pimple Squeeze
轻点痘痘，把它挤掉|Tap a spot to squeeze it
肌肤清爽啦！|Fresh and glowing!
修马掌|Horseshoe Care
轻点泥块，用小铲子铲掉|Tap the mud to scoop it off
轻点每颗钉子，用小锤子敲紧|Tap each nail to hammer it in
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
const russian=new Map(`返回首页|На главную
从第一关开始|Начать с первого уровня
继续游戏|Продолжить
开始游戏|Начать игру
给自己一点轻松时光|Время немного отдохнуть
一点点治愈|Маленькие моменты дзена
选择关卡|Выбрать уровень
关闭|Закрыть
关闭声音|Выключить звук
开启声音|Включить звук
重新开始|Начать заново
再玩一次|Играть снова
按住看之前|Удерживайте, чтобы увидеть до очистки
开局画面|До
正在加载…|Загрузка…
加载失败，点击重试|Не удалось загрузить. Нажмите для повтора.
下一关|Следующий уровень
从头再玩|Играть снова
十五关全部完成！|Все 15 уровней пройдены!
鲸鱼去藤壶|Кит: спа
点一下或轻拉，用手抠掉藤壶|Коснитесь ракушки или слегка потяните, чтобы снять её
点一下或轻拉，用小铲子铲掉藤壶|Коснитесь нароста или слегка потяните, чтобы снять его лопаткой
用小铲子铲掉鲸鱼身上的藤壶|Снимите наросты с кита маленькой лопаткой
鲸鱼干干净净啦！|Кит снова чистый!
双手挤痘痘|Выдавливаем прыщики
轻点痘痘，把它挤掉|Нажмите на прыщик, чтобы выдавить его
肌肤清爽啦！|Кожа сияет!
修马掌|Уход за копытами
轻点泥块，用小铲子铲掉|Нажмите на комок грязи, чтобы убрать его лопаткой
轻点每颗钉子，用小锤子敲紧|Нажмите на каждый гвоздь, чтобы забить его
新马掌装好啦！|Подкова на месте!
整理房间|Уборка комнаты
把物品拖到对应的收纳箱|Разложите вещи по коробкам
房间收好啦！|В комнате порядок!
高压洗车|Мойка машины
移动水枪，冲掉泥浆|Смойте грязь струёй воды
冲掉车身泥浆|Смойте грязь с машины
滑动海绵，擦净泡沫|Сотрите пену губкой
车身闪闪发亮！|Машина блестит!
绵羊剪毛|Стрижка овечки
滑动推剪，剪下羊毛|Снимите шерсть машинкой
移动推剪，剪下羊毛|Проведите машинкой по шерсти
轻松又凉快！|Легко и прохладно!
冰箱补货|Заполняем холодильник
拖动食物，填满对应位置|Разложите продукты по местам
冰箱装满啦！|Холодильник полон!
清洁牙齿|Чистая улыбка
来回刷掉牙垢|Почистите каждый зуб
轻刷牙齿，清除泡沫|Счистите пену с зубов
笑容亮晶晶！|Какая белоснежная улыбка!
清洗地毯|Чистка ковра
滑动刷子，洗掉污渍|Ототрите пятна щёткой
刷掉地毯上的污渍|Очистите ковёр от пятен
移动刮板，刮去污水|Уберите грязную воду скребком
地毯焕然一新！|Ковёр как новый!
小猫洗澡|Купаем котёнка
轻轻搓洗，洗掉泥点|Аккуратно смойте грязь
冲掉小猫身上的泥巴|Смойте грязь с шерсти
洗掉泡泡|Смойте пену
用毛巾擦干水珠|Вытрите котёнка полотенцем
小猫香喷喷！|Котёнок доволен!
切彩虹肥皂|Радужное мыло
沿虚线向下划，切出彩虹条|Разрежьте по пунктирным линиям
切得真整齐！|Идеальные кусочки!
宝剑翻新|Полировка меча
滑动砂块，磨掉锈迹|Снимите ржавчину
沿剑身打磨锈迹|Сошлифуйте ржавчину с клинка
擦亮剑身|Отполируйте клинок
剑身亮起来了！|Меч снова блестит!
清理泳池|Чистка бассейна
滑动捞网，捞出落叶|Соберите листья сачком
刷洗池底的青苔|Счистите водоросли со дна
泳池清澈见底！|Вода кристально чистая!
整理行李箱|Собираем чемодан
把用品拖到对应的位置|Разложите вещи по местам
准备出发！|Готовы к путешествию!
海龟清理|Спасение черепахи
刷掉龟壳上的青苔|Удалите водоросли с панциря
海龟可以出发啦！|Черепаха свободна!
玩具|Игрушки
书本|Книги
衣物|Одежда
牛奶|Молоко
果汁|Сок
苹果|Яблоко
鸡蛋|Яйцо
西瓜|Арбуз
胡萝卜|Морковь
相机|Фотоаппарат
帽子|Шляпа
衣服|Рубашка
眼镜|Очки
拖鞋|Тапочки`.split('\n').map(line=>line.split('|')));
const canonical=new Map();
for(const [cn,en] of glossary){canonical.set(cn,cn);if(!canonical.has(en))canonical.set(en,cn)}
for(const [cn,rus] of russian)if(!canonical.has(rus))canonical.set(rus,cn);

let language=window.zenSaved.language||window.zenPlatformLang||'en';
function translate(value){
 const cleaned=value.trim();
 const match=cleaned.match(/^(?:第(\d+)关|Level (\d+)|Уровень (\d+)) · (.+)$/);
 if(match){
   const number=match[1]||match[2]||match[3];
   return (language==='en'?'Level '+number:language==='ru'?'Уровень '+number:'第'+number+'关')+' · '+translate(match[4])
 }
 const card=cleaned.match(/^([✓ ]*\d+ · )(.+)$/);
 if(card)return card[1]+translate(card[2]);
 const cn=canonical.get(cleaned);
 const replacement=cn&&(language==='en'?glossary.get(cn):language==='ru'?russian.get(cn):cn);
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
 document.documentElement.lang=language==='zh'?'zh-CN':language;
 document.title=language==='ru'?'Маленькие моменты дзена':language==='en'?'Little Moments of Zen':'一点点治愈';
 const languageButton=document.getElementById('language');
 languageButton.textContent=language==='ru'?'RU':language==='en'?'EN':'中';
 languageButton.setAttribute('aria-label','Language / Язык / 语言');
 localize(document.body);
 window.zenWelcomeRefresh?.()
}
new MutationObserver(records=>{
 for(const record of records){
   if(record.type==='childList')record.addedNodes.forEach(localize);
   else localize(record.target)
 }
}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label']});
document.getElementById('language').onclick=()=>{
 language=language==='en'?'ru':language==='ru'?'zh':'en';
 zenSave(['language'],[language]);
 applyLanguage()
};
applyLanguage();
let playing=false,attempted=false,adBusy=false,completions=0,lastAd=0;
const sdkReady=Promise.resolve();
function platformMessage(name,data){try{window.zenBridge.platform.sendMessage(name,data)}catch{}}
function recordLevel(event){
 if(event==='starts')platformMessage('level_started',{level:String(level+1)});
 if(event==='completions')platformMessage('level_completed',{level:String(level+1)});
}
function beginPlay(){
 if(window.zenWelcome||playing||window.zenPaused||adBusy||document.hidden||loading||menu.open||$('hint').classList.contains('done'))return;
 if(!attempted){recordLevel('starts');attempted=true}
 playing=true;

}
function pausePlay(){
 if(!playing)return;
 playing=false;

}
window.zenResumeGameplay=()=>beginPlay();
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausePlay();else beginPlay()});
function nextLevel(){
 if(adBusy||window.zenPaused)return;
 const proceed=()=>start(nextLevelId(level)??playOrder[0]);
 if(completions<2||!window.zenBridge.advertisement.isInterstitialSupported)return proceed();
 adBusy=true;document.body.inert=true;syncPlatformAudio();
 window.zenFinishAd=()=>{
   if(!adBusy)return;
   adBusy=false;window.zenFinishAd=null;document.body.inert=window.zenPaused;
   syncPlatformAudio();proceed()
 };
 try{window.zenBridge.advertisement.showInterstitial('level_completed')}catch{window.zenFinishAd?.()}
}
