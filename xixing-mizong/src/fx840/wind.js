// V8.4.0-R2 Silky Mythic Ink-Spirit Afterimages & Directional Sprint Wind-Ribbons.
// Smooth glowing spirit-silhouette Fresnel shader (ZERO wireframe hatching!) +
// curved shoulder airflow streamers + rear-swept V-chevron sonic air-break!
function skeleton(root){
 const list=[];root.traverse(o=>{if(o.isBone)list.push(o)});return list;
}

// Smooth Ink-Gold (Sun Wukong) & Ink-Jade (White Bone Spirit) Spirit-Phantom Material.
// Solid smoky-ink body core + broad velvety Fresnel glow rim + smooth bottom-up mist fade.
function makeEchoMaterial(id){
 const bone=id==='bone';
 const uniforms={
  uEchoFade:{value:0},
  uEchoAge:{value:0},
  uBodyColor:{value:new We(bone?0x112536:0x381b09)},
  uRimColor:{value:new We(bone?0x3ce4d6:0xf5a628)},
  uHotColor:{value:new We(bone?0xc8fff9:0xffebad)}
 };
const mat=new Dt({
  color:0x000000,emissive:0x000000,transparent:true,opacity:1,
  depthWrite:true,side:0,blending:1,toneMapped:false
 });
 mat.userData.echoUniforms=uniforms;
 mat.onBeforeCompile=function(sh){
  Object.assign(sh.uniforms,uniforms);
  sh.vertexShader='varying vec3 vEchoPos;varying vec3 vEchoV;varying vec3 vEchoN;\n'+
   sh.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vEchoPos=transformed;
    vEchoV=-mvPosition.xyz;
    vEchoN=transformedNormal;
   `);
  sh.fragmentShader=`
   uniform float uEchoFade,uEchoAge;
   uniform vec3 uBodyColor,uRimColor,uHotColor;
   varying vec3 vEchoPos,vEchoV,vEchoN;
  `+sh.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 nn=normalize(vEchoN+vec3(1e-5));
   vec3 vv=normalize(vEchoV+vec3(1e-5));
   float ndotv=clamp(abs(dot(nn,vv)),0.0,1.0);
   // Depth-written smooth spirit gradient (ZERO internal rib/wireframe self-overlap!)
   float fres=pow(max(0.0001,1.0-ndotv),1.9);
   float hNorm=clamp(vEchoPos.y*0.58,0.0,1.0);
   float liftFade=smoothstep(uEchoAge*0.60-0.05,uEchoAge*0.60+0.48,hNorm);
   vec3 col=mix(uBodyColor,uRimColor,clamp(0.35+hNorm*0.35+fres*0.48,0.0,1.0));
   col=mix(col,uHotColor,clamp(fres*fres*0.55,0.0,1.0));
   float alpha=clamp((0.30+fres*0.34)*liftFade*uEchoFade,0.0,0.62);
   if(alpha<0.02)discard;
   gl_FragColor=vec4(min(col,vec3(1.0)),alpha);
   return;
   #include <opaque_fragment>
  `);
 };
 mat.customProgramCacheKey=()=>'echo-spirit-840r3-'+id;
 return mat;
}

function newEcho(id,bank){
 const replica=rs(id),root=replica.root,mat=makeEchoMaterial(id);
 root.traverse(o=>{if(o.isSkinnedMesh)o.material=mat;else if(o.isMesh||o.isSprite)o.visible=false});
 root.visible=false;bank.root.add(root);
 return {root,mat,u:mat.userData.echoUniforms,bones:skeleton(root)};
}

function capturePose(source,wind,time,h){
 if(!wind.bones)wind.bones=skeleton(source.root);
 const slots=wind.poses??(wind.poses=[]);
 if(time-wind.lastPose<.032)return;
 wind.lastPose=time;
 const frame=slots.length>=14?slots.shift():{data:new Float32Array(wind.bones.length*7)};
 let i=0;
 for(const bone of wind.bones){bone.position.toArray(frame.data,i);bone.quaternion.toArray(frame.data,i+3);i+=7}
 frame.t=time;frame.yaw=h;frame.x=source.root.position.x;frame.y=source.root.position.y;frame.z=source.root.position.z;
 slots.push(frame);
}

function echoes(stage,id,bank,wind,t,amp,dash,brake,leaping){
 if(bank.calm||stage.hideSelf8&&id===stage.userVfx)return;
 const slots=wind.poses;if(!slots?.length)return;
 const active=max(dash,leaping?.95:0);
 if(active<.10&&amp<.52)return;
 const count=bank.low?1:(active>.32?3:2);
 const stack=bank.ghosts[id]??(bank.ghosts[id]=[]);
 const lags=[.062,.135,.220];
 for(let i=0;i<count;i++){
  const lag=lags[i]*(1+active*.36);
  let r=null;
  for(const pose of slots)if(pose.t<=t-lag+.008)r=pose;
  if(!r||t-r.t>.45)continue;
  const ghost=stack[i]??(stack[i]=newEcho(id,bank));
  if(ghost.bones.length!==wind.bones.length)continue;
  const ageFrac=sat((t-r.t)/.38);
  const fade=max(amp*.55,active)*(1-.26*i)*(1-ageFrac*.65)*(.68+active*.32);
  ghost.u.uEchoFade.value=fade;
  ghost.u.uEchoAge.value=sat(ageFrac*.82+i*.14);
  ghost.root.visible=fade>.04;
  if(!ghost.root.visible)continue;
  const drift=brake*(.12+.065*i);
  ghost.root.position.set(r.x+drift*sin(r.yaw),r.y,r.z+drift*cos(r.yaw));
  ghost.root.rotation.set(0,r.yaw,0);
  for(let j=0;j<ghost.bones.length;j++){
   const b=ghost.bones[j];b.position.fromArray(r.data,j*7);b.quaternion.fromArray(r.data,j*7+3);
  }
 }
}

function hush(bank,id){
 for(const ghost of bank.ghosts[id]||[])ghost.root.visible=false;
}

function runCloud(stage,v,bank,id,hidden){
 const t=v.time,a=v.actors[id],model=stage.models.get(id),bone=id==='bone';
 const key='wind'+id;
 hush(bank,id);
 if(hidden||!actorVisible(v,id)||v.end||!model.root.visible||stage.hideSelf8&&v.me===id){
  bank.fx.delete(key);return;
 }
 let wind=bank.fx.get(key);
 if(!wind||t<wind.time||t-wind.time>.35||hypot(a.x-wind.x,a.z-wind.z)>4.2){
  wind={time:t,x:a.x,z:a.z,h:a.yaw,trail:[],amp:0,turn:0,fast:0,lastPose:-1,lastSample:-1,stop:-10,step:0,speed:0};
  bank.fx.set(key,wind);
 }
 const dt=max(0,t-wind.time);
 const leaping=!!(a.leap&&!a.jumping&&!a.vault81);
 const haste=v.chase.owner===id&&v.chase.hasteUntil>t;
 const dash=max(a.sprintFX||0,haste?.88:v.chase.boost?.[id]>t?.68:0,leaping?.92:0);
 const moving=!(a.vault81||a.stun||a.down),speed=moving?min(a.speed||0,14):0;
 const h=model.root.rotation.y;

 if(dt>0){
  const turn=wrap(h-wind.h);
  wind.turn=mix(wind.turn,max(-1,min(1,turn/dt*.16)),1-exp(-dt*14));
  if(wind.speed>3.2&&speed<1.2&&moving&&!leaping&&t-wind.stop>.36){
   wind.stop=t;wind.drift=wind.h;wind.stopAt=pt(a.x,a.y,a.z);wind.burst=wind.fast;
  }
  wind.amp=mix(wind.amp,ease(.66,5.5,speed),1-exp(-dt*(speed>2?13:6)));
  wind.fast=mix(wind.fast,dash,1-exp(-dt*11));
  wind.speed=speed;wind.h=h;wind.x=a.x;wind.z=a.z;wind.time=t;
  if((speed>.65||leaping)&&(bone||dash>.05||a.swing>0)){
   if(!bank.calm&&(dash>.08||leaping||a.swing>0))capturePose(model,wind,t,h);
   if(!leaping&&t-wind.lastSample>=(bank.low?.052:.024)){
    wind.lastSample=t;
    wind.trail.push({x:a.x,y:a.y+.06,z:a.z,yaw:h,time:t,speed,turn:wind.turn,
     seed:wind.step++,dash,life:(.34+.16*sat(speed/6.5)+.28*dash)*(bank.calm?.5:1)});
   }
  }
  while(wind.trail.length&&wind.trail[0].time+wind.trail[0].life<t)wind.trail.shift();
 }
 if(!bone&&!wind.trail.length&&dash<=0&&wind.fast<.05&&!leaping)return;
 const brake=pulse(0,.12,.52,t-wind.stop);
 echoes(stage,id,bank,wind,t,wind.amp,wind.fast,brake,leaping);

 const tint=bone?aqua:gold,pale=bone?ice:sun,accent=bone?ash:crimson,dark=bone?voidInk:ink;
 const lit=bank.lit,fog=bank.veil;

 // Ground dust billows & embers trailing sprinting footsteps
 for(const m of wind.trail){
  const age=t-m.time,u=sat(age/m.life),f=(1-u)**1.55;
  if(u>=1)continue;
  const k=sat(m.speed/6.35),amp=k*(.55+.45*m.dash),alpha=amp*f;
  const seed=m.seed,S=sin(m.yaw),C=cos(m.yaw),side=(seed%2?1:-1)*(.16+.05*m.dash);
  const drift=(.18+brake*.72+m.dash*.30)*u,spill=side-(m.turn*.82)*u*u;
  const x=m.x+C*spill+S*drift,z=m.z-S*spill+C*drift,y=m.y+.04;
  const size=.28+.26*m.dash+.32*u,phase=seed*1.379;
  fog.sprite(x,y+.08+u*.24,z,size*1.45,size*.64,phase*.2,bone?ash:[.72,.54,.32],alpha*.44,1);
  if(seed%2===0&&m.dash>.22){
   const r=seed*5;
   const px=x+C*(rng(r+2)-.5)*(.35+u*1.1)-S*.32*u,pz=z-S*(rng(r+2)-.5)*(.35+u*1.1)-C*.32*u;
   const py=y+(.22+.48*rng(r+5))*sin(PI*sqrt(u));
   lit.sprite(px,py,pz,.024,.068,m.yaw,seed%4===0?accent:pale,.78*alpha,3);
  }
 }

 // Organic sinuous scarf/ground wind-streamers (replaces ruler-straight lane tracks!)
 const path=wind.trail;
 for(let i=1;i<path.length;i++){
  const pa=path[i-1],pb=path[i],u=(t-pb.time)/pb.life;
  if(u>1||abs(pa.y-pb.y)>.28)continue;
  const k=(.22+.78*pb.dash)*sin(sat(u)*PI)**.75;
  for(const side of [-1,1]){
   const w0=sin(pa.time*14+side*2.1)*.17,w1=sin(pb.time*14+side*2.1)*.17;
   const off0=side*(.22+.08*pa.dash)+w0,off1=side*(.22+.08*pb.dash)+w1;
   const p0=localPos(pa,off0,.11+.08*sin(pa.time*11+side),0),p1=localPos(pb,off1,.11+.08*sin(pb.time*11+side),0);
   fog.line(p0,p1,.042*k,dark,.24*k);
   lit.line(p0,p1,.015*k,side>0?pale:tint,.38*k);
   if(pb.dash>.22&&!bank.low){
    const sw0=side*(.30+.14*sin(pa.time*11+side)),sw1=side*(.30+.14*sin(pb.time*11+side));
    const h0=1.06+.16*sin(pa.time*9+side),h1=1.06+.16*sin(pb.time*9+side);
    const s0=localPos(pa,sw0,h0,-.10),s1=localPos(pb,sw1,h1,-.10);
    fog.line(s0,s1,.048*k*pb.dash,dark,.30*k*pb.dash);
    lit.line(s0,s1,.018*k*pb.dash,side>0?tint:pale,.56*k*pb.dash);
   }
  }
 }

 // Brake skid dust crescent
 if(t-wind.stop>=0&&t-wind.stop<.46){
  const k=(t-wind.stop)/.46,pos=wind.stopAt;
  fog.arc(pos,.24+.86*sqrt(k),.06,PI*.5-wind.drift-1.2,2.4,.18*(1-k),bone?ash:[.72,.54,.32],(1-k)*.56);
  lit.arc(pos,.22+.82*sqrt(k),.08,PI*.5-wind.drift-1.1,2.2,.045*(1-k),pale,(1-k)*.82);
 }

 // Sprint launch directional rear-swept V-chevron sonic air-break!
 const elapsed=t-(a.sprintStart??-9);
 if(elapsed>=0&&elapsed<.48&&!bank.calm){
  const u=elapsed/.48,p=a.sprintOrigin||a,power=1-u,ex=easeOutExpo(u);
  const fx=sin(a.yaw),fz=cos(a.yaw),rx=cos(a.yaw),rz=-sin(a.yaw);
  for(const side of [-1,1]){
   const apex=pt(p.x+fx*.32,p.y+.34,p.z+fz*.32);
   const tip=pt(p.x-fx*(.55+1.45*ex)+rx*side*(.48+1.15*ex),p.y+.18+.22*ex,p.z-fz*(.55+1.45*ex)+rz*side*(.48+1.15*ex));
   fog.line(apex,tip,.12*power,dark,.58*power);
   lit.line(apex,tip,.048*power,tint,.88*power);
   lit.line(apex,tip,.020*power,pale,.95*power);
  }
  lit.arc(p,.24+1.22*ex,.09,PI*.5-a.yaw+PI-.92,1.84,.075*power,tint,.82*power,0,.1);
  for(let i=0;i<(bank.low?6:16);i++){
   const ang=a.yaw+PI+(rng(i)-.5)*1.95,r=(.38+1.48*rng(i+3))*ex;
   lit.sprite(p.x+r*sin(ang),p.y+.12+.64*sin(PI*u)*rng(i+7),p.z+r*cos(ang),.022,.082*(1-u*.3),ang,i%3?pale:accent,power*.88,3);
  }
 }
}
