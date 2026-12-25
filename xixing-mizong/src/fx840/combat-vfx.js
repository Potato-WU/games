// V8.4.0-R2 Dual-Hero AAA Combat, Weapon Trail, Skill, & Reversal VFX Engine.
// Single-pass unified NormalBlending ink-calligraphy shaders (zero additive whiteout,
// zero radial bowtie spokes), 4-blade spectral bone claws, sculpted auspicious clouds,
// volumetric ink-jade mist, hovering '定'/'幻' calligraphy seals, and 5-beat impacts.
const combatVfx840=(()=>{
 const TMP0=pt(),TMP1=pt(),TMP2=pt(),TMP3=pt(),TAN=pt(),OFF=pt(),DIR_P=pt(),DIR_Q=pt(),DIR_S=pt();

 function getSockets(model){
  if(model._sock840)return model._sock840;
  const map={};
  model.root.traverse(o=>{
   if(!o.name)return;
   if(o.name==='staff-top'||o.name==='staff-base'||o.name==='staff-hand'||
      o.name==='wrist-left'||o.name==='wrist-right'||
      o.name==='eye-left'||o.name==='eye-right'||
      o.name==='boot-left'||o.name==='boot-right'||
      o.name==='chest'||o.name==='pelvis'||o.name==='head')map[o.name]=o;
  });
  model._sock840=map;
  return map;
 }

 // Unified Single-Pass Calligraphic Ink-Brush Weapon Ribbon (NormalBlending!).
 // Renders dark charcoal/abyssal ink outer brush stroke -> saturated vermilion/jade body ->
 // clamped luminous gold/frost razor edge in ONE draw call (zero quad overlap spokes, zero #FFFFFF clipping!).
 class SlashRibbon {
  constructor(group,noiseTex,maxSegs,isWukong){
   this.maxPts=maxSegs+1;
   this.isWukong=isWukong;
   this.ring=Array.from({length:this.maxPts},()=>({a:pt(),b:pt(),t:-99,w:0}));
   this.count=0;
   const SUB=4;
   this.sub=SUB;
   const vertCount=(this.maxPts*SUB+2)*2;
   const quadCount=vertCount/2-1;
   const geo=this.geo=new Je();
   this.pos=new yt(new Float32Array(vertCount*3),3);this.pos.setUsage?.(35048);
   this.uv=new yt(new Float32Array(vertCount*2),2);this.uv.setUsage?.(35048);
   this.alpha=new yt(new Float32Array(vertCount),1);this.alpha.setUsage?.(35048);
   geo.setAttribute('position',this.pos);
   geo.setAttribute('uv',this.uv);
   geo.setAttribute('aFade',this.alpha);
   const idx=new Uint16Array(quadCount*6);
   for(let i=0;i<quadCount;i++){
    const k=i*2;
    idx.set([k,k+1,k+2,k+1,k+3,k+2],i*6);
   }
   geo.setIndex(new yt(idx,1));

   this.u={
    uNoise:{value:noiseTex},
    uTime:{value:0},
    uPower:{value:1},
    uHeavy:{value:0},
    uInk:{value:new We(isWukong?0x110a07:0x0b0e1e)},
    uAccent:{value:new We(isWukong?0xd83b0e:0x1b6f78)},
    uMid:{value:new We(isWukong?0xf49d24:0x36e2cc)},
    uHot:{value:new We(isWukong?0xfff1c4:0xe2fffd)}
   };
   const mat=new dt({
    uniforms:this.u,transparent:true,depthWrite:false,side:2,blending:1,toneMapped:false,
    vertexShader:`
     attribute float aFade;
     varying vec2 vUv;
     varying float vFade;
     void main(){
      vUv=uv;vFade=aFade;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
     }`,
    fragmentShader:`
     uniform sampler2D uNoise;
     uniform float uTime,uPower,uHeavy;
     uniform vec3 uInk,uAccent,uMid,uHot;
     varying vec2 vUv;
     varying float vFade;
     void main(){
      float u=vUv.x, v=vUv.y;
      // Smooth organic calligraphy noise stretched along arc (u), soft across blade width (v)
      vec3 n1=texture2D(uNoise,vec2(u*0.85-uTime*1.2,v*1.15)).rgb;
      vec3 n2=texture2D(uNoise,vec2(u*1.9-uTime*2.1,v*2.4+0.37)).rgb;
      float brush=n1.g*0.58+n2.b*0.42;
      // Tapered leading edge & feathered dry-brush tail erosion (飞白散墨)
      float head=smoothstep(0.0,0.08,u);
      float tail=pow(max(0.0001,1.0-u),1.25);
      float innerFade=smoothstep(0.02,0.22,v);
      float outerFade=1.0-smoothstep(0.93,1.0,v);
      // Outer razor core band near tip (v ~ 0.80)
      float razor=exp(-((v-0.80)*(v-0.80))/0.022);
      // Ink backing extends wider with ragged dry-brush holes along tail
      float erode=smoothstep(0.10+u*0.48,0.46+u*0.38,brush+innerFade*0.52+razor*0.52);
      float mask=head*tail*innerFade*outerFade*erode*vFade*uPower;
      if(mask<0.012)discard;
      // 4-stop Oriental Ink-to-Gold / Ink-to-Jade color ramp (clamped <= 1.05, zero #FFFFFF blow-out!)
      float heat=clamp((v*0.82+razor*0.64)*(1.0-u*0.35)+n1.r*0.14-0.10,0.0,1.0);
      vec3 col=mix(uInk,uAccent,smoothstep(0.06,0.38,heat));
      col=mix(col,uMid,smoothstep(0.34,0.68,heat));
      col=mix(col,uHot,smoothstep(0.66,0.92,heat+uHeavy*0.10));
      // Subtle calligraphic dark-ink spine along inner edge for razor contrast against bright stone/sky
      float inkEdge=smoothstep(0.46,0.12,v)*(1.0-razor);
      col=mix(col,uInk,inkEdge*0.55);
      float alpha=clamp(mask*(0.90+0.12*razor+0.08*uHeavy),0.0,0.94);
      gl_FragColor=vec4(min(col,vec3(1.04)),alpha);
     }`
   });
   this.mesh=new ke(geo,mat);this.mesh.frustumCulled=false;this.mesh.renderOrder=15;this.mesh.visible=false;
   group.add(this.mesh);
  }
  clear(){this.count=0;this.mesh.visible=false}
  push(inner,outer,t,weight=1){
   if(this.count>0){
    const top=this.ring[0];
    if(t<top.t-.02||t-top.t>.24){this.count=0}
    else if(outer.distanceToSquared(top.b)<.0055&&t-top.t<.018){top.w=max(top.w,weight);return}
   }
   const slot=this.count<this.maxPts?this.ring[this.count++]:this.ring.pop();
   slot.a.copy(inner);slot.b.copy(outer);slot.t=t;slot.w=weight;
   if(this.count>1){
    for(let i=this.count-1;i>0;i--)this.ring[i]=this.ring[i-1];
    this.ring[0]=slot;
   }
  }
  draw(t,life,heavy=0,power=1){
   while(this.count>0&&t-this.ring[this.count-1].t>life)this.count--;
   if(this.count<2){this.mesh.visible=false;return}
   let vi=0;
   const n=this.count;
   const writePair=(ia,ib,u,fade)=>{
    this.pos.setXYZ(vi,ia.x,ia.y,ia.z);this.uv.setXY(vi,u,0);this.alpha.setX(vi,fade);vi++;
    this.pos.setXYZ(vi,ib.x,ib.y,ib.z);this.uv.setXY(vi,u,1);this.alpha.setX(vi,fade);vi++;
   };
   // 4x smooth spherical/radial-arc sub-stepping per sample pair:
   // Eliminates ALL polygon/kite corners even across fast 60-degree single-tick whip swings!
   const SUB=this.sub;
   const totalSteps=(n-1)*SUB;
   for(let i=0;i<n-1;i++){
    const p=this.ring[i],q=this.ring[i+1];
    DIR_P.subVectors(p.b,p.a);const lenP=max(.01,DIR_P.length());DIR_P.multiplyScalar(1/lenP);
    DIR_Q.subVectors(q.b,q.a);const lenQ=max(.01,DIR_Q.length());DIR_Q.multiplyScalar(1/lenQ);
    const endJ=i===n-2?SUB:SUB-1;
    for(let j=0;j<=endJ;j++){
     const s=j/SUB;
     TMP0.lerpVectors(p.a,q.a,s);
     DIR_S.set(mix(DIR_P.x,DIR_Q.x,s),mix(DIR_P.y,DIR_Q.y,s),mix(DIR_P.z,DIR_Q.z,s));
     const dl=DIR_S.length();
     if(dl>.001)DIR_S.multiplyScalar(mix(lenP,lenQ,s)/dl);
     else DIR_S.copy(DIR_P).multiplyScalar(mix(lenP,lenQ,s));
     TMP1.copy(TMP0).add(DIR_S);
     const tS=mix(p.t,q.t,s),wS=mix(p.w,q.w,s);
     const age=sat((t-tS)/life),fade=(1-age)*(1-age)*wS;
     const u=(i*SUB+j)/max(1,totalSteps);
     writePair(TMP0,TMP1,u,fade);
    }
   }
   const quads=vi/2-1;
   this.geo.setDrawRange(0,max(0,quads*6));
   this.pos.needsUpdate=this.uv.needsUpdate=this.alpha.needsUpdate=true;
   this.u.uTime.value=t;this.u.uPower.value=power;this.u.uHeavy.value=heavy;
   this.mesh.visible=quads>0;
  }
 }

 function ensure(bank){
  if(bank.combat)return bank.combat;
  const g=bank.root,noise=bank.noise;
  const state={
   staff:new SlashRibbon(g,noise,18,true),
   // 4 distinct, cleanly spaced spectral bone-claw ribbons!
   claws:[
    new SlashRibbon(g,noise,14,false),
    new SlashRibbon(g,noise,14,false),
    new SlashRibbon(g,noise,14,false),
    new SlashRibbon(g,noise,14,false)
   ],
   eyes:[{pts:[],last:-9},{pts:[],last:-9}],
   scars:[],
   skillEchoes:[], // Short-lived cast/miss visual spectacles (so bind/tether NEVER vanish invisibly!)
   sparks:Array.from({length:56},()=>({on:false,t:0,life:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,col:sun,ink:false,sz:.04})),
   sparkCursor:0,lastSparkT:-9,lastComboKey:'',lastSeenCueT:-1,lastCharm:null
  };
  bank.combat=state;
  return state;
 }

 function reset(bank){
  const cb=bank?.combat;if(!cb)return;
  cb.staff.clear();
  for(const c of cb.claws)c.clear();
  cb.eyes[0].pts.length=cb.eyes[1].pts.length=0;
  cb.scars.length=0;cb.skillEchoes.length=0;
  for(const sp of cb.sparks)sp.on=false;
  cb.lastSparkT=-9;cb.lastComboKey='';cb.lastSeenCueT=-1;cb.lastCharm=null;
 }

 function emitSpark(cb,x,y,z,vx,vy,vz,life,col,isInk,sz,t){
  const sp=cb.sparks[cb.sparkCursor];
  cb.sparkCursor=(cb.sparkCursor+1)%cb.sparks.length;
  sp.on=true;sp.t=t;sp.life=life;sp.x=x;sp.y=y;sp.z=z;sp.vx=vx;sp.vy=vy;sp.vz=vz;sp.col=col;sp.ink=isInk;sp.sz=sz;
 }

 // 1. Bone-Tracked Weapons & 4-Blade Spectral Bone Claws + Embers + Ground Fissures
 function drawWeapons(stage,v,bank,hiddenBone){
  const cb=ensure(bank),t=v.time,c=v.chase,lit=bank.lit,veil=bank.veil;

  // --- SUN WUKONG RUYI JINGU BANG ---
  const w=v.actors.monkey,wModel=stage.models.get('monkey');
  const wHidden=!actorVisible(v,'monkey')||!wModel?.root.visible||(stage.hideSelf8&&v.me==='monkey');
  if(wHidden){
   cb.staff.clear();
  }else{
   const sock=getSockets(wModel);
   const meta=c.swingMeta?.monkey;
   const swinging=w.swing>0&&!w.leap;
   if(swinging&&sock['staff-top']&&sock['staff-base']){
    wModel.root.updateMatrixWorld(true);
    sock['staff-base'].getWorldPosition(TMP0);
    sock['staff-top'].getWorldPosition(TMP1);
    // Anchor inner edge cleanly at 0.44..1.0 + generous tip reach so Combo 0/1/2 all read bold & calligraphic!
    TMP2.lerpVectors(TMP0,TMP1,.44);
    const heavy=meta?.heavy?1:0;
    const ext=heavy?.52:.38;
    TMP3.subVectors(TMP1,TMP0).normalize();
    TMP1.addScaledVector(TMP3,ext);
    const u=meta?sat((t-meta.start)/max(.14,meta.dur)):.5;
    const activeW=u>.10&&u<.92?1:.55;
    cb.staff.push(TMP2,TMP1,t,activeW);

    // Restrained fiery staff-tip ember glint + tangential ink & spark shower!
    if(!bank.calm&&u>.20&&u<.78){
     const flare=sin(PI*sat((u-.20)/.58));
     lit.sprite(TMP1.x,TMP1.y,TMP1.z,.16+.10*heavy,.16+.10*heavy,t*8,sun,.68*flare,3);
     if(t-cb.lastSparkT>(bank.low?.032:.015)&&cb.staff.count>=2){
      cb.lastSparkT=t;
      const p0=cb.staff.ring[0].b,p1=cb.staff.ring[1].b;
      TAN.subVectors(p0,p1).normalize();
      const cnt=bank.low?1:(heavy?3:2);
      for(let i=0;i<cnt;i++){
       const sd=floor(t*60)*13+i*7;
       const spd=(2.2+rng(sd)*4.0)*(heavy?1.3:1);
       emitSpark(cb,p0.x,p0.y,p0.z,
        TAN.x*spd+(rng(sd+1)-.5)*2.0,
        TAN.y*spd+.8+rng(sd+2)*1.9,
        TAN.z*spd+(rng(sd+3)-.5)*2.0,
        .24+rng(sd+4)*.24,i===0?ink:(i%2?crimson:gold),i===0,.034+rng(sd+5)*.024,t);
      }
     }
    }
    // Stamp jagged ground fault-line fissure + stone debris burst on Combo 3 heavy slam!
    if(heavy&&meta&&t>=meta.hitAt-.03&&t<=meta.hitAt+.08){
     const key='scar-m-'+meta.start.toFixed(2);
     if(cb.lastComboKey!==key){
      cb.lastComboKey=key;
      const dir=meta.yaw??w.yaw;
      const fx=w.x+sin(dir)*1.55,fz=w.z+cos(dir)*1.55;
      const fy=zt(v,{x:fx,z:fz})+.04;
      cb.scars.push({t,life:1.15,x:fx,y:fy,z:fz,yaw:dir,warm:true});
      if(cb.scars.length>4)cb.scars.shift();
      // Erupt stone chips & warm dust from the slam crater!
      for(let i=0;i<(bank.low?6:14);i++){
       const sd=floor(t*100)+i*19;
       const ang=dir+(rng(sd)-.5)*2.1,spd=1.8+rng(sd+1)*3.6;
       emitSpark(cb,fx,fy+.06,fz,sin(ang)*spd,2.4+rng(sd+2)*3.4,cos(ang)*spd,.38+rng(sd+3)*.26,i%3?gold:ink,i%3===0,.042+rng(sd+4)*.024,t);
      }
     }
    }
   }
   cb.staff.draw(t,bank.calm?.15:(meta?.heavy?.32:.28),meta?.heavy?1:.35,bank.calm?.55:1.15);
  }

  // --- WHITE BONE SPIRIT 4-BLADE PARALLEL SPECTRAL CLAWS ---
  // Note: check !b.concealed&&!b.hidden (NOT look==='bone') so claws ALWAYS slash even mid-shed!
  const b=v.actors.bone,bModel=stage.models.get('bone');
  const bHidden=hiddenBone||!b||b.concealed||b.hidden||!bModel?.root.visible||(stage.hideSelf8&&v.me==='bone');
  if(bHidden){
   for(const cl of cb.claws)cl.clear();
  }else{
   const sock=getSockets(bModel);
   const meta=c.swingMeta?.bone;
   const swinging=b.swing>0&&!b.leap;
   if(swinging){
    bModel.root.updateMatrixWorld(true);
    const combo=meta?.combo??0,heavy=meta?.heavy?1:0;
    const yaw=meta?.yaw??b.yaw;
    const u=meta?sat((t-meta.start)/max(.14,meta.dur)):.5;
    const activeW=u>.14&&u<.90?1:.45;
    const fx=sin(yaw),fz=cos(yaw),rx=cos(yaw),rz=-sin(yaw);
    // Compute sweeping 4-blade spectral bone-claw rend cleanly in front of Bone Spirit!
    const sweepAng=(combo===1?-1:1)*(-1.25+2.50*easeOutExpo(sat((u-.10)/.58)));
    const sx=sin(yaw+sweepAng),sz=cos(yaw+sweepAng);
    // 4 staggered parallel claw blades separated diagonally (bold bone-white & celadon-jade tear!)
    for(let k=0;k<4;k++){
     const idx=k-1.5; // -1.5, -0.5, +0.5, +1.5
     const dy=idx*.23+(combo===1?-.18:.18)*sweepAng;
     const dLat=idx*.10;
     const innerR=.48,outerR=1.88+.28*heavy-(abs(idx)>.8?.16:0);
     const ox=b.x+rx*dLat,oy=b.y+1.10+dy,oz=b.z+rz*dLat;
     TMP1.set(ox+sx*innerR,max(b.y+.20,oy),oz+sz*innerR);
     TMP2.set(ox+sx*outerR,max(b.y+.22,oy-.06),oz+sz*outerR);
     cb.claws[k].push(TMP1,TMP2,t,activeW*(abs(idx)>.8?.88:1.15));
    }
    if(!bank.calm&&u>.20&&u<.75&&t-cb.lastSparkT>(bank.low?.038:.018)){
     cb.lastSparkT=t;
     const sd=floor(t*60)*17+3;
     emitSpark(cb,TMP2.x,TMP2.y,TMP2.z,
      sx*(2.6+rng(sd)*3.0)+(rng(sd+1)-.5)*1.8,.7+rng(sd+2)*1.6,sz*(2.6+rng(sd)*3.0)+(rng(sd+3)-.5)*1.8,
      .24+rng(sd+4)*.22,sd%3===0?voidInk:(sd%2?aqua:ice),sd%3===0,.030+rng(sd+5)*.02,t);
    }
    if(heavy&&meta&&t>=meta.hitAt-.03&&t<=meta.hitAt+.08){
     const key='scar-b-'+meta.start.toFixed(2);
     if(cb.lastComboKey!==key){
      cb.lastComboKey=key;
      const gx=b.x+fx*1.35,gz=b.z+fz*1.35;
      cb.scars.push({t,life:1.0,x:gx,y:zt(v,{x:gx,z:gz})+.04,z:gz,yaw,warm:false});
      if(cb.scars.length>4)cb.scars.shift();
     }
    }
   }
   const cLife=bank.calm?.14:(meta?.heavy?.30:.26);
   for(let k=0;k<4;k++)cb.claws[k].draw(t,cLife,meta?.heavy?1:.45,(k===1||k===2?1.22:.95)*(bank.calm?.55:1));
  }

  // Update & draw ballistic pooled sparks & ink droplets (ground-bouncing!)
  for(const sp of cb.sparks){
   if(!sp.on)continue;
   const age=t-sp.t;
   if(age<0||age>=sp.life){sp.on=false;continue}
   const u=age/sp.life,fade=(1-u)**1.4;
   const gAcc=-9.6;
   const px=sp.x+sp.vx*age,pz=sp.z+sp.vz*age;
   const py=max(.04,sp.y+sp.vy*age+.5*gAcc*age*age);
   const vx=sp.vx,vy=sp.vy+gAcc*age,vz=sp.vz;
   if(sp.ink){
    veil.sprite(px,py,pz,sp.sz*1.65,sp.sz*.95,age*7,sp.col,.74*fade,2);
   }else{
    TMP0.set(px,py,pz);
    TMP1.set(px-vx*.032,max(.03,py-vy*.032),pz-vz*.032);
    lit.needle(TMP0,TMP1,sp.sz*(.85+.35*(1-u)),sp.col,fade*.92);
   }
  }

  // Draw directional jagged ground fault-line fissures (heavy slam / claw rend craters!)
  for(let i=cb.scars.length-1;i>=0;i--){
   const sc=cb.scars[i],age=t-sc.t;
   if(age<0||age>sc.life){cb.scars.splice(i,1);continue}
   const u=age/sc.life,fade=1-ease(.35,1,u),open=easeOutExpo(sat(age/.10));
   const fx=sin(sc.yaw),fz=cos(sc.yaw),rx=cos(sc.yaw),rz=-sin(sc.yaw);
   const colDark=sc.warm?ink:voidInk,colHot=sc.warm?gold:aqua,colCore=sc.warm?sun:ice;
   // Scorch crater ink pool right at slam point
   veil.sprite(sc.x,sc.y+.02,sc.z,1.15*open,.72*open,sc.yaw,colDark,.52*fade,1);
   // 5 jagged branching ground cracks radiating forward
   for(let j=-2;j<=2;j++){
    const ang=j*.32,len=(j===0?2.15:abs(j)===1?1.55:1.05)*open;
    const dx=fx*cos(ang)+rx*sin(ang),dz=fz*cos(ang)+rz*sin(ang);
    let ax=sc.x-dx*.18,az=sc.z-dz*.18;
    const segs=j===0?4:3;
    for(let s=1;s<=segs;s++){
     const frac=s/segs,zig=((s%2?1:-1)*(.14*(1-frac*.4)))*(j===0?1:.7);
     const bx=sc.x+dx*len*frac+rx*zig,bz=sc.z+dz*len*frac+rz*zig;
     veil.groundQuad(ax,az,bx,bz,sc.y,.15*(1-frac*.55),colDark,.86*fade,4);
     lit.groundQuad(ax,az,bx,bz,sc.y+.012,.062*(1-frac*.5),colHot,.88*fade,4);
     if(j===0&&u<.48)lit.groundQuad(ax,az,bx,bz,sc.y+.018,.026*(1-frac*.5),colCore,(1-u/.48)*.92,4);
     ax=bx;az=bz;
    }
   }
  }
 }

 // 2. 5-Layer Directional Combat Impact Burst (No rigid horizontal lasers, zero whiteout!)
 function drawImpacts(stage,v,bank){
  const t=v.time,lit=bank.lit,veil=bank.veil,low=bank.low,calm=bank.calm;
  let peakLight=0,lx=0,ly=0,lz=0,lHex=0xffba42;

  for(const ev of v.cues){
   const q=ev.fx821,age=t-ev.time;
   if(!q||age<0||age>.76)continue;
   const k=q.kind;
   if(k!=='goldHit'&&k!=='clawHit'&&k!=='block'&&k!=='seal'&&k!=='rope'&&k!=='grab'&&k!=='cut'&&k!=='parryClash')continue;
   const warm=k==='goldHit'||k==='block'||k==='seal'||k==='grab'||k==='parryClash';
   const heavy=k==='grab'||k==='cut'||k==='block'||k==='parryClash';
   const dur=heavy?.66:.48;
   if(age>dur)continue;
   const u=age/dur,snap=easeOutExpo(sat(age/.065)),fade=1-ease(.18,1,u);
   const cx=ev.x,cy=q.y+1.10,cz=ev.z,yaw=q.yaw??0;
   const main=warm?gold:aqua,hot=warm?sun:ice,accent=warm?crimson:plum,dark=warm?ink:voidInk;
   const base={x:cx,y:q.y,z:cz};
   const scale=calm?.55:(heavy?1.24:1.0);

   // Layer 1: Dark Calligraphic Ink Splash Backing (grounds gold/jade against bright terrain!)
   if(!calm){
    const inkA=(1-ease(.04,.55,u))*.72;
    veil.sprite(cx,cy,cz,(.46+.52*snap)*scale,(.42+.46*snap)*scale,yaw+.6,dark,inkA,1);
   }

   // Layer 2: Compact Angled Calligraphic X-Cross Spark (NO giant horizontal laser!)
   const slashA=1-ease(.05,.44,u);
   if(slashA>.01){
    if(warm){
     lit.sprite(cx,cy,cz,(.58+.56*snap)*scale,.095*(1-u*.45)*scale,.68,accent,slashA*.86,4);
     lit.sprite(cx,cy,cz,(.48+.42*snap)*scale,.055*(1-u*.4)*scale,-.82,hot,slashA*.92,4);
     lit.sprite(cx,cy,cz,.42*snap*scale,.42*snap*scale,age*3.5,ivory,slashA*.90,3);
    }else{
     const rx=cos(yaw),rz=-sin(yaw);
     for(let j=-1;j<=1;j++){
      lit.sprite(cx+rx*j*.15,cy+j*.14,cz+rz*j*.15,(.62+.46*snap)*scale,.062*scale,-.58+.08*j,j===0?ice:aqua,slashA*.88,4);
     }
     lit.sprite(cx,cy,cz,.38*snap*scale,.38*snap*scale,-age*4,ice,slashA*.85,3);
    }
   }

   // Layer 3: Directional 140° Ink-Backed Pressure Shock-Crest + Ground Dust Fan
   if(!calm){
    const arcR=(.30+1.52*easeOutExpo(u))*scale;
    const arcStart=PI*.5-yaw-1.22;
    veil.arc(base,arcR*1.04,.98,arcStart,2.44,.12*(1-u*.5)*scale,dark,fade*.46,0,.15);
    lit.arc(base,arcR,1.00,arcStart,2.44,.068*(1-u)*scale,main,fade*.78,0,.14);
    lit.arc(base,arcR*.86,1.03,arcStart+.20,2.04,.026*(1-u)*scale,hot,fade*.86,0,.10);
    veil.arc(base,(.26+1.32*sqrt(u))*scale,.07,arcStart,2.35,.22*(1-u*.4)*scale,warm?[.68,.52,.32]:ash,fade*.52,0,.08);
   }

   // Layer 4: Ballistic Molten Sparks & Faceted Stone/Bronze/Bone Chips (ground-bouncing!)
   const nSparks=calm?5:low?(heavy?14:10):(heavy?28:18);
   const seedBase=floor(ev.time*100)*31+(warm?7:53);
   for(let i=0;i<nSparks;i++){
    const sd=seedBase+i*13;
    const dir=yaw+(rng(sd)-.5)*2.35+(i%4===0?PI:0);
    const spd=(2.4+rng(sd+1)*5.0)*scale*(i%3===0?1.2:.82);
    const vy0=1.2+rng(sd+2)*4.2*(heavy?1.2:1);
    const px=cx+sin(dir)*spd*age,pz=cz+cos(dir)*spd*age;
    const rawY=cy+vy0*age-5.4*age*age;
    const py=rawY<q.y+.05?q.y+.05+abs(rawY-(q.y+.05))*.38:rawY;
    const pvx=sin(dir)*spd,pvz=cos(dir)*spd,pvy=vy0-10.8*age;
    const col=i%4===0?hot:i%3===0?accent:main;
    if(i%5===0){
     const sz=(.028+.036*rng(sd+3))*scale*(1-u*.4);
     veil.sprite(px,py,pz,sz*1.3,sz,sd+age*11,col,fade*.85,2);
    }else{
     TMP0.set(px,py,pz);
     TMP1.set(px-pvx*.030,max(q.y+.03,py-pvy*.030),pz-pvz*.030);
     lit.needle(TMP0,TMP1,(.024+.022*rng(sd+4))*scale*(1-u*.35),col,fade*.90);
    }
   }

   // Layer 5: Pooled Dynamic PointLight Climax Flash (restrained, zero whiteout)
   if(!calm&&!low&&u<.52){
    const inten=(heavy?2.4:1.7)*(1-u/.52)**2;
    if(inten>peakLight){peakLight=inten;lx=cx;ly=cy+.2;lz=cz;lHex=warm?0xffa832:0x4ce8dc}
   }
  }
  bank.light.intensity=peakLight;
  if(peakLight>.01){bank.light.position.set(lx,ly,lz);bank.light.color.setHex(lHex)}
 }

 // 3. Distinct-Topology Signature Skills for BOTH Heroes (Including Unmistakable Cast/Miss Persistence!)
 function drawSkills(stage,v,bank,hiddenBone){
  const cb=ensure(bank),t=v.time,c=v.chase,lit=bank.lit,veil=bank.veil,low=bank.low,calm=bank.calm;
  const w=v.actors.monkey,b=v.actors.bone;
  const wModel=stage.models.get('monkey'),bModel=stage.models.get('bone');
  const wHideSelf=stage.hideSelf8&&v.me==='monkey';
  const bHideSelf=stage.hideSelf8&&v.me==='bone';

  // Track active charm so even if bind/tether finishes on a miss, a 0.65s flourish plays cleanly!
  if(c.charm){
   const tgt=c.charm.fake||(c.charm.id==='monkey'?b:w);
   cb.lastCharm={id:c.charm.id,k:c.charm.k,at:c.charm.at,tx:tgt.x,ty:tgt.y,tz:tgt.z,
    ox:v.actors[c.charm.id].x,oy:v.actors[c.charm.id].y,oz:v.actors[c.charm.id].z,yaw:v.actors[c.charm.id].yaw};
  }else if(cb.lastCharm&&t>=cb.lastCharm.at&&t-cb.lastCharm.at<.08){
   cb.skillEchoes.push({...cb.lastCharm,t,life:.68});
   if(cb.skillEchoes.length>4)cb.skillEchoes.shift();
   cb.lastCharm=null;
  }

  // Record morph/mist/ghost cues as volumetric ink-jade smoke cyclones (replacing ugly pastel triangles!)
  for(const ev of v.cues){
   const q=ev.fx821;
   if(!q||ev.time<=cb.lastSeenCueT)continue;
   if(q.kind==='morph'||q.kind==='ghost'){
    cb.skillEchoes.push({k:'morphBurst',t:ev.time,life:.82,tx:ev.x,ty:q.y,tz:ev.z,yaw:q.yaw??0});
   }
  }
  cb.lastSeenCueT=t;

  // --- A. 悟空 · 筋斗云 (Sculpted Multi-Tone Oriental 祥云 Auspicious Cloud — ZERO Whiteout!) ---
  if(actorVisible(v,'monkey')&&!wHideSelf&&w.leap&&!w.jumping&&!w.vault81){
   const u=sat(1-w.leap/.6),env=min(1,u*5.5,(1-u)*3.8);
   const fx=sin(w.yaw),fz=cos(w.yaw),rx=cos(w.yaw),rz=-sin(w.yaw);
   // 1) Rich 3D billowing NormalBlending cloud volume: burnt-ochre underside -> imperial-gold puffs -> sculpted 祥云 curls
   const puffs=[
    [0,-.02,-.06,.74,[.46,.24,.08],.68,1],    // Deep ochre base shadow
    [-.52,.04,-.22,.56,[.58,.34,.11],.64,1],  // Left underside billow
    [.52,.04,-.22,.56,[.58,.34,.11],.64,1],   // Right underside billow
    [0,.12,-.28,.64,[.86,.58,.19],.76,1],     // Center volumetric core puff
    [-.34,.22,-.04,.48,[.96,.78,.40],.74,1],  // Raised left sunlit puff
    [.34,.22,-.04,.48,[.96,.78,.40],.74,1],   // Raised right sunlit puff
    [0,.28,.14,.44,[.99,.91,.72],.72,1],      // Raised cream-gold crest crown
    [-.46,.16,-.38,.44,[.96,.72,.28],.72,7],  // Left sculpted 祥云卷草 scroll
    [.46,.16,-.38,.44,[.96,.72,.28],.72,7],   // Right sculpted 祥云卷草 scroll
    [-.26,.16,-.84,.42,[.84,.56,.18],.58,1],  // Trailing tail puff L
    [.24,.14,-1.08,.36,[.74,.46,.15],.48,7]   // Trailing tail scroll R
   ];
   const limit=low?6:puffs.length;
   for(let i=0;i<limit;i++){
    const [sx,sy,sz,sc,col,al,cell]=puffs[i];
    const bob=.04*sin(t*11+i*1.7);
    const px=w.x+rx*sx+fx*sz,py=w.y+sy+bob,pz=w.z+rz*sx+fz*sz;
    veil.sprite(px,py,pz,sc*1.28*env,sc*.86*env,(sx<0?-.14:.14),col,al*env,cell);
   }
   // 2) Graceful S-curved calligraphic ink-gold wind ribbons curling outward (NOT straight laser lines!)
   if(!calm){
    for(const side of [-1,1]){
     let prev=null;
     for(let j=0;j<=10;j++){
      const s=j/10;
      const sway=side*(.34+.48*sin(s*PI*1.35+t*6)*.65+s*.28);
      const lift=.10+.22*sin(s*PI)+.08*cos(s*6-t*10);
      const p=pt(w.x-fx*(.18+s*2.25)+rx*sway,w.y+lift,w.z-fz*(.18+s*2.25)+rz*sway);
      if(prev){
       veil.line(prev,p,.072*(1-s*.82),ink,.44*(1-s)*env);
       lit.line(prev,p,.028*(1-s*.82),side>0?gold:sun,.72*(1-s)*env);
      }
      prev=p;
     }
    }
    // Subtle golden launch dust crescent on takeoff
    if(u<.34){
     const lu=u/.34;
     veil.arc(w,.32+1.45*easeOutExpo(lu),.08,PI*.5-w.yaw-1.4,2.8,.22*(1-lu),[.72,.52,.28],(1-lu)*.62,0,.14);
     lit.arc(w,.28+1.35*easeOutExpo(lu),.12,PI*.5-w.yaw-1.25,2.5,.06*(1-lu),gold,(1-lu)*.78,0,.12);
    }
   }
  }

  // --- B. 悟空 · 火眼金睛 (Rear-Swept Temple Flames + Dramatic 90° Golden-Ink Bagua Insight Sweep!) ---
  if(actorVisible(v,'monkey')&&c.scan>t){
   const scanAge=2.2-(c.scan-t);
   const sock=getSockets(wModel);
   // 1) Unmistakable twin blazing vermilion-gold eye-flame plumes sweeping past Wukong's temples!
   if(!wHideSelf&&sock['eye-left']&&sock['eye-right']){
    wModel.root.updateMatrixWorld(true);
    const fx=sin(w.yaw),fz=cos(w.yaw),rx=cos(w.yaw),rz=-sin(w.yaw);
    const eyes=[sock['eye-left'],sock['eye-right']];
    for(let e=0;e<2;e++){
     eyes[e].getWorldPosition(TMP0);
     const side=e===0?1:-1;
     // Incandescent golden eye glint + warm ember flare
     lit.sprite(TMP0.x,TMP0.y,TMP0.z,.11,.058,0,ivory,.96,3);
     lit.sprite(TMP0.x,TMP0.y,TMP0.z,.16,.11,0,gold,.62,0);
     // Graceful curving temple fire-plumes sweeping outward & back-upward (NEVER straight lines or over nose!)
     let prev=TMP0.clone();
     for(let j=1;j<=6;j++){
      const f=j/6;
      TMP1.set(
       TMP0.x-fx*(.03+f*.34)+rx*(side*(.05+f*.26+.06*sin(f*PI))),
       TMP0.y+f*.22+.035*sin(t*20+j*1.4+e*2),
       TMP0.z-fz*(.03+f*.34)+rz*(side*(.05+f*.26+.06*sin(f*PI)))
      );
      veil.line(prev,TMP1,.042*(1-f*.78),ink,.36*(1-f*.85));
      lit.line(prev,TMP1,.034*(1-f*.76),f<.35?ivory:f<.7?gold:crimson,.90*(1-f*.80));
      prev=TMP1.clone();
     }
    }
   }
   // 2) Soft radial golden-ink Bagua/lotus insight pulse wave across cobblestones (ZERO straight umbrella spoke rays!)
   if(scanAge>=0&&scanAge<1.15&&!calm){
    const u=scanAge/1.15,fade=1-ease(.32,1,u),reach=.8+11.2*easeOutExpo(u);
    const startA=PI*.5-w.yaw-.88,spanA=1.76;
    // Broad soft ink-backed golden ground pulse crescent
    veil.arc(w,reach*1.03,.08,startA,spanA,.42*(1-u*.3),ink,fade*.44,0,.20);
    lit.arc(w,reach,.12,startA,spanA,.20*(1-u*.3),gold,fade*.84,.04,.18);
    lit.arc(w,reach*.95,.16,startA+.08,spanA-.16,.065*(1-u*.25),sun,fade*.94,.04,.12);
    // Secondary trailing vermilion-gold insight wave
    if(u>.08){
     const r2=.4+reach*.64;
     lit.arc(w,r2,.10,startA+.14,spanA-.28,.09*(1-u*.35),crimson,fade*.62,0,.09);
    }
    // Floating golden embers lifted along the insight wave front
    for(let i=0;i<(low?6:14);i++){
     const ang=w.yaw+((i/13)-.5)*1.55,r=reach*(.88+.16*rng(i+3));
     const ex=w.x+sin(ang)*r,ez=w.z+cos(ang)*r,ey=w.y+.18+.48*rng(i+9)*sin(PI*u);
     lit.sprite(ex,ey,ez,.045,.10,0,i%3===0?ivory:gold,fade*.88,3);
    }
    const markTarget=b&&!b.concealed?b:v.clone;
    if(markTarget&&hypot(markTarget.x-w.x,markTarget.z-w.z)<13){
     lit.sprite(markTarget.x,markTarget.y+1.48,markTarget.z,.62*(1-u*.25),.62*(1-u*.25),t*4,gold,fade*.82,3);
    }
   }
  }

  // --- C. 悟空 · 定身诀 (Golden-Ink '定' Calligraphy Talisman Lance + Hovering Seal Lock!) ---
  if(c.charm&&c.charm.id==='monkey'&&c.charm.k==='bind'){
   const s=c.charm,dur=max(.15,s.at-s.start),u=sat((t-s.start)/dur);
   const target=s.fake?(s.fake===v.clone||v.shades?.includes(s.fake)?s.fake:null):b;
   const sock=getSockets(wModel);
   if(actorVisible(v,'monkey')&&!wHideSelf&&sock['wrist-right']){
    wModel.root.updateMatrixWorld(true);
    sock['wrist-right'].getWorldPosition(TMP0);
    veil.sprite(TMP0.x,TMP0.y,TMP0.z,.36,.36,0,ink,.55,0);
    lit.sprite(TMP0.x,TMP0.y,TMP0.z,.28+.18*u,.28+.18*u,0,gold,.92,5);
    if(target){
     const fu=easeOutExpo(sat(u*1.15));
     TMP1.set(target.x,target.y+1.18,target.z);
     TMP2.lerpVectors(TMP0,TMP1,fu);
     TMP3.lerpVectors(TMP0,TMP1,max(0,fu-.45));
     veil.line(TMP3,TMP2,.12,ink,.68);
     lit.line(TMP3,TMP2,.052,gold,.92);
     lit.line(TMP3,TMP2,.020,sun,.96);
     lit.sprite(TMP2.x,TMP2.y,TMP2.z,.42,.42,0,gold,.94,5);
    }
   }
   if(target&&!target.concealed){
    const r=1.22-.56*u;
    for(let j=0;j<4;j++){
     const a=j*PI*.5+u*.9;
     veil.arc(target,r,.12,a-.28,.56,.09,ink,.58*u,0,0,false);
     lit.arc(target,r,.14,a-.24,.48,.044,gold,.88*u,0,0,false);
    }
   }
  }
  // Rooted payload: Giant crisp hovering golden '定' seal + 3 tilted ink-backed bronze arcs!
  if(!hiddenBone&&b&&!b.concealed&&b.rootUntil>t){
   const rem=b.rootUntil-t,pop=easeOutBack(sat((.82-rem)/.14)),fade=sat(rem/.18);
   veil.sprite(b.x,b.y+1.84,b.z,.76*pop,.76*pop,0,ink,.72*fade,0);
   lit.sprite(b.x,b.y+1.84,b.z,.64*pop,.64*pop,0,gold,.94*fade,5);
   lit.sprite(b.x,b.y+1.84,b.z,.58*pop,.58*pop,0,sun,.62*fade,5);
   for(let j=0;j<3;j++){
    const a=j*TAU/3+(calm?0:t*(j%2?1.3:-1.0));
    const yOff=.44+j*.42;
    veil.arc(b,.68,yOff,a,1.95,.072,ink,.62*fade,.18*(j-1),-.04);
    lit.arc(b,.65,yOff,a,1.80,.032,j===1?sun:gold,.88*fade,.18*(j-1),-.03);
   }
   for(let i=0;i<(low?5:12);i++){
    const a=i*2.4+t*.7,h=.22+fract(i*.37+t*.55)*1.45;
    lit.sprite(b.x+cos(a)*.70,b.y+h,b.z+sin(a)*.70,.034,.082,0,sun,.78*fade,3);
   }
  }

  // --- D. 白骨精 · 掠影 (Ink-Jade & Bone-Frost Spectral Silk Streams + Cold Mist V-Chevron!) ---
  if(!hiddenBone&&b&&!b.concealed&&!bHideSelf&&b.leap&&!b.jumping&&!b.vault81){
   const u=sat(1-b.leap/.6),env=min(1,u*5.5,(1-u)*3.8);
   const fx=sin(b.yaw),fz=cos(b.yaw),rx=cos(b.yaw),rz=-sin(b.yaw);
   if(!calm){
    // Low cold ink-jade mist billows trailing her feet
    for(let i=0;i<(low?4:7);i++){
     const f=i/6;
     const mx=b.x-fx*(.2+f*1.65)+rx*sin(i*2.3+t*8)*.28,mz=b.z-fz*(.2+f*1.65)+rz*sin(i*2.3+t*8)*.28;
     veil.sprite(mx,b.y+.24+f*.22,mz,.52*(1-f*.4)*env,.34*env,i,i%2?voidInk:ash,.44*(1-f*.6)*env,1);
    }
    // Unified celadon-jade & deep-indigo calligraphy silk ribbons (no neon magenta clash!)
    for(const side of [-1,1]){
     let prev=null;
     for(let j=0;j<=10;j++){
      const s=j/10,sway=side*(.30+.44*sin(s*PI*1.3+t*7)*.7+s*.24);
      const p=pt(b.x-fx*(.12+s*2.35)+rx*sway,b.y+.58+.24*sin(s*PI*2+side),b.z-fz*(.12+s*2.35)+rz*sway);
      if(prev){
       veil.line(prev,p,.082*(1-s*.80),voidInk,.56*(1-s)*env);
       lit.line(prev,p,.030*(1-s*.80),side>0?aqua:ice,.76*(1-s)*env);
      }
      prev=p;
     }
    }
    if(u<.35){
     const lu=u/.35;
     veil.arc(b,.28+1.48*easeOutExpo(lu),.32,PI*.5-b.yaw-1.35,2.7,.18*(1-lu),voidInk,(1-lu)*.52,0,.12);
     lit.arc(b,.26+1.42*easeOutExpo(lu),.38,PI*.5-b.yaw-1.25,2.5,.065*(1-lu),aqua,(1-lu)*.80,0,.10);
    }
   }
  }

  // --- E. 白骨精 · 追魂索 (Articulated 3D Spectral Bone-Link Catenary Chain anchored to Outstretched Hand!) ---
  const drawBoneChain=(origin,target,reachFrac,fade,tNow)=>{
   TMP1.lerpVectors(origin,target,reachFrac);
   const segs=low?14:24,distLen=origin.distanceTo(TMP1),sag=min(.42,distLen*.068);
   TAN.subVectors(TMP1,origin).normalize();
   OFF.set(-TAN.z,0,TAN.x).normalize();
   const linkAng=atan2(TAN.x,TAN.z);
   // Smooth ethereal celadon soul-thread core + twisting jade aura (ZERO black striped barcode tape!)
   let prevC=null,prevW=null;
   for(let i=0;i<=segs;i++){
    const f=i/segs,env=sin(f*PI),phase=f*14-tNow*18;
    const cx=mix(origin.x,TMP1.x,f),cy=mix(origin.y,TMP1.y,f)-sag*env,cz=mix(origin.z,TMP1.z,f);
    const coreP=pt(cx,cy,cz);
    const wispP=pt(cx+OFF.x*cos(phase)*.09*env,cy+sin(phase)*.09*env,cz+OFF.z*cos(phase)*.09*env);
    if(prevC){
     lit.line(prevC,coreP,.018,aqua,.78*fade);
     lit.line(prevC,coreP,.008,ice,.92*fade);
     lit.line(prevW,wispP,.016,aqua,.46*fade);
    }
    // Crisp sculpted ivory skeletal bone-vertebrae links spaced evenly along the chain!
    if(i>0&&i<segs&&(low?i%2===0:true)){
     const spin=linkAng+(i%2?.42:-.42);
     veil.sprite(cx,cy,cz,.11,.052,spin,[.88,.94,.95],.90*fade,2);
     lit.sprite(cx,cy,cz,.09,.042,spin,ice,.58*fade,2);
     if(i%3===0)lit.sprite(wispP.x,wispP.y,wispP.z,.075,.075,tNow*7+i,aqua,.72*fade,3);
    }
    prevC=coreP;prevW=wispP;
   }
   // Spectral skeletal hook-claw clasp gripping target!
   veil.sprite(TMP1.x,TMP1.y,TMP1.z,.38,.38,tNow*4,voidInk,.48*fade,0);
   lit.sprite(TMP1.x,TMP1.y,TMP1.z,.40,.40,tNow*6,aqua,.85*fade,3);
   lit.sprite(TMP1.x,TMP1.y,TMP1.z,.22,.22,-tNow*9,ice,.94*fade,3);
  };

  if(c.charm&&c.charm.id==='bone'&&c.charm.k==='pull'){
   const s=c.charm,u=sat((t-s.start)/max(.15,s.at-s.start));
   const sock=getSockets(bModel);
   if(sock['wrist-right']){bModel.root.updateMatrixWorld(true);sock['wrist-right'].getWorldPosition(TMP0)}
   else TMP0.set(b.x,b.y+1.18,b.z);
   const dest=pt(w.x,w.y+1.06,w.z);
   drawBoneChain(TMP0,dest,easeOutExpo(sat(u*1.15)),.92,t);
   if(actorVisible(v,'monkey')){
    const r=1.12-.48*u;
    for(let j=0;j<4;j++){
     const a=j*PI*.5-u*1.1;
     veil.arc(w,r,.14,a-.25,.50,.08,voidInk,.52*u,0,0,false);
     lit.arc(w,r,.16,a-.22,.44,.038,aqua,.84*u,0,0,false);
    }
   }
  }
  if(c.tether&&c.tether.until>t&&!hiddenBone&&actorVisible(v,'monkey')){
   const sock=getSockets(bModel);
   if(sock['wrist-right']){bModel.root.updateMatrixWorld(true);sock['wrist-right'].getWorldPosition(TMP0)}
   else TMP0.set(b.x,b.y+1.18,b.z);
   drawBoneChain(TMP0,pt(w.x,w.y+1.06,w.z),1,1,t);
  }

  // --- F. 白骨精 · 迷魂雾 (Rich Concealing Volumetric Ink-Jade Miasma — ZERO Hard Dome Shell!) ---
  if(c.fog&&c.fog.until>t){
   const fg=c.fog,fade=min(1,(t-fg.t)/.28,(fg.until-t)/.45);
   const nMist=low?16:30;
   for(let i=0;i<nMist;i++){
    const a=i*2.39996+(calm?0:t*(.18+.07*(i%3)));
    const r=(.20+sqrt((i+.5)/nMist)*(fg.r-.38));
    const px=fg.x+cos(a)*r,pz=fg.z+sin(a)*r;
    const py=fg.y+.36+rng(i+29)*1.28+.15*sin(t*1.6+i);
    const sz=.98+rng(i+41)*.92;
    const col=i%3===0?voidInk:i%3===1?[.24,.44,.50]:[.54,.74,.76];
    veil.sprite(px,py,pz,sz*1.62,sz*.92,sin(t*.6+i)*.22,col,.46*fade,1);
    if(i%3===0)lit.sprite(px,py+.14,pz,sz*.82,sz*.48,cos(t*.8+i)*.25,aqua,.14*fade,1);
    if(!low&&i%4===0){
     const gy=py+.48+.24*sin(t*2.8+i*1.7);
     lit.sprite(px,gy,pz,.085,.12,0,ice,.82*fade,3);
     lit.sprite(px,gy,pz,.20,.20,0,aqua,.24*fade,0);
    }
   }
   for(let j=0;j<6;j++){
    const a=j*TAU/6+(calm?0:t*.24);
    veil.arc(fg,fg.r-.15,.12,a,.76,.32,voidInk,.34*fade,.05,.04);
    lit.arc(fg,fg.r-.20,.16,a+.08,.58,.042,aqua,.40*fade,.07,.03);
   }
  }

  // --- G. 白骨精 · 分身/幻化 (Ink-Jade Smoke Cyclone + Hovering '幻' Calligraphy Seal!) ---
  // Note: visible whenever Bone Spirit splits (even while disguised as maiden!)
  if(c.double&&(v.me==='bone'||v.clone)){
   const da=t-c.double.born;
   if(da>=0&&da<.92){
    const u=da/.92,fade=1-ease(.30,1,u),pop=easeOutBack(sat(da/.14));
    const at=c.double;
    veil.sprite(at.x,at.y+1.82,at.z,.76*pop,.76*pop,0,voidInk,.68*fade,0);
    lit.sprite(at.x,at.y+1.82,at.z,.64*pop,.64*pop,0,aqua,.94*fade,6);
    lit.sprite(at.x,at.y+1.82,at.z,.56*pop,.56*pop,0,ice,.66*fade,6);
    if(!calm){
     for(let j=0;j<4;j++){
      const a=j*TAU/4+u*4.6;
      veil.arc(at,.44+u*1.15,.28+j*.34,a,1.65,.15*(1-u*.4),voidInk,.54*fade,.26,-.06);
      lit.arc(at,.42+u*1.10,.30+j*.34,a,1.45,.040*(1-u*.4),j%2?ice:aqua,.84*fade,.26,-.05);
     }
    }
   }
  }

  // --- H. Cast/Miss Skill Echoes (guarantees bind, tether, & morph/decoy bursts ALWAYS look iconic!) ---
  for(let i=cb.skillEchoes.length-1;i>=0;i--){
   const ec=cb.skillEchoes[i],age=t-ec.t;
   if(age<0||age>ec.life){cb.skillEchoes.splice(i,1);continue}
   const u=age/ec.life,fade=1-ease(.24,1,u),ex=easeOutExpo(u);
   if(ec.k==='bind'){
    // Even if 定身诀 whiffs, the golden '定' talisman surges forward & bursts into golden ink embers!
    const px=mix(ec.ox,ec.tx,.78+.22*ex),pz=mix(ec.oz,ec.tz,.78+.22*ex),py=ec.ty+1.25;
    veil.sprite(px,py,pz,.74*(.8+.5*ex),.74*(.8+.5*ex),0,ink,.58*fade,0);
    lit.sprite(px,py,pz,.62*(.8+.45*ex),.62*(.8+.45*ex),0,gold,.88*fade,5);
    lit.arc({x:px,y:ec.ty,z:pz},.35+1.35*ex,.22,ec.yaw-1.2,2.4,.07*(1-u),gold,fade*.76,0,.1);
   }else if(ec.k==='pull'){
    // Even if 追魂索 whiffs, the braided spectral bone-chain whips out & recoils!
    const retract=1-ease(.28,1,u);
    drawBoneChain(pt(ec.ox,ec.oy+1.18,ec.oz),pt(ec.tx,ec.ty+1.08,ec.tz),max(.08,retract),fade,t);
   }else if(ec.k==='morphBurst'){
    // Ink-jade smoke burst replacing legacy flat purple/cyan triangles!
    const nP=low?6:12;
    for(let j=0;j<nP;j++){
     const a=j*TAU/nP+u*2.4,r=(.25+1.25*ex)*(.7+.5*rng(j+4));
     const px=ec.tx+cos(a)*r,pz=ec.tz+sin(a)*r,py=ec.ty+.25+.95*rng(j+9)+u*.45;
     veil.sprite(px,py,pz,.46*(1-u*.3),.32*(1-u*.3),a,j%2?voidInk:ash,.48*fade,1);
     if(j%2===0)lit.sprite(px,py+.08,pz,.045,.095,a,j%4?aqua:ice,.76*fade,3);
    }
   }
  }

  // --- I. 护铃流焰 (Sleek Orbiting Mythic Talisman Wisps — zero flat foot ring!) ---
  if(c.owner&&t<c.guard){
   const id=c.owner,a=v.actors[id];
   const hideSelf=stage.hideSelf8&&v.me===id;
   if(actorVisible(v,id)&&!hideSelf&&!(id==='bone'&&hiddenBone)&&!a.leap){
    const warm=id==='monkey',rem=sat((c.guard-t)/.35);
    const colA=warm?gold:aqua,colB=warm?sun:ice,colD=warm?ink:voidInk;
    for(let j=0;j<2;j++){
     const ang=(calm?0:t*(warm?2.6:-2.4))+j*PI;
     veil.arc(a,.76,.74+j*.32,ang,1.45,.046,colD,.44*rem,.12,-.04);
     lit.arc(a,.74,.76+j*.32,ang,1.35,.024,j?colB:colA,.82*rem,.12,-.03);
    }
    for(let i=0;i<3;i++){
     const ang=(calm?0:t*3.1)+i*TAU/3;
     lit.sprite(a.x+cos(ang)*.82,a.y+.88+.22*sin(t*4+i*2),a.z+sin(ang)*.82,.065,.10,0,colB,.86*rem,3);
    }
   }
  }
 }

 // 4. Bell-Steal Reversal Climax Spectacle (5-Beat Surge on Owner Flip!)
 function drawReversal(stage,v,bank,hiddenBone){
  const c=v.chase,t=v.time,lit=bank.lit,veil=bank.veil,low=bank.low,calm=bank.calm;
  if(!c.swaps||c.nextBell||t<c.safe||t-c.safe>.92)return;
  const id=c.owner,a=v.actors[id];
  if(!a||a.concealed||(id==='bone'&&hiddenBone))return;
  const age=t-c.safe,warm=id==='monkey';
  const main=warm?gold:aqua,hot=warm?sun:ice,accent=warm?crimson:plum,dark=warm?ink:voidInk;

  if(age>.14&&!calm){
   const su=sat((age-.14)/.78),fade=1-ease(.24,1,su),expR=easeOutExpo(su);
   for(const side of [-1,1]){
    const startA=PI*.5-a.yaw+side*.35,sweep=side*(1.85+.45*expR);
    veil.arc(a,.42+1.95*expR,.24,startA,sweep,.18*(1-su*.5),dark,.56*fade,.48*expR,.14);
    lit.arc(a,.38+1.88*expR,.28,startA,sweep,.072*(1-su*.4),main,.88*fade,.52*expR,.12);
    lit.arc(a,.46+1.72*expR,.36,startA+side*.12,sweep*.82,.028*(1-su*.3),hot,.92*fade,.62*expR,.08);
   }
   const nPlumes=low?10:22;
   for(let i=0;i<nPlumes;i++){
    const ang=a.yaw+i*2.4+su*2.8,r=.35+(.55+1.35*rng(i+7))*expR,h=.12+(1.1+1.65*rng(i+19))*sqrt(su);
    lit.sprite(a.x+sin(ang)*r,a.y+h,a.z+cos(ang)*r,.032,.105*(1-su*.3),ang*.3,i%3===0?hot:i%2?main:accent,fade*.88,3);
   }
  }
 }

 function draw(stage,v,bank,hiddenBone){
  drawWeapons(stage,v,bank,hiddenBone);
  drawImpacts(stage,v,bank);
  drawSkills(stage,v,bank,hiddenBone);
  drawReversal(stage,v,bank,hiddenBone);
 }

 return {draw,reset,getSockets};
})();
