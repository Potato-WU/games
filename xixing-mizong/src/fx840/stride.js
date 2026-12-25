// V8.4.0 Simulation-side Visual/Audio Telemetry Hooks (zero rule mutations).
// Tracks combo cadence, heavy/counter attacks, ward hits, and sprint launches
// for both Sun Wukong and White Bone Spirit so animation, VFX, and SFX lock 1:1.
function wardCast821(s){
 const c=s.chase;
 c.wardVfx={start:s.time,end:c.shield,hits:[]};
}
function wardBlock821(s){
 const c=s.chase,w=s.actors.monkey,b=s.actors.bone,t=s.time;
 const fx=c.wardVfx||(c.wardVfx={start:t-.23,hits:[]});
 if(fx.broken!=null)return;
 fx.pos={x:w.x,y:w.y,z:w.z};
 fx.hits.push({t,angle:Math.atan2(b.z-w.z,b.x-w.x),h:Math.max(.27,Math.min(.73,.46+(b.y-w.y)*.33))});
 fx.end=fx.broken=t;
}
function swingMeta840(s,id,h,wind,defend){
 const c=s.chase,a=s.actors[id],t=s.time;
 const prev=c.swingMeta?.[id];
 const chain=prev&&t-prev.start<1.95?(prev.combo+1)%3:0;
 const powered=defend||(a.sprintFX||0)>.35||(t-(a.sprintUntil||-9)<.35)||(t-c.safe<1.8&&c.owner===id);
 const combo=powered&&chain===0?2:chain;
 (c.swingMeta??={})[id]={start:t,hitAt:t+wind,dur:wind+.23,combo,heavy:combo===2||defend,defend,yaw:h};
}
function hitFx840(s,id,target,kind,yaw){
 const c=s.chase,t=s.time;
 const meta=c.swingMeta?.[id];
 const combo=meta?meta.combo:0,heavy=!!(meta?.heavy||kind==='clash'||kind==='grab'||kind==='cut'||kind==='block');
 (c.impacts840??=[]).push({t,id,kind,combo,heavy,x:target.x,y:target.y,z:target.z,yaw:yaw??s.actors[id]?.yaw??0});
 if(c.impacts840.length>12)c.impacts840.shift();
}
function sprintCue840(s,id){
 const a=s.actors[id],t=s.time;
 if((a.sprintCueAt??-9)>t-.65)return;
 a.sprintCueAt=t;
 if(typeof cue82==='function')cue82(s,id,null,id==='monkey'?'sprint':'sprintBone');
}
