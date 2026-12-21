// Additional fifteen levels. Same level renderer, input, sound and save pipeline.
const expansion = [
 ['雨靴清洗','刷掉雨靴上的泥巴，再冲洗泡沫','雨靴亮晶晶！','boots','Boot Wash','Brush off the mud, then rinse','Like new!','Моем сапоги','Счистите грязь, затем смойте пену','Сапоги блестят!'],
 ['柯基梳毛','顺着毛流向下梳，带走毛球和叶片','柯基舒服极啦！','corgi','Corgi Grooming','Comb downward with the fur to remove burrs and leaves','One happy corgi!','Расчёсываем корги','Расчёсывайте сверху вниз по шерсти, убирая колтуны и листья','Корги доволен!'],
 ['锅具翻新','擦去焦痕，再抛光锅底','铜锅焕然一新！','pan','Pan Polish','Scrub the burnt marks, then polish','A shining pan!','Чистим сковороду','Сотрите нагар, затем отполируйте','Сковорода блестит!'],
 ['文具分类','把文具拖到对应的格子','书桌井井有条！','stationery','Stationery Sort','Match each item to its compartment','Everything in its place!','Сортируем канцелярию','Разложите предметы по ячейкам','Всё на месте!'],
 ['餐盘清洁','擦掉油渍，洗净泡沫','餐盘洁净如新！','plate','Dish Wash','Scrub grease and rinse the suds','Spotless plate!','Моем тарелку','Сотрите жир и смойте пену','Тарелка чистая!'],
 ['擦玻璃窗','用刮水器从上往下刮掉水痕','阳光照进来啦！','window','Window Shine','Pull the squeegee down to clear the glass','Let the sunshine in!','Моем окно','Ведите скребок сверху вниз, чтобы очистить стекло','Солнце в доме!'],
 ['水族箱护理','用捞网捞走水里的碎叶','鱼儿游得更开心！','aquarium','Aquarium Care','Scoop the floating leaves with the net','Happy little fish!','Уход за аквариумом','Выловите плавающие листья сачком','Рыбки довольны!'],
 ['种植花圃','把花苗拖入对应的花坑','花园开满鲜花！','garden','Flower Garden','Plant each flower in its matching spot','A garden in bloom!','Цветочный сад','Посадите цветы на свои места','Сад расцвёл!'],
 ['小鸭泡澡','冲掉泥点，搓洗小鸭','小鸭清爽啦！','duck','Duckling Bath','Rinse the mud, then wash the bubbles','A clean little duck!','Купаем утёнка','Смойте грязь и пену','Утёнок чистый!'],
 ['运动鞋护理','刷掉鞋面污渍，再擦干','鞋子恢复光彩！','sneaker','Sneaker Refresh','Scrub stains, then wipe dry','Fresh kicks!','Чистим кроссовок','Сотрите пятна и вытрите насухо','Кроссовок как новый!'],
 ['首饰收纳','把首饰放进对应的绒布格','闪闪发光的小收藏！','jewelry','Jewelry Organizer','Match jewelry to the velvet slots','Beautifully organized!','Шкатулка украшений','Разложите украшения по ячейкам','Украшения в порядке!'],
 ['打字机修复','逐个轻按松动的键帽','打字机修好啦！','typewriter','Typewriter Repair','Tap each loose keycap into place','Ready to type again!','Ремонт машинки','Нажмите на каждую клавишу','Машинка исправна!'],
 ['陶瓷修复','沿裂纹拖动修补胶，逐条填平','花瓶完好如初！','pottery','Pottery Repair','Trace each crack with repair glue','Beautifully restored!','Ремонт керамики','Проведите клеем вдоль каждой трещины','Ваза восстановлена!'],
 ['纸杯蛋糕装盒','将不同口味的蛋糕拖到对应位置','甜蜜礼盒完成！','cupcakes','Cupcake Box','Pack each cupcake in its matching slot','A sweet gift!','Коробка кексов','Разложите кексы по ячейкам','Сладкий подарок готов!'],
 ['蛋糕装饰','将水果和糖果摆到蛋糕对应位置','漂亮的庆祝蛋糕！','cake','Cake Decorating','Arrange fruit and sweets on the cake','A beautiful celebration cake!','Украшаем торт','Разложите фрукты и сладости','Праздничный торт готов!']
];
for(const row of expansion){
 levels.push(row.slice(0,4));
 for(let j=0;j<3;j++){const cn=row[j],en=row[4+j],ru=row[7+j];glossary.set(cn,en);russian.set(cn,ru);canonical.set(cn,cn);canonical.set(en,cn);canonical.set(ru,cn)}
}
function newTranslation(cn,en,ru){
 glossary.set(cn,en);russian.set(cn,ru);canonical.set(cn,cn);canonical.set(en,cn);canonical.set(ru,cn)
}
newTranslation('三十关全部完成！','All 30 levels complete!','Все 30 уровней пройдены!');
const newWash = {
 15:[['water','刷掉雨靴上的泥巴，再冲洗泡沫','brush'],['foam','用清水冲掉泡沫','spray']],
 17:[['polish','擦去焦痕，再抛光锅底','sponge'],['dry','擦亮铜锅','cloth']],
 19:[['polish','擦掉油渍，洗净泡沫','sponge'],['foam','用清水冲掉泡沫','spray']],
 20:[['dry','用刮水器从上往下刮掉水痕','squeegee']],
 23:[['water','冲掉泥点，搓洗小鸭','spray'],['lather','用海绵搓洗','sponge'],['foam','用清水冲掉泡沫','spray']],
 24:[['polish','刷掉鞋面污渍，再擦干','brush'],['dry','用毛巾擦干水珠','cloth']]
};
newTranslation('擦亮铜锅','Buff the copper to a shine','Отполируйте медь');
const newMasks={
 15:'M120 40 Q151 32 191 39 L185 122 Q196 145 189 166 Q134 186 99 170 L99 151 L122 129Z M207 39 Q245 32 284 40 L280 128 Q304 143 319 163 Q295 184 222 170 L207 154Z',
 17:'M99 116A102 101 0 1 0 303 116A102 101 0 1 0 99 116Z',
 19:'M91 112A108 102 0 1 0 307 112A108 102 0 1 0 91 112Z',
 20:'M94 16H300V182H94Z',
 23:'M151 91Q181 100 211 94Q246 95 258 131Q246 154 203 158Q163 158 152 140Q140 117 151 91Z',
 24:'M67 130Q80 117 113 115L153 84L182 53L228 70L248 90L309 101Q330 112 332 165L89 165Q69 160 67 130Z'
};
const newSortLevels=[18,22,25,28,29];
const newTapLevels=[26];
const newPieces={
 18:['✏️','📏','✂️','🖍️','🖌️','📎'],
 22:['🌷','🌻','🌼','🪻','🌸','🌺'],
 25:['💍','📿','💎','🌟','🦋','💖'],
 28:['🧁','🍫','🍓','🍋','🫐','🍒'],
 29:['🍓','🫐','🍒','🍋','🍊','⭐']
};
function extraSort(n){
 const symbols=newPieces[n];
 const [xs,ys]=({18:[[30,50,70],[34,62]],22:[[31,50,69],[53,70]],25:[[29,50,71],[31,58]],28:[[35,50,65],[41,64]],29:[[35,50,65],[24,40]]})[n];
 left=[2,5,0,3,1,4].map((k,i)=>{
   const item=n===28?'<span class="cupcake-icon"><i style="--icing:'+['#f899bd','#ffd267','#b8a1ee','#99d991','#8bd3ef','#ffa6cb'][k]+'">'+symbols[k]+'</i><b></b></span>':'<span aria-hidden="true">'+symbols[k]+'</span>';
   const bin=place('dock zen-dock',xs[k%3],ys[Math.floor(k/3)],item);
   const x=18+i*12.8,y=83;
   const el=place('cargo zen-cargo',x,y,item);
   return {el,bin,x,y,dock:true}
 });
}
function extraTargets(n){
 const coords=n===16?[[43,31],[53,36],[38,47],[59,48],[45,55],[51,65],[39,69],[60,67],[48,77]]:n===21?[[27,33],[40,29],[57,35],[71,44],[35,52],[49,60],[64,65],[25,68],[74,72],[54,77]]:n===26?[[29,50],[39,50],[49,50],[59,50],[69,50],[32,61],[44,61],[56,61],[67,61],[40,70],[60,70]]:[[46,30],[54,40],[43,49],[55,58],[48,68],[58,75]];
 left=coords.map(([x,y],i)=>{
   const cls=n===16?'burr':n===21?'leaf':n===26?'loose-key':'crack';
   const crack='M6 4 16 13 13 19 24 25 21 29 34 36';
   const el=place('zen-target '+cls,x,y,n===26?'<span>'+String.fromCharCode(65+i)+'</span>':n===27?'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="'+crack+'"/><path class="glue-fill" pathLength="100" d="'+crack+'"/></svg>':'');
   if(n===16||n===21)el.style.rotate=(rand()*70-35)+'deg';
   return {el}
 });
}
function setupNew(n){
 if(newSortLevels.includes(n))return extraSort(n);
 if(newWash[n])return beginWash();
 return extraTargets(n)
}
