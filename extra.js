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

const squeezePointers=new Map();
let squeezeTarget=null,squeezeTimer;
function nearestPimple(x,y,extra=0){
 let target=null,nearest=Infinity;
 for(const p of left){
  const r=p.el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  const distance=Math.hypot(x-cx,y-cy);
  if(distance<=Math.max(17,r.width/2+6+extra)&&distance<nearest){target={p,x:cx,y:cy};nearest=distance}
 }
 return target;
}
function showPimpleSqueeze(target,span=0){
 clearTimeout(squeezeTimer);
 squeezeTarget?.p.el.classList.remove('squeezed');
 squeezeTarget=target&&{...target,span};
 const hands=$('squeeze-hands');
 hands.toggleAttribute('hidden',!target);
 hands.classList.toggle('holding',!!target&&!span);
 if(!target)return;
 target.p.el.classList.add('squeezed');
 Object.assign(hands.style,{left:target.x+'px',top:target.y+'px'});
 hands.style.setProperty('--squeeze-gap',(span?Math.min(38,span/2):30)+'px');
}
function clearPimpleSqueeze(){
 squeezePointers.clear();
 showPimpleSqueeze(null);
 showTouchAim(null,false);
}
function finishPimpleSqueeze(){
 const target=squeezeTarget;
 clearPimpleSqueeze();
 if(target&&!window.zenPaused&&!document.hidden&&!adBusy&&level===1)hit(target.p,target.x,target.y);
}
function startPimpleSqueeze(e){
 if(squeezePointers.size>=2)return;
 const x=e.clientX,y=e.clientY,touch=e.pointerType==='touch';
 const r=stage.getBoundingClientRect();
 if(x<r.left||x>r.right||y<r.top||y>r.bottom+56)return;
 const first=squeezePointers.values().next().value;
 if(first&&(!first.touch||!touch))return;
 const span=first?Math.hypot(x-first.x,y-first.y):0;
 if(first&&(span<12||span>150))return;
 const a=aimEvent(e);
 const target=first?nearestPimple((first.x+x)/2,(first.y+y)/2,5):nearestPimple(x,y,touch?5:0)||(touch?nearestPimple(a.x,a.y,5):null);
 if(!target&&!touch)return;
 squeezePointers.set(e.pointerId,{x,y,touch,startX:x,startY:y});
 document.body.setPointerCapture(e.pointerId);
 showPimpleSqueeze(target,span);
 if(touch){if(!target)showTouchAim(a);else showTouchAim(null,false)}
 if(target){
  beginPlay();
  if(!touch&&!first)squeezeTimer=setTimeout(finishPimpleSqueeze,440);
 }
}
function movePimpleSqueeze(e){
 const pointer=squeezePointers.get(e.pointerId);
 if(!pointer||squeezeTarget?.releasing)return;
 noteTouch(e);
 pointer.x=e.clientX;pointer.y=e.clientY;
 if(squeezePointers.size===1){
  const moved=Math.hypot(pointer.x-pointer.startX,pointer.y-pointer.startY)>18;
  if(pointer.touch&&moved){
   const a=aimEvent(e),target=nearestPimple(a.x,a.y,6);
   if(target?.p!==squeezeTarget?.p)showPimpleSqueeze(target);
   showTouchAim(a,!target);
  }else if(!pointer.touch&&moved)showPimpleSqueeze(null);
  return;
 }
 const [a,b]=squeezePointers.values();
 const span=Math.hypot(a.x-b.x,a.y-b.y);
 if(!squeezeTarget){const target=nearestPimple((a.x+b.x)/2,(a.y+b.y)/2,6);if(target)showPimpleSqueeze(target,span);return}
 const initial=squeezeTarget.span||span;
 const progress=Math.min(1,Math.max(0,(initial-span)/Math.max(8,initial*.28)));
 const gap=6+(Math.min(38,initial/2)-6)*(1-progress);
 $('squeeze-hands').style.setProperty('--squeeze-gap',gap+'px');
 if(progress>=.7&&!squeezeTarget.armed){squeezeTarget.armed=true;haptic(8)}
}
function endPimpleSqueeze(e){
 const pointer=squeezePointers.get(e.pointerId);
 if(!pointer)return;
 noteTouch(e);
 if(pointer.touch){
  // A successful pinch or single-finger press releases after lifting.
  if(squeezePointers.size===2){if(squeezeTarget){squeezeTarget.releasing=true;squeezeTarget.wasPinch=true;}squeezePointers.delete(e.pointerId);return}
  if(squeezeTarget&&(!squeezeTarget.wasPinch||squeezeTarget.armed))finishPimpleSqueeze();else clearPimpleSqueeze();
 }else clearPimpleSqueeze();
 showTouchAim(null,false);
}
function pimpleBurst(x,y){
 const el=document.createElement('span');el.className='pimple-burst';
 Object.assign(el.style,{left:x+'px',top:y+'px'});document.body.append(el);
 el.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:0},{offset:.28,transform:'translate(-50%,-19px) scale(1.18)',opacity:1},{transform:'translate(8px,-65px) rotate(35deg) scale(.55)',opacity:0}],{duration:560,easing:'ease-out'}).onfinish=()=>el.remove();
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
 spray:`<path d="M-30-9Q-16-3 1-3l2 5Q-13 5-29 13-21 6-14 3q-9 2-16 2l13-5Z" fill="url(#tool-water)" stroke="none"/>
  <path d="M-25-5-3 0m-23 9L-4 2" stroke="#e9fcff" stroke-width=".85" opacity=".78"/>
  <path d="m-28-7 2 1m-4 18 1-1m7-9 2 .1" stroke="#baf7ff" stroke-width="1.65"/>
  <path d="M6 6q0 7 6 8l8-3-1-4-6 3q-2-1-2-4Z" fill="url(#tool-rubber)"/>
  <path d="M1-6 13-11q4-1 7 3l9 14q2 3-1 7l-5 5q-3 2-5-1L9 5 1 7Z" fill="url(#tool-mint)" stroke="#335d6e"/>
  <path d="m16 7 7 10q2 0 4-4l2-3-7-9Z" fill="url(#tool-rubber)"/><path d="m22 9 3 4m-5-2 3 4" stroke="#a1c2c9" stroke-width=".75"/>
  <path d="M3-5q7-3 11-4 3 0 5 3L22-1m-8-5 2 2" stroke="#dcfff5" stroke-width="1.15" opacity=".79"/>
  <path d="m-6-4 8-3 4 3 1 8-8 4-5-3Z" fill="url(#tool-steel)"/><ellipse cx="-5.8" cy=".5" rx="2.2" ry="4.7" transform="rotate(-12 -5.8 .5)" fill="url(#tool-forged)"/><ellipse cx="-6" cy=".5" rx=".85" ry="2.4" fill="#c0eeff" stroke="none"/>`,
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
 if(el.dataset.tool!==tool){el.dataset.tool=tool;el.innerHTML=actionTools[tool]}
 Object.assign(el.style,{left:x+'px',top:y+'px'});
 el.removeAttribute('hidden');
 return el;
}
let hammerSwing;
function strikeHoof(e,selected){
 const x=e.clientX,y=e.clientY;
 const p=selected||findTarget(x,y);if(!p)return;
 const r=p.el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 beginPlay();
 const tool=showActionTool('hammer',cx,cy);
 hammerSwing?.cancel();
 hammerSwing=tool.animate([{rotate:'-26deg',translate:'0 -12px'},{rotate:'8deg',translate:'0 0',offset:.56},{rotate:'0deg',opacity:0}],{duration:230});
 hammerSwing.onfinish=()=>{if(tool.dataset.tool==='hammer')tool.setAttribute('hidden','')};
 if(++p.strikes===2){hit(p,cx,cy);return}
 p.el.classList.add('seated');
 haptic(9);texture('hammer');
 for(let i=0;i<3;i++)particle(cx,cy,'polish');
}
const targetTools={2:'shovel',12:'net',16:'comb',21:'net',27:'glue'};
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
  p.work=(p.work||0)+Math.min(distance,radius);
  const required=tool==='glue'?Math.max(12,r.height*.58):tool==='shovel'?9:5;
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
 filter.frequency.value=({water:2600,wool:410,polish:1450,dry:620,foam:970,click:3800,cut:5300,hammer:1850})[kind]||1900;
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
 const kind=[3,6,13,26,...newSortLevels].includes(level)?'click':level===2?(phase?'hammer':'sludge'):level===1?'foam':[12,21].includes(level)?'water':level===16?'wool':level===27?'polish':'cut';
 texture(kind);
 for(let i=0;i<4;i++)particle(x,y,kind==='hammer'?'polish':kind)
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
const toolWidths={spray:55,sponge:44,clippers:34,toothbrush:28,brush:40,squeegee:52,cloth:47,polish:36};
function washTravel(tool,a,b){
 const dx=b.x-a.x,dy=b.y-a.y;
 if(tool==='spray')return true;
 if(tool==='squeegee')return dy>0&&Math.abs(dx)<dy*2.5;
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
 const foam=kind==='foam'||kind==='lather',wool=kind==='wool',wet=kind==='dry';
 const palette=foam?['#97d8ee','#ffffff','#c6efff']:wool?['#f0caa0','#fffef1','#ffedcd']:wet?['#91dff844','#eeffff','#8cd6ef']:[12,14,21].includes(level)&&kind==='water'?['#467c42','#a1b94d','#38683c']:level===7?['#e9b550','#fff19b','#dd9334']:['#965731','#da9652','#754531'];
 c.save();
 c.clip(maskPath());
 c.globalAlpha=wet?.52:kind==='sludge'?.63:kind==='lather'?.28:.94;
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
 const [kind,msg,tool]=washes[level][index];
 paintMaterial(c,kind);
 surface={canvas,c,kind,tool,index,initial:remaining(c),stamp:0};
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
 const {canvas,c,kind,tool,index,initial}=surface;
 const r=canvas.getBoundingClientRect();
 const local=p=>[(p.x-r.left)*400/r.width,(p.y-r.top)*225/r.height];
 const [x,y]=local(b);
 if(x<0||x>400||y<0||y>225)return;
 showActionTool(tool,b.x,b.y);
 if(!washTravel(tool,a,b))return;
 c.globalCompositeOperation='destination-out';
 const width=toolWidths[tool];
 c.lineWidth=Math.max(width*.82,Math.min(width*1.35,width*410/r.width));
 c.lineCap='round';
 if(tool==='squeegee'){
   const [ax,ay]=local(a),half=width*.46;
   c.beginPath();c.moveTo(ax-half,ay);c.lineTo(ax+half,ay);c.lineTo(x+half,y);c.lineTo(x-half,y);c.closePath();c.fill();
 }else{c.beginPath();c.moveTo(...local(a));c.lineTo(x+.01,y);c.stroke()}
 const now=performance.now();
 if(now-surface.stamp>35){
   const contact=tool==='spray'?'water':kind==='lather'?'foam':kind;
   texture(contact);
   for(let i=0;i<3;i++)particle(b.x,b.y,contact);
   surface.stamp=now
 }
 const fraction=Math.min(1,(1-remaining(c)/initial)/.93);
 updateWash(fraction);
 const tick=Math.floor(fraction*10);if(tick>(surface.hapticStep||0)){surface.hapticStep=tick;haptic(7)}
 if(fraction<1)return;
 canvas.remove();surface=null;
 pop(880);
 if(index+1<washes[level].length){
   beginWash(index+1);
   stop()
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
   p.depth=Math.max(p.depth,y-23);
   p.el.style.backgroundImage='linear-gradient(to bottom,#fff9 '+Math.min(100,p.depth*2.2)+'%,transparent 0%),linear-gradient(#ff7a98 15%,#ffb847 18% 32%,#ffeb78 35% 48%,#63e4ae 52% 65%,#51c9ff 68% 82%,#b594fa 86%)';
   texture('cut');
   if(p.depth<39)return;
   haptic(10);p.el.classList.add('cut');p.el.style.backgroundImage='';
   left.splice(left.indexOf(p),1);
   score++;$('num').textContent=score;$('bar').style.width=score/total*100+'%';
   pop(400+score*65);
   for(let i=0;i<8;i++)particle(b.x,b.y,'cut');
   if(!left.length)complete();
   return
 }
}
// The welcome page starts play on a trusted user gesture.
