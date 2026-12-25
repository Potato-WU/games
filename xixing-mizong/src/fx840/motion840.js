// V8.4.0 Dual-Hero Combat Motion Choreography (Black Myth: Wukong + Honor of Kings craft).
// Pure visual rig pose layering inside ridgeMotion71.walking — never alters physics or collision.
const combatMotion840=(()=>{
 const {sin,cos,PI,min,max,abs,pow}=Math;
 const sat=x=>max(0,min(1,x)),mix=(a,b,k)=>a+(b-a)*k;
 const sm=u=>{u=sat(u);return u*u*(3-2*u)};
 const expo=u=>{u=sat(u);return u>=1?1:1-pow(2,-9.5*u)};

 // 3-beat curve: windup [0..wf*0.78] -> explosive whip [wf*0.78..wf+0.14] -> follow-through settle
 function swingBeats(meta,a,t){
  if(a.swing<=0)return null;
  const dur=meta?.dur||.43,start=meta?.start??(t-(dur-a.swing));
  const hitAt=meta?.hitAt??(start+dur*.46);
  const u=sat((t-start)/max(.12,dur));
  const wf=sat((hitAt-start)/max(.12,dur));
  const split=max(.16,wf*.78),peak=min(.82,wf+.14);
  const wind=u<split?sm(u/split):1-sm((u-split)/max(.06,peak-split));
  const strike=u<split?0:u<peak?expo((u-split)/max(.05,peak-split)):1-sm((u-peak)/max(.12,1-peak));
  const snap=u>=split&&u<=peak?sin(PI*(u-split)/max(.05,peak-split)):0;
  const follow=u>wf?sin(PI*sat((u-wf)/max(.15,1-wf))):0;
  return {u,wf,wind,strike,snap,follow,combo:meta?.combo??0,heavy:!!meta?.heavy,defend:!!meta?.defend};
 }

 // Evaluates torso, pelvis, head, and secondary cloth impulses BEFORE arm IK runs.
 function torso(id,a,v,r,l,ch,head,g,sprint,air,landing){
  const t=v.time,c=v.chase,mk=id==='monkey',bone=id==='bone';
  const out={sw:null,cast:0,castKind:'',recoil:0,surge:0,eyePose:0,wardPose:0,fogPose:0,pullPose:0,morphPose:0};
  if(!mk&&!bone)return out;

  const meta=c.swingMeta?.[id];
  const sw=out.sw=swingBeats(meta,a,t);
  const hitAge=a.flash>0?sat(a.flash/.21):0;
  const recoil=out.recoil=hitAge>0?sin(PI*hitAge):0;
  const stealAge=c.swaps&&!c.nextBell&&c.owner===id?t-c.safe:-1;
  const surge=out.surge=stealAge>=0&&stealAge<.48?sin(PI*sat(stealAge/.48)):0;

  // 1. Directional hit recoil / stagger brace
  if(recoil>0){
   ch.rotation.x-=(mk?.22:.32)*recoil;
   ch.rotation.z+=(mk?.14:-.18)*recoil;
   head.rotation.x+=(mk?.14:.22)*recoil;
   l.position.y-=.055*recoil;
  }

  // 2. Steal reversal surge lean
  if(surge>0){
   ch.rotation.x+=(mk?.20:.24)*surge;
   ch.rotation.y+=(mk?-.22:.28)*surge;
   l.position.y-=.06*surge;
  }

  // 3. Skill cast choreography (distinct martial silhouettes per hero)
  if(mk){
   // 定身诀 (Immobilize): Black Myth Wukong iconic Taoist sword-finger point!
   if(c.charm&&c.charm.id==='monkey'&&c.charm.k==='bind'){
    const u=sat((t-c.charm.start)/max(.15,c.charm.at-c.charm.start));
    const p=u<.35?sm(u/.35):1;
    out.cast=p;out.castKind='bind';
    l.rotation.y+=.28*p;ch.rotation.y+=.34*p;ch.rotation.x+=.16*p;head.rotation.y-=.32*p;
    l.position.y-=.07*p;
   }
   // 火眼金睛 (Fiery Golden Eyes): brief agile brow-visor peer
   if(c.scan>t){
    const scanAge=2.2-(c.scan-t);
    if(scanAge>=0&&scanAge<.62){
     const p=out.eyePose=sin(PI*sat(scanAge/.62));
     ch.rotation.x+=.18*p;ch.rotation.y-=.14*p;head.rotation.x-=.16*p;head.rotation.y+=.12*p;
    }
   }
   // 金钟罩 (Golden Bell Ward): grounded martial brace on activation + poised defense
   if(c.wardVfx&&!c.wardVfx.broken){
    const wa=t-c.wardVfx.start;
    if(wa>=0&&wa<.65){
     const p=out.wardPose=wa<.22?sm(wa/.22):1-sm((wa-.22)/.43);
     l.position.y-=.11*p;ch.rotation.x+=.18*p;ch.rotation.y-=.28*p;
    }
   }
   // 筋斗云 (Cloud Leap): agile Black Myth crouched cloud-surfing stance!
   if(air>.01){
    l.position.y-=.145*air;
    l.rotation.y-=.26*air;l.rotation.x+=.16*air;
    ch.rotation.x+=.36*air;ch.rotation.y-=.34*air;ch.rotation.z+=.14*air;
    head.rotation.x-=.28*air;head.rotation.y+=.30*air;
   }
   if(landing>.01){
    l.position.y-=.075*landing;ch.rotation.x+=.22*landing;
   }
   // High-speed sprint martial forward drive
   if(sprint>.01&&!sw){
    l.position.y-=.042*sprint;
    ch.rotation.y-=.18*sprint;
    head.rotation.y+=.14*sprint;
   }
  }else if(bone){
   // 追魂索 (Soul-Snare Tether): whip-cast flick & lean-back reel pull!
   if(c.charm&&c.charm.id==='bone'&&c.charm.k==='pull'){
    const u=sat((t-c.charm.start)/max(.15,c.charm.at-c.charm.start));
    const p=out.pullPose=sin(PI*min(1,u*1.15));
    l.rotation.y-=.34*p;ch.rotation.y-=.42*p;ch.rotation.x+=.18*p;head.rotation.y+=.36*p;
   }else if(c.tether&&c.tether.until>t){
    const p=out.pullPose=.85*sat((c.tether.until-t)/.25);
    ch.rotation.x-=.24*p;ch.rotation.y+=.28*p;l.position.y-=.06*p;
   }
   // 迷魂雾 (Soul Mist): sweeping double-sleeve spectral twirl
   if(c.fog){
    const fa=t-c.fog.t;
    if(fa>=0&&fa<.54){
     const p=out.fogPose=sin(PI*sat(fa/.54));
     ch.rotation.y+=.68*p;ch.rotation.x-=.12*p;ch.rotation.z+=.15*p;head.rotation.y-=.48*p;
    }
   }
   // 分身/幻化 (Illusion Shed): sinuous shedding twist
   if(c.double){
    const da=t-c.double.born;
    if(da>=0&&da<.46){
     const p=out.morphPose=sin(PI*sat(da/.46));
     ch.rotation.y-=.55*p;ch.rotation.z-=.18*p;l.position.y-=.05*p;
    }
   }
   // 掠影 (Shadow Dash) & Sprint: gliding predatory spectral posture
   if(air>.01){
    ch.rotation.x+=.34*air;ch.rotation.z-=.16*air;head.rotation.x-=.26*air;
   }
   if(sprint>.01&&!sw){
    l.position.y-=.032*sprint;
    ch.rotation.x+=.11*sprint;
   }
  }

  // 4. 3-Stage Alternating Combat Swings (Pelvis leads Chest for real kinetic whip!)
  if(sw){
   const {wind,strike,snap,follow,combo}=sw;
   if(mk){
    if(combo===0){
     // 式一：横扫挑棍 (Right-to-left horizontal sweep across body)
     l.rotation.y+=.32*wind-.46*strike;
     l.position.y-=.065*wind+.08*snap;
     ch.rotation.y+=.46*wind-.88*strike;
     ch.rotation.x+=.10*wind+.26*strike+.08*follow;
     ch.rotation.z-=.14*wind-.19*strike;
     head.rotation.y-=.34*wind-.58*strike;
     head.rotation.x-=.12*strike;
    }else if(combo===1){
     // 式二：反手撩劈 (Low-left coil -> soaring diagonal uppercut cleave)
     l.rotation.y-=.36*wind-.44*strike;
     l.position.y-=.085*wind-.02*snap;
     ch.rotation.y-=.52*wind-.84*strike;
     ch.rotation.x+=.24*wind-.12*strike;
     ch.rotation.z+=.18*wind-.22*strike;
     head.rotation.y+=.36*wind-.56*strike;
    }else{
     // 式三：蓄势重砸 / 跳劈 (Black Myth overhead wind-up -> crushing vertical slam!)
     l.rotation.x-=.14*wind-.24*strike;
     l.rotation.y+=.22*wind-.38*strike;
     l.position.y+=.045*wind-.145*strike;
     ch.rotation.x-=.34*wind-.64*strike;
     ch.rotation.y+=.28*wind-.58*strike;
     ch.rotation.z-=.10*wind-.14*strike;
     head.rotation.x+=.18*wind-.32*strike;
     head.rotation.y+=.34*strike;
    }
   }else if(bone){
    if(combo===0){
     // 骨爪一式：右斜掠爪 (Feline right-claw diagonal rake)
     l.rotation.y+=.36*wind-.54*strike;
     l.position.y-=.07*wind+.06*snap;
     ch.rotation.y+=.52*wind-.92*strike;
     ch.rotation.x+=.18*wind+.28*strike;
     ch.rotation.z-=.16*wind-.22*strike;
     head.rotation.y-=.38*wind-.64*strike;
    }else if(combo===1){
     // 骨爪二式：旋身反切 (Spinning left-hand spectral backhand slash)
     l.rotation.y-=.42*wind-.56*strike;
     l.position.y-=.065*wind;
     ch.rotation.y-=.58*wind-.96*strike;
     ch.rotation.x+=.12*wind+.22*strike;
     ch.rotation.z+=.20*wind-.24*strike;
     head.rotation.y+=.40*wind-.66*strike;
    }else{
     // 骨爪三式：双爪扑撕 (Predatory arched pounce double-claw rend!)
     l.rotation.x-=.18*wind-.26*strike;
     l.position.y-=.11*wind+.04*snap;
     ch.rotation.x-=.26*wind-.56*strike;
     ch.rotation.y+=.18*wind-.28*strike;
     head.rotation.x+=.16*wind-.30*strike;
    }
   }
  }
  return out;
 }

 // Modifies IK arm target (x, yh, z, bend, twist, roll) and fingers/staff spin per limb.
 function armPose(id,a,s,hand,y,sprint,air,st,p){
  const mk=id==='monkey',bone=id==='bone';
  let {x,yh,z,bend,twist,roll}=p;
  const sw=st.sw;

  if(mk){
   // Sprint trailing staff behind right-rear like Black Myth Wukong!
   if(sprint>.01&&!sw&&!st.cast&&!st.wardPose){
    if(hand){
     x=mix(x,.44,sprint*.85);yh=mix(yh,y+.04,sprint*.85);z=mix(z,-.24,sprint*.85);
     bend=mix(bend,-.32,sprint*.85);twist=mix(twist,.82,sprint*.85);roll=mix(roll,.62,sprint*.85);
    }else{
     x=mix(x,-.28,sprint*.6);yh=mix(yh,y+.18,sprint*.6);z=mix(z,.26,sprint*.6);
    }
   }
   // Cloud leap staff surfboard balance
   if(air>.01&&!sw){
    if(hand){
     x=mix(x,.46,air);yh=mix(yh,y+.26,air);z=mix(z,-.18,air);
     bend=mix(bend,-.42,air);twist=mix(twist,.96,air);roll=mix(roll,.74,air);
    }else{
     x=mix(x,-.34,air);yh=mix(yh,y+.36,air);z=mix(z,.34,air);bend=mix(bend,-.85,air);
    }
   }
   // 定身诀: iconic sword-finger left hand forward, staff braced back
   if(st.castKind==='bind'&&st.cast>0){
    const k=st.cast;
    if(!hand){
     x=mix(x,-.06,k);yh=mix(yh,y+.46,k);z=mix(z,.66,k);
     bend=mix(bend,-.18,k);twist=mix(twist,-.14,k);roll=mix(roll,-.28,k);
    }else{
     x=mix(x,.42,k);yh=mix(yh,y+.16,k);z=mix(z,-.20,k);
     bend=mix(bend,-.52,k);twist=mix(twist,.66,k);roll=mix(roll,.48,k);
    }
   }
   // 火眼金睛: agile high-side brow-visor glance (hand stays ABOVE brow so flaming eyes remain 100% visible!)
   if(st.eyePose>0){
    const k=st.eyePose;
    if(!hand){
     x=mix(x,-.22,k);yh=mix(yh,y+.74,k);z=mix(z,.22,k);
     bend=mix(bend,-1.65,k);roll=mix(roll,.75,k);
    }else{
     x=mix(x,.42,k);yh=mix(yh,y+.22,k);z=mix(z,-.10,k);
     twist=mix(twist,.55,k);roll=mix(roll,.35,k);
    }
   }
   // 金钟罩: defensive horizontal staff brace across chest
   if(st.wardPose>0){
    const k=st.wardPose;
    if(hand){
     x=mix(x,.14,k);yh=mix(yh,y+.34,k);z=mix(z,.46,k);
     bend=mix(bend,-1.18,k);twist=mix(twist,1.18,k);roll=mix(roll,-1.05,k);
    }else{
     x=mix(x,-.16,k);yh=mix(yh,y+.32,k);z=mix(z,.42,k);bend=mix(bend,-1.22,k);
    }
   }
   // 3-Stage Alternating Staff Swings!
   if(sw){
    const {wind,strike,combo}=sw;
    if(hand){
     if(combo===0){
      // 式一：横扫挑棍 (Wide right wind-up -> sweeping horizontal whip across front-left!)
      x=mix(x,.54,wind);yh=mix(yh,y+.34,wind);z=mix(z,-.26,wind);
      bend=mix(bend,-.48,wind);twist=mix(twist,.95,wind);roll=mix(roll,.86,wind);
      x=mix(x,-.22,strike);yh=mix(yh,y+.30,strike);z=mix(z,.62,strike);
      bend=mix(bend,-1.15,strike);twist=mix(twist,-1.02,strike);roll=mix(roll,-1.28,strike);
     }else if(combo===1){
      // 式二：反手撩劈 (Low tucked coil -> rising diagonal right-upward uppercut cleave!)
      x=mix(x,-.14,wind);yh=mix(yh,y+.02,wind);z=mix(z,.26,wind);
      bend=mix(bend,-.96,wind);twist=mix(twist,-.72,wind);roll=mix(roll,-.92,wind);
      x=mix(x,.46,strike);yh=mix(yh,y+.62,strike);z=mix(z,.54,strike);
      bend=mix(bend,-1.42,strike);twist=mix(twist,1.08,strike);roll=mix(roll,.96,strike);
     }else{
      // 式三：蓄势重砸 (High overhead wind-up -> crushing vertical earth-cleaving smash!)
      x=mix(x,.26,wind);yh=mix(yh,y+.86,wind);z=mix(z,-.18,wind);
      bend=mix(bend,-2.05,wind);twist=mix(twist,.18,wind);roll=mix(roll,.42,wind);
      x=mix(x,.06,strike);yh=mix(yh,y+.08,strike);z=mix(z,.68,strike);
      bend=mix(bend,-.62,strike);twist=mix(twist,.24,strike);roll=mix(roll,-1.35,strike);
     }
    }else{
     // Free left arm martial counterbalance (pulls tight in windup, snaps back on release!)
     if(combo===2){
      // Overhead slam: left hand rises near staff on windup, snaps wide-back on smash
      x=mix(x,.04,wind);yh=mix(yh,y+.72,wind);z=mix(z,.06,wind);
      x=mix(x,-.42,strike);yh=mix(yh,y+.18,strike);z=mix(z,-.24,strike);
     }else{
      x=mix(x,-.06,wind);yh=mix(yh,y+.36,wind);z=mix(z,.38,wind);
      x=mix(x,-.44,strike);yh=mix(yh,y+.22,strike);z=mix(z,-.28,strike);
     }
    }
   }
  }else if(bone){
   // Predatory sleeve-swept glide during sprint or 掠影 shadow dash
   const glide=max(sprint*.85,air);
   if(glide>.01&&!sw&&!st.pullPose&&!st.fogPose){
    x=mix(x,s*.38,glide);yh=mix(yh,y+.16+.12*air,glide);z=mix(z,-.32-.12*air,glide);
    bend=mix(bend,-.22,glide);roll=mix(roll,s*.55,glide);
   }
   // 追魂索: raised outstretched whip-casting right arm (s<0) so bone-chain launches directly from hand!
   if(st.pullPose>0){
    const k=st.pullPose;
    if(s<0){
     x=mix(x,-.14,k);yh=mix(yh,y+.54,k);z=mix(z,.72,k);
     bend=mix(bend,-.22,k);twist=mix(twist,-.38,k);roll=mix(roll,-.52,k);
    }else{
     x=mix(x,.40,k);yh=mix(yh,y+.30,k);z=mix(z,-.24,k);
    }
   }
   // 迷魂雾 / 分身幻化: wide sweeping silk sleeves
   const ritual=max(st.fogPose,st.morphPose);
   if(ritual>0){
    x=mix(x,s*.58,ritual);yh=mix(yh,y+.48,ritual);z=mix(z,.22*s,ritual);
    bend=mix(bend,-.52,ritual);roll=mix(roll,s*.82,ritual);
   }
   // 3-Stage Sinister Spectral Claw Combos!
   if(sw){
    const {wind,strike,combo}=sw;
    if(combo===0){
     // 右斜掠爪 (s<0 main slashing claw, s>0 eerie counterweight)
     if(s<0){
      x=mix(x,-.48,wind);yh=mix(yh,y+.54,wind);z=mix(z,-.18,wind);
      x=mix(x,.26,strike);yh=mix(yh,y+.18,strike);z=mix(z,.66,strike);
      bend=mix(bend,-1.18,strike);roll=mix(roll,.92,strike);
     }else{
      x=mix(x,.40,strike);yh=mix(yh,y+.28,strike);z=mix(z,-.24,strike);
     }
    }else if(combo===1){
     // 旋身反切 (s>0 main slashing claw)
     if(s>0){
      x=mix(x,.50,wind);yh=mix(yh,y+.48,wind);z=mix(z,-.22,wind);
      x=mix(x,-.24,strike);yh=mix(yh,y+.24,strike);z=mix(z,.66,strike);
      bend=mix(bend,-1.15,strike);roll=mix(roll,-.96,strike);
     }else{
      x=mix(x,-.42,strike);yh=mix(yh,y+.24,strike);z=mix(z,-.22,strike);
     }
    }else{
     // 双爪扑撕 (Both claws arch wide-high then rend forward-downward together!)
     x=mix(x,s*.56,wind);yh=mix(yh,y+.62,wind);z=mix(z,-.12,wind);
     x=mix(x,s*.10,strike);yh=mix(yh,y+.16,strike);z=mix(z,.70,strike);
     bend=mix(bend,-1.28,strike);roll=mix(roll,-s*.78,strike);
    }
   }
  }
  return {x,yh,z,bend,twist,roll};
 }

 // Extra post-IK staff wrist spin & secondary cloth/tail kinetic flare
 function post(id,r,st,sprint,air){
  const mk=id==='monkey',bone=id==='bone';
  const sw=st.sw;
  if(mk&&sw){
   const {wind,strike,snap,combo}=sw;
   // Dynamic Ruyi Jingu Bang wrist spin along staff axis!
   if(r.staffHalf&&r.limbs[1]?.grip?.bone){
    r.limbs[1].grip.bone.rotateY(combo===2?(-.45*wind+1.15*strike):combo===1?(.65*wind-1.45*strike):(-.55*wind+1.35*strike));
   }
   // Sword-finger curl for 定身诀 (extend index/middle, curl thumb/ring/pinky)
   r.sash.bone.rotation.x+=.34*snap;
   r.sash.bone.rotation.y+=(combo===1?-.46:.46)*snap;
   r.tail.bone.rotation.x+=.42*snap;
   r.tail.bone.rotation.y+=(combo===1?.62:-.62)*snap;
  }
  if(mk&&st.castKind==='bind'&&st.cast>0&&r.limbs[0]?.fingers){
   const fg=r.limbs[0].fingers,k=st.cast;
   for(let i=0;i<fg.length;i++){
    // Keep fingers 0,1 extended (剑指), curl 2,3,4
    fg[i].bone.rotation.z=(i<=1?.06:1.35)*k;
   }
  }
  if(bone&&r.silk){
   const flare=max(sw?sw.snap*.85:0,st.fogPose*.9,st.morphPose*.85,st.pullPose*.75,air*.8,sprint*.55);
   if(flare>.01){
    for(let i=0;i<r.silk.length;i++){
     const dir=i%2?1:-1;
     r.silk[i].mid.bone.rotation.x+=.42*flare;
     r.silk[i].mid.bone.rotation.z+=dir*.36*flare;
     r.silk[i].tip.bone.rotation.x+=.52*flare;
     r.silk[i].tip.bone.rotation.y+=dir*.44*flare;
    }
   }
  }
 }

 return {torso,armPose,post};
})();
