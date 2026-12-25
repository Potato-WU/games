// V8.4.0 Next-Gen 32 kHz Multi-Layered Procedural WebAudio Combat & Skill Synthesizer.
// Physical acoustic layers:
//   - sub: saturated sub-bass pitch drop (Black Myth iron-staff & war-drum weight)
//   - whoosh: 2nd-order SVF resonant bandpass noise sweep (authentic air-cutting weapon & wind shear)
//   - metal: inharmonic modal resonator bank (Ruyi Jingu Bang iron / bronze temple bell / bone steel)
//   - crack: millisecond-0 transient snap (crisp Honor of Kings tactile hit punch)
//   - chime: Chinese pentatonic harmonic cascade (mythic gold & spectral jade contrast)
// Routed through a gentle DynamicsCompressorNode soft-limiter into the game master bus (ti).
const score840=(()=>{
 const {sin,cos,exp,min,max,PI,tanh}=Math;
 const RATE=32000;

 function makeBuf(ctx,dur,build){
  const len=Math.max(1,Math.ceil(dur*RATE));
  const buf=ctx.createBuffer(1,len,RATE),data=buf.getChannelData(0);
  let seed=873123;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1};

  // Layer 1: Saturated sub-bass thump with exponential pitch drop
  function sub(t0,d,f0,f1,gain,drive=1.4){
   const n=Math.floor(d*RATE),off=Math.floor(t0*RATE);
   let ph=0;
   for(let i=0;i<n&&off+i<len;i++){
    const u=i/n,f=f1+(f0-f1)*exp(-u*7.2);
    ph+=2*PI*f/RATE;
    const env=min(1,i/(RATE*.0025))*exp(-u*4.2)*(1-u);
    data[off+i]+=gain*env*tanh((sin(ph)+.28*sin(2*ph))*drive);
   }
  }

  // Layer 2: 2nd-order State-Variable Bandpass Noise Sweep (true physical wind/staff whoosh!)
  function whoosh(t0,d,fStart,fPeak,fEnd,q,gain,peakPos=.36){
   const n=Math.floor(d*RATE),off=Math.floor(t0*RATE);
   let low=0,band=0;
   for(let i=0;i<n&&off+i<len;i++){
    const u=i/n;
    const f=u<peakPos?fStart+(fPeak-fStart)*sin(PI*.5*u/peakPos):fEnd+(fPeak-fEnd)*cos(PI*.5*(u-peakPos)/(1-peakPos));
    const fc=min(.44,max(.004,2*sin(PI*min(f,RATE*.42)/RATE)));
    const damp=1/max(.6,q);
    const inp=rnd();
    low+=fc*band;
    const high=inp-low-damp*band;
    band+=fc*high;
    const env=sin(PI*u)**1.15*min(1,i/(RATE*.008));
    data[off+i]+=gain*env*band;
   }
  }

  // Layer 3: Inharmonic Modal Metal / Bronze / Bone Resonator Bank
  function metal(t0,d,baseHz,ratios,gain,decayRate=4.6,detune=.004){
   const n=Math.floor(d*RATE),off=Math.floor(t0*RATE);
   for(let r=0;r<ratios.length;r++){
    const [ratio,amp,dMul]=ratios[r];
    const hz=baseHz*ratio;
    if(hz>RATE*.45)continue;
    const w1=2*PI*hz/RATE,w2=2*PI*hz*(1+detune)/RATE;
    const k=exp(-decayRate*dMul/RATE);
    let e=amp;
    for(let i=0;i<n&&off+i<len;i++,e*=k){
     const atk=min(1,i/(RATE*.0018));
     data[off+i]+=gain*atk*e*(.65*sin(i*w1)+.35*sin(i*w2));
    }
   }
  }

  // Layer 4: Ultra-short Crisp Impact Transient Snap (0ms tactile crack)
  function crack(t0,d,hz,gain){
   const n=Math.floor(d*RATE),off=Math.floor(t0*RATE);
   let ph=0,lp=0,hp=0;
   for(let i=0;i<n&&off+i<len;i++){
    const u=i/n;
    ph+=2*PI*(hz*(1-.55*u))/RATE;
    const x=rnd();lp+=.42*(x-lp);hp+=.09*(lp-hp);
    const env=min(1,i/(RATE*.0008))*exp(-u*9.5);
    data[off+i]+=gain*env*(.55*sin(ph)+.85*(lp-hp));
   }
  }

  // Layer 5: Pentatonic Mythic Chime Cascade
  function chime(t0,notes,gap,durEach,gain,shimmer=true){
   for(let idx=0;idx<notes.length;idx++){
    const f=notes[idx],st=t0+idx*gap;
    metal(st,durEach,f,[[1,1,1],[2.004,.34,1.6],[3.01,.14,2.5]],gain*(1-idx*.06),4.2,shimmer?.0045:.001);
   }
  }

  build({sub,whoosh,metal,crack,chime});

  // Soft-clip headroom safety normalization
  let peak=.001;
  for(let i=0;i<len;i++){
   data[i]=tanh(data[i]*1.15);
   const a=Math.abs(data[i]);if(a>peak)peak=a;
  }
  if(peak>.92){const s=.92/peak;for(let i=0;i<len;i++)data[i]*=s}
  return buf;
 }

 const IRON=[[1,1,1],[2.756,.54,1.55],[5.404,.28,2.4],[8.933,.13,3.6]];
 const BELL=[[1,1,1],[1.995,.62,1.15],[2.38,.42,1.45],[3.01,.30,1.9],[4.02,.18,2.6],[5.37,.11,3.5]];
 const BONE=[[1,1,1],[1.62,.62,1.4],[2.89,.36,2.1],[4.71,.22,3.1],[7.12,.12,4.2]];

 return {
  // --- SUN WUKONG 3-COMBO STAFF SWINGS ---
  staff0:ctx=>makeBuf(ctx,.28,({sub,whoosh,metal})=>{
   whoosh(0,.22,220,1280,320,2.6,.42,.38);
   whoosh(.02,.19,640,2450,720,4.2,.18,.44);
   sub(0,.12,185,78,.18,1.1);
   metal(.03,.18,420,IRON,.055,9);
  }),
  staff1:ctx=>makeBuf(ctx,.26,({sub,whoosh,metal})=>{
   whoosh(0,.20,310,1640,420,3.2,.40,.34);
   whoosh(.015,.18,920,3150,960,4.8,.20,.42);
   sub(0,.10,215,92,.16,1.1);
   metal(.025,.19,528,IRON,.068,8.5);
  }),
  staff2:ctx=>makeBuf(ctx,.38,({sub,whoosh,metal,crack})=>{
   // Heavy roaring overhead cleave!
   whoosh(0,.32,165,1120,240,2.1,.52,.42);
   whoosh(.04,.26,520,2700,560,3.8,.24,.48);
   sub(.02,.20,165,48,.34,1.6);
   metal(.05,.28,330,IRON,.11,6.5);
   crack(.09,.04,980,.14);
  }),
  staff:ctx=>score840.staff0(ctx),

  // --- WHITE BONE SPIRIT 3-COMBO SPECTRAL CLAWS ---
  claw0:ctx=>makeBuf(ctx,.26,({whoosh,metal})=>{
   whoosh(0,.20,680,2950,760,4.2,.32,.36);
   whoosh(.03,.17,1400,4600,1300,5.6,.18,.45);
   metal(.01,.20,760,BONE,.095,9.5);
  }),
  claw1:ctx=>makeBuf(ctx,.25,({whoosh,metal})=>{
   whoosh(0,.19,820,3400,920,4.8,.30,.32);
   metal(.01,.21,910,BONE,.11,9);
  }),
  claw2:ctx=>makeBuf(ctx,.34,({sub,whoosh,metal,crack})=>{
   // Twin-claw pounce rend!
   whoosh(0,.26,520,3200,640,3.4,.38,.36);
   whoosh(.04,.24,1350,5100,1150,5.2,.24,.46);
   sub(.01,.16,180,58,.24,1.4);
   metal(.02,.28,680,BONE,.15,7.2);
   crack(.04,.035,2400,.18);
  }),
  claw:ctx=>score840.claw0(ctx),

  // --- LAYERED COMBAT IMPACTS ---
  goldHit:ctx=>makeBuf(ctx,.46,({sub,whoosh,metal,crack})=>{
   crack(0,.032,1450,.48);
   sub(0,.24,148,40,.62,1.9);
   metal(.004,.38,520,IRON,.28,6.2);
   metal(.01,.42,880,BELL,.15,5.8);
   whoosh(.008,.18,900,3200,820,3.0,.22,.28);
  }),
  heavyHit:ctx=>makeBuf(ctx,.58,({sub,whoosh,metal,crack,chime})=>{
   crack(0,.038,1320,.56);
   sub(0,.34,132,34,.78,2.2);
   metal(.004,.46,392,BELL,.34,4.8);
   metal(.008,.44,784,IRON,.22,5.6);
   whoosh(.01,.24,620,2600,480,2.4,.28,.3);
   chime(.02,[880,1318.5],.032,.34,.11);
  }),
  clawHit:ctx=>makeBuf(ctx,.44,({sub,whoosh,metal,crack})=>{
   crack(0,.03,2650,.46);
   sub(0,.22,168,42,.52,1.7);
   metal(.004,.36,840,BONE,.26,6.8);
   whoosh(.006,.20,1600,4800,980,4.0,.25,.25);
  }),
  heavyClawHit:ctx=>makeBuf(ctx,.54,({sub,whoosh,metal,crack})=>{
   crack(0,.038,2950,.54);
   sub(0,.30,152,36,.68,2.0);
   metal(.005,.46,660,BONE,.32,5.4);
   metal(.015,.44,1320,BONE,.16,6.4);
   whoosh(.01,.24,1400,5200,840,3.6,.28,.28);
  }),
  parryClash:ctx=>makeBuf(ctx,.56,({sub,whoosh,metal,crack})=>{
   crack(0,.03,3100,.54);
   sub(0,.20,190,52,.48,1.7);
   metal(0,.48,960,IRON,.36,4.8,.012);
   metal(.006,.52,1480,BELL,.24,5.4,.009);
   whoosh(.012,.22,1800,5400,1400,3.8,.22,.22);
  }),
  miss:ctx=>makeBuf(ctx,.20,({whoosh})=>{
   whoosh(0,.18,480,980,220,2.4,.20,.32);
  }),

  // --- MOVEMENT & SPRINT LAUNCH ---
  sprint:ctx=>makeBuf(ctx,.36,({sub,whoosh,crack})=>{
   crack(0,.028,740,.22);
   sub(0,.14,138,48,.34,1.4);
   whoosh(.01,.32,320,1950,480,2.6,.34,.32);
   whoosh(.06,.26,1100,3400,1200,4.5,.14,.40);
  }),
  sprintBone:ctx=>makeBuf(ctx,.36,({whoosh,metal})=>{
   whoosh(0,.34,520,2400,620,3.6,.28,.34);
   metal(.02,.28,740,BONE,.075,8.5);
  }),
  jump:ctx=>makeBuf(ctx,.20,({sub,whoosh})=>{
   sub(0,.10,120,260,.22,1.1);
   whoosh(.01,.17,280,1180,460,2.8,.24,.45);
  }),
  land:ctx=>makeBuf(ctx,.22,({sub,whoosh,crack})=>{
   crack(0,.022,520,.26);
   sub(0,.16,134,38,.44,1.6);
   whoosh(.008,.16,240,680,140,1.8,.24,.24);
  }),

  // --- SUN WUKONG SKILLS ---
  fly:ctx=>makeBuf(ctx,.62,({sub,whoosh,chime})=>{
   // 筋斗云: rolling thunder-cloud swell + soaring gust + golden shimmer
   sub(0,.28,96,175,.36,1.4);
   whoosh(0,.46,180,1420,420,2.2,.40,.46);
   whoosh(.14,.42,680,2650,740,3.5,.22,.50);
   chime(.06,[587.3,880,1174.7],.055,.32,.09);
  }),
  eyes:ctx=>makeBuf(ctx,.76,({sub,whoosh,chime})=>{
   // 火眼金睛: blazing flame ignition + resonant golden divine fifths
   whoosh(0,.34,380,2100,680,2.8,.32,.30);
   sub(0,.18,220,110,.20,1.2);
   chime(.02,[587.3,880,1174.7,1760],.045,.52,.16);
  }),
  bind:ctx=>makeBuf(ctx,.36,({whoosh,chime,crack})=>{
   // 定身诀蓄势: Taoist finger snap + rising golden talisman whoosh
   crack(0,.02,2200,.24);
   whoosh(.01,.28,420,2200,880,3.6,.26,.55);
   chime(.03,[659.3,987.8],.04,.22,.12);
  }),
  seal:ctx=>makeBuf(ctx,.64,({sub,metal,crack,chime})=>{
   // 「定！」命中: commanding low seal thud + crystalline bronze-jade lock!
   crack(0,.028,1750,.44);
   sub(0,.28,156,42,.58,1.8);
   metal(.005,.54,440,BELL,.28,4.6);
   chime(.02,[880,1174.7,1760],.03,.42,.15);
  }),
  ward:ctx=>makeBuf(ctx,.86,({sub,metal,whoosh})=>{
   // 金钟罩开启: majestic ancient temple bronze bell boom + warm harmonics
   sub(0,.34,112,56,.46,1.5);
   metal(0,.82,196,BELL,.38,3.2,.005);
   metal(.015,.72,392,BELL,.22,3.8,.006);
   whoosh(.02,.32,260,1100,340,2.4,.16,.38);
  }),
  block:ctx=>makeBuf(ctx,.72,({sub,metal,crack,whoosh})=>{
   // 金钟罩挡击: thunderous bronze gong deflect + cascading golden shard shimmer!
   crack(0,.032,2100,.52);
   sub(0,.28,142,38,.64,2.0);
   metal(0,.66,294,BELL,.42,3.8,.008);
   metal(.012,.58,880,IRON,.24,4.8,.010);
   whoosh(.04,.34,1400,4800,1100,3.2,.24,.28);
  }),

  // --- WHITE BONE SPIRIT SKILLS ---
  shade:ctx=>makeBuf(ctx,.52,({whoosh,metal})=>{
   // 掠影: chilling silk-gust dash + eerie jade overtone
   whoosh(0,.44,980,3200,460,3.4,.34,.28);
   metal(.02,.42,620,BONE,.14,6.4);
  }),
  morph:ctx=>makeBuf(ctx,.66,({whoosh,metal,chime})=>{
   // 分身幻化: ghostly swirl + descending eerie bell chime
   whoosh(0,.52,620,2400,260,2.8,.32,.34);
   chime(.03,[987.8,784,587.3,440],.065,.36,.12,true);
   metal(.05,.48,494,BONE,.14,5.2);
  }),
  ghost:ctx=>makeBuf(ctx,.42,({crack,whoosh,metal})=>{
   crack(0,.024,2400,.26);
   whoosh(.01,.32,1500,3600,620,3.8,.26,.24);
   metal(.02,.34,988,BONE,.14,6.8);
  }),
  mist:ctx=>makeBuf(ctx,.88,({sub,whoosh,metal})=>{
   // 迷魂雾: hollow valley cold wind + distant haunting chime
   sub(0,.42,92,54,.24,1.2);
   whoosh(0,.84,220,860,180,2.2,.34,.42);
   metal(.08,.74,523,BONE,.12,3.6,.009);
  }),
  draw:ctx=>makeBuf(ctx,.34,({crack,whoosh,metal})=>{
   // 追魂索蓄势甩出: sharp whip snap + taut chain zip
   crack(0,.022,2800,.34);
   whoosh(.01,.28,580,2900,1100,4.2,.28,.58);
   metal(.04,.24,1040,BONE,.14,8.2);
  }),
  rope:ctx=>makeBuf(ctx,.54,({crack,sub,metal,whoosh})=>{
   // 追魂索命中拉扯: metallic latch + reeling chain rattle!
   crack(0,.026,2450,.42);
   sub(0,.20,164,56,.38,1.5);
   metal(.005,.38,740,BONE,.26,5.8);
   metal(.12,.26,880,IRON,.16,7.5);
   metal(.22,.24,960,IRON,.14,8.0);
   whoosh(.04,.38,900,2600,640,3.2,.24,.4);
  }),
  web:ctx=>makeBuf(ctx,.44,({whoosh,metal})=>{
   whoosh(0,.34,920,2600,420,3.4,.24,.32);
   metal(.03,.36,680,BONE,.14,6.2);
  }),

  // --- BELL-STEAL REVERSAL FANFARES ---
  grab:ctx=>makeBuf(ctx,.76,({sub,crack,whoosh,metal,chime})=>{
   // 悟空夺铃反转: explosive snatch + triumphant pentatonic golden bell cascade + war drum!
   crack(0,.032,1650,.46);
   sub(0,.32,126,38,.66,1.9);
   whoosh(.01,.28,480,2400,720,2.8,.28,.34);
   metal(.01,.52,440,BELL,.24,4.4);
   chime(.03,[587.3,784,880,1174.7],.052,.44,.22,true);
  }),
  cut:ctx=>makeBuf(ctx,.78,({sub,crack,whoosh,metal,chime})=>{
   // 白骨精截铃反转: deep chilling bronze toll + spectral tear + sinister descent!
   crack(0,.032,2350,.46);
   sub(0,.36,138,34,.62,1.8);
   whoosh(.01,.40,1200,3600,380,3.0,.32,.28);
   metal(0,.68,261.6,BELL,.32,3.4,.010);
   chime(.04,[880,784,587.3,440],.06,.42,.18,true);
  })
 };
})();

const mix821=(()=>{
 const voices=new Set(),cache=new Map();
 let last=-1,busCtx=null,comp=null,jitterIx=0;
 const priority={grab:3,cut:3,block:3,parryClash:3,heavyHit:3,heavyClawHit:3,goldHit:2,clawHit:2,seal:2,rope:2,ward:2,eyes:2,fly:2,shade:2};

 function getBus(ctx){
  if(busCtx===ctx&&comp)return comp;
  busCtx=ctx;
  if(ctx.createDynamicsCompressor){
   comp=ctx.createDynamicsCompressor();
   comp.threshold.value=-10;comp.knee.value=14;comp.ratio.value=4;
   comp.attack.value=.003;comp.release.value=.14;
   comp.connect(ti);
   return comp;
  }
  return ti;
 }
 function clear(){
  last=-1;
  for(const v of voices)try{v.src.stop()}catch{}
  voices.clear();
 }
 function resolveKind(v,fx){
  const k=fx.kind,c=v.chase;
  if(k==='staff'){
   const cm=c.swingMeta?.monkey?.combo??0;
   return cm===2?'staff2':cm===1?'staff1':'staff0';
  }
  if(k==='claw'){
   const cm=c.swingMeta?.bone?.combo??0;
   return cm===2?'claw2':cm===1?'claw1':'claw0';
  }
  if(k==='goldHit'&&c.swingMeta?.monkey?.heavy)return 'heavyHit';
  if(k==='clawHit'&&c.swingMeta?.bone?.heavy)return 'heavyClawHit';
  return k;
 }
 function play(v,count){
  if(count||v.time<last||v.end){if(last>=0)clear();return}
  if(!ni||!window.AudioContext){last=v.time;return}
  for(const event of v.cues){
   const fx=event.fx821;
   if(!fx||event.time<=last||v.time-event.time>.24)continue;
   const kind=resolveKind(v,fx);
   if(!score840[kind])continue;
   const prio=priority[kind]||1;
   if(voices.size>=11){
    // Voice-steal lowest-priority oldest cue so critical hits/steals ALWAYS sound!
    let victim=null;
    for(const vc of voices)if(vc.prio<prio){victim=vc;break}
    if(!victim)continue;
    try{victim.src.stop()}catch{}
    voices.delete(victim);
   }
   const ctx=Ti(),dest=getBus(ctx);
   if(!cache.has(kind))cache.set(kind,score840[kind](ctx));
   const source=ctx.createBufferSource(),gain=ctx.createGain(),panner=ctx.createStereoPanner?.();
   const own=fx.id===v.me,me=v.actors[v.me];
   const d=Math.hypot(event.x-me.x,event.z-me.z);
   const duck=v.chase.placing?(prio>=2?.62:.42):1;
   gain.gain.value=(own?.94:Math.max(.26,.90-d*.046))*duck;
   // Subtle cyclic pitch micro-variation on rapid repeatable combat swings & footsteps
   if(kind.startsWith('staff')||kind.startsWith('claw')||kind==='goldHit'||kind==='clawHit'||kind==='jump'||kind==='land'){
    const shift=[.97,1.02,.99,1.04,.96,1.01][jitterIx++%6];
    source.playbackRate.value=shift;
   }
   source.buffer=cache.get(kind);source.connect(gain);
   if(panner){
    const dx=event.x-me.x,dz=event.z-me.z,yaw=view8.heading(Wt.yaw);
    panner.pan.value=Math.max(-.68,Math.min(.68,(dx*Math.cos(yaw)+dz*Math.sin(yaw))*.13));
    gain.connect(panner).connect(dest);
   }else gain.connect(dest);
   const rec={src:source,prio};
   voices.add(rec);
   source.onended=()=>{source.disconnect();gain.disconnect();panner?.disconnect();voices.delete(rec)};
   source.start();
  }
  last=v.time;
 }
 return {clear,play};
})();
