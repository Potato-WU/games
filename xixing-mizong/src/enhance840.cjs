// V8.4.0 Dual-Hero Combat Motion, Bone-Tracked VFX, Camera Feel & 32kHz WebAudio Builder.
// Built cleanly on top of dist-v82-base-v821.html + cloud830 entry without mutating any gameplay rules.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const fx=p=>read(path.join(__dirname,'fx840',p));

module.exports=function enhance840(html){
 html=html.replace(/\r\n/g,'\n');
 function sub(a,b,optional=false){
  const i=html.indexOf(a);
  if(i<0&&optional)return;
  if(i<0||i!==html.lastIndexOf(a))throw Error('V8.4.0 入口缺失或不唯一: '+a.slice(0,105));
  html=html.slice(0,i)+b+html.slice(i+a.length);
 }
 const before=(a,b)=>sub(a,b+a),after=(a,b)=>sub(a,a+b);
 function span(a,b,change){
  const i=html.indexOf(a),j=html.indexOf(b,i+a.length);
  if(i<0||j<0)throw Error('V8.4.0 段落缺失: '+a+' .. '+b);
  const old=html.slice(i,j);
  sub(old,typeof change==='function'?change(old):change);
 }

 const owners=`function bellOwners(c){
  if(c.relay)return c.bells.map((b,i)=>b.placedAt!==null||c.placing&&i===c.taken?null:i===c.taken?c.owner:'bone');
  return Array.from({length:Math.max(0,c.total-c.taken)},()=> 'bone');
 }`;

 // 1. Simulation-side visual/audio telemetry hooks (zero rule mutations!)
 after('function makeChase(api) {',fx('stride.js'));
 after('c.shield=t+1.65;','wardCast821(s);');
 before("c.shield=0;notify(s,'chime',target,'金钟罩挡下追魂索')",'wardBlock821(s);');
 before('c.shield=0;c.threatAt=0;s.actors.bone.slow=.65;','wardBlock821(s);');
 after('c.shield=0;c.scan=0;s.sight=0;','if(c.wardVfx&&!c.wardVfx.broken&&c.wardVfx.end>t)c.wardVfx.end=t;');
 // Record 3-stage combo & heavy attack telemetry for both heroes right when a swing commits
 before('a.swing=wind+.23;a.cd1=wind+(defend?(player?1.65:2.1):.56);a.counter=0;',
  'swingMeta840(s,id,h,wind,defend);\n');
 // Emit dedicated 'parryClash' cue on simultaneous clash (hits.length===2) for sparks + clang + hitstop!
 before("say(s,'chime',s.actors[hits[0]],hits.length===2?'同时命中 · 双方弹开':c.placing?'击退对手':'回击成功 · 拉开距离');return;",
  "if(hits.length===2)cue82(s,'monkey',null,'parryClash',s.actors[hits[0]]);\n");

 // Sprint state + sprint launch audio cue (both Wukong & Bone Spirit!)
 after("function run(s,id,input){\n    const a=s.actors[id],c=s.chase,t=s.time,monkey=id==='monkey';",`
    a.sprintFX=Math.max(0,(a.sprintFX||0)-step*4.5);`);
 after('a.speed=dist(before,a)/step;if(input.sprint)a.sprintUntil=t+.9;',`
    if(input.sprint&&!a.leap&&!a.jumping&&!a.vault81&&a.speed>.2){
      if(!(a.rushSeen>t-step*1.6)){a.sprintStart=t;a.sprintOrigin={...before,y:a.y};sprintCue840(s,id);}
      a.rushSeen=t;a.sprintFX=Math.min(1,(t-a.sprintStart+step)/.135);
    }`);
 after('clear(keepLock=false){','this.sprint821Until=this.lastW821=0;');

 // 2. Disable redundant legacy flat meshes / cheap spinning circles replaced by V8.4.0
 sub('skills82(stage,v);','');
 span('        const holder=i===c.taken?c.owner:', '      const take=i===c.total-c.taken', '        continue;\n      }\n');
 after('const take=i===c.total-c.taken&&c.gotAt&&t-c.gotAt<.42;','if(!take){m.visible=false;continue}');

 // Suppress legacy flat solid yellow/white banana swing mesh from base V4/V6 engine!
 sub('d.visible=!u.concealed&&!i&&u.swing>0&&h<.88','d.visible=!e.chase&&!u.concealed&&!i&&u.swing>0&&h<.88');
 // Guard relay HUD goal text against unnamed fallback points (never render '跑向undefined')
 sub("return go(p,'跑向'+p.name,","return go(p,'跑向'+(p?.name||'金阵'),");

 // Suppress legacy static weapon meshes, lumpy cloud spheres, hard-edged fog dome,
 // cheap pastel purple/cyan petal triangles, flat impact stars, & static eye V-mesh in brush821.
 span('        if(a.leap&&!a.jumping&&!a.vault81){',
  '      if(c.fog)emit(\'smoke\',',
  '        // Replaced by V8.4.0 bone-tracked SlashRibbon, auspicious cloud & spectral dash VFX.\n      }\n      ');
 sub("if(c.fog)emit('smoke',c.fog.x,c.fog.y,c.fog.z,t*.31,1,.135*clamp((c.fog.until-t)*2));",
  "// Hard-edged smoke dome replaced by V8.4.0 churning volumetric ink-jade miasma billows.");
 sub("if(!b.concealed&&b.rootUntil>t)emit('sealInk',b.x,b.y,b.z,quiet?0:t,1,.88);",
  "// Replaced by V8.4.0 '定' calligraphy seal & interlocking bronze-ink arcs.");
 span("if(k==='eyes'&&!w.concealed&&!self){",
  "else if(k==='jump'||k==='land'){",
  "if(false){\n      }");
 span("else if(k==='goldHit'||k==='clawHit'||k==='block'||k==='seal'||k==='rope'||k==='cut'){",
  "  function bell821(mat){",
  "else if(false){\n      }\n    }\n  }\n\n");

 // Suppress legacy cheap spinning ground hoops (guard, shield821 yellow cage, seal 3-hoops, bind/pull hoops, rigid cord, flat fogEdge)
 span('    if(c.owner&&t<c.guard){',
  '    if(c.placing){',
  '    // Guard halo replaced by V8.4.0 orbiting mythic talisman wisps.\n    ');
 span("    if(c.shield>t&&!(stage.hideSelf8&&v.me==='monkey')){",
  '  function map821(ctx,v){',
  `    // Shield, bind/seal, fog, & tether rendered with distinct 3D topologies in V8.4.0 combatVfx840 + ward.js.
  }
  `);

 // 3. Upgrade 32 kHz Multi-Layered WebAudio Combat Synthesizer (replaces old score821 + synth821 + mix821)
 span('const score821={','function hud821(v,count,following,guard,d,seeing,jump,post,touch,line){',fx('sfx840.js')+'\n\n');

 // 4. Upgrade Dual-Hero Locomotion & Combat Rig Choreography (Sun Wukong + White Bone Spirit!)
 sub('min(7.8,len/Ge)','min(10.4,len/Ge)');
 sub('w.stride*(loaded?.90:1)','w.stride*(loaded?.90:1)*(1+.068*(a.sprintFX||0))');
 after('const g=sample(v,a,id),p=preset[id],t=v.time;','\n    const sprint=a.sprintFX||0;');
 sub('const tilt=going*blend(.059,p.lean,run)','const tilt=sprint*.151+going*blend(.059,p.lean,run)');
 sub('-.098+.046*bob','-.087+.023*bob');
 sub('.018*run,-p.hip*swing','.018*run,-(p.hip+.028*sprint)*swing');
 sub('load?.142:.259','load?.142:.24+.065*sprint');
 sub('let swingArm=-s*going*cos(k+.47);','let swingArm=-s*going*(cos(k+.41)+.073*sin(k*2+.19))*(1+.15*sprint);');
 sub('let x=s*(monk?.206:.224)+side','let x=s*(monk?.206:.24)+side+.018*s*max(0,-swingArm)');
 sub('let bend=-.36-.49*run','let bend=-.36-.49*run-.17*sprint');
 sub('.245*going+.041*sin(k-1)','.245*going+.17*sprint+.041*sin(k-1)');
 sub('.31*going+.074*cos(k-.46)','.31*going+.22*sprint+.074*cos(k-.46)');
 sub('.16*going,.061*w','.16*going+.15*sprint,.061*w');
 sub('.34*going+.096*sin(k-.6*i)','.34*going+.19*sprint+.096*sin(k-.6*i)');
 sub('.28*going+.14*sin(k-1.2-.4*i)','.28*going+.14*sprint+.14*sin(k-1.2-.4*i)');
 after('const target=vec(x,base+f.lift*going*(1-air)+air*(s>0?.30:.225),z);',
  '\n      if(f.plant&&air<.01&&!a.leap){const at={x:a.x+x*cos(yaw)+z*sin(yaw),z:a.z+z*cos(yaw)-x*sin(yaw)};target.y+=clamp(zt(v,at)-a.y,-.10,.15)}');

 // Inject full V8.4.0 combatMotion840 torso, arm IK, staff wrist spin, & bone silk choreography!
 before('const ridgeMotion71=(()=>{',fx('motion840.js')+'\n');
 sub('const strike=v.chase.relay&&a.swing>0?clamp(1-Math.abs(a.swing-.23)/.24):0;\n    if(strike){ch.rotation.y-=.66*strike;ch.rotation.x+=.21*strike;head.rotation.y+=.4*strike}',
  'const cm840=v.chase.relay?combatMotion840.torso(id,a,v,r,l,ch,head,g,sprint,air,landing):null;');
 span('        if(strike&&s>0){','        if(s<0&&arch){',
  `        if(cm840){
          const ap=combatMotion840.armPose(id,a,s,hand,y,sprint,air,cm840,{x,yh,z,bend,twist,roll});
          x=ap.x;yh=ap.yh;z=ap.z;bend=ap.bend;twist=ap.twist;roll=ap.roll;
        }
        `);
 after("r.sash.bone.rotation.set(.245*going+.17*sprint+.041*sin(k-1),.14*w-.09*g.turn,.061*swing);",
  "\n    if(cm840)combatMotion840.post(id,r,cm840,sprint,air);");

 // 5. Wire real-time single-player hitstop into main loop b9 (strictly skipped in multiplayer zn & reduced-motion)
 before('let r=Math.min(e,Ip);for(Ip-=r,ko+=e-r;ko>=Ge;){',
  'if(!zn&&!_v.matches){let hs840=ridgeArts.hitstop?.()||0;if(hs840>0)Ip=Math.max(Ip,hs840);}\n');

 // 6. Keep V8.3.x ink atmosphere & foreground motes
 span('function h9(n){','function ya(n,e,t,r,i,s)',fx('motes.js'));
 span('wind(){if(this.clearWind(),!this.front.canvas.animate)return;','partWind(){','wind(){this.clearWind()}');
 sub('f.addColorStop(0,"#f7afaa"),f.addColorStop(.55,"#ffe2d0"),f.addColorStop(1,"#d98588")','f.addColorStop(0,"#06191c"),f.addColorStop(.55,"#486467"),f.addColorStop(1,"#051216")',true);
 span('for(let c of _r)if(!(Uv(c.x-l.x)','for(let c of[s,a])if(!(c.concealed','');
 sub('o(["#ffb7ac","#d77a74","#ffe0c8"])','o(["#988f76","#6f7064","#c9bea4"])',true);
 sub('Nh=[15237247,15962766,16757408,16762289,16766919]','Nh=[0x475c58,0x63817c,0x729488,0x92aaa1,0xb0beb0]',true);
 sub('O6=new We(16756666)','O6=new We(0xd2dbce)',true);
 sub('s.petals?1.2+l*.82-a*1.88+.12*Math.sin(a*12+f)','s.petals?.08+a*(.59+l)-2.91*a*a',true);
 sub('s.petals?.059:.03','s.petals?.028:.03',true);

 // 7. Wire ridgeArts VFX, cameraFeel, result reel, & CSS
 after('chaseVisuals(this,a),','ridgeArts.draw(this,a,r),');
 sub('this.lens.render(this.scene,this.camera,this.quality)','ridgeArts.lens(this,a)');
 after('Wt.reset(t,r.chase?r.chase.startYaw:o),','ridgeArts.reset(fs),');
 after('function n8(){','ridgeArts.leave();');
 sub('fs.draw({...r,time:r.time+jo},Wt),jo>=1.6',
  `(r.chase?ridgeArts.still(fs,r.me,(r.end==='escape')===(r.me==='monkey')?'win':'lose',jo):fs.draw({...r,time:r.time+jo},Wt)),jo>=1.6`);
 after('Wr(f?"win":"loss");','ridgeArts.result(fs,n,f?"win":"lose");');
 after('Wr(t?"chime":r?"win":"loss");','ridgeArts.result(fs,n,t?"draw":r?"win":"lose");');
 sub('(nt==="pause"||nt==="end")&&fs.draw(Cs.view(),Wt,Zi)','nt==="end"?ridgeArts.resize():nt==="pause"&&fs.draw(Cs.view(),Wt,Zi)');
 before('</head>','<style>\n'+fx('screen.css')+'\n</style>\n');

 const modules=['core','pendant','wind','ward','combat-vfx','camera-feel','threshold','panorama','stage','finale'];
 before('var Qt=new Np(','\nconst ridgeArts=(()=>{\n'+owners+'\n'+modules.map(m=>fx(m+'.js')).join('\n')+'\n})();\n');

 // Expose hitstop on ridgeArts return object
 sub('return {draw,lens,reset,necklace,result,resize,leave,still};',
  'return {draw,lens,hitstop,reset,necklace,result,resize,leave,still};');

 // Apply cloud830 ink cloud entry gate seamlessly
 return require('./cloud830/merge.cjs')(html);
};
