// Small SVG scene graph and Canvas renderer for the six original workshop scenes.
class Node {
 constructor(tag='g',attrs={}){this.tag=tag;this.attrs=attrs;this.children=[];this.textContent='';this.clientWidth=900;this.classList={add(){},remove(){},toggle(){}}}
 animate(frames,options={}){const motion={frames:frames.map((f,i)=>({...f,offset:f.offset??i/(frames.length-1)})),start:Date.now()+(options.delay||0),duration:Math.max(1,options.duration||1)};this.motion=motion;return {cancel:()=>{if(this.motion===motion)this.motion=null}}}
 append(n){n.parentNode=this;this.children.push(n)}
 remove(){if(this.parentNode){let a=this.parentNode.children,i=a.indexOf(this);if(i>=0)a.splice(i,1);this.parentNode=null}}
 get firstElementChild(){return this.children[0]}
 get lastElementChild(){return this.children[this.children.length-1]}
 set innerHTML(s){let root=parse("<g>"+s+"</g>");this.children=root.children;for(let ch of this.children)ch.parentNode=this}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]}
 querySelectorAll(s){let r=[];const test=n=>s[0]==='.'?(n.attrs.class||'').split(/\s+/).includes(s.slice(1)):s[0]==='['?Object.prototype.hasOwnProperty.call(n.attrs,s.slice(1,-1)):n.tag===s;const walk=n=>{for(let ch of n.children){if(test(ch))r.push(ch);walk(ch)}};walk(this);return r}
 querySelector(s){return this.querySelectorAll(s)[0]}
}
// Minimal Web Animations compatibility for workshop keyframes. Resting SVG
// attributes stay intact (fill:none); interpolation is sampled at render time.
function matrix(s){
 let a=[1,0,0,1,0,0];
 const mul=b=>{const [x,y,z,w,u,v]=a;const [p,q,r,t,e,f]=b;a=[x*p+z*q,y*p+w*q,x*r+z*t,y*r+w*t,x*e+z*f+u,y*e+w*f+v]};
 for(const m of String(s||'').matchAll(/([a-zA-Z]+)\(([^)]*)\)/g)){
  const v=nums(m[2]),x=v[0]||0,y=v[1]||0,r=x*Math.PI/180;
  if(m[1]==='translate')mul([1,0,0,1,x,y]);else if(m[1]==='translateX')mul([1,0,0,1,x,0]);else if(m[1]==='translateY')mul([1,0,0,1,0,x]);
  else if(m[1]==='scale')mul([x,0,0,v[1]??x,0,0]);else if(m[1]==='rotate'){if(v.length>2)mul([1,0,0,1,v[1],v[2]]);mul([Math.cos(r),Math.sin(r),-Math.sin(r),Math.cos(r),0,0]);if(v.length>2)mul([1,0,0,1,-v[1],-v[2]])}
 }
 return a;
}
function animated(node){
 const motion=node.motion;if(!motion)return node.attrs;
 const t=(Date.now()-motion.start)/motion.duration;if(t<0)return node.attrs;if(t>=1){node.motion=null;return node.attrs}
 const frames=motion.frames;let i=0;while(i+1<frames.length-1&&t>frames[i+1].offset)i++;
 const a=frames[i],b=frames[i+1],p=Math.max(0,Math.min(1,(t-a.offset)/Math.max(.0001,b.offset-a.offset))),f=1-(1-p)**2;
 let attrs={...node.attrs};
 if(a.opacity!==undefined||b.opacity!==undefined){let x=+(a.opacity??node.attrs.opacity??1),y=+(b.opacity??node.attrs.opacity??1);attrs.opacity=x+(y-x)*f}
 if(a.transform!==undefined||b.transform!==undefined){let x=matrix(a.transform??node.attrs.transform),y=matrix(b.transform??node.attrs.transform);attrs.transform='matrix('+x.map((v,i)=>v+(y[i]-v)*f).join(' ')+')'}
 return attrs;
}

function parse(markup){let root=new Node(),stack=[root];let re=/<\/?[\w:-]+(?:[^>"']|"[^"]*"|'[^']*')*>|[^<]+/g,m;while((m=re.exec(markup))){let t=m[0];if(t.startsWith('</')){stack.pop();continue}if(t[0]!=='<'){stack[stack.length-1].textContent+=t.trim();continue}let tag=t.match(/^<([\w:-]+)/)[1],a={};let ar=/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')|\s+([\w:-]+)(?=\s|\/?>)/g,v;while((v=ar.exec(t)))a[v[1]||v[4]]=v[2]??v[3]??'';let n=new Node(tag,a);stack[stack.length-1].append(n);if(!t.endsWith('/>'))stack.push(n)}return root.children[0]}
const nums=s=>(String(s||'').match(/[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:e[-+]?\d+)?/gi)||[]).map(Number);
function transform(c,s){for(let m of String(s||'').matchAll(/([a-zA-Z]+)\(([^)]*)\)/g)){let a=nums(m[2]);switch(m[1]){case'translate':c.translate(a[0],a[1]||0);break;case'scale':c.scale(a[0],a[1]??a[0]);break;case'rotate':if(a.length>2)c.translate(a[1],a[2]);c.rotate(a[0]*Math.PI/180);if(a.length>2)c.translate(-a[1],-a[2]);break;case'matrix':c.transform(...a);break;case'skewX':c.transform(1,0,Math.tan(a[0]*Math.PI/180),1,0,0);break;case'skewY':c.transform(1,Math.tan(a[0]*Math.PI/180),0,1,0,0);break}}}
function arc(c,x,y,rx,ry,ang,large,sweep,X,Y){rx=Math.abs(rx);ry=Math.abs(ry);if(!rx||!ry||x===X&&y===Y){c.lineTo(X,Y);return}let p=ang*Math.PI/180,co=Math.cos(p),si=Math.sin(p),dx=(x-X)/2,dy=(y-Y)/2,u=co*dx+si*dy,v=-si*dx+co*dy,k=u*u/(rx*rx)+v*v/(ry*ry);if(k>1){rx*=Math.sqrt(k);ry*=Math.sqrt(k)}let f=(large===sweep?-1:1)*Math.sqrt(Math.max(0,(rx*rx*ry*ry-rx*rx*v*v-ry*ry*u*u)/(rx*rx*v*v+ry*ry*u*u))),a=f*rx*v/ry,b=-f*ry*u/rx,cx=co*a-si*b+(x+X)/2,cy=si*a+co*b+(y+Y)/2,start=Math.atan2((v-b)/ry,(u-a)/rx),end=Math.atan2((-v-b)/ry,(-u-a)/rx);c.ellipse(cx,cy,rx,ry,p,start,end,!sweep)}
const cache=new Map();
function path(c,d){let t=cache.get(d);if(!t){t=String(d||'').match(/[a-df-zA-DF-Z]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:e[-+]?\d+)?/g)||[];if(cache.size>3000)cache.clear();cache.set(d,t)}let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;const mark=(a,b)=>{minX=Math.min(minX,a);minY=Math.min(minY,b);maxX=Math.max(maxX,a);maxY=Math.max(maxY,b)};let i=0,cmd='M',x=0,y=0,sx=0,sy=0,px=0,py=0,prev='';let count={M:2,L:2,H:1,V:1,C:6,S:4,Q:4,T:2,A:7,Z:0};while(i<t.length){if(/[A-Za-z]/.test(t[i]))cmd=t[i++];let u=cmd.toUpperCase(),rel=cmd!==u,k=count[u];if(k===undefined||i+k>t.length)break;let a=t.slice(i,i+k).map(Number);if(a.some(isNaN))break;i+=k;let X=j=>a[j]+(rel?x:0),Y=j=>a[j]+(rel?y:0),nx=x,ny=y;
 switch(u){case'M':nx=X(0);ny=Y(1);c.moveTo(nx,ny);sx=nx;sy=ny;cmd=rel?'l':'L';break;case'L':nx=X(0);ny=Y(1);c.lineTo(nx,ny);break;case'H':nx=X(0);c.lineTo(nx,y);break;case'V':ny=Y(0);c.lineTo(x,ny);break;case'C':nx=X(4);ny=Y(5);c.bezierCurveTo(X(0),Y(1),X(2),Y(3),nx,ny);px=X(2);py=Y(3);break;case'S':nx=X(2);ny=Y(3);c.bezierCurveTo(['C','S'].includes(prev)?2*x-px:x,['C','S'].includes(prev)?2*y-py:y,X(0),Y(1),nx,ny);px=X(0);py=Y(1);break;case'Q':nx=X(2);ny=Y(3);c.quadraticCurveTo(X(0),Y(1),nx,ny);px=X(0);py=Y(1);break;case'T':nx=X(0);ny=Y(1);px=['Q','T'].includes(prev)?2*x-px:x;py=['Q','T'].includes(prev)?2*y-py:y;c.quadraticCurveTo(px,py,nx,ny);break;case'A':nx=X(5);ny=Y(6);arc(c,x,y,a[0],a[1],a[2],a[3],a[4],nx,ny);break;case'Z':c.closePath();nx=sx;ny=sy;cmd='M';break}if(u==='C'){mark(X(0),Y(1));mark(X(2),Y(3))}else if(u==='S'||u==='Q')mark(X(0),Y(1));else if(u==='A'){mark(nx-Math.abs(a[0]),ny-Math.abs(a[1]));mark(nx+Math.abs(a[0]),ny+Math.abs(a[1]))}mark(nx,ny);x=nx;y=ny;prev=u}return Number.isFinite(minX)?[minX,minY,Math.max(1,maxX-minX),Math.max(1,maxY-minY)]:[0,0,100,100]}
function draw(c,node,style={fill:'#000',stroke:'none'},defs={}){let a=animated(node),k=node.tag;if(k==='title')return;if(k==='defs'){for(let n of node.children)if(n.attrs.id)defs[n.attrs.id]=n;return}if(a.visibility==='hidden'||a.display==='none'||+a.opacity===0)return;c.save();c.globalAlpha*=a.opacity===undefined?1:+a.opacity;transform(c,a.transform);let clip=defs[(a['clip-path']||'').slice(5,-1)];
 if(clip?.tag==='clipPath'){c.beginPath();for(const ch of clip.children){const b=ch.attrs;if(ch.tag==='path')path(c,b.d);else if(ch.tag==='rect')c.rect(+b.x||0,+b.y||0,+b.width,+b.height)}c.clip()}
 let s={...style};for(let p of ['fill','stroke','stroke-width','stroke-opacity','fill-opacity','stroke-linecap','stroke-linejoin','stroke-dasharray','font-size','font-weight','text-anchor'])if(a[p]!==undefined)s[p]=a[p];const n=(p,d=0)=>Number(a[p]??d);let bounds=[0,0,100,100];c.beginPath();let shape=true;
 if(k==='path')bounds=path(c,a.d);else if(k==='circle'||k==='ellipse'){let rx=k==='circle'?n('r'):n('rx'),ry=k==='circle'?rx:n('ry');if(rx>0&&ry>0)c.ellipse(n('cx'),n('cy'),rx,ry,0,0,Math.PI*2);bounds=[n('cx')-rx,n('cy')-ry,rx*2,ry*2]}else if(k==='rect'){let x=n('x'),y=n('y'),w=n('width'),h=n('height'),r=Math.min(n('rx'),w/2,h/2);bounds=[x,y,w,h];if(r>0){c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}else c.rect(x,y,w,h)}else if(k==='line'){c.moveTo(n('x1'),n('y1'));c.lineTo(n('x2'),n('y2'))}else if(k==='polygon'||k==='polyline'){let p=nums(a.points);c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);if(k==='polygon')c.closePath()}else shape=false;
 function color(v){if(!v?.startsWith('url('))return v;let grad=defs[v.slice(5,-1)];if(!grad)return '#fff4dc';let [x,y,w,h]=bounds;const f=(k,d)=>{let v=grad.attrs[k];return v===undefined?d:parseFloat(v)/(String(v).includes('%')?100:1)};let g;
 if(grad.tag==='radialGradient'){let cx=f('cx',.5),cy=f('cy',.5),r=f('r',.5);g=c.createRadialGradient(x+w*f('fx',cx),y+h*f('fy',cy),0,x+w*cx,y+h*cy,Math.max(w,h)*r)}else g=c.createLinearGradient(x+w*f('x1',0),y+h*f('y1',0),x+w*f('x2',1),y+h*f('y2',0));for(let n of grad.children){let a=n.attrs,v=a['stop-color']||'#fff',o=a['stop-opacity'];if(o!==undefined&&v.length===4&&v.startsWith('#'))v='#'+[...v.slice(1)].map(x=>x+x).join('');if(o!==undefined&&v.length===7)v+=Math.round(+o*255).toString(16).padStart(2,'0');g.addColorStop(parseFloat(a.offset||0)/(String(a.offset||'').includes('%')?100:1),v)}return g}
 if(shape){let alpha=c.globalAlpha;if(s.fill!=='none'){c.fillStyle=color(s.fill);c.globalAlpha=alpha*+(s['fill-opacity']??1);c.fill()}if(s.stroke!=='none'){c.strokeStyle=color(s.stroke);c.lineWidth=+(s['stroke-width']||1);c.lineCap=s['stroke-linecap']||'butt';c.lineJoin=s['stroke-linejoin']||'miter';c.globalAlpha=alpha*+(s['stroke-opacity']??1);if(c.setLineDash){let d=nums(s['stroke-dasharray']);if(a.pathLength&&k==='circle')d=d.map(x=>x*2*Math.PI*n('r')/+a.pathLength);c.setLineDash(d)}c.stroke()}c.globalAlpha=alpha}
 if(k==='text'){c.fillStyle=color(s.fill);c.font=(s['font-weight']||'normal')+' '+(s['font-size']||12)+'px Noto Sans CJK SC, PingFang SC, sans-serif';c.textBaseline='alphabetic';c.textAlign=s['text-anchor']==='middle'?'center':s['text-anchor']==='end'?'right':'left';c.fillText(node.textContent,n('x'),n('y'))}
 if(k==='svg'){let v=nums(a.viewBox);c.translate(n('x'),n('y'));if(v.length===4){c.scale(n('width',v[2])/v[2],n('height',v[3])/v[3]);c.translate(-v[0],-v[1])}}
 for(let ch of node.children)draw(c,ch,s,defs);c.restore()
}
function clone(n){let o=new Node(n.tag,{...n.attrs});o.textContent=n.textContent;o.clientWidth=n.clientWidth;for(let ch of n.children)o.append(clone(ch));return o}
module.exports={Node,parse,draw,clone};
