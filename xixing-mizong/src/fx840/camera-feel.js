// V8.4.0 AAA Combat Camera Feel, Real-Time Trauma Shake, FOV Curve, Hitstop & Screen-Edge Kinetic Overlay.
// Follows $game-feel and $build-game-camera-controls:
// - Real-time decaying trauma (continues decaying even during hitstop!)
// - Directional shake kick + FOV punch strictly restored after renderer.render()
// - Zero-nausea WCAG-safe screen-edge speedlines & warm-gold / cold-jade rim cues
// - Strictly disabled under prefers-reduced-motion; hitstop never freezes multiplayer (zn)!
const cameraFeel840=(()=>{
 const {sin,cos,min,max,exp,PI}=Math;
 const sat=x=>max(0,min(1,x));
 let trauma=0,shakeClock=0,kickX=0,kickY=0,kickZ=0;
 let fovImpulse=0,fovVel=0,sprintFov=0,edgeFlash=0,edgeTone='gold';
 let lastReal=0,lastSeenCue=-1,lastSwaps=-1,lastRound=null,hitstopPending=0;
 let fxOverlay=null;

 function ensureOverlay(){
  if(fxOverlay||typeof document==='undefined')return fxOverlay;
  const play=document.getElementById('play');
  if(!play)return null;
  const el=document.createElement('div');
  el.id='combatFx840';
  el.setAttribute('aria-hidden','true');
  play.appendChild(el);
  fxOverlay=el;
  return el;
 }

 function reset(){
  trauma=0;kickX=kickY=kickZ=0;fovImpulse=0;fovVel=0;sprintFov=0;
  edgeFlash=0;lastSeenCue=-1;lastSwaps=-1;lastRound=null;hitstopPending=0;
  if(fxOverlay){
   fxOverlay.style.setProperty('--speed','0');
   fxOverlay.style.setProperty('--rim','0');
  }
 }

 function addImpulse(tAmt,fovKick,dirYaw=0,tone='gold',rimAmt=0,stopSec=0){
  trauma=min(1,trauma+tAmt);
  fovVel+=fovKick;
  kickX+=sin(dirYaw)*tAmt*.085;
  kickZ+=cos(dirYaw)*tAmt*.085;
  kickY+=tAmt*.042;
  if(rimAmt>edgeFlash){edgeFlash=min(.85,rimAmt);edgeTone=tone}
  if(stopSec>hitstopPending)hitstopPending=min(.085,stopSec);
 }

 // Poll newly emitted authoritative combat events once per view frame (idempotent via timestamp cursor)
 function observe(stage,v){
  if(!v?.chase||v.cinema||v.end){
   if(fxOverlay){fxOverlay.style.setProperty('--speed','0');fxOverlay.style.setProperty('--rim','0')}
   return;
  }
  const c=v.chase,t=v.time,quiet=stage.quiet.matches;
  if(lastRound!==c||t<lastSeenCue-.05){
   lastRound=c;lastSeenCue=t;lastSwaps=c.swaps||0;trauma=0;fovImpulse=0;fovVel=0;edgeFlash=0;hitstopPending=0;
  }
  if(quiet)return;
  const me=v.actors[v.me],isMk=v.me==='monkey';
  const myTone=isMk?'gold':'jade';

  // Detect bell-steal reversal!
  if(c.swaps&&c.swaps!==lastSwaps&&!c.nextBell){
   lastSwaps=c.swaps;
   const stealTone=c.owner==='monkey'?'gold':'jade';
   const wonSteal=c.owner===v.me;
   addImpulse(wonSteal?.68:.52,wonSteal?28:18,me.yaw,stealTone,wonSteal?.72:.55,.075);
  }

  // Detect new authoritative combat/skill cues within 14m
  for(const ev of v.cues){
   const fx=ev.fx821;
   if(!fx||ev.time<=lastSeenCue)continue;
   const d=Math.hypot(ev.x-me.x,ev.z-me.z);
   if(d>15)continue;
   const att=fx.id===v.me?1:sat(1-(d-2)/13);
   const k=fx.kind,tone=fx.id==='monkey'?'gold':'jade';
   if(k==='goldHit'||k==='clawHit'){
    const meta=c.swingMeta?.[fx.id];
    const heavy=!!meta?.heavy;
    addImpulse((heavy?.58:.40)*att,(heavy?22:14)*att,fx.yaw??me.yaw,tone,(heavy?.48:.30)*att,(heavy?.058:.044)*att);
   }else if(k==='parryClash'){
    addImpulse(.64*att,24*att,me.yaw,'gold',.55*att,.066*att);
   }else if(k==='block'){
    addImpulse(.66*att,26*att,me.yaw,'gold',.62*att,.072*att);
   }else if(k==='seal'){
    addImpulse(.46*att,16*att,me.yaw,'gold',.44*att,.052*att);
   }else if(k==='rope'){
    addImpulse(.42*att,15*att,me.yaw,'jade',.42*att,.042*att);
   }else if(k==='fly'||k==='shade'){
    if(fx.id===v.me)addImpulse(.24,16,me.yaw,myTone,.24,0);
   }else if(k==='eyes'||k==='morph'){
    if(fx.id===v.me)addImpulse(.26,14,me.yaw,tone,.32,0);
   }else if(k==='ward'){
    if(fx.id===v.me)addImpulse(.30,12,me.yaw,'gold',.34,0);
   }else if(k==='staff'||k==='claw'){
    if(fx.id===v.me){
     const heavy=!!c.swingMeta?.[v.me]?.heavy;
     addImpulse(heavy?.18:.10,heavy?8:4,fx.yaw??me.yaw,myTone,0,0);
    }
   }else if(k==='sprint'||k==='sprintBone'){
    if(fx.id===v.me)addImpulse(.18,14,me.yaw,myTone,.20,0);
   }else if(k==='land'){
    if(fx.id===v.me)addImpulse(.20,6,me.yaw,myTone,0,0);
   }
  }
  lastSeenCue=t;
 }

 // Consumed by main loop b9 for single-player real-time hitstop (never runs in multiplayer or reduced motion)
 function consumeHitstop(){
  const s=hitstopPending;hitstopPending=0;return s;
 }

 // Wraps stage.lens.render with temporary trauma camera offset + dynamic FOV + edge overlay update
 function renderWithFeel(stage,v){
  const cam=stage.camera;
  const now=performance.now()*.001;
  const dt=lastReal>0?min(.05,max(.001,now-lastReal)):.016;
  lastReal=now;
  observe(stage,v);

  const quiet=stage.quiet.matches;
  const active=v?.chase&&!v.cinema&&!v.end&&!quiet;
  const me=active?v.actors[v.me]:null;

  // Decay trauma & springs in REAL TIME (never stalls during hitstop!)
  trauma=max(0,trauma-dt*2.45);
  const dec=exp(-dt*13);
  kickX*=dec;kickY*=dec;kickZ*=dec;
  edgeFlash=max(0,edgeFlash-dt*2.4);

  // Critically-damped spring for FOV impact punch
  fovVel+=(-95*fovImpulse-15.5*fovVel)*dt;
  fovImpulse=max(-3.5,min(7.5,fovImpulse+fovVel*dt));

  // Target steady speed/windup FOV delta
  let targetSpeedFov=0,speedLineAmt=0;
  if(me){
   const c=v.chase,t=v.time;
   const haste=c.owner===v.me&&c.hasteUntil>t?.9:0;
   const leap=me.leap&&!me.jumping&&!me.vault81?.95:0;
   const boost=c.boost?.[v.me]>t?.55:0;
   const dash=max(me.sprintFX||0,haste,leap,boost);
   // Subtle focus tighten during heavy attack wind-up before explosive release!
   const meta=c.swingMeta?.[v.me];
   const windTight=meta&&me.swing>0&&t<meta.hitAt&&meta.heavy?-2.1*sat((t-meta.start)/max(.1,meta.hitAt-meta.start)):0;
   targetSpeedFov=dash*4.8+windTight;
   speedLineAmt=sat((dash-.12)*1.15);
  }
  sprintFov+=((active?targetSpeedFov:0)-sprintFov)*(1-exp(-dt*10));

  // Update lightweight CSS kinetic screen-edge overlay (zero WebGL draw calls!)
  const ov=ensureOverlay();
  if(ov){
   if(active){
    ov.dataset.tone=edgeTone;
    ov.dataset.hero=v.me;
    ov.style.setProperty('--speed',speedLineAmt.toFixed(3));
    ov.style.setProperty('--rim',edgeFlash.toFixed(3));
   }else{
    ov.style.setProperty('--speed','0');
    ov.style.setProperty('--rim','0');
   }
  }

  // Save clean camera state so raycasts, HUD projection & boom never drift
  const ox=cam.position.x,oy=cam.position.y,oz=cam.position.z;
  const rx=cam.rotation.x,ry=cam.rotation.y,rz=cam.rotation.z;
  const ofov=cam.fov;

  let dirty=false;
  if(active&&!stage.hideSelf8){
   const sh=trauma*trauma;
   if(sh>.0004||Math.abs(kickX)+Math.abs(kickY)+Math.abs(kickZ)>.0005){
    shakeClock+=dt*42;
    const amp=sh*.145;
    cam.position.x+=sin(shakeClock*1.73)*amp+kickX*.45;
    cam.position.y+=sin(shakeClock*2.31)*amp*.82+kickY*.35;
    cam.position.z+=cos(shakeClock*1.41)*amp*.5+kickZ*.45;
    cam.rotation.z+=sin(shakeClock*1.19)*sh*.022;
    cam.rotation.x+=cos(shakeClock*1.97)*sh*.014;
    dirty=true;
   }
  }
  const dfov=active?max(-3.5,min(9.5,sprintFov+fovImpulse)):0;
  if(Math.abs(dfov)>.03){
   cam.fov=ofov+dfov;
   cam.updateProjectionMatrix();
   dirty=true;
  }
  if(dirty)cam.updateMatrixWorld();

  stage.lens.render(stage.scene,cam,stage.quality);

  // Restore exact unshaken camera transform & FOV immediately after draw!
  if(dirty){
   cam.position.set(ox,oy,oz);
   cam.rotation.set(rx,ry,rz,cam.rotation.order);
   if(cam.fov!==ofov){cam.fov=ofov;cam.updateProjectionMatrix()}
   cam.updateMatrixWorld();
  }
 }

 return {renderWithFeel,consumeHitstop,reset};
})();
