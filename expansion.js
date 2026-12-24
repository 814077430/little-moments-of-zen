// 扩展关卡复用基础关卡的渲染、操作、音效与存档。
const expansion = [
 ['雨靴清洗','刷掉雨靴上的泥巴，再冲洗泡沫','雨靴亮晶晶！','boots','Boot Wash','Brush off the mud, then rinse','Like new!','Моем сапоги','Счистите грязь, затем смойте пену','Сапоги блестят!'],
 ['柯基梳毛','顺着毛流向下梳，带走毛球和叶片','柯基舒服极啦！','corgi','Corgi Grooming','Comb downward with the fur to remove burrs and leaves','One happy corgi!','Расчёсываем корги','Расчёсывайте сверху вниз по шерсти, убирая колтуны и листья','Корги доволен!'],
 ['锅具翻新','擦去焦痕，再用软布擦去泡沫','铜锅焕然一新！','pan','Pan Polish','Scrub the burnt marks, then wipe away the suds with a soft cloth','A shining pan!','Чистим сковороду','Сотрите нагар, затем уберите пену мягкой тканью','Сковорода блестит!'],
 ['文具分类','把文具拖到对应的格子','书桌井井有条！','stationery','Stationery Sort','Match each item to its compartment','Everything in its place!','Сортируем канцелярию','Разложите предметы по ячейкам','Всё на месте!'],
 ['餐盘清洁','擦掉油渍，洗净泡沫','餐盘洁净如新！','plate','Dish Wash','Scrub grease and rinse the suds','Spotless plate!','Моем тарелку','Сотрите жир и смойте пену','Тарелка чистая!'],
 ['擦玻璃窗','用刮水器从上往下刮掉灰尘','阳光照进来啦！','window','Window Shine','Pull the squeegee down to clear the dust','Let the sunshine in!','Моем окно','Ведите скребок сверху вниз, чтобы убрать пыль','Солнце в доме!'],
 ['水族箱护理','用捞网捞走水里的碎叶','鱼儿游得更开心！','aquarium','Aquarium Care','Scoop the floating leaves with the net','Happy little fish!','Уход за аквариумом','Выловите плавающие листья сачком','Рыбки довольны!'],
 ['种植花圃','把花苗拖入对应的花坑','花园开满鲜花！','garden','Flower Garden','Plant each flower in its matching spot','A garden in bloom!','Цветочный сад','Посадите цветы на свои места','Сад расцвёл!'],
 ['小鸭泡澡','冲掉泥点，搓洗小鸭','小鸭清爽啦！','duck','Duckling Bath','Rinse the mud, then wash the bubbles','A clean little duck!','Купаем утёнка','Смойте грязь и пену','Утёнок чистый!'],
 ['运动鞋护理','刷掉鞋面污渍，再擦干','鞋子恢复光彩！','sneaker','Sneaker Refresh','Scrub stains, then wipe dry','Fresh kicks!','Чистим кроссовок','Сотрите пятна и вытрите насухо','Кроссовок как новый!'],
 ['首饰收纳','把首饰放进对应的绒布格','闪闪发光的小收藏！','jewelry','Jewelry Organizer','Match jewelry to the velvet slots','Beautifully organized!','Шкатулка украшений','Разложите украшения по ячейкам','Украшения в порядке!'],
 ['打字机修复','逐个轻按松动的键帽','打字机修好啦！','typewriter','Typewriter Repair','Tap each loose keycap into place','Ready to type again!','Ремонт машинки','Нажмите на каждую клавишу','Машинка исправна!'],
 ['陶瓷修复','沿裂纹拖动修补胶，逐条填平','花瓶完好如初！','pottery','Pottery Repair','Trace each crack with repair glue','Beautifully restored!','Ремонт керамики','Проведите клеем вдоль каждой трещины','Ваза восстановлена!'],
 ['纸杯蛋糕装盒','将不同口味的蛋糕拖到对应位置','甜蜜礼盒完成！','cupcakes','Cupcake Box','Pack each cupcake in its matching slot','A sweet gift!','Коробка кексов','Разложите кексы по ячейкам','Сладкий подарок готов!'],
 ['蛋糕装饰','将水果和糖果摆到蛋糕对应位置','漂亮的庆祝蛋糕！','cake','Cake Decorating','Arrange fruit and sweets on the cake','A beautiful celebration cake!','Украшаем торт','Разложите фрукты и сладости','Праздничный торт готов!'],
 ['茶杯清洗','用海绵擦掉茶渍，再冲干净','茶杯洁净如新！','teacup.jpg','Tea Cup Wash','Sponge away the tea stains, then rinse','A spotless tea cup!','Моем чашку','Сотрите пятна губкой и ополосните чашку','Чашка сияет чистотой!'],
 ['毛线收纳','把毛线团按颜色放进藤篮','毛线团都归位啦！','yarn.jpg','Yarn Basket','Match each ball of yarn to its place in the basket','All the yarn is tucked away!','Корзинка с пряжей','Разложите клубки по местам по цвету','Клубки на своих местах!'],
 ['盆景修剪','轻点枯叶，用小剪刀逐片剪下','小盆景清爽啦！','bonsai.jpg','Bonsai Pruning','Tap each dry leaf to snip it off','A happy little bonsai!','Обрезаем бонсай','Нажимайте на сухие листья, чтобы срезать их','Бонсай снова в порядке!'],
 ['铜灯抛光','用软布慢慢擦亮铜灯罩','铜灯重新亮起来啦！','brass-lamp.jpg','Brass Lamp Polish','Buff the brass shade with a soft cloth','The lamp gleams again!','Полируем латунную лампу','Натрите абажур мягкой тканью','Лампа снова блестит!'],
 ['寿司装盒','把寿司拖进便当盒的对应位置','便当装好啦！','bento.jpg','Sushi Bento','Pack each piece of sushi in its matching spot','The bento is ready!','Собираем бэнто','Разложите суши по местам в коробке','Бэнто готово!'],
 ['擦小黑板','拿板擦来回擦掉粉笔画','黑板干干净净啦！','chalkboard.jpg','Chalkboard Erase','Slide the felt eraser over the chalk drawings','A clean slate!','Стираем рисунки с доски','Сотрите рисунки с доски губкой','Доска снова чистая!'],
 ['纽扣归位','把纽扣放进针线盒的对应位置','针线盒整整齐齐！','sewing-box.jpg','Button Box','Match each button to its spot in the sewing box','The sewing box is neat and tidy!','Шкатулка для пуговиц','Разложите пуговицы по местам в шкатулке','В шкатулке порядок!'],
 ['贝壳拂沙','顺着贝壳纹路刷掉细沙','贝壳露出珍珠光泽啦！','scallop.jpg','Seashell Brush','Brush the sand off the grooves of the shell','A pearly clean shell!','Чистим ракушку','Смахните песок вдоль бороздок ракушки','Ракушка сияет, как жемчуг!'],
 ['星星点灯','轻点小星星，逐颗点亮窗边','晚安，星光亮起来啦！','twilight-lights.jpg','Twilight Star Lights','Tap the stars to light up the window','Good night, little stars!','Зажигаем звёздочки','Нажимайте на звёздочки, чтобы зажечь их','Спокойной ночи, звёздочки!'],
 ['马卡龙礼盒','把不同口味的马卡龙摆进礼盒','甜甜的礼物准备好啦！','macaron-box.jpg','Macaron Gift Box','Match each macaron to its place in the gift box','A sweet gift is ready!','Подарочная коробка макарон','Разложите макарон по местам в подарочной коробке','Сладости упакованы!'],
 ['兔兔顺毛','按住向下梳开兔兔身上的打结软毛','兔兔舒服得眯起了眼！','rabbit-grooming','Rabbit Grooming','Hold and brush downward through the little tangles','One very cozy bunny!','Причёсываем кролика','Удерживайте и ведите щётку вниз по колтунам','Кролик довольно щурится!'],
 ['松鼠剥榛果','轻点榛果两次，先敲裂外壳，再剥出果仁','给松鼠剥好了一份秋日零食！','squirrel-hazelnuts','Hazelnuts for a Squirrel','Tap each hazelnut twice to crack and peel it','An autumn snack for the squirrel!','Фундук для белочки','Нажмите на каждый орех дважды: расколите, затем очистите','Осеннее угощение готово!'],
 ['蜡封信笺','按住融化印蜡，圆环满后松手盖印','三枚印章盖好了，信可以寄出啦！','wax-letter','Wax-Sealed Letters','Hold the wax and release when the ring fills to stamp it','Sealed and ready to send!','Письма с сургучом','Удерживайте сургуч и отпустите, когда заполнится кольцо','Письма запечатаны!'],
 ['雨夜调频','拖动调频旋钮，依次锁定三段电台信号','雨声里响起了熟悉的旋律。','rain-radio','Rainy Night Radio','Drag the tuning knob to lock onto three stations','A familiar melody in the rain.','Радио в дождливый вечер','Двигайте ручку настройки и найдите три станции','Знакомая мелодия под шум дождя.'],
 ['彩窗描光','沿虚线描过花瓣边缘，让彩窗逐片亮起来','彩窗把夕阳染成了花的颜色。','sunroom-glass','Stained Glass Tracing','Follow each dotted petal edge to bring out its color','Sunset glows through every petal.','Цветной витраж','Обведите пунктир по краям лепестков, чтобы раскрасить витраж','Закат заиграл цветами лепестков.'],
 ['风铃回声','照着亮起的顺序轻点风铃，不用赶时间','风铃轻轻唱完了最后一句。','porch-chimes','Wind Chime Echo','Tap the chimes in the order they light up. Take your time','One last soft phrase on the breeze.','Эхо колокольчиков','Нажимайте на трубочки в порядке подсветки. Не спешите','Ветер доиграл последнюю фразу.']
];
for(const row of expansion){
 levels.push(row.slice(0,4));
 for(let j=0;j<3;j++){const cn=row[j],en=row[4+j],ru=row[7+j];glossary.set(cn,en);russian.set(cn,ru);canonical.set(cn,cn);canonical.set(en,cn);canonical.set(ru,cn)}
}
// 下标仍是玩法与存档使用的固定 ID，此处仅定义游玩顺序。
const playOrder=[
 0,1,2,3,4,5,6,7,10,13,
 9,11,12,16,22,15,26,14,
 20,28,21,27,17,32,19,23,
 29,8,24,30,35,33,37,38,
 40,41,42,43,44,45
];
function levelNumber(id){return playOrder.indexOf(id)+1}
function nextLevelId(id){const number=levelNumber(id);return number?playOrder[number]:undefined}
function newTranslation(cn,en,ru){
 glossary.set(cn,en);russian.set(cn,ru);canonical.set(cn,cn);canonical.set(en,cn);canonical.set(ru,cn)
}
newTranslation('未通关','Not completed','Не пройдено');
newTranslation('祝你一切都好！','Best wishes!','Всего доброго!');
newTranslation('愿你今天有个好心情。','Wishing you a lovely day.','Пусть день будет добрым.');
newTranslation('印蜡已融化，松手盖印','The wax has melted. Release to stamp.','Сургуч расплавился. Отпустите, чтобы поставить печать.');
newTranslation('信号已锁定，松手后继续调频','Station locked. Release, then drag again to tune.','Станция найдена. Отпустите и продолжайте настройку.');
newTranslation('按住沿边缘描，松手也会保留进度','Trace the edge. You can let go and pick up where you left off.','Ведите вдоль края. Если отпустите, прогресс сохранится.');
newTranslation('金圈标出下一铃，点回放箭头可重看音序','Tap the outlined chime next. Use the replay arrow to hear the sequence again.','Золотой контур отмечает следующую трубку. Стрелка повторит мелодию.');
newTranslation('没关系，进度还在。试试有金圈的风铃','Your progress is safe. Try the chime with the gold outline.','Прогресс сохранён. Попробуйте трубку с золотым контуром.');
function levelImage(n,thumbnail=false){
 const name=thumbnail&&!n?'whale':levels[n][3];
 const file=name.includes('.')?name:name+'.webp';
 const version=n===32?'?v=19b':(n===7||levelNumber(n)>=25)?'?v=art18':n>=40?'?v=3':[30,32,33,35,37,38].includes(n)?'?v=19':name.endsWith('.jpg')?'?v=18':'';
 return (thumbnail?'thumbs/':'')+file+version
}
const newWash = {
 15:[['water','刷掉雨靴上的泥巴，再冲洗泡沫','brush'],['foam','用清水冲掉泡沫','spray']],
 17:[['polish',levels[17][1],'sponge'],['foam','擦去泡沫，擦亮铜锅','cloth']],
 19:[['polish','擦掉油渍，洗净泡沫','sponge'],['foam','用清水冲掉泡沫','spray']],
 20:[['dust',levels[20][1],'squeegee']],
 23:[['water','冲掉泥点，搓洗小鸭','spray'],['lather','用海绵搓洗','sponge'],['foam','用清水冲掉泡沫','spray']],
 24:[['polish','刷掉鞋面污渍，再擦干','brush'],['foam','用软布擦净鞋面泡沫','cloth']],
 30:[['tea',levels[30][1],'sponge'],['rinse','用清水冲去杯里的泡沫','spray']],
 33:[['tarnish',levels[33][1],'cloth']],
 35:[['chalk',levels[35][1],'eraser']],
 37:[['sand',levels[37][1],'brush']]
};
newTranslation('用清水冲去杯里的泡沫','Rinse the suds out of the cup','Смойте пену из чашки чистой водой');
newTranslation('擦去泡沫，擦亮铜锅','Wipe away the suds and buff the copper','Уберите пену и отполируйте медь');
newTranslation('用软布擦净鞋面泡沫','Wipe the suds off the sneaker with the soft cloth','Удалите пену с кроссовка мягкой салфеткой');
const newMasks={
 15:'M120 40 Q151 32 191 39 L185 122 Q196 145 189 166 Q134 186 99 170 L99 151 L122 129Z M207 39 Q245 32 284 40 L280 128 Q304 143 319 163 Q295 184 222 170 L207 154Z',
 17:'M99 116A102 101 0 1 0 303 116A102 101 0 1 0 99 116Z',
 19:'M91 112A108 102 0 1 0 307 112A108 102 0 1 0 91 112Z',
 20:'M119 17H196V94H100Q111 64 119 17Z M206 17H282Q287 63 301 94H206Z M101 103H196V141Q184 142 181 148Q171 147 169 162Q166 170 173 177L168 179H101Z M206 103H302V179H235Q230 170 228 165Q232 155 220 148Q219 144 206 141Z',
 23:'M152 111Q180 99 205 103Q248 98 260 118Q260 134 232 138Q198 151 168 138Q145 134 152 111Z',
 24:'M65 148Q66 126 89 118Q109 109 125 106Q159 84 184 66Q210 49 234 44Q244 42 251 69Q273 88 293 69Q304 59 313 66Q322 75 326 123Q328 132 327 136Q333 144 330 164Q328 181 304 183L157 190Q117 194 88 178Q60 171 65 148Z',
 30:'M123 68C123 48 160 43 199 43S272 51 273 68C272 82 239 92 199 92S123 82 123 68Z',
 33:'M128 87Q145 35 197 36Q252 35 271 87Q202 80 128 87Z',
 35:'M59 69L286 32L338 133L106 181Z',
 37:'M97 106Q95 82 121 64Q126 45 152 42Q171 21 192 31Q205 14 224 28Q246 27 255 43Q279 47 287 73Q317 88 308 116Q322 140 285 159L229 193Q207 205 189 193L130 166Q92 155 97 106Z'
};
const newSortLevels=[18,22,25,28,29,31,34,36,39];
const newTapLevels=[26,32,38];
function extraSort(n){
 if(n>=30)return laterSort(n);
 const [theme,xs,ys,art]=({
   18:()=>['stationery',[27,48,69],[36,61],['pencil','ruler','scissors','crayon','paintbrush','clip'].map(key=>sortArt[key]())],
   22:()=>['garden',[31,50,69],[51,68],['#ef8eaa','#ffd16e','#fff2d8','#b99de1','#f6b9d4','#ec7971'].map((color,i)=>sortFlower(color,i%3))],
   25:()=>['jewelry',[27,51,73],[33,61],['ring','beads','gem','star','butterfly','heart'].map(key=>sortArt[key]())],
   28:()=>['cupcakes',[35,50,65],[43,66],['#efa4ba','#eac376','#bba3e5','#a6d889','#8bcde8','#f3a2c1'].map(sortCupcake)],
   29:()=>['cake',[37,50,63],[22,35],[sortArt.berry(),sortArt.blue(),sortArt.cherry(),sortArt.citrus(),sortArt.citrus('#ffa470'),sortArt.star()]]
 })[n]();
 sortSlots(theme,art.map(item=>[item]),xs,ys,[2,5,0,3,1,4])
}
const corgiDebris=[
 '<path d="M9 34C7 27 10 20 16 20C16 13 26 11 30 16C36 12 44 18 44 24C51 22 54 29 50 34C49 42 41 47 33 44C27 50 19 45 17 41C10 45 5 39 9 34Z" fill="#a7845c" stroke="#71543b" stroke-width="2"/><path d="M13 35c4-15 14-14 17-8s-12 15-11 7C20 25 38 18 40 28c1 5-11 9-9 3 3-8 20-6 14 3-3 4-9 3-14 8" fill="none" stroke="#efd8b4" stroke-width="1.4" opacity=".85"/>',
 '<path d="M13 44Q9 24 45 11 52 27 31 42Q22 47 13 44Z" fill="#be8154" stroke="#795438" stroke-width="2"/><path d="M8 49q11-13 33-32M21 37q-2-6 0-10m8 3 10 1m-4-6 1-7" fill="none" stroke="#f2c28f" stroke-width="1.7"/>',
 '<path d="M18 24 15 15 24 19 29 9 33 18 41 14 42 22 50 23 44 29 51 36 42 36 41 46 34 41 29 50 26 42 16 46 18 37 9 34 16 30 9 23Z" fill="#8c6646" stroke="#66462f" stroke-width="2"/><path d="M23 28l-3-4m8 0 2-5m5 8 4-4m-3 10 6 1m-13 0-2 7m-3-9-5 2" stroke="#d7b38a" stroke-width="1.7" stroke-linecap="round"/>'
];
function brushCorgiDebris(el){
 if(reduceMotion.matches){el.remove();return}
 const drift=rand()*30-15;
 el.animate([{transform:'none'},{transform:`translate(${drift*.35}px,13px) rotate(12deg)`,offset:.36},{transform:`translate(${drift}px,48px) rotate(45deg) scale(.45)`,opacity:0}],{duration:320,easing:'ease-in'}).onfinish=()=>el.remove()
}
function extraTargets(n){
 if(n>=30)return laterTargets(n);
 const coords=n===16?[[43,31],[53,36],[38,47],[59,48],[45,55],[51,65],[39,69],[60,67],[48,77]]:n===21?[[27,33],[40,29],[57,35],[71,44],[35,52],[49,60],[64,65],[25,68],[74,72],[54,77]]:n===26?[[29,50],[39,50],[49,50],[59,50],[69,50],[32,61],[44,61],[56,61],[67,61],[40,70],[60,70]]:[[46,30],[54,40],[43,49],[55,58],[48,68],[58,75]];
 left=coords.map(([x,y],i)=>{
   const cls=n===16?'burr':n===21?'leaf':n===26?'loose-key':'crack';
   const crack='M6 4 16 13 13 19 24 25 21 29 34 36';
   const el=place('zen-target '+cls,x,y,n===16?`<svg viewBox="0 0 60 60" aria-hidden="true">${corgiDebris[(i*5+1)%3]}</svg>`:n===26?'<span>'+String.fromCharCode(65+i)+'</span>':n===27?'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="'+crack+'"/><path class="glue-fill" pathLength="100" d="'+crack+'"/></svg>':'');
   if(n===16||n===21)el.style.rotate=(rand()*70-35)+'deg';
   if(n===16)el.style.scale=.82+rand()*.32;
   return {el}
 });
}
function setupNew(n){
 if(newSortLevels.includes(n))return extraSort(n);
 if(newWash[n])return beginWash();
 return extraTargets(n)
}
