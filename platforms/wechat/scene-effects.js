// Scene art ported from ../../extra.js. Coordinates are in the HTML scene's 400 × 225 space.
// Canvas controls animation and progress explicitly instead of browser CSS.
const SVG=require('./svg.js');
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
function careCover(d,top,bottom){
 return `<path d="${d}" fill="${top}"/>`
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
 28:()=>`<g transform="scale(${400/830} ${225/465})"><defs><linearGradient id="sort-lid-finish" x2=".28" y2="1"><stop stop-color="#ffe5e8"/><stop offset=".5" stop-color="#ffb4ce"/><stop offset="1" stop-color="#ec77a6"/></linearGradient></defs><g class="reward-box"><path d="M232 142H598Q609 143 613 156L654 351Q658 366 643 371H194Q178 369 181 356L217 156Q219 144 232 142Z" fill="url(#sort-lid-finish)" stroke="#b74f7c" stroke-width="3"/>
  <path d="M233 150H597Q604 151 606 160L647 352Q649 360 639 362H196Q187 362 189 354L225 161Q227 152 233 150Z" fill="none" stroke="#fff2df" stroke-width="5"/>
  <path d="M204 338 234 170H597L631 338Z" fill="none" stroke="#d46493" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>
  <path d="M417 291C396 276 364 259 364 231C364 202 400 195 417 219C434 195 470 202 470 231C470 259 438 276 417 291Z" fill="#fff3e9" stroke="#df729b" stroke-width="2"/>
  <path d="M391 251H443L436 267H398Z" fill="#ed87aa"/><path d="M389 250q-4-9 8-13-1-7 9-10 5-12 12-12 4 9 12 12 7 3 7 10 11 5 7 13Z" fill="#f7bc86"/></g></g>`,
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
 8:()=>[[76,45,.72],[133,96,.86],[193,97,1.1],[234,152,.68],[273,98,.78],[316,156,.87],[327,50,.62]].map(([x,y,size],i)=>rewardGlint(x,y,size,i%2?'#fff4cc':'#efffff',i*.08)).join(''),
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
 11:()=>`<defs><clipPath id="reward-blade"><path d="M140 101Q152 110 168 101Q177 104 190 104L328 105Q351 106 372 118Q351 128 327 131L183 133Q164 131 154 139Q148 132 138 129Z"/></clipPath><linearGradient id="reward-steel" x2="0" y2="1"><stop stop-color="#f8ffff" stop-opacity=".84"/><stop offset=".4" stop-color="#c6f9ff" stop-opacity=".34"/><stop offset=".53" stop-color="#fff" stop-opacity=".75"/><stop offset=".56" stop-color="#9dd8fa" stop-opacity=".17"/><stop offset="1" stop-color="#ccf9ff" stop-opacity=".56"/></linearGradient><linearGradient id="reward-steel-sweep"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".49" stop-color="#fff" stop-opacity=".86"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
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

function create(id){
 const art=sceneCareArt[id],face=careFaces[id],animal=animalBrows[id];
 let care=null,expr=null;
 if(art){
  const [color,progress,finish]=art;
  const light=id===38?'<rect class="care-dusk" width="400" height="225" fill="#271b63" stroke="none"/>':id===20?'<path class="care-light" d="M115 19H197L288 170H230Z" fill="#ffe6ad" stroke="none"/>':'';
  const cheeks=(careCheeks[id]||[]).map(([x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join('');
  care=SVG.parse(`<g fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${light}<path class="care-progress" d="${progress}"/><path class="care-finish" d="${finish}"/><g class="care-cheeks" fill="#f39480" stroke="none">${cheeks}</g>${animal?`<g class="care-brows" stroke="${animal[0]}" stroke-width="1.9">${animal[1].map(()=>'<path/>').join('')}</g>`:''}</g>`);
  const expression=careFaceArt(id)+careRewardArt(id);
  if(expression)expr=SVG.parse(`<g fill="none" stroke="none" transform="scale(${400/830} ${225/(id===7||id===14?464:465)})">${expression}</g>`);
 }
 let reward=sceneFinishRewards[id]?SVG.parse('<g>'+sceneFinishRewards[id]()+'</g>'):null;
 const animate=[];
 if(reward){
  const walk=n=>{if(n.attrs.class?.startsWith('reward-'))animate.push({n,cls:n.attrs.class,base:{...n.attrs}});n.children.forEach(walk)};
  walk(reward);
 }
 return {id,care,expr,reward,animate,face,animal,value:0};
}
const bounded=x=>Math.max(0,Math.min(1,x));
const set=(n,k,v)=>n?.setAttribute(k,v);
function drawCare(c,e,value,completed,review,paintedMood=false){
 if(!e?.care)return;
 // Before/after is a fresh visual state, not a screenshot with the old rewards.
 e.value=review?0:value;
 const v=e.value, root=e.care, find=s=>root.querySelector(s);
 set(find('.care-progress'),'opacity',v*.55);
 set(find('.care-finish'),'opacity',completed&&!review?.56:0);
 set(find('.care-cheeks'),'opacity',v*.34);
 set(find('.care-dusk'),'opacity',.24-v*.18);
 set(find('.care-light'),'opacity',v*.1);
 const ease=careEase(v),browOpacity=1-careEase(v,.44,.86);
 if(e.animal&&!paintedMood)e.animal[1].forEach(([x,y,cx,cy,endX,endY],i)=>{
  const mid=(y+endY)/2,n=find('.care-brows').children[i];
  set(n,'d',`M${x} ${y+(mid-y)*ease}Q${cx} ${cy+(mid-3-cy)*ease} ${endX} ${endY+(mid-endY)*ease}`);
  set(n,'opacity',browOpacity*.86);
 });
 SVG.draw(c,root);
 if(e.expr){
  set(e.expr.querySelector('.care-brow-cover'),'opacity',browOpacity);
  if(e.face&&!paintedMood)paintCareFace(e.face,e.expr.querySelectorAll('.care-eye'),e.expr.querySelectorAll('.care-mouth'),v);
  if(paintedMood){for(const cls of ['.care-eye','.care-mouth','.care-brow-cover'])for(const n of e.expr.querySelectorAll(cls))set(n,'opacity',0)}
  paintCareRewards(e.id,e.expr.querySelectorAll('.care-reward'),v,false);
  SVG.draw(c,e.expr);
 }
}
function drawReward(c,e,elapsed,lang){
 if(!e?.reward)return;
 const t=Math.max(0,elapsed/1000);
 for(const {n,cls,base} of e.animate){
  const v=name=>parseFloat((base.style||'').match(new RegExp('--'+name+':([^;]+)'))?.[1]||'0');
  const dt=t-v('reward-delay'),orig=+(base.opacity??1);
  let opacity=orig,transform='';
  switch(cls){
   case 'reward-reveal':opacity*=bounded((t-.13)/.56);break;
   case 'reward-travel': {
    const p=bounded(dt/Math.max(.01,v('reward-time'))),remain=(1-p)**1.1;
    opacity*=bounded(p/.19);
    transform=`translate(${v('reward-x')*remain} ${v('reward-y')*remain-5*Math.sin(p*Math.PI)})`;break;
   }
   case 'reward-glint':opacity*=dt<0?0:dt<2.1?.55+.45*Math.sin(Math.PI*((dt%1.05)/1.05)): .82;break;
   case 'reward-bird-wing':transform=`rotate(${-6+12*Math.sin(t*11)} 3 0) translate(3 0) scale(1 ${.6+.4*Math.sin(t*11)}) translate(-3 0)`;break;
   case 'reward-wing-leaf':transform=`scale(${.65+.35*Math.sin(t*24)} 1)`;break;
   case 'reward-tail':transform=`rotate(${12*Math.sin(t*13)} -8 0)`;break;
   case 'reward-pool-swim':transform=`translate(${v('fish-range')*Math.sin((t+v('fish-delay'))*Math.PI*2/v('fish-time'))} 0)`;break;
   case 'reward-steam':opacity*=.35+.65*Math.sin(Math.PI*((Math.max(0,t-.32)%1.65)/1.65));transform=`translate(0 ${3-6*((t%1.65)/1.65)})`;break;
   case 'reward-flame':transform=`translate(0 -28) scale(${1+.07*Math.sin(dt*12)} ${1-.05*Math.sin(dt*12)}) translate(0 28)`;break;
   case 'reward-pop':opacity*=bounded(dt/.38);transform=`scale(${.65+.35*bounded(dt/.48)})`;break;
   case 'reward-chalk':opacity*=bounded(dt/.7);break;
   case 'reward-chalk-hand':opacity*=lang===1?1:0;break;
   case 'reward-chalk-text':opacity*=lang===1?0:bounded(t/.65);set(n,'font-size',14);n.textContent=lang===2?'Всего доброго!':'祝你一切都好！';break;
   case 'reward-box':{const p=bounded(t/.68);opacity*=p;transform=`translate(0 142) scale(1 ${Math.max(.01,p)}) translate(0 -142)`;break;}
   case 'reward-lamp-glow':opacity*=bounded((t-.1)/.9);break;
   case 'reward-blade-sweep':opacity*=t<1?Math.sin(Math.PI*t):0;transform=`translate(${284*bounded(t)} 0)`;break;
  }
  set(n,'opacity',opacity);set(n,'transform',[base.transform,transform].filter(Boolean).join(' '));
 }
 c.save();c.globalAlpha*=bounded(t/.42);SVG.draw(c,e.reward);c.restore();
}
module.exports={create,drawCare,drawReward};
