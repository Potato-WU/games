// V8.4.0 Unified Ridge Arts Stage Orchestrator.
function reset(stage){
 if(!stage)return;
 cameraFeel840.reset();
 const bank=stage.ridgeArt;
 if(!bank)return;
 bank.seen=-1;bank.fx.clear();bank.root.visible=false;bank.entered=null;
 bank.light.intensity=0;
 combatVfx840.reset(bank);
 for(const b of bank.sash)if(b){b.root.visible=false;b.transfer=null;b.owner=null}
 if(bank.ward)bank.ward.visible=false;
 for(const id of ['monkey','bone']){
  hush(bank,id);
  const m=stage.models.get(id);if(m?.threshold)m.threshold.edge.value=-200;
 }
}

// High-arc bronze bell reversal flight with dual-helix dark-ink + molten-gold / spectral-jade wake!
function dress(stage,v,bank,hidden){
 const c=v.chase;
 const owners=bellOwners(c),slots=new Set();
 for(const id of ['monkey','bone']){
  const n=owners.filter(x=>x===id).length;
  let k=0;
  for(let i=0;i<owners.length;i++){
   if(owners[i]!==id||id==='bone'&&hidden)continue;
   const item=bank.sash[i],changed=item?.owner&&item.owner!==id;
   if(changed&&item.root.visible&&!hidden&&actorVisible(v,id)&&c.swaps&&!c.nextBell&&v.time-c.safe<.34){
    item.transfer={start:c.safe,from:item.root.position.clone()};
   }
   if(item&&c.relay&&i===c.taken&&!c.nextBell&&c.swaps&&c.stolenFrom&&v.time-c.safe<.34){
    const p=c.stolenFrom;
    item.transfer={start:c.safe,from:pt(p.x,zt(v,p)+2.28,p.z)};
   }
   const f=item?.transfer,dt=f?v.time-f.start:-1;
   const flight=!bank.calm&&f&&dt>=0&&dt<.42&&!hidden&&actorVisible(v,'bone')&&actorVisible(v,'monkey')?
    {u:dt/.42,from:f.from}:null;
   if(!flight&&item)item.transfer=null;
   wear(stage,v,bank,i,id,n,k++,flight);
   const piece=bank.sash[i];
   if(piece.root.visible&&i===c.taken&&c.swaps&&!c.nextBell&&v.time>=c.safe&&v.time-c.safe<.82){
    const u=(v.time-c.safe)/.82,p=piece.root.position,lit=bank.lit,veil=bank.veil;
    const warm=id==='monkey',tint=warm?gold:aqua,hot=warm?ivory:ice,dark=warm?ink:voidInk;
    const flash=pulse(.18,.48,.99,u);
    if(!bank.calm&&flight){
     const fu=flight.u,ks=smooth(fu);
     if(ks>.002){
      const origin=flight.from;
      const end=p.clone().sub(origin).multiplyScalar(1/ks);
      end.y-=.82*sin(ks*PI)/ks;
      for(const sign of [-1,1]){
       let prev=p;
       for(let j=1;j<=16;j++){
        const q=max(0,fu-j*.028),l=smooth(q),w=sin(l*PI);
        const vtx=origin.clone().addScaledVector(end,l);
        vtx.y+=.82*w+sign*.095*sin(10*q)*w;
        vtx.x+=sign*.13*w*sin(j*.32);vtx.z+=sign*.13*w*cos(j*.32);
        if(sign<0)veil.line(prev,vtx,.046*(1-j/17),dark,.58*(1-j/17));
        lit.line(prev,vtx,.022*(1-j/17),sign>0?hot:tint,.96*(1-j/16));
        prev=vtx;
       }
      }
     }
    }
    if(!bank.calm){
     plasma(bank,p,-.10,.36+.58*flash,warm?sun:ice,sin(u*PI)*.96);
     for(let j=0;j<(bank.low?10:26);j++){
      const h=j*2.4+u*1.8,r=(.18+rng(j)*.78)*u;
      lit.sprite(p.x+r*sin(h),p.y-.06+(rng(j+18)-.4)*u*1.65,p.z+r*cos(h),.024,.068,h,j%3===0?hot:tint,flash*.94,3);
     }
    }
   }
   slots.add(i);
  }
 }
 bank.sash.forEach((b,i)=>{if(b&&!slots.has(i)){b.root.visible=false;b.transfer=null}});
}

function draw(stage,v,count,preview){
 let bank=stage.ridgeArt;
 if(!v.chase||v.cinema||v.end){
  if(bank?.root.visible)reset(stage);
  return;
 }
 if(!bank)bank=stage.ridgeArt=newBank(stage);
 if(v.time<bank.seen-.01||stage.userVfx!==v.me)reset(stage);
 bank.seen=v.time;stage.userVfx=v.me;
 bank.calm=stage.quiet.matches;
 bank.low=bank.calm||stage.quality<.76||innerWidth<690;
 bank.root.visible=true;
 const c=v.chase,t=v.time;
 if(bank.entered==null)bank.entered=performance.now();
 const u=preview?.entry??(count>0&&count<=1.35&&!v.frame?sat(1-count/1.35):1);
 const hidden=!actorVisible(v,'bone')||v.transforming||v.me!=='bone'&&(
  v.confused||v.chaseSight===false||c.veil>t||v.clone||c.echo&&t-c.savedAt<1.6);
 bank.lit.begin(stage.camera);bank.veil.begin(stage.camera);
 threshold(stage,v,bank,u);
 runCloud(stage,v,bank,'bone',hidden||u<1);
 runCloud(stage,v,bank,'monkey',u<1);
 if(u>.66) dress(stage,v,bank,hidden);
 else for(const b of bank.sash)if(b)b.root.visible=false;
 if(preview?.ward||c.wardVfx||bank.ward)drawWard(stage,v,bank,preview?.ward||c.wardVfx);
 if(u>=.95)combatVfx840.draw(stage,v,bank,hidden);
 bank.lit.end();bank.veil.end();
}

function lens(stage,v){
 cameraFeel840.renderWithFeel(stage,v);
}

function hitstop(){
 return cameraFeel840.consumeHitstop();
}
