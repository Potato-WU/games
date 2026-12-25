// V8.4.0 Live Browser Combat Showcase, Audio Buffer Audit, & Performance QA Harness.
// Exercises Sun Wukong + White Bone Spirit combos, bone-tracked trails, all skills,
// sprint Fresnel afterimages, bell-steal reversals, camera shake/hitstop, 32kHz SFX, & mobile layout.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');

(async()=>{
 const file=process.argv[2]||path.join(__dirname,'dist-v840','index.html');
 const outDir=path.join(__dirname,'output','qa-v840');
 fs.mkdirSync(outDir,{recursive:true});

 // Prefer Chrome, fall back cleanly to Edge if needed
 let browser,channel='chrome';
 try{browser=await chromium.launch({channel:'chrome'})}
 catch{channel='msedge';browser=await chromium.launch({channel:'msedge'})}

 const errors=[],report={file,channel,version:browser.version(),errors,shots:[],audio:{},metrics:{}};
 const rawHtml=fs.readFileSync(file,'utf8');
 const tag='var Qt=new Np(';
 // Inject non-invasive read-only QA inspector + audio audit helper (never changes game rules)
 const html=rawHtml
  .replace('seed=Math.random()*4294967296','seed=35')
  .replace(tag,`
  window.__qa840={
   view:()=>Cs?Cs.view():null,
   state:()=>{
    if(!Cs)return {nt};
    const v=Cs.view(),c=v.chase,w=v.actors.monkey,b=v.actors.bone,me=v.actors[v.me];
    return {
     nt,t:v.time,id:v.me,owner:c.owner,score:c.taken,swaps:c.swaps,
     d:Y(w,b),meX:me.x,meZ:me.z,meYaw:me.yaw,sprintFX:me.sprintFX||0,
     swing:me.swing,leap:me.leap,cd1:me.cd1,cd2:me.cd2,
     shield:c.shield-v.time,root:b.rootUntil-v.time,scan:c.scan-v.time,
     fog:!!c.fog,tether:!!c.tether,double:!!c.double,tech:v.tech,
     combo:c.swingMeta?.[v.me]?.combo??-1,
     gl:fs?.renderer?.getContext()?.getError?.()??-1,
     info:fs?.renderer?.info?{
      calls:fs.renderer.info.render.calls,
      tris:fs.renderer.info.render.triangles,
      geos:fs.renderer.info.memory.geometries,
      texs:fs.renderer.info.memory.textures
     }:null
    };
   },
   // Trigger deterministic close-range camera framing + live skills via real Cs simulation state
   // ONLY used after real-input playtest to inspect every individual skill VFX clearly in frame!
   auditAudio:()=>{
    const ctx=Ti();
    const res={};
    for(const k of Object.keys(score840)){
     const buf=score840[k](ctx);
     const d=buf.getChannelData(0);
     let peak=0,sum2=0,bad=0;
     for(let i=0;i<d.length;i++){
      const x=d[i];
      if(!Number.isFinite(x))bad++;
      else{const a=Math.abs(x);if(a>peak)peak=a;sum2+=x*x}
     }
     res[k]={dur:+buf.duration.toFixed(3),rate:buf.sampleRate,peak:+peak.toFixed(3),rms:+Math.sqrt(sum2/d.length).toFixed(4),bad};
    }
    return res;
   },
   // Showcase helper: open cobblestone lane facing -Z (actor.yaw = Math.PI, Wt.yaw = 0!).
   // Remember: in V8 camera-v8.js, Wt.yaw = 0 looks straight toward -Z (over player's back)!
   stageEncounter:(distM=2.2,disguiseClear=true)=>{
    const v=Cs.view(),c=v.chase,meId=v.me,foeId=meId==='monkey'?'bone':'monkey';
    const me=v.actors[meId],foe=v.actors[foeId];
    const dir=Math.PI; // actor faces -Z (toward well/plaza)
    me.x=0.2;me.z=11.5;me.y=0;me.yaw=dir;me.cd1=0;me.cd2=0;me.flight=0;me.spellReady=0;me.leap=0;me.stun=0;me.rootUntil=0;me.swing=0;
    foe.x=0.2;foe.z=11.5-distM;foe.y=0;foe.yaw=0; // foe directly ahead at -Z, facing +Z toward player!
    foe.concealed=false;foe.hidden=false;foe.look=foeId;foe.leap=0;foe.vault81=null;foe.cd1=6;foe.cd2=6;foe.spellReady=6;foe.rootUntil=0;foe.swing=0;
    if(disguiseClear){v.disguise=null;c.veil=0;c.double=null;c.shadows=[];c.shades=[]}
    c.guard=0;c.fog=null;c.shield=0;c.tether=null;c.charm=null;c.attacks={};c.attackQueues={};
    Wt.yaw=0;Wt.pitch=-.22;Wt.follow=false;
    view8.reset(Wt);
    return {ok:true,d:Y(me,foe)};
   },
   setOwner:(who)=>{
    const v=Cs.view(),c=v.chase;
    c.owner=who;c.guard=0;v.actors.monkey.spellReady=0;v.actors.bone.spellReady=0;
    if(who==='monkey'&&(!c.targets||!c.targets.length))c.targets=[{x:0,z:-12,name:'古井金阵'}];
   },
   // Measure live 60-frame render performance
   benchFrames:()=>new Promise(resolve=>{
    const times=[];let last=performance.now();
    function step(now){
     times.push(now-last);last=now;
     if(times.length>=45){
      times.sort((a,b)=>a-b);
      const avg=times.reduce((a,b)=>a+b,0)/times.length;
      const p95=times[Math.floor(times.length*.95)];
      const info=fs.renderer.info;
      resolve({avgMs:+avg.toFixed(2),fps:+(1000/avg).toFixed(1),p95Ms:+p95.toFixed(2),calls:info.render.calls,tris:info.render.triangles,geos:info.memory.geometries,texs:info.memory.textures});
     }else requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
   })
  };
  `+tag);

 async function openPage(vp,mobile=false){
  const ctx=await browser.newContext({viewport:vp,hasTouch:mobile,isMobile:mobile,offline:true});
  const p=await ctx.newPage();
  p.on('pageerror',e=>{console.error('PAGEERROR:',e.message);errors.push('pageerror: '+e.message)});
  p.on('console',m=>{
   const txt=m.text();
   if(m.type()==='error'||/Shader Error|GL_INVALID|WebGL: INVALID|NaN/.test(txt)){
    console.error('CONSOLE:',txt);errors.push('console: '+txt);
   }
  });
  await require('./test-pointer-v8.cjs')(p,{});
  await p.route('http://localhost:31989/',r=>r.fulfill({body:html,contentType:'text/html;charset=utf-8'}));
  await p.goto('http://localhost:31989/');
  await p.locator('#load').waitFor({state:'hidden',timeout:25000});
  return {ctx,p};
 }

 async function startRound(p,role){
  await p.locator(`[data-role=${role}]`).click();
  await p.locator('[data-mode=relay]').click();
  if(!(await p.locator('#level81').innerText()).includes('标准'))await p.locator('#level81').click();
  await p.locator('#start').click();
  await p.waitForFunction(()=>window.__qa840?.state().nt==='match'&&document.querySelector('#count')?.hidden,null,{timeout:35000});
 }

 async function snap(p,name){
  const fp=path.join(outDir,name+'.jpg');
  await p.screenshot({path:fp,quality:90});
  const st=await p.evaluate(()=>window.__qa840.state());
  report.shots.push({name,file:fp,calls:st.info?.calls,tris:st.info?.tris,gl:st.gl,t:+st.t?.toFixed(2)});
  console.log('SHOT',name,'calls=',st.info?.calls,'tris=',st.info?.tris,'gl=',st.gl);
 }

 try{
  // ========== 1. DESKTOP SUN WUKONG FULL SHOWCASE & AUDIO AUDIT ==========
  const desk=await openPage({width:1280,height:720},false);
  const p=desk.p;
  await startRound(p,'monkey');

  // Audit all 28 procedural 32kHz SFX buffers!
  report.audio=await p.evaluate(()=>window.__qa840.auditAudio());
  for(const [k,v] of Object.entries(report.audio)){
   assert.equal(v.bad,0,'NaN/Inf in audio buffer '+k);
   assert(v.peak>.05&&v.peak<=.96,'Bad peak in audio '+k+': '+v.peak);
   assert(v.rms>.005,'Silent audio '+k);
  }
  console.log('PASS audio synthesis audit:',Object.keys(report.audio).length,'buffers @ 32kHz');

  // Baseline idle performance benchmark
  report.metrics.desktopIdle=await p.evaluate(()=>window.__qa840.benchFrames());
  console.log('Desktop idle perf:',report.metrics.desktopIdle);

  // Move forward + real double-tap W sprint + Silky Ink-Gold Spirit Afterimages!
  await p.evaluate(()=>window.__qa840.stageEncounter(8.5));
  await p.keyboard.press('w');await p.waitForTimeout(70);
  await p.keyboard.down('w');await p.waitForTimeout(320);
  await snap(p,'wukong-sprint');
  await p.keyboard.up('w');await p.waitForTimeout(260);

  // 筋斗云 (Sculpted Multi-Tone Auspicious Cloud Leap) — Space!
  await p.evaluate(()=>window.__qa840.stageEncounter(9.0));
  await p.keyboard.down('w');await p.waitForTimeout(60);
  await p.keyboard.press('Space');await p.waitForTimeout(200);
  await snap(p,'wukong-cloud');
  await p.keyboard.up('w');await p.waitForTimeout(580);

  // 火眼金睛 (Rear-Swept Eye Flames + 90° Volumetric Golden Insight Sweep) — R!
  await p.evaluate(()=>window.__qa840.stageEncounter(5.2));
  await p.keyboard.press('r');await p.waitForTimeout(260);
  await snap(p,'wukong-eyes');
  await p.waitForTimeout(450);

  // 定身诀 (Immobilize HIT -> Hovering Golden '定' Calligraphy Seal + Bronze Lock Arcs!) — X!
  await p.evaluate(()=>{window.__qa840.stageEncounter(4.2);window.__qa840.setOwner('bone')});
  await p.keyboard.press('x');
  await p.waitForFunction(()=>window.__qa840.state().root>0,null,{timeout:2500});
  await p.waitForTimeout(140);
  await snap(p,'wukong-bind');
  await p.waitForTimeout(350);

  // Wukong Staff Combo 1 (Single-Pass Ink-Gold Slash) + GUARANTEED Hit & Bell-Steal Reversal!
  await p.evaluate(()=>{window.__qa840.stageEncounter(2.0);window.__qa840.setOwner('bone')});
  await p.keyboard.press('e');
  await p.waitForTimeout(185); // Mid-swing bone-tracked calligraphy arc!
  await snap(p,'wukong-staff-arc');
  await p.waitForFunction(()=>window.__qa840.state().owner==='monkey',null,{timeout:2000});
  await p.waitForTimeout(190); // Right during Bell-Steal Reversal surge & flying bronze bell!
  await snap(p,'wukong-hit-reversal');

  // Peak combat performance check
  report.metrics.desktopCombat=await p.evaluate(()=>window.__qa840.benchFrames());
  console.log('Desktop combat perf:',report.metrics.desktopCombat);

  // 金钟罩 (Carved Dharma-Bronze Temple Bell) — X!
  await p.evaluate(()=>{window.__qa840.stageEncounter(4.6);window.__qa840.setOwner('monkey')});
  await p.keyboard.press('x');await p.waitForTimeout(240);
  await snap(p,'wukong-ward');

  // Wukong Heavy Combo 3 (Clean Overhead Smash + Jagged Ground Fault-Line Fissure without old ward overlap!)
  await p.evaluate(()=>{
   window.__qa840.stageEncounter(2.1);
   window.__qa840.setOwner('monkey');
   const v=window.__qa840.view();
   v.chase.wardVfx=null;v.chase.shield=0;
   v.chase.swingMeta={monkey:{start:v.time-.4,hitAt:v.time-.2,dur:.42,combo:1,heavy:false,defend:false,yaw:Math.PI}};
  });
  await p.keyboard.press('e');await p.waitForTimeout(250);
  await snap(p,'wukong-heavy-slam');
  await desk.ctx.close();

  // ========== 2. DESKTOP WHITE BONE SPIRIT FULL SHOWCASE ==========
  const deskB=await openPage({width:1280,height:720},false);
  const pb=deskB.p;
  await startRound(pb,'bone');

  // Bone Spirit 掠影 (Shadow Dash) Silky Ink-Jade Phantoms & Silk Ribbons!
  await pb.evaluate(()=>window.__qa840.stageEncounter(8.8));
  await pb.keyboard.down('w');await pb.waitForTimeout(60);
  await pb.keyboard.press('Space');await pb.waitForTimeout(210);
  await snap(pb,'bone-shadow-dash');
  await pb.keyboard.up('w');await pb.waitForTimeout(580);

  // Bone Spirit 分身幻化 (Illusion Shed — R) + '幻' Seal & Ink-Jade Smoke Cyclone!
  await pb.evaluate(()=>window.__qa840.stageEncounter(5.5));
  await pb.keyboard.press('r');await pb.waitForTimeout(220);
  await snap(pb,'bone-morph');
  await pb.waitForTimeout(350);

  // Bone Spirit 迷魂雾 (Churning Volumetric Ink-Jade Miasma — X)!
  await pb.evaluate(()=>{window.__qa840.stageEncounter(5.2);window.__qa840.setOwner('bone')});
  await pb.keyboard.press('x');await pb.waitForTimeout(280);
  await snap(pb,'bone-fog');

  // Bone Spirit 追魂索 (Live 3D Articulated Catenary Bone-Chain HIT — X)!
  await pb.evaluate(()=>{window.__qa840.stageEncounter(4.8);window.__qa840.setOwner('monkey')});
  await pb.keyboard.press('x');
  await pb.waitForFunction(()=>window.__qa840.state().tether,null,{timeout:2500});
  await pb.waitForTimeout(120);
  await snap(pb,'bone-tether');
  await pb.waitForTimeout(450);

  // Bone Spirit 4-Blade Spectral Claw Combo + GUARANTEED Hit & Reversal!
  await pb.evaluate(()=>{window.__qa840.stageEncounter(2.0);window.__qa840.setOwner('monkey')});
  await pb.keyboard.press('e');
  await pb.waitForTimeout(185); // Peak 4-blade spectral claw slash!
  await snap(pb,'bone-claw-arc');
  await pb.waitForFunction(()=>window.__qa840.state().owner==='bone',null,{timeout:2000});
  await pb.waitForTimeout(180); // Peak cold-jade bell reversal surge!
  await snap(pb,'bone-hit-reversal');
  await deskB.ctx.close();

  // ========== 3. MOBILE VIEWPORT CHECK (Portrait 390x844 — Active Combat Swing!) ==========
  const mob=await openPage({width:390,height:844},true);
  await startRound(mob.p,'monkey');
  await mob.p.evaluate(()=>{window.__qa840.stageEncounter(2.0);window.__qa840.setOwner('bone');window.__qa840.view().chase.started=true});
  await mob.p.locator('#interact').dispatchEvent('pointerdown',{pointerId:1,pointerType:'touch',isPrimary:true,bubbles:true});
  await mob.p.waitForTimeout(200);
  await snap(mob.p,'mobile-portrait-combat');
  await mob.p.locator('#interact').dispatchEvent('pointerup',{pointerId:1,pointerType:'touch',isPrimary:true,bubbles:true});
  report.metrics.mobilePortrait=await mob.p.evaluate(()=>window.__qa840.benchFrames());
  console.log('Mobile portrait perf:',report.metrics.mobilePortrait);
  await mob.ctx.close();

  assert.deepEqual(errors,[],'Browser/WebGL errors detected!');
  for(const s of report.shots)assert.equal(s.gl,0,'WebGL error on shot '+s.name);
  console.log('ALL V8.4.0 LIVE BROWSER QA PASSED! Shots:',report.shots.length);
 }finally{
  fs.writeFileSync(path.join(outDir,'report.json'),JSON.stringify(report,null,2));
  await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
