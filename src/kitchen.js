import * as T from 'three';
import {makeSkin,section,sources} from './natural.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const $=s=>document.getElementById(s),pi=Math.PI,{sin,cos,max,min,abs,sqrt,random}=Math,clamp=(v,a,b)=>max(a,min(b,v)),V=T.Vector3;
let seed=428;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})}catch(err){$('hint').textContent='请使用开启硬件加速的 Chrome 或 Edge 浏览器';throw err}
const screen=renderer.domElement;document.body.prepend(screen);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.OrthographicCamera(-11,11,7,-7,.1,110);
const tilt=.77,front=sqrt(1-tilt*tilt);
let pointer=null,roomX=1,roomZ=1,resizeBoard=null,cinema=false,kitchen=true,cherry,tiles,brushed;
const surfaceSources='KITCHEN_MAPS';
const ray=new T.Raycaster(),screenPlane=new T.Plane(new V(0,1,0),-.44);
function fit(){
 const a=innerWidth/innerHeight,W=max(13.4,min(22.6,Math.sqrt(295*a)),12.95*a),H=W/a;
 const sx=min(1.42,(W-.6)/22),sz=min(1.92,(H-.63)/12.32);
 if(resizeBoard)resizeBoard(sx/roomX,sz/roomZ,sx,sz);
 roomX=sx;roomZ=sz;
 Object.assign(cam,{left:-W/2,right:W/2,top:H/2,bottom:-H/2});
 cam.position.set(0,tilt*36,front*36+.13);
 cam.rotation.x=-Math.asin(tilt);
 cam.zoom=kitchen?(a<.95?.912:.855):1;
 if(cherry)cherry.map.rotation=a<.83?pi/2:0;
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
 renderer.setPixelRatio(min(devicePixelRatio,1.65,2400/innerWidth));renderer.setSize(innerWidth,innerHeight);
}
onresize=fit;fit();
function resetKnife(){
 screen.style.cursor='crosshair';pointer=null;
 held.set(pos.x+2.76*L.sz,0,pos.z-.05)
}
function projectAim(){
 if(!pointer||paused||state==='won')return;
 ray.setFromCamera(pointer,cam);
 if(ray.ray.intersectPlane(screenPlane,held)){
  held.x=clamp(held.x,-10.65*roomX,10.65*roomX);held.z=clamp(held.z,-7.78*roomZ,7.78*roomZ);held.y=0
 }
}
scene.background=new T.Color(0x235459);
scene.add(new T.HemisphereLight(0xfffaf2,0xffd6be,1.64));
let sun=new T.DirectionalLight(0xfff2de,2.03);sun.position.set(-4,10,-3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,bottom:-14,top:14,near:.5,far:32});sun.shadow.normalBias=.017;sun.shadow.intensity=.86;sun.shadow.bias=-.00025;scene.add(sun);
let rim=new T.DirectionalLight(0xdeffff,.68);rim.position.set(1,2,4);scene.add(rim);
const mat=(color,props)=>new T.MeshStandardMaterial({color,roughness:.64,...props});
function put(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
function group(...a){return put(a[0],new T.Group(),...a.slice(1))}
const mats=new Map();
function mesh(p,g,c,x,y,z,cast=true){
 if(!c.isMaterial){if(!mats.has(c))mats.set(c,mat(c));c=mats.get(c)}
 let m=put(p,new T.Mesh(g,c),x,y,z);m.castShadow=cast;m.receiveShadow=true;return m
}
let sphere=new T.SphereGeometry(1,24,16);
function ball(p,c,x,y,z,a,b=a,d=a,cast=true){let m=mesh(p,sphere,c,x,y,z,cast);m.scale.set(a,b,d);return m}
function box(p,c,x,y,z,a,b,d,r=.04){return mesh(p,new RoundedBoxGeometry(a,b,d,2,r),c,x,y,z)}
function cyl(p,c,x,y,z,a,b,h,n=40){return mesh(p,new T.CylinderGeometry(a,b,h,n),c,x,y,z)}
function tube(p,c,pts,r){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new V(...a))),16,r,7,false),c)}
function tex(w,h,draw){let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function flat(p,c,x,y,z,a,b){let m=mesh(p,new T.PlaneGeometry(a,b),c,x,y,z,false);m.rotation.x=-pi/2;return m}
const shadowMap=tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#311404e6');g.addColorStop(.54,'#38190480');g.addColorStop(1,'#38190400');c.fillStyle=g;c.fillRect(0,0,128,128)});
function shade(p,x,y,z,w,d,alpha=.46){return flat(p,new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity:alpha}),x,y,z,w,d)}
function wood(c,w,h,table=false){
 let n=table?13:16;
 for(let j=0;j<n;j++){
 let y=j*h/n,hh=h/n;
 c.fillStyle=table?['#216064','#20595c','#256867','#1c595d'][j%4]:['#c77b41','#cd8349','#c98041','#d0894e','#c98143'][j%5];c.fillRect(0,y,w,hh+1);
 c.save();c.beginPath();c.rect(0,y,w,hh);c.clip();
 for(let k=0;k<248;k++){
 let b=y+rand()*hh,x=rand()*w*1.3-w*.3,seed=rand()*30,l=w*(.02+.45*rand());
 c.beginPath();for(let i=0;i<l;i+=9)c.lineTo(x+i,b+4*sin(i/97+seed)+2*sin(i/32+seed)+rand()*1.1);
 c.strokeStyle=rand()<.55?'#401b07':'#fff2b8';c.globalAlpha=.034+rand()*.11;c.lineWidth=.6+rand()*3;c.stroke()
 }
 c.restore();c.fillStyle=table?'#082f33':'#8742163d';c.fillRect(0,y,w,table?6:2);c.fillStyle='#fff8ce50';c.fillRect(0,y+2,w,2)
 }
 if(table)return;
 let img=c.getImageData(0,0,w,h),d=img.data;
 for(let y=0;y<h;y++){
  let yy=y+.018*y*sin(.015*y);
  for(let x=0;x<w;x++){let i=4*(y*w+x);
   let wave=y+.75*sin(.027*x+.04*y)+2.5*sin(.008*x+.022*y)+.45*sin(x*.04);
   let extra=(rand()-.5)*13+3.5*sin(wave*1.69)+2.4*sin(wave*.56+sin(.007*x)) + 2.6*sin(.097*yy+.015*x);
   d[i]+=extra;d[i+1]+=extra;d[i+2]+=extra*.8
  }
 }
 c.putImageData(img,0,0);
 for(let i=0;i<230;i++){let x=w*(.15+.7*rand()),y=h*(.12+.76*rand()),a=rand()*pi,l=rand()**2*155+10;
 c.beginPath();c.moveTo(x,y);c.lineTo(x+l*cos(a),y+l*sin(a));c.lineWidth=rand()*2+.6;c.strokeStyle=rand()<.55?'#7f451e21':'#fff1bc55';c.stroke()}
 for(let [d,s,b] of [[5,'#ffe9a886',15],[0,'#a45328aa',14],[-4,'#633714aa',4]]){c.beginPath();c.roundRect(40,40+d,w-80,h-80,64);c.strokeStyle=s;c.lineWidth=b;c.stroke()}
 c.translate(w-169,h-119);c.rotate(-.07);c.lineWidth=6;c.strokeStyle='#8a451990';c.beginPath();c.moveTo(-78,0);c.bezierCurveTo(-54,-40,4,-40,36,-6);c.lineTo(67,-28);c.lineTo(67,28);c.lineTo(36,6);c.bezierCurveTo(4,40,-54,40,-78,0);c.moveTo(-29,-24);c.quadraticCurveTo(-10,0,-29,24);c.moveTo(-44,0);c.arc(-48,0,4,0,pi*2);c.stroke()
}
const table=mat(0xd0e3ef,{map:tex(2048,2048,(c,w,h)=>wood(c,w,h,true))});table.map.wrapS=table.map.wrapT=T.RepeatWrapping;table.map.repeat.set(3,3);
const counter=flat(scene,table,0,-.49,0,65,65);
shade(scene,0,-.48,.13,29,22,.76);
let bw=22,bd=16;const spice=group(scene);
function slab(p,c,w,d,h,r,y,bevel=.06){
 let sh=new T.Shape(),a=w/2,b=d/2;
 sh.moveTo(-a+r,-b);sh.lineTo(a-r,-b);sh.quadraticCurveTo(a,-b,a,-b+r);sh.lineTo(a,b-r);sh.quadraticCurveTo(a,b,a-r,b);sh.lineTo(-a+r,b);sh.quadraticCurveTo(-a,b,-a,b-r);sh.lineTo(-a,-b+r);sh.quadraticCurveTo(-a,-b,-a+r,-b);
 let g=new T.ExtrudeGeometry(sh,{depth:h,bevelSegments:4,bevelSize:bevel,bevelThickness:bevel,curveSegments:12}),{position:u,uv}=g.attributes;
 for(let i=0;i<u.count;i++)uv.setXY(i,u.getX(i)/w+.5,u.getY(i)/d+.5)
 let m=mesh(p,g,c,0,y-h-bevel,0);m.rotation.x=-pi/2;return m
}
const board=group(scene);
const boardEdge=slab(board,0xa0552a,bw-.05,bd-.05,.28,.46,-.1,.09);
const boardTop=slab(board,mat(0xf9f6ea,{map:tex(3072,2560,wood)}),bw,bd,.057,.48,0,.068);
// Each prop lives on the board. Pieces get a short ballistic bounce, then slide.
const props=[], scraps=[], sprays=[];
function prop(type,x,z,r,a=0){
 const node=group(scene,x,0,z);node.rotation.y=a;
 const o={type,node,x,z,r,a,vx:0,vz:0,w:0,bounce:0,active:true};
 props.push(o);return o
}
function resetTable(){
 for(const o of props){
  o.node.visible=o.active=true;o.node.position.set(o.x,0,o.z);o.node.rotation.set(0,o.a,0);
  o.bounce=o.w=o.vx=o.vz=0;
 }
 for(const m of [...scraps,...sprays]){scene.remove(m.root);m.root.traverse(k=>{if(k.geometry&&k.geometry!==sphere)k.geometry.dispose()})}
 scraps.length=sprays.length=0;
}
const tomatoMat=mat(0xe72b14,{roughness:.23});
function red(x,z,r){
 const o=prop('tomato',x,z,r);
 let p=group(o.node,0,.91*r,0);p.scale.setScalar(r);
 ball(p,tomatoMat,0,0,0,1,.95,1);
 for(let j=0;j<5;j++)leaf(p,0,.916,0,.72,j*1.257);
 tube(p,0x48741a,[[0,.89,0],[0,1.12,0],[.16,1.23,0]],.056);
 shade(p,0,-.89,0,3,3,.65)
}
function leaf(p,x,y,z,size,a){
 let q=group(p,x,y,z);q.rotation.y=a;q.scale.setScalar(size);
 ball(q,0x45862a,0,0,.39,.225,.072,.48);
 tube(q,0x9fc434,[[0,.042,0],[0,.073,.43],[0,.036,.79]],.012)
}
function ring(p,c,x,y,z,r,t){let m=mesh(p,new T.TorusGeometry(r,t,10,44),c,x,y,z);m.rotation.x=pi/2;return m}
function citrus(p,x,z,y,lime){
 let a=group(p,x,y,z);a.rotation.y=rand()*4;
 cyl(a,lime?0x8cb634:0xf6b211,0,0,0,.68,.68,.155);
 cyl(a,0xfff2bb,0,.08,0,.63,.63,.014);
 for(let j=0;j<9;j++){mesh(a,new T.CylinderGeometry(.564,.564,.012,10,1,false,j*pi*2/9,.65),lime?0xc4dc52:0xffcd23,0,.096,0);let b=j*pi*2/9+.25;ball(a,0xffffad,sin(b)*.38,.105,cos(b)*.38,.018,.006,.08).rotation.y=b}
}
function dish(x,z,sauce=false){
 let p=prop(sauce?'soy':'plate',x,z,sauce?.7:1.06).node;p.scale.setScalar(sauce?.44:.69);
 shade(p,0,.01,0,4,4);
 cyl(p,0xf6ecd4,0,.16,0,1.58,1.18,.28,64);
 ring(p,0xf5f8eb,0,.31,0,1.52,.093);ring(p,0x28618c,0,.378,0,1.444,.034);ring(p,0x297596,0,.31,0,1.28,.022);
 if(sauce){
  cyl(p,0x512715,0,.304,0,1.285,1.27,.04);
  for(let j=0;j<10;j++){let a=rand()*6.28,r=rand();ball(p,0xffd688,r*sin(a),.343,r*cos(a),.036,.017,.092).rotation.y=rand()*pi}
 }else{citrus(p,-.47,-.35,.407,false);citrus(p,.34,.38,.54,true);citrus(p,.54,-.41,.70,false)}
}
function salt(x,z,n=12){
 for(let i=0;i<n;i++){
  let dx=rand()-.5,dz=rand()-.5,r=.016+rand()*.034;
  ball(spice,i%5?0xfff7d9:0x4d2d21,x+dx*.83,r,z+dz*.91,r,r,r,true)
 }
}
function onion(x,z,a){
 let p=prop('onion',x,z,.28,a).node;
 for(let [q,l,c] of [[-.67,1.62,0x279347],[.32,.38,0x8abd48],[.7,.4,0xcddd79],[1.17,.56,0xfff8d9]])cyl(p,c,0,.122,q,.116,.119,l,16).rotation.x=pi/2;
 ball(p,0xfffadb,0,.128,1.38,.139,.13,.22);shade(p,0,.012,.04,.56,3.97,.44);
}
function pepper(x,z,a){
 let p=prop('chili',x,z,.32,a).node;
 let curve=new T.CatmullRomCurve3([new V(0,.18,-.73),new V(.03,.165,-.18),new V(.19,.13,.34),new V(.49,.105,.83)]);
 let g=new T.TubeGeometry(curve,22,.2,12,false),u=g.attributes.position;
 for(let i=0;i<u.count;i++){let t=Math.floor(i/13)/22,v=curve.getPointAt(t),r=.04+.96*(1-Math.pow(t,1.6));let b=new V().fromBufferAttribute(u,i).sub(v).multiplyScalar(r).add(v);u.setXYZ(i,b.x,b.y,b.z)}
 g.computeVertexNormals();mesh(p,g,0xee2813,0,0,0);
 ball(p,0x458220,0,.18,-.73,.183,.182,.127);
 tube(p,0x578e2b,[[0,.16,-.79],[-.04,.2,-.98],[-.16,.24,-1.05]],.048);
 shade(p,.1,.01,-.08,.73,2.17,.45).rotation.z=.26
}
function garlic(x,z,a){
 let p=prop('garlic',x,z,.31,a).node;
 ball(p,0xfff3d4,0,.175,0,.202,.182,.334);
 tube(p,0xfff0c9,[[0,.18,-.23],[.022,.2,-.32],[.081,.23,-.415]],.062);
 shade(p,0,.015,0,.75,1.05,.42)
}
dish(-7.99,-3.66);dish(-5.24,3.82,true);dish(8.39,4.12);dish(2.53,-4.63,true);
red(4.54,-3.88,.52);red(6.47,-3.54,.56);red(5.22,-2.64,.38);
red(-8.92,3.96,.62);red(-8.1,3.18,.47);red(8.6,-3.87,.57);
onion(8.34,.13,-.39);onion(7.35,.15,-.46);onion(-2.52,4.62,-1.21);onion(-8.68,.19,-.23);onion(-.22,-5.66,1.55);
pepper(-2.47,-3.83,-1.18);pepper(3.86,4.2,1.67);pepper(5.5,.57,-.62);pepper(-5.35,-4.51,1.3);
garlic(-4.34,-.52,-.63);garlic(-5.09,-.06,.22);garlic(3.42,2.28,.72);garlic(-1.07,4.2,.44);
salt(1.74,-1.98);salt(-2.69,1.83);salt(-1.51,-4.42);salt(4.93,.49);salt(2.06,3.93);salt(-5.37,-.97);
for(let i=0;i<16;i++){let a=i*2.39,r=2.39+rand()*3.54;let m=ring(spice,i%3?0x479626:0x8bbb41,r*sin(a)*1.3,.038,r*cos(a),.064+rand()*.036,.028);m.rotation.z=rand()*3;m.scale.x=1.22}
function eject(x,z,sgn,a,r,speed=2.7){
 let root=group(scene,x,r+.04,z);root.rotation.y=a;
 let v=new V(sgn*speed,1.75+random()*1.6,(random()-.5)*2.8).applyAxisAngle(new V(0,1,0),a);
 scraps.push({root,v,r,spin:sgn*(random()-.5)*4});return root
}
function splatter(x,z,c,n=12){
 while(sprays.length>140)scene.remove(sprays.shift().root);
 for(let i=0;i<n;i++){
 let a=random()*pi*2,r=.075+random()**2*1.04,w=.02+random()**2*.105;
 let root=ball(scene,c,x+r*sin(a),.016,z+r*cos(a),w,.008,w*(1+random()),false);
 root.rotation.y=a;sprays.push({root})
 }}
function split(o,a){
 const {x,z}=o.node.position;
 o.active=o.node.visible=false;
 if(o.type==='tomato'){
 splatter(x,z,0xc83112,19);
 for(let side of [-1,1]){
 let r=o.r,p=eject(x,z,side,a,r*.57,2.4);
 let half=group(p);half.rotation.z=side*.32;
 let shell=mesh(half,new T.SphereGeometry(r,32,16,0,2*pi,pi/2,pi/2),tomatoMat,0,0,0);
 ball(half,0xff9260,0,.003,0,r,.016,r);
 ring(half,0xf3471a,0,.02,0,r*.91,r*.079);
 for(let j=0;j<3;j++){
 let b=2*pi*j/3,part=group(half,sin(b)*r*.48,.019,cos(b)*r*.48);part.rotation.y=b;
 ball(part,0xd43712,0,0,0,r*.37,.018,r*.28);
 for(let q=-1;q<=1;q++)ball(part,0xffcf77,q*r*.16,.02,0,r*.034,.011,r*.076,false).rotation.y=q*.6}
 }
 }else{
 let n=o.type==='onion'?10:o.type==='garlic'?5:7;
 let b=o.node.rotation.y;
 for(let j=0;j<n;j++){
 let t=(j/(n-1)-.5),q=t*(o.type==='onion'?2.67:o.type==='chili'?1.45:.42);
 let p=eject(x+sin(b)*q,z+cos(b)*q,j%2?-1:1,b,.067,random()*2.46+.25);
 if(o.type==='garlic')ball(p,0xfff6db,0,0,0,.142,.051,.195);
 else {let hot=o.type==='chili';ring(p,hot?0xe8290f:t>.23?0xd7e793:0x519d38,0,0,0,hot?.127:.092,.044);if(hot)ball(p,0xffbf50,.05,.006,0,.033)}
 }
 }
}
function tableHit(p,a,origin=null){
 let nearest,score=1e5;
 for(let o of props)if(o.active){
  let q=p;
  if(origin){
   const elevation=({soy:.18,plate:.42,onion:.13,chili:.16,garlic:.18,tomato:o.r*.94})[o.type]+o.node.position.y;
   q=new V(p.x,0,p.z+(elevation+screenPlane.constant)*front/tilt)
  }
  let [x,z]=relative(q,o.node.rotation.y,o.node.position);
  if(o.type==='chili')x-=clamp(.1+.32*z,0,.42);
  let d=Math.hypot(x,max(0,abs(z)-(o.type==='onion'?1.42:o.type==='chili'?.68:0)));
  if(d<o.r+.12&&d<score){score=d;nearest=o}
 }
 if(!nearest)return false;
 let o=nearest,v=o.node.position;
 if(o.type==='plate'||o.type==='soy'){
  o.bounce=3.28;o.w=(random()-.5)*10;
  let b=Math.atan2(v.x-p.x,v.z-p.z);o.vx=sin(b)*3.45;o.vz=cos(b)*3.45;
  if(o.type==='soy')splatter(v.x,v.z,0x592514,12);
  knock(2.44,.69)
 }else{split(o,a);knock(1.45,.68)}
 return true
}
function physics(dt){
 for(const o of props)if(o.active){
 let m=o.node,v=m.position;
 const dx=v.x-pos.x,dz=v.z-pos.z,l=Math.hypot(dx,dz);
 if(!first&&state!=='won'&&fish.position.y<(level?1.0:.71)&&l<o.r+.85&&l>.001){
  let f=(o.r+.85-l)*dt*135;
  o.vx+=dx/l*f;o.vz+=dz/l*f;o.w+=dx*f*.8
 }
 if(abs(o.vx)+abs(o.vz)+abs(o.bounce)+abs(o.w)<.002)continue;
 let drag=Math.exp(-dt*4.35);
 v.x=clamp(v.x+o.vx*dt,-11*roomX+1.44,11*roomX-1.44);v.z=clamp(v.z+o.vz*dt,-8*roomZ+1.65,8*roomZ-1.65);
 m.rotation.y+=o.w*dt;o.w*=drag;o.vx*=drag;o.vz*=drag;
 if(o.bounce!==0){o.bounce-=dt*23;v.y+=dt*o.bounce;if(v.y<=0){v.y=0;o.bounce=0}m.rotation.z=v.y*.95}
 }
 for(let {root,v,r,spin} of scraps){
 if(v.lengthSq()<.0001)continue;
 root.position.addScaledVector(v,dt);root.rotation.y+=spin*dt*min(1,v.length());
 v.y-=dt*14;
 if(root.position.y<r){root.position.y=r;v.y=abs(v.y)>.65?-v.y*.25:0;v.x*=Math.exp(-dt*8);v.z*=Math.exp(-dt*8)}
 }
}

const levels=[
 {name:'蓝背鲭',main:0x567683,dark:0x192f3d,light:0x8fa5a3,air:.245,rest:.225,range:2.94,sz:1.12,tip:'蓝背鲭 · 侧闪'},
 {name:'薄荷鲈',main:0x1ebcb0,dark:0x145877,light:0x66eccc,air:.22,rest:.175,range:3.42,sz:.91,tip:'薄荷鲈 · 二连跳'},
 {name:'紫电鲷',main:0x9253dc,dark:0x492680,light:0xfa75b5,air:.19,rest:.135,range:3.74,sz:.86,tip:'紫电鲷 · 急转'}
];
let level=0,L=levels[0],fish=group(scene),body,tail,fin,eye,lid,brow,rightHalf,fishShade=shade(scene,0,.018,0,4.75,2.26,.7);
const colors=x=>new T.Color(x);
let natural=true;
function thickness(x){return radius(x)*(level===0?.60:.83)}
function radius(x){
 let u=clamp((x+1.48)/2.96,0,1);
 if(level===0)return (.694-.376*u)*Math.pow(max(0,sin(pi*u)),.79)+.098*u**4;
 return (.83-.49*u+.08*sin(u*pi))*Math.pow(max(0,sin(pi*u)),.53)+.14*u**5
}
const silverSkin=tex(1536,768,(c,w,h)=>{
 const grad=c.createLinearGradient(0,0,0,h);
 for(const [y,v] of [[0,'#0e2f48'],[.15,'#174863'],[.30,'#2b7193'],[.40,'#74afb9'],[.51,'#c4dedb'],[.65,'#eef4ec'],[.84,'#eeeae2'],[1,'#bfbfbb']])grad.addColorStop(y,v);
 c.fillStyle=grad;c.fillRect(0,0,w,h);
 c.save();
 c.beginPath();c.moveTo(300,0);c.bezierCurveTo(535,175,410,520,323,h);c.lineTo(w,h);c.lineTo(w,0);c.clip();
 for(let j=0;j<14;j++){
  let x=366+j*91,y=180+rand()*121;
  c.beginPath();c.moveTo(x-56,-2);c.bezierCurveTo(x+31,90,x-14,139,x+51,y);
  c.bezierCurveTo(x+101,y+53,x+26,102,x+67,y*.59);
  c.bezierCurveTo(x+103,y*.63,x+46,53,x+4,-2);c.closePath();
  c.fillStyle='#092949b3';c.fill()
 }
 for(let j=0;j<32;j++)for(let i=0;i<42;i++){
  let x=290+i*31,y=(j+.5*(i%2))*25+11*sin(x/126+j*.1),a=1-.68*clamp((y-330)/250,0,1);
  c.globalAlpha=(.18+rand()*.21)*a;
  c.beginPath();c.moveTo(x,y-12);c.bezierCurveTo(x+19,y-8,x+19,y+8,x,y+12);
  c.strokeStyle='#072942';c.lineWidth=2.6;c.stroke();
  c.beginPath();c.ellipse(x+6,y-3,6,3,-.66,0,pi*2);c.fillStyle='#dcffff';c.fill();
 }
 c.restore();
 c.beginPath();c.moveTo(286,211);c.bezierCurveTo(496,228,448,411,329,590);
 c.lineWidth=12;c.strokeStyle='#e5f1df';c.stroke();c.lineWidth=7;c.strokeStyle='#244451';c.stroke();
 c.beginPath();c.moveTo(0,441);c.quadraticCurveTo(97,470,171,427);c.quadraticCurveTo(100,498,0,463);c.fillStyle='#182e3a';c.fill()
});
function silverFins(at){
 tail=fan(at(1.4),1.34,0,0,1,0,true);
 fan(at(-.32),-.32,.023,-.43,.83,.51);
 fan(at(.71),.71,.015,-.29,.445,.53);
 fan(at(.44),.44,-.014,.385,.495,-.73);
 fin=fan(at(-.57),-.57,thickness(-.57)*.99,.021,.69,-.12);
 eye=group(body,-1.07,thickness(-1.07)*.98,-.022);eye.scale.set(.79,.66,.79);
 ball(eye,0x13252d,0,.009,0,.132,.061,.132,false);
 ball(eye,0xd7bc75,0,.028,0,.117,.061,.117,false);
 lid=group(eye);
 ball(lid,0x101923,0,.059,0,.085,.062,.085,false);
 ball(lid,0xffffff,-.032,.117,-.019,.023,.012,.023,false);
 ball(lid,0xccefff,.034,.114,.02,.011,.01,.011,false);
 brow=null
}

function skin(p,start,end){
 let g=new T.BufferGeometry(),v=[],ind=[],col=[],uv=[],ns=level===0?128:238,nt=level===0?72:108;
 for(let j=0;j<=ns;j++){
  let x=start+(end-start)*j/ns,r=radius(x);
  // Close the caudal peduncle where the tail fin emerges.
  if(x>1.35)r*=Math.sqrt(max(0,1-((x-1.35)/.13)**2));
  for(let k=0;k<=nt;k++){
   let a=k/nt*2*pi,up=cos(a),z=r*sin(a),b=sin(a),xx=x+.072*sin(5*b+1.2*x);
   v.push(x,(level===0?.60:.83)*r*up,z);
   if(level===0){uv.push((x+1.48)/2.96,.5-.5*b)}else{
   let c=colors(L.main).lerp(colors(L.dark),max(0,-b)*.76).lerp(colors(L.light),max(0,b)*.86);
   if(b>.61)c.lerp(colors(0xfff0c2),clamp((b-.61)*4,0,1));
   let stripe=level===1?abs(sin(xx*6))-.42:abs(sin(xx*4+b*2))-.52;
   if(xx>-.55&&b<.75){

    if(level===1&&stripe<0&&b<.19)c.lerp(colors(L.dark),.79);
    if(level===2&&stripe<0)c.lerp(colors(0xffbb5e),.9);
    if(stripe>.056&&up>0){let u=xx*7,b1=b*5.6;let dist=((u+Math.floor(b1)*.5)%1+1)%1; if(abs((b1-Math.floor(b1))-(.30+.45*sin(dist*pi)))<.12)c.lerp(colors(0xffedcf),.17)}
   }
   col.push(c.r,c.g,c.b);}
   let n=j*(nt+1)+k;if(j<ns&&k<nt)ind.push(n,n+nt+2,n+nt+1,n,n+1,n+nt+2);
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ind);g.computeVertexNormals();
 g.userData.stride=nt+1;
 if(!level){
  g.deleteAttribute('color');g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  return mesh(p,g,mat(0xffffff,{map:silverSkin,roughness:.35,side:T.DoubleSide}),0,0,0)
 }
 let m=mesh(p,g,mat(0xffffff,{vertexColors:true,roughness:.39,side:T.DoubleSide}),0,0,0);return m
}
function fan(p,x,y,z,size,rot,tailFlag=false){
 let root=group(p,x,y,z);root.rotation.y=rot;root.scale.setScalar(size);
 const coords=(u,t)=>{
 if(!level){
  const len=tailFlag?.524+.42*Math.pow(abs(t),1.45):.81-.59*t*t;
  return [u*len,.025*sin(pi*u)+.014*cos(t*pi*9)*u,t*(.062+u*(tailFlag?.412:.212))]
 }
 let len=tailFlag?.62+.33*t*t:.88-.32*t*t;return [u*len,.12*sin(u*pi)+.036*cos(t*6*pi)*u,t*(.058+u*(tailFlag?.60:.42))]};
 let g=new T.BufferGeometry(),v=[],ind=[],col=[];
 for(let j=0;j<=20;j++)for(let i=0;i<=30;i++){
 let u=j/20,t=i/15-1;v.push(...coords(u,t));let c=colors(L.dark).lerp(colors(L.main),sin(u*2.6));if(!level)c.lerp(colors(L.light),u*(.48+.22*cos(t*pi*9)));else{if(u>.75)c.lerp(colors(L.light),.9);if(u>.94)c=colors(L.dark)}col.push(c.r,c.g,c.b);
 let n=j*31+i;if(j<20&&i<30)ind.push(n,n+1,n+31,n+1,n+32,n+31)}
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ind);g.computeVertexNormals();
 mesh(root,g,mat(0xffffff,{vertexColors:true,side:T.DoubleSide,roughness:.39}),0,0,0);
 for(let t=-.8;t<=.81;t+=level?.4:.16)tube(root,level?L.light:0x314957,[.09,.3,.55,.86].map(u=>coords(u,t)),level?.012:.005);
 return root
}
function clear(g){const gs=new Set(),ms=new Set();g.traverse(m=>{if(m.isMesh){if(m.geometry!==sphere)gs.add(m.geometry);if(!Array.from(mats.values()).includes(m.material))ms.add(m.material)}});g.clear();gs.forEach(x=>x.dispose());ms.forEach(x=>x.dispose())}
// Bend each transverse ring along a circular arc. The straight part beyond
// the bend inherits its tangent. Head details and fin roots ride the same frame.
let rig=null,dodge=null;
const axis=new V(),joint=new V(),turn=new T.Quaternion(),delta=new V();
function bindSpine(surface){
 const g=surface.geometry;
 const parts=body.children.filter(m=>m!==surface).map(m=>({
   m,anchor:m.userData.hinge??m.position.x,p:m.position.clone(),q:m.quaternion.clone()
 }));
 rig={g,v:g.attributes.position.array.slice(),norm:g.attributes.normal.array.slice(),parts,last:0};
 surface.frustumCulled=false;
}
function spineFrame(x,s,mag){
 const root=s>0?(level?.12:.048):(level?.364:.46),len=s>0?1.04:1.18,d=max(0,(x-root)*s);
 const a=min(d/len,1)*mag,extra=max(0,d-len);
 const radius=len/mag,dist=radius*sin(a)+extra*cos(a);
 const rise=radius*(1-cos(a))+extra*sin(a);
 const beta=s>0?.23:.34;
 axis.set(0,sin(beta),cos(beta));turn.setFromAxisAngle(axis,s*a);
 joint.set(d>0?root+s*dist:x,rise*axis.z,-rise*axis.y)
}
function curl(s,mag){
 if(!rig)return;
 if(rig.last===s*mag)return;
 rig.last=s*mag;
 const {g,v,norm,parts}=rig,{position,normal}=g.attributes;
 if(mag<.0001){
  position.array.set(v);normal.array.set(norm);
  for(const {m,p,q} of parts){m.position.copy(p);m.quaternion.copy(q)}
 }else{
  const stride=g.userData.stride;
  for(let j=0;j<position.count;j+=stride){
   const x=v[3*j];
   spineFrame(x,s,mag);
   for(let k=j;k<j+stride;k++){
    const off=k*3;
    delta.set(0,v[off+1],v[off+2]).applyQuaternion(turn).add(joint);
    position.setXYZ(k,delta.x,delta.y,delta.z);
    delta.fromArray(norm,off).applyQuaternion(turn);normal.setXYZ(k,delta.x,delta.y,delta.z)
   }
  }
  for(const {m,anchor,p,q} of parts){
   spineFrame(anchor,s,mag);
   delta.copy(p);delta.x-=anchor;delta.applyQuaternion(turn);
   m.position.copy(joint).add(delta);m.quaternion.copy(turn).multiply(q)
  }
 }
 position.needsUpdate=normal.needsUpdate=true
}
function evade(at){
 const [x,z]=relative(at),dx=x/L.sz;
 if(!within(at))return;
 // The blade crosses the short axis. Only fold an end when that clears its path.
 const s=dx<0?-1:1;
 let mag=0;
 if(dx<=-.945)mag=clamp(1.73+(dx+.945)*1.12,1.08,1.73);
 if(dx>=1.10)mag=clamp(2.03-(dx-1.1)*.83,1.1,2.03);
 if(mag){
   const same=dodge?.s===s;
   dodge={s,mag,age:0,from:same?abs(rig.last):0,hold:s>0?.185:.164};
   state='bend';phase=0;
   return
 }
 jump()
}
function flex(dt){
 if(!dodge)return;
 const d=dodge;d.age+=dt;
 const u=min(1,d.age/.052),t=clamp((d.age-d.hold)/.168,0,1);
 const strength=(d.from+(d.mag-d.from)*(1-(1-u)**3))*(1-t*t*(3-2*t));
 curl(d.s,strength);
 if(t===1){curl(d.s,0);dodge=null;if(state==='bend'){state='idle';phase=0}}
}

function buildFish(cut=null){
 rig=null;dodge=null;
 clear(fish);fish.scale.setScalar(L.sz);body=group(fish);rightHalf=group(fish);
 if(natural){
   const surface=put(body,makeSkin(level,-1.48,cut??1.36));
   const rear=cut===null?body:rightHalf;
   if(cut!==null){
     put(rear,makeSkin(level,cut,1.36));
     const {r,h,z}=section(level,cut);
     for(const [part,s] of [[body,1],[rightHalf,-1]]){
       for(const [i,a] of [1,.91,.64,.55,.25].entries()){
         const q=ball(part,[0xffedc7,0xffab6f,0xffddae,0xffa873,0xfff0cd][i],cut+s*i*.006,0,z,.023,a*h,a*r);
         q.castShadow=false;
       }
     }
   }
   tail=group(rear,1.36,0,0);
   put(tail,makeSkin(level,1.36,2.18,true));
   if(cut===null)bindSpine(surface);
   return
 }
 const surface=skin(body,-1.48,cut??1.48);
 if(cut!==null){
 skin(rightHalf,cut,1.48);
 for(let [p,s] of [[body,1],[rightHalf,-1]]){
 let r=radius(cut);for(let [i,a] of [1,.91,.64,.55,.25].entries()){
 let q=ball(p,[0xffedc7,0xffab6f,0xffddae,0xffa873,0xfff0cd][i],cut+s*i*.006,0,0,.023,a*thickness(cut),a*r);q.castShadow=false}
 }}
 const at=x=>cut!==null&&x>cut?rightHalf:body;
 if(!level){silverFins(at);if(cut===null)bindSpine(surface);return}
 tail=fan(at(1.44),1.36,0,0,1,0,true);
 fan(at(.24),.24,-.02,-.51,1.0,.77);
 fan(at(-.32),-.32,-.05,-.57,.71,1.26);
 fan(at(.53),.53,-.02,.44,.66,-.64);
 fin=fan(at(-.43),-.43,.49,.23,.74,-.44);
 tube(body,L.dark,[[-.55,.46,-.38],[-.46,.609,-.05],[-.5,.533,.31],[-.62,.37,.56]],.021).userData.hinge=-.52;
 eye=group(body,-.96,.421,-.124);eye.userData.hinge=-.96;
 ball(eye,0x732913,0,-.03,0,.347,.172,.344);
 ball(eye,0xfff9df,0,.012,0,.323,.203,.321);
 lid=group(eye);ball(lid,0x142334,0,.165,0,.213,.112,.214);ball(lid,0xffffff,-.075,.258,-.071,.070,.028,.07);ball(lid,0xdff8ff,.076,.265,.031,.03);
 brow=group(body,-.91,.42,-.465);brow.userData.hinge=-.96;tube(brow,0x46232a,[[-.225,-.009,-.014],[-.03,.048,-.069],[.18,.013,-.019]],.043);
 ball(body,L.dark,-1.428,.105,.13,.107,.135,.175);
 ball(body,L.light,-1.45,.128,.067,.104,.13,.079);ball(body,L.light,-1.432,.128,.23,.086,.103,.084);
 ball(body,0xf88376,-.873,.43,.31,.138,.046,.066).rotation.x=.54;
 for(let i=0;i<3;i++)ball(body,0xffdb9e,-.79+.075*i,.506+.020*i,.22+.06*(i%2),.021);
 if(cut===null)bindSpine(surface);
}
buildFish();
const knife=group(scene),steel=group(knife);
let bladeMap=tex(512,256,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,w*.74,h);['#627682','#eefbff','#93afba','#f8ffff','#9ebbc6','#6d8994'].forEach((s,i)=>g.addColorStop(i/5,s));c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let j=0;j<180;j++){c.fillStyle='rgba(255,255,255,'+rand()*.13+')';c.fillRect(0,rand()*h,w,1)}
 c.fillStyle='#38515a';c.beginPath();c.arc(55,52,17,0,2*pi);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();c.fillStyle='#49616a';c.font='bold 32px serif';c.fillText('鮮',425,70);
 c.fillStyle='#fffef6';c.fillRect(0,231,w,25);c.fillStyle='#4c697a';c.fillRect(0,226,w,4)
});
const steelmat=mat(0xc9dfef,{metalness:.18,roughness:.31});
box(steel,steelmat,0,.58,0,.105,1.12,2.35,.046);
let face=mesh(steel,new T.PlaneGeometry(2.29,1.073),new T.MeshBasicMaterial({map:bladeMap,side:T.DoubleSide}),-.055,.58,0,false);face.rotation.y=-pi/2;
box(steel,0xfafaf6,0,.034,0,.048,.068,2.29,.023);
box(steel,steelmat,0,.86,1.275,.186,.32,.4,.06);
box(steel,0x53251d,0,.86,2.09,.285,.38,1.45,.112);
for(let z of [1.46,2.71])box(steel,0xf4ae45,0,.86,z,.298,.385,.125,.05);
for(let z of [1.73,2.09,2.44])ball(steel,0xffcc79,-.141,.86,z,.021,.063,.063);
steel.scale.set(1.12,.91,.839);
const originalTop=boardTop.material,originalEdge=boardEdge.material,originalFace=face.material;
const inlay=mat(0x8e4e2d,{roughness:.65});
// Keep the sharpened edge, maker's mark and board channel aligned with the
// mesh even on wide or narrow screens. Both sides of the cleaver use steel.
const reverseFace=mesh(steel,face.geometry,originalFace,.055,.58,0,false);
reverseFace.rotation.y=pi/2;reverseFace.visible=false;
function updateKitchen(){
 const active=kitchen&&!!cherry;
 boardTop.material=active?cherry:originalTop;
 boardEdge.material=active?inlay:originalEdge;
 counter.material=active?tiles:table;
 face.material=active?brushed:originalFace;
 reverseFace.visible=active;
 if(active)reverseFace.material=brushed;
}
function surfaceImage(url){
 return new Promise((resolve,reject)=>{const a=new Image();a.onload=()=>resolve(a);a.onerror=reject;a.src=url})
}
const surfacesReady=Promise.all(surfaceSources.map(surfaceImage)).then(([timber,metal,stone])=>{
 const grain=tex(2048,1152,(c,w,h)=>{
  c.fillStyle='#b47745';c.fillRect(0,0,w,h);
  c.save();c.scale(w/2200,h/1600);
  c.save();c.beginPath();c.roundRect(27,27,2146,1546,28);c.clip();
  c.drawImage(timber,27,27,2146,1546);c.restore();
  for(const [dy,width,color] of [[3,15,'#fff3c875'],[0,12,'#79330d77'],[-3,6,'#72301473'],[3,4,'#e6a761ad']]){
   c.beginPath();c.roundRect(27,27+dy,2146,1546,28);c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  c.restore()
 });
 grain.center.set(.5,.5);grain.rotation=innerWidth/innerHeight<.83?pi/2:0;
 cherry=mat(0xf7efdf,{map:grain,bumpMap:grain,bumpScale:.012,roughness:.7});
 const tile=new T.Texture(stone);tile.colorSpace=T.SRGBColorSpace;tile.anisotropy=4;
 tile.wrapS=tile.wrapT=T.MirroredRepeatWrapping;
 tile.repeat.set(65/33,65/20);tile.offset.set((1-tile.repeat.x)*.5,(1-tile.repeat.y)*.5);
 tile.needsUpdate=true;
 tiles=mat(0xc9e1e4,{map:tile,bumpMap:tile,bumpScale:.022,roughness:.5});
 const laminate=tex(1024,512,(c,w,h)=>{
  c.drawImage(metal,0,0,w,h);
  c.strokeStyle='#e9f8ff';c.lineWidth=6;c.fillStyle='#293e47';
  c.beginPath();c.arc(101,90,32,0,2*pi);c.fill();c.stroke();
  c.font='bold 84px "Microsoft YaHei",sans-serif';c.fillStyle='#243e4dcc';c.fillText('鮮',808,138);
  const edge=c.createLinearGradient(0,452,0,h);
  edge.addColorStop(0,'#576c7b');edge.addColorStop(.14,'#cbe4ed');edge.addColorStop(.85,'#faffff');edge.addColorStop(1,'#90a7b3');
  c.fillStyle=edge;c.fillRect(0,452,w,60)
 });
 brushed=mat(0xe9f5ff,{map:laminate,metalness:.21,roughness:.34,emissive:0xffffff,emissiveMap:laminate,emissiveIntensity:.28});
 updateKitchen();
}).catch(e=>{console.error('厨房贴图无法载入',e);kitchen=false;fit();updateKitchen()});
const impactAt=.055, recoverAt=.135;
let pending=null;const slide=new V();
let marks=[],particles=[];
function burst(x,z,hit){
 for(let i=0;i<(hit?34:8);i++){
 let o=ball(scene,(hit?[0xffe754,0xffffff,0xff7231,0x51dcb9]:[0xfff7cd,0xffcc59])[i%(hit?4:2)],x,.04,z,.032+random()*.044,.041,.097,false);
 particles.push({o,v:new V((random()-.5)*6,random()*(hit?5:3)+1,(random()-.5)*5),life:.4+random()*.35})
 }}
function mark(x,z,a){
 let m=group(scene,x,.016,z);m.rotation.y=a;
 for(let j=0;j<2;j++)ball(m,j?0x954f25:0xffc585,j?.012:0,.001*j,0,.017,.003,1.1,false);
 marks.push(m);if(marks.length>25)scene.remove(marks.shift())
}

let rush=false,left=30,caught=0,tries=0;
function changeMode(timed){rush=timed;left=30;caught=tries=0;start(0,true)}
$('rush').onclick=()=>changeMode(!rush);
function rushDone(){
 state='done';let best=caught;
 try{best=max(Number(localStorage.getItem('fishhouse-table-rush'))||0,caught);localStorage.setItem('fishhouse-table-rush',best)}catch{}
 modal('30 秒挑战','切中 '+caught+' 条！','共 '+tries+' 刀　命中率 '+Math.round(100*caught/max(1,tries))+'%<br>最佳成绩 '+best+' 条','再来一局',()=>changeMode(true),'回到闯关',()=>changeMode(false))
}
let state,clock,elapsed,total,totalCuts,cuts,phase,pos,dir,target,base,fromA,goalA,airtime,jumps,swipe,held,paused=false,banner,silent=false,actx,buffer,first,blink=0,fx=0,fz=0,angle=0;
const touch=matchMedia('(pointer:coarse)').matches;
let clickSound='THOCK_BASE64';
function initAudio(){try{if(!actx){actx=new AudioContext();actx.decodeAudioData(Uint8Array.from(atob(clickSound),c=>c.charCodeAt(0)).buffer).then(x=>buffer=x)}if(actx.state==='suspended')actx.resume()}catch{}}
function knock(rate,amp=1){if(!buffer||silent)return;let s=actx.createBufferSource(),g=actx.createGain();s.buffer=buffer;s.playbackRate.value=rate;g.gain.value=amp;s.connect(g);g.connect(actx.destination);s.start()}
function hint(s){$('tip').hidden=!s;$('hint').textContent=s}
function say(s,duration=.85,good=false){$('call').textContent=s;$('call').hidden=false;$('call').classList.toggle('good',good);banner=duration}
function fmt(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s)%60).padStart(2,'0')+'.'+Math.floor(s*10%10)}
function start(n,reset=false){
 if(reset)total=totalCuts=0;
 level=n;L=levels[n];screenPlane.constant=level?-.76:-.44;state='idle';phase=clock=elapsed=cuts=banner=0;first=!rush||tries===0;paused=false;
 pos=new V(-.41,0,.05);angle=.021;if(rush&&caught){pos.set(random()*4.6-2.3,0,random()*2.5-1.25);angle=(random()-.5)*.65}else held=new V(2.64,0,.18);swipe=null;
 for(let m of marks)scene.remove(m);marks=[];for(let e of particles)scene.remove(e.o);particles=[];
 pending=null;buildFish();fishShade.visible=true;resetKnife();if(!rush||first)resetTable();
 $('call').hidden=$('veil').hidden=true;$('num').textContent='第 '+(n+1)+' 关';$('type').textContent=L.name;
 [...$('dots').children].forEach((e,i)=>e.className=i<=n?'on':'');
 $('count').textContent=(rush?tries:0)+' 刀';$('time').textContent=fmt(rush?left:0);$('time').style.color='';
 $('mode').textContent=rush?'回到闯关':'30 秒挑战';$('dots').style.display=rush?'none':'';
 $('again').title=rush?'重开挑战 (R)':'重玩本关 (R)';
 if(rush){$('num').textContent=caught+' 条';$('type').textContent='限时挑战'}screen.style.cursor='crosshair';
 hint(rush?(first?'第一刀开始计时':''):touch?'点按鱼身或食材':'左键或空格下刀')
}
function jump(repeat=false){
 if(dodge){curl(dodge.s,0);dodge=null}
 state='jump';phase=0;airtime=L.air*(repeat?.81:1)*(.95+.10*random());if(!repeat)jumps=0;
 base=pos.clone();fromA=angle;
 let opts=[];for(let i=0;i<24;i++){
 let a=random()*pi*2,d=L.range*(.82+random()*.28)*(repeat?.78:1);
 let t=new V(clamp(pos.x+cos(a)*d,-11*roomX+3.46,11*roomX-3.46),0,clamp(pos.z+sin(a)*d,-5.0*roomZ,5.12*roomZ));
 let score=t.distanceTo(pos)+t.distanceTo(swipe?swipe.pt:held)*.34+random()*.66;
 opts.push({t,score})}
 target=opts.sort((a,b)=>b.score-a.score)[0].t;
 goalA=(random()-.5)*(.44+level*.31);
 $('call').hidden=true;banner=0;
}
function relative(p,a=angle,center=pos){
 let dx=p.x-center.x,dz=p.z-center.z;
 return [dx*cos(a)-dz*sin(a),dz*cos(a)+dx*sin(a)]
}
function within(p){
 const [x,z]=relative(p);
 let u=x/L.sz;
 if(u< -1.56||u>2.31)return false;
 const reach=u>1.36?.18+.46*clamp((u-1.36)/.88,0,1):radius(u)*.71;
 return abs(z)<1.05+reach*L.sz
}
function strike(at=held){
 if(paused||state==='won'||state==='done')return;
 if(swipe){
  if(swipe.age>=recoverAt-.055)pending=at.clone();
  return
 }
 initAudio();if(first||!cuts)hint('');first=false;cuts++;if(rush)tries++;$('count').textContent=(rush?tries:cuts)+' 刀';
 swipe={pt:at.clone(),age:0,a:angle,hit:false,origin:cam.position.clone()};
 if(state==='idle'||state==='bend')evade(at);
 else if(state==='rest'&&within(at)){const x=relative(at)[0]/L.sz;if(x<=-.945||x>=1.10)evade(at)}
}
function impact(){
 const {pt:p,a}=swipe;swipe.hit=true;
 const [x,z]=relative(p);
 const offset=x/L.sz;
 const can=state==='rest' && ((offset-.29)/.68)**2+(z/(L.sz*.52))**2<1;
 if(can){
 state='won';phase=0;pending=null;if(rush){caught++;$('num').textContent=caught+' 条'}buildFish(offset);burst(p.x,p.z,true);say(cuts<=2?'漂亮！':'切中了！',1,true);hint(rush?'切中 '+caught+' 条，准备下一条！':'本关用时 '+fmt(elapsed)+'  ·  '+cuts+' 刀');knock(.79,1);screen.style.cursor='default'
 }else{
 if(!tableHit(p,a,swipe.origin)){mark(p.x,p.z,a);burst(p.x,p.z,false);knock(1+random()*.16,.83)}
 if(state==='rest'||state==='idle')evade(p);

 }
}
function update(dt){
 clock+=dt;phase+=dt;if(rush&&!first){left=max(0,left-dt);$('time').textContent=fmt(left);if(left<6)$('time').style.color='#ff9867';if(left<=0){rushDone();return}}else if(!first&&state!=='won'&&state!=='done'){elapsed+=dt;$('time').textContent=fmt(elapsed)}
 let h=0,roll=0,tip=0,dy=sin(clock*3.7);
 if(state==='jump'){
 let u=clamp(phase/airtime,0,1),arc=4*u*(1-u);h=arc*(level===1?.85:1.03);
 let t=u+.26*u*(1-u);
 pos.lerpVectors(base,target,t);angle=fromA+(goalA-fromA)*t+sin(pi*u)*.34;
 if(level===2){pos.z+=sin(u*2*pi)*.33;angle+=.43*sin(u*pi*2)}
 roll=sin(pi*u)*(level===2?1.24:.62);tip=-sin(2*pi*u)*.31;
 if(u>=1){knock(.56,.19);if(level===1&&jumps++===0)jump(true);
 else {
   state='rest';phase=0;
   slide.subVectors(target,base).normalize().multiplyScalar(.33+.105*level);
   slide.x=clamp(target.x+slide.x,-11*roomX+3.23,11*roomX-3.23)-target.x;
   slide.z=clamp(target.z+slide.z,-5.14*roomZ,5.29*roomZ)-target.z;
  }}
 }else if(state==='rest'){
 h=.055*Math.sin(min(1,phase/.078)*pi);
 const t=min(phase/L.rest,1);
 pos.copy(target).addScaledVector(slide,1-(1-t)**2);
 if(phase>=L.rest){state='idle';phase=0}
 }
 flex(dt);
 if(swipe){
  swipe.age+=dt;
  if(!swipe.hit&&swipe.age>=impactAt)impact();
  if(swipe.age>=recoverAt){
   swipe=null;
   if(pending){let at=pending;pending=null;strike(at)}
  }
 }
 let won=state==='won';
 fish.position.set(pos.x,(natural?[.33,.46,.54][level]:(level?.61:.331))*L.sz+h+dy*.018,pos.z);fish.rotation.order='YXZ';fish.rotation.set(roll+(natural?.38:0)+.035*dy,angle,tip+.016*dy);
 if(!won){
 let fl=state==='jump'?1:state==='rest'?.22:state==='bend'?.18:.42;
 const bow=rig?.last||0;
 tail.rotation.order='ZXY';
 if(bow>0){const tailBind=rig.parts.find(q=>q.m===tail);spineFrame(tailBind.anchor,1,bow);tail.quaternion.copy(turn);tail.rotateY(.11*sin(clock*27));tail.rotateZ(.10*sin(clock*16))}
 else tail.rotation.set(0,sin(clock*(state==='jump'?27:6))*fl*.7,sin(clock*8)*fl*.39);
 if(!natural){
 if(level)fin.rotation.z=.03+.23*sin(clock*7);else if(bow>=0)fin.rotation.z=.14+.055*sin(clock*7);else {spineFrame(-.57,-1,-bow);fin.quaternion.copy(turn);fin.rotateY(-.12);fin.rotateZ(-bow*.32)}
 eye.scale.z=(level?1:.79)*(state==='rest'?.65:1-.93*max(0,1-abs((clock%3.7)-3.5)*13));
 let [x,z]=relative(held);lid.position.set(clamp((x+1)*.057,-.081,.081),0,clamp(z*.08,-.071,.071));if(level===0)lid.position.multiplyScalar(.26);if(brow&&bow>=0)brow.rotation.y=state==='rest'?.42:-.22+.09*dy
 }
 }else{
 let u=min(phase/.4,1),k=1-(1-u)**3;
 body.position.set(-.37*k,.36*sin(u*pi),.09*k);rightHalf.position.set(.43*k,.65*sin(u*pi),-.08*k);
 body.rotation.z=.31*k;rightHalf.rotation.z=-.39*k;rightHalf.rotation.y=-.26*k;if(!natural)eye.scale.z=.2;
 if(rush&&phase>.39){start(caught%3);return}if(phase>.88){state='done';finish()}
 }
 let folded=rig?.last||0;fishShade.position.set(pos.x-folded*.18*cos(angle),.028,pos.z+folded*.18*sin(angle));fishShade.rotation.y=angle;fishShade.scale.set(L.sz*(1+h*.2-abs(folded)*.10),L.sz*(level?1:.68)*(1+h*.2),1);fishShade.material.opacity=.82-.37*h;
 physics(dt);
 if(banner>0){banner-=dt;let q=new V(pos.x,h+.85,pos.z-1.13).project(cam);$('call').style.left=(50+50*q.x)+'%';$('call').style.top=clamp(50-50*q.y,19,82)+'%'}if(banner<=0)$('call').hidden=true;
 let pt=swipe?swipe.pt:held,aimAngle=swipe?swipe.a:0;
 let u=swipe?swipe.age:1;
 let k=u<impactAt?(u/impactAt)**1.45:u<.076?1:max(0,1-(u-.076)/(recoverAt-.076))**2;
 if(swipe&&swipe.hit&&!won){let follow=1-k;pt=pt.clone().lerp(held,follow);aimAngle+=(angle-aimAngle)*follow}
 // The raised blade faces the cutting surface; the spine stays close to the cursor.
 const lift=1-k,ky=(1.54+.036*dy)*lift;
 knife.position.set(pt.x,ky,pt.z+(ky+screenPlane.constant*lift)*front/tilt);
 knife.rotation.y=aimAngle*k;
 steel.rotation.z=(kitchen?-.84:-.069)*lift;
 steel.rotation.x=.037*lift;
 if(won){knife.position.x+=min(phase*5,2.5);knife.position.y+=phase*2;knife.visible=phase<.55}else knife.visible=true;
 for(let i=particles.length-1;i>=0;i--){let e=particles[i];e.life-=dt;e.v.y-=10*dt;e.o.position.addScaledVector(e.v,dt);e.o.rotation.z+=dt*9;e.o.rotation.y+=dt*7;
 if(e.o.position.y<0||e.life<=0){scene.remove(e.o);particles.splice(i,1)}}

}
function modal(k,t,s,b,fn,alt='从头挑战',af=()=>start(0,true)){
 $('portrait').src=sources[level];$('portrait').alt=L.name;
 $('choices').hidden=state==='won'||state==='done';
 paused=true;$('veil').hidden=false;$('eyebrow').textContent=k;$('title').textContent=t;$('score').innerHTML=s;
 $('primary').textContent=b;$('primary').onclick=fn;$('secondary').textContent=alt;$('secondary').onclick=af
}
function finish(){
 const last=level===2;
 const secs=elapsed+total,num=totalCuts+cuts;
 let record='';if(last){try{let old=Number(localStorage.getItem('fishhouse-table-time'));if(!old||secs<old){localStorage.setItem('fishhouse-table-time',secs);record='新纪录！'}else record='最快纪录 '+fmt(old)}catch{}}
 modal(last?'三关全过':'第 '+(level+1)+' 关完成',last?'今日大厨！':L.name+' 到手！',last?'总用时 '+fmt(secs)+'　共 '+num+' 刀<br>'+record:'用时 '+fmt(elapsed)+'　共 '+cuts+' 刀<br>下一关 · '+levels[level+1].tip,last?'再挑战一次':'下一关　›',()=>{if(last)start(0,true);else{total=secs;totalCuts=num;start(level+1)}},'重玩本关',()=>start(level))
}
function toggle(){
 if(state==='won'||state==='done')return;
 if(paused){paused=false;$('veil').hidden=true;return}
 modal(rush?'30 秒挑战 · '+caught+' 条':'第 '+(level+1)+' 关 · '+L.name,'歇一会儿',L.tip+(touch?'<br>点按鱼身或食材下刀':'<br>左键或空格下刀 · F 切换全屏')+'<br>食材可以切，盘碟可以敲','继续游戏',toggle,'重新开始',()=>changeMode(rush))
}
$('sound').onclick=()=>{silent=!silent;$('vol').setAttribute('d',silent?'M17 9L23 15M23 9L17 15':'M16 8Q20 12 16 16M19 5Q25 12 19 19');$('sound').title=silent?'开启音效 (M)':'关闭音效 (M)';if(!silent)initAudio()};
$('pause').onclick=toggle;$('again').onclick=()=>rush?changeMode(true):start(level);
function move(e){
 if(paused||state==='won')return;
 pointer=new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);
 projectAim()
}
screen.onpointermove=move;
screen.onpointerdown=e=>{if(e.button===0&&!paused&&state!=='won'){move(e);strike()}};
screen.oncontextmenu=e=>e.preventDefault();
resizeBoard=(dx,dz,sx,sz)=>{
 board.scale.set(sx,1,sz);spice.scale.set(sx,1,sz);
 for(const o of props){o.x*=dx;o.z*=dz;o.node.position.x*=dx;o.node.position.z*=dz}
 for(const m of [...marks,...sprays.map(o=>o.root),...scraps.map(o=>o.root),pos,base,target,slide,held,pending,swipe?.pt]){
  if(m){let v=m.position||m;v.x*=dx;v.z*=dz}
 }
};
resizeBoard(roomX,roomZ,roomX,roomZ);
async function full(){
 if(cinema){cinema=false;syncFullscreen();return}
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else await document.documentElement.requestFullscreen()
 }catch{cinema=true;syncFullscreen()}
}
$('full').onclick=full;
document.addEventListener('fullscreenchange',syncFullscreen);
function syncFullscreen(){
 document.body.classList.toggle('cinema',cinema);
 const active=!!document.fullscreenElement||cinema;
 $('full').title=active?'退出全屏 (F)':'全屏 (F)';
 $('full').setAttribute('aria-label',active?'退出全屏':'全屏');
 $('expand').setAttribute('d',active?'M3 8H8V3M16 3V8H21M3 16H8V21M16 21V16H21':'M8 3H3V8M16 3H21V8M8 21H3V16M16 21H21V16');
 fit()
}
function switchSkin(){
 if(state==='won'||state==='done')return;
 const hold=dodge,bend=rig?.last||0;
 natural=!natural;buildFish();dodge=hold;
 if(bend)curl(Math.sign(bend),Math.abs(bend));
 $('styleSwitch').textContent=natural?'换回原版鱼 (V)':'换成豆包鱼 (V)';
 if(paused)toggle();
}
$('styleSwitch').onclick=switchSkin;
function switchKitchen(){
 if(state==='won'||state==='done')return;
 kitchen=!kitchen;updateKitchen();fit();
 $('kitchenSwitch').textContent=kitchen?'换回原厨房 (T)':'换成青瓷厨房 (T)';
 if(paused)toggle();
 projectAim()
}
$('kitchenSwitch').onclick=switchKitchen;
onkeydown=e=>{
 if(e.code==='KeyT'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)switchKitchen();
 if(e.code==='KeyV'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)switchSkin();
 if(cinema&&e.code==='Escape'){cinema=false;syncFullscreen();return}
 if(e.repeat)return;if(e.code==='Space'){e.preventDefault();if(paused)$('primary').click();else strike()}
 if(e.code==='KeyF'&&!e.ctrlKey&&!e.metaKey)full();
 if(e.code==='KeyP'||e.code==='Escape')toggle();if(e.code==='KeyR')$('again').click();if(e.code==='KeyM')$('sound').click()};

document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused&&!first)toggle()});
start(0,true);let last=performance.now();
function frame(now){
 let dt=min(.18,(now-last)/1000);last=now;
 if(!paused){while(!paused&&dt>.008){update(.008);dt-=.008}if(!paused)update(max(0,dt));renderer.render(scene,cam)}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
