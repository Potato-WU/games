// V8.4.0 Core VFX Atlas, Procedural Brush Noise, & Zero-Alloc Geometry Sheet.
// Shared startup-baked textures (zero network requests, < 1.2 MB GPU memory).
const {sin,cos,PI,min,max,abs,sqrt,hypot,exp,atan2,floor,pow}=Math,TAU=PI*2;
const sat=x=>max(0,min(x,1)),mix=(a,b,k)=>a+(b-a)*k;
const smooth=u=>{u=sat(u);return u*u*(3-2*u)};
const ease=(a,b,t)=>smooth((t-a)/(b-a)),pulse=(a,b,c,t)=>ease(a,b,t)*(1-ease(b,c,t));
const easeOutExpo=u=>{u=sat(u);return u>=1?1:1-pow(2,-10*u)};
const easeOutBack=u=>{u=sat(u);const c1=1.70158,c3=c1+1;return 1+c3*pow(u-1,3)+c1*pow(u-1,2)};
const easeInCubic=u=>{u=sat(u);return u*u*u};
const fract=x=>x-floor(x),rng=i=>fract(sin(124.53*i+37.27)*45345.351);
const wrap=a=>atan2(sin(a),cos(a));
const pt=(x=0,y=0,z=0)=>new U(x,y,z);

// Oriental Mythic Dual Palette (3-value dark -> mid -> hot contrast per hero)
// Wukong: Xuan-Ink -> Vermilion -> Molten Gold -> Radiant Ivory
const ink=[.022,.038,.052],crimson=[.88,.21,.055],gold=[1,.52,.10],sun=[1,.84,.42],ivory=[1,.97,.86];
// White Bone Spirit: Abyss-Ink -> Deep Plum/Violet -> Spectral Jade -> Bone Frost
const voidInk=[.035,.025,.075],plum=[.58,.24,.94],violet=[.82,.64,1],aqua=[.18,.78,.78],ash=[.52,.66,.70],ice=[.78,.98,1];

function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function texture(c,repeat=false){
 const t=new ai(c);
 if(repeat){t.wrapS=1000;t.wrapT=1000}
 t.needsUpdate=true;return t;
}

// 4x2 (8-cell) Procedural Oriental VFX Alpha Atlas (512x256, baked once).
// Row 0 (v=.5..1): [0] Soft Flare, [1] Ink-Cloud Puff, [2] Faceted Shard, [3] 4-Point Molten Glint
// Row 1 (v=0..5):  [4] Dry-Brush Streak, [5] '定' Taoist Seal Glyph, [6] '幻' Phantom Glyph, [7] Cloud Scroll Curl
function atlas(){
 const c=canvas(512,256),g=c.getContext('2d');
 function glow(x,y,r,a){
  const q=g.createRadialGradient(x,y,0,x,y,r);
  q.addColorStop(0,'rgba(255,255,255,'+a+')');
  q.addColorStop(.44,'rgba(255,255,255,'+(a*.32)+')');
  q.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);
 }
 // Cell 0 (0,0)-(128,128): Radial soft flare
 glow(64,64,62,1);

 // Cell 1 (128,0)-(256,128): Billowy ink-cloud puff
 for(let i=0;i<78;i++){
  const a=i*2.4,r=34*sqrt(rng(i));
  glow(192+cos(a)*r,64+sin(a)*r*.62,7+21*rng(48+i),.075+.24*rng(82+i));
 }

 // Cell 2 (256,0)-(384,128): Sharp faceted bronze/bone shard
 g.save();g.translate(256,0);
 g.beginPath();
 g.moveTo(26,118);g.lineTo(44,62);g.lineTo(83,14);g.lineTo(96,38);
 g.lineTo(82,56);g.lineTo(86,74);g.lineTo(63,82);g.lineTo(49,112);g.closePath();
 const grad=g.createLinearGradient(30,40,94,95);
 grad.addColorStop(0,'#ffffff');grad.addColorStop(.46,'#ffffff');
 grad.addColorStop(.49,'#6c6c6c');grad.addColorStop(1,'#c6c6c6');
 g.fillStyle=grad;g.fill();g.lineWidth=2.5;g.strokeStyle='#fff';g.stroke();
 g.restore();

 // Cell 3 (384,0)-(512,128): Razor 4-point star glint (kills square sprites)
 glow(448,64,54,.36);
 g.fillStyle='#fff';g.beginPath();
 for(let i=0;i<8;i++){
  const r=i%2?7:60,a=i*PI/4;
  g.lineTo(448+r*cos(a),64+r*sin(a));
 }
 g.closePath();g.fill();

 // Cell 4 (0,128)-(128,256): Calligraphic dry-brush smear streak (horizontal)
 g.save();g.translate(0,128);
 for(let i=0;i<14;i++){
  const y=26+i*5.6+(rng(i+90)-.5)*3.5;
  const x0=8+rng(i+110)*22,x1=120-rng(i+130)*18;
  const h=1.8+rng(i+150)*4.8;
  const lg=g.createLinearGradient(x0,y,x1,y);
  lg.addColorStop(0,'rgba(255,255,255,0)');
  lg.addColorStop(.16,'rgba(255,255,255,'+(.55+.45*rng(i+170))+')');
  lg.addColorStop(.62,'rgba(255,255,255,'+(.45+.4*rng(i+190))+')');
  lg.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=lg;g.fillRect(x0,y-h*.5,x1-x0,h);
 }
 g.restore();

 // Cell 5 (128,128)-(256,256): Crisp calligraphic '定' Taoist Seal Glyph + broken square seal frame
 g.save();g.translate(128,128);
 glow(64,64,52,.22);
 g.strokeStyle='rgba(255,255,255,.82)';g.lineWidth=3.2;g.lineCap='round';
 // Broken octagonal/corner brackets (NOT a cheap circle!)
 for(const [sx,sy] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  g.beginPath();
  g.moveTo(64+sx*48,64+sy*26);g.lineTo(64+sx*48,64+sy*48);g.lineTo(64+sx*26,64+sy*48);
  g.stroke();
 }
 g.fillStyle='#ffffff';
 g.font='900 72px "STKaiti","KaiTi","FangSong","Songti SC","SimSun",serif';
 g.textAlign='center';g.textBaseline='middle';
 g.shadowColor='#ffffff';g.shadowBlur=6;
 g.fillText('定',64,67);
 g.restore();

 // Cell 6 (256,128)-(384,256): Crisp calligraphic '幻' Bone-Spirit Phantom Glyph + diamond talisman corners
 g.save();g.translate(256,128);
 glow(64,64,48,.18);
 g.strokeStyle='rgba(255,255,255,.78)';g.lineWidth=2.6;g.lineCap='round';
 // Diamond talisman corners
 g.beginPath();
 g.moveTo(64,10);g.lineTo(79,25);g.moveTo(64,10);g.lineTo(49,25);
 g.moveTo(64,118);g.lineTo(79,103);g.moveTo(64,118);g.lineTo(49,103);
 g.moveTo(10,64);g.lineTo(25,49);g.moveTo(10,64);g.lineTo(25,79);
 g.moveTo(118,64);g.lineTo(103,49);g.moveTo(118,64);g.lineTo(103,79);
 g.stroke();
 g.fillStyle='#ffffff';
 g.font='900 68px "STKaiti","KaiTi","FangSong","Songti SC","SimSun",serif';
 g.textAlign='center';g.textBaseline='middle';
 g.shadowColor='#ffffff';g.shadowBlur=6;
 g.fillText('幻',64,67);
 g.restore();

 // Cell 7 (384,128)-(512,256): Oriental Auspicious Cloud Scroll (祥云卷草)
 g.save();g.translate(384,128);
 glow(64,68,46,.34);
 g.strokeStyle='#ffffff';g.lineCap='round';g.lineJoin='round';
 g.lineWidth=11;
 g.beginPath();
 g.moveTo(14,84);
 g.bezierCurveTo(28,84,30,44,58,44);
 g.bezierCurveTo(86,44,96,68,78,80);
 g.bezierCurveTo(64,88,52,72,62,62);
 g.bezierCurveTo(70,54,82,66,112,72);
 g.stroke();
 g.lineWidth=5.5;
 g.beginPath();
 g.moveTo(22,98);g.bezierCurveTo(50,104,88,96,114,88);
 g.stroke();
 g.restore();

 return texture(c,false);
}

// Seamless periodic 256x256 anisotropic brush + organic noise texture for weapon/skill shaders.
// R = organic FBM, G = 4:1 dry-brush streaks along U, B = crisp 8:1 calligraphy fibers along U
function brushNoiseTex(){
 const sz=128,c=canvas(sz,sz),g=c.getContext('2d'),img=g.createImageData(sz,sz),d=img.data;
 function h2(x,y,px,py,seed){
  const fx=((x%px)+px)%px,fy=((y%py)+py)%py;
  return fract(sin(fx*127.1+fy*311.7+seed*74.7)*43758.5453);
 }
 function vnoise(u,v,px,py,seed){
  const x=u*px,y=v*py,ix=floor(x),iy=floor(y);
  let tx=x-ix,ty=y-iy;tx=tx*tx*(3-2*tx);ty=ty*ty*(3-2*ty);
  const a=h2(ix,iy,px,py,seed),b=h2(ix+1,iy,px,py,seed);
  const c0=h2(ix,iy+1,px,py,seed),d0=h2(ix+1,iy+1,px,py,seed);
  return mix(mix(a,b,tx),mix(c0,d0,tx),ty);
 }
 for(let y=0;y<sz;y++){
  const v=y/sz;
  for(let x=0;x<sz;x++){
   const u=x/sz;
   const r=.55*vnoise(u,v,4,4,1)+.30*vnoise(u,v,8,8,2)+.15*vnoise(u,v,16,16,3);
   const gg=.52*vnoise(u,v,3,14,11)+.33*vnoise(u,v,6,28,12)+.15*vnoise(u,v,12,56,13);
   const b=.45*vnoise(u,v,2,24,21)+.35*vnoise(u,v,4,48,22)+.20*vnoise(u,v,8,64,23);
   const idx=(y*sz+x)*4;
   d[idx]=Math.round(sat(r)*255);
   d[idx+1]=Math.round(sat(gg)*255);
   d[idx+2]=Math.round(sat(b)*255);
   d[idx+3]=255;
  }
 }
 g.putImageData(img,0,0);
 return texture(c,true);
}

class Sheet {
 constructor(group,tex,add,limit){
  const g=this.geo=new Je(),n=limit*4;this.n=0;this.limit=n;
  this.pos=new yt(new Float32Array(n*3),3);this.pos.setUsage?.(35048);
  this.tint=new yt(new Float32Array(n*4),4);this.tint.setUsage?.(35048);
  this.uv=new yt(new Float32Array(n*2),2);this.uv.setUsage?.(35048);
  g.setAttribute('position',this.pos);g.setAttribute('color',this.tint);g.setAttribute('uv',this.uv);
  const idx=new Uint16Array(limit*6);
  for(let i=0;i<n;i+=4)idx.set([i,i+1,i+2,i,i+2,i+3],i/4*6);
  g.setIndex(new yt(idx,1));
  const mat=new xt({map:tex,transparent:true,vertexColors:true,blending:add?2:1,side:2,depthWrite:false,toneMapped:false});
  const m=this.mesh=new ke(g,mat);m.frustumCulled=false;m.renderOrder=add?16:14;group.add(m);
  this.rt=pt();this.up=pt();
 }
 begin(cam){this.n=0;this.rt.set(1,0,0).applyQuaternion(cam.quaternion);this.up.set(0,1,0).applyQuaternion(cam.quaternion)}
 vertex(x,y,z,c,alpha,u=.125,v=.75){
  const i=this.n++;this.pos.setXYZ(i,x,y,z);this.tint.setXYZW(i,c[0],c[1],c[2],sat(alpha));this.uv.setXY(i,u,v);
 }
 // 4x2 atlas cell mapping: cells 0..3 top row (v .5..1), cells 4..7 bottom row (v 0..0.5)
 sprite(x,y,z,w,h,theta,col,alpha,cell=0){
  if(alpha<.004||this.n+4>this.limit||!(w>0&&h>0))return;
  const r=this.rt,b=this.up,C=cos(theta),S=sin(theta);
  const u0=(cell%4)*.25+.004,v0=cell<4?.504:.004;
  for(let i=0;i<4;i++){
   const sx=i===0||i===3?-w:w,sy=i<2?-h:h,dx=sx*C-sy*S,dy=sy*C+sx*S;
   this.vertex(x+dx*r.x+dy*b.x,y+dx*r.y+dy*b.y,z+dx*r.z+dy*b.z,col,alpha,u0+(sx>0?.242:0),v0+(sy>0?.492:0));
  }
 }
 // World-space oriented quad using explicit u/v cell
 quadCell(a,b,c,d,col,alpha,other=alpha,cell=4){
  if(this.n+4>this.limit||max(alpha,other)<.003)return;
  const u0=(cell%4)*.25+.005,u1=u0+.24,v0=cell<4?.505:.005,v1=v0+.49;
  this.vertex(a.x,a.y,a.z,col,alpha,u0,v0);
  this.vertex(b.x,b.y,b.z,col,alpha,u1,v0);
  this.vertex(c.x,c.y,c.z,col,other,u1,v1);
  this.vertex(d.x,d.y,d.z,col,other,u0,v1);
 }
 strip(a,b,c,d,col,alpha,other=alpha){
  if(this.n+4>this.limit||max(alpha,other)<.003)return;
  this.vertex(a.x,a.y,a.z,col,alpha);this.vertex(b.x,b.y,b.z,col,alpha);
  this.vertex(c.x,c.y,c.z,col,other);this.vertex(d.x,d.y,d.z,col,other);
 }
 line(a,b,w,col,alpha,other=alpha){
  if(this.n+4>this.limit||max(alpha,other)<.002)return;
  const r=this.rt,h=this.up,x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;
  const l=x*r.x+y*r.y+z*r.z,k=x*h.x+y*h.y+z*h.z,f=w/max(.00001,hypot(l,k));
  const dx=(l*h.x-k*r.x)*f,dy=(l*h.y-k*r.y)*f,dz=(l*h.z-k*r.z)*f;
  this.vertex(a.x+dx,a.y+dy,a.z+dz,col,alpha);this.vertex(a.x-dx,a.y-dy,a.z-dz,col,alpha);
  this.vertex(b.x-dx,b.y-dy,b.z-dz,col,other);this.vertex(b.x+dx,b.y+dy,b.z+dz,col,other);
 }
 // Tapered camera-facing velocity needle (stretched glint along world direction)
 needle(a,b,w,col,alpha){
  if(this.n+4>this.limit||alpha<.003)return;
  const r=this.rt,h=this.up,x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;
  const l=x*r.x+y*r.y+z*r.z,k=x*h.x+y*h.y+z*h.z,f=w/max(.00001,hypot(l,k));
  const dx=(l*h.x-k*r.x)*f,dy=(l*h.y-k*r.y)*f,dz=(l*h.z-k*r.z)*f;
  // Uses dry-brush cell 4 for crisp needle taper
  this.vertex(a.x+dx,a.y+dy,a.z+dz,col,alpha,.006,.01);
  this.vertex(a.x-dx,a.y-dy,a.z-dz,col,alpha,.006,.49);
  this.vertex(b.x-dx*.2,b.y-dy*.2,b.z-dz*.2,col,alpha*.25,.244,.49);
  this.vertex(b.x+dx*.2,b.y+dy*.2,b.z+dz*.2,col,alpha*.25,.244,.01);
 }
 arc(p,r,y,start,angle,width,col,alpha,rise=0,curl=0,fade=true){
  if(alpha<.004||r<.001)return;
  const n=max(6,Math.ceil(abs(angle)*7));
  for(let i=0;i<n&&this.n+4<=this.limit;i++){
   for(let j=0;j<4;j++){
    const u=(i+(j>1?1:0))/n,a=start+angle*u,inside=j===1||j===2;
    const k=fade?Math.pow(max(0,sin(u*PI)),.55):1;
    const d=r+curl*u+(inside?-width:width)*k;
    this.vertex(p.x+d*cos(a),p.y+y+rise*u+(inside?width*.44:0),p.z+d*sin(a),col,(inside?.12:1)*alpha*k);
   }
  }
 }
 // Ground-aligned flat quad (for directional fissures/brush decals, zero circle look)
 groundQuad(ax,az,bx,bz,y,halfW,col,alpha,cell=4){
  if(this.n+4>this.limit||alpha<.004)return;
  const dx=bx-ax,dz=bz-az,len=hypot(dx,dz)||.001,nx=-dz/len*halfW,nz=dx/len*halfW;
  const u0=(cell%4)*.25+.006,u1=u0+.238,v0=cell<4?.506:.006,v1=v0+.488;
  this.vertex(ax+nx,y,az+nz,col,alpha,u0,v0);
  this.vertex(bx+nx*.35,y,bz+nz*.35,col,alpha*.55,u1,v0);
  this.vertex(bx-nx*.35,y,bz-nz*.35,col,alpha*.55,u1,v1);
  this.vertex(ax-nx,y,az-nz,col,alpha,u0,v1);
 }
 end(){
  this.geo.setDrawRange(0,this.n/4*6);this.mesh.visible=this.n>0;
  if(this.n)this.pos.needsUpdate=this.uv.needsUpdate=this.tint.needsUpdate=true;
 }
}

function plasma(pool,p,y,s,col,power){
 const fx=pool.lit;
 fx.sprite(p.x,p.y+y,p.z,s*.78,s*.78,0,col,power*.36,0);
 fx.sprite(p.x,p.y+y,p.z,s*.34,s*.34,.35,ivory,power*.82,3);
}
function newBank(stage){
 const root=new qn(),tex=atlas(),noise=brushNoiseTex();stage.scene.add(root);
 const light=new Lf(0xffc966,0,6.5,2);root.add(light);
 const bank={root,tex,noise,light,lit:new Sheet(root,tex,true,3100),veil:new Sheet(root,tex,false,820),fx:new Map(),sash:[],ghosts:[],seen:-1};
 return bank;
}
function actorVisible(v,id){
 const a=v.actors[id];return !!a&&!a.concealed&&!a.hidden&&a.look===id;
}
function localPos(a,x,y,z){
 const c=cos(a.yaw),s=sin(a.yaw);return pt(a.x+x*c+z*s,a.y+y,a.z+z*c-x*s);
}
function oldBronze(radius,profile,color,sideCount=24,grain=.18){
 const xyz=[],colors=[],tri=[],g=new Je();
 for(let i=0;i<profile.length;i++){
  const [r,y,l]=profile[i];
  for(let j=0;j<sideCount;j++){
   const a=TAU*j/sideCount;xyz.push(r*radius*cos(a),y*radius,r*radius*sin(a));
   const lum=l*(1-grain*rng(i*47+j))*(.93+.07*sin(a*6));
   colors.push(color[0]*lum,color[1]*lum,color[2]*lum);
   if(i){const v=(i-1)*sideCount+j,u=(i-1)*sideCount+(j+1)%sideCount;tri.push(v,v+sideCount,u,u,v+sideCount,u+sideCount)}
  }
 }
 g.setAttribute('position',new yt(new Float32Array(xyz),3));g.setAttribute('color',new yt(new Float32Array(colors),3));g.setIndex(tri);g.computeVertexNormals();
 return new ke(g,new ua({vertexColors:true,side:2,shininess:44,specular:0xffd392,emissive:0x261204}));
}
