import * as T from 'three';
export const sources='DB_TEXTURES';
const maps=sources.map(url=>{
 const tex=new T.TextureLoader().load(url);
 tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace;
 return tex
});
// Anatomy landmarks in 640-wide reference coordinates. Each sample describes
// the dorsal and ventral edges of the trunk, excluding the thin fin rays.
const data=[
 {mid:179,end:518,deep:.68,lines:[[28,181,181],[42,172,193],[80,148,215],[130,128,231],[182,118,243],[243,113,245],[294,117,242],[355,125,236],[425,144,218],[480,160,199],[518,168,192]]},
 {mid:175,end:500,deep:.78,lines:[[27,178,178],[45,162,195],[85,139,220],[140,115,242],[195,99,252],[247,90,258],[306,92,255],[360,104,241],[420,128,218],[465,143,202],[500,146,199]]},
 {mid:179,end:478,deep:.78,lines:[[35,201,201],[60,179,222],[104,141,241],[150,111,255],[200,85,263],[248,81,269],[300,89,268],[352,104,258],[390,121,240],[430,152,222],[460,163,210],[478,165,206]]}
];
const x0=-1.48,join=1.36;
export function section(i,x){
 const {mid,end,deep,lines}=data[i],left=lines[0][0],scale=(join-x0)/(end-left);
 const pixel=Math.min(end,Math.max(left,left+(x-x0)/scale));
 let j=1;while(j<lines.length-1&&lines[j][0]<pixel)j++;
 const a=lines[j-1],b=lines[j],t=(pixel-a[0])/(b[0]-a[0]);
 const top=a[1]+t*(b[1]-a[1]),base=a[2]+t*(b[2]-a[2]);
 const r=(base-top)*scale*.5;
 return {top,base,pixel,r,h:r*deep,z:((top+base)*.5-mid)*scale,scale}
}
export function makeSkin(i,start,stop,isTail=false){
 const {mid,end}=data[i],n=isTail?40:Math.max(24,Math.ceil((stop-start)*47));
 const pos=[],uv=[],index=[],steps=34,stride=(steps+3)*2;
 for(let j=0;j<=n;j++){
  const x=start+(stop-start)*j/n;
  const {top,base,pixel,h,scale}=section(i,x);
  const t=j/n,px=isTail?end+(623-end)*t:pixel;
  const depth=isTail?h*Math.pow(1-t,4)+.014*t:h;
  const fin=(y,side)=>{pos.push(isTail?x-start:x,side,(y-mid)*scale);uv.push(px/640,1-y/359.6875)};
  for(const sign of [1,-1]){
   const offset=pos.length/3;
   fin(5,.002*sign);
   for(let k=0;k<=steps;k++){
    const a=k*Math.PI/steps;
    const b=-Math.cos(a);
    fin((base+top+(base-top)*b)*.5,sign*depth*Math.sin(a));
    // Put the markings and eyes on the visible flank while keeping both fin seams fixed.
    uv[uv.length-1]+=(1-b*b)*(base-top)*.135/359.6875;
   }
   fin(329,.002*sign);
   if(j<n)for(let k=0;k<steps+2;k++){
    const p=offset+k,q=p+stride;
    if(sign>0)index.push(p,p+1,q,q,p+1,q+1);
    else index.push(p,q,p+1,q,q+1,p+1);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(index);g.computeVertexNormals();g.userData.stride=stride;
 const material=new T.MeshStandardMaterial({map:maps[i],color:0xb4c0c9,roughness:.68,alphaTest:.34,side:T.FrontSide,
   emissiveMap:maps[i],emissive:0xffffff,emissiveIntensity:.28});
 const m=new T.Mesh(g,material);m.castShadow=true;m.receiveShadow=true;
 return m;
}
