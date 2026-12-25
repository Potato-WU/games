let audioCtx,bus,windLevel,on=true,windNode;
function audioInit(){
 try{if(!audioCtx){
 audioCtx=new (window.AudioContext||window.webkitAudioContext)();bus=audioCtx.createGain();const warmth=audioCtx.createBiquadFilter();warmth.type='lowpass';warmth.frequency.value=3780;warmth.Q.value=-3;
 bus.connect(warmth).connect(audioCtx.destination);bus.gain.value=on?.61:0;
 let buffer=audioCtx.createBuffer(1,audioCtx.sampleRate*3,audioCtx.sampleRate),a=buffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 let node=audioCtx.createBufferSource();node.loop=true;node.buffer=buffer;windNode=audioCtx.createBiquadFilter();windNode.type='lowpass';windNode.frequency.value=405;
 windLevel=audioCtx.createGain();windLevel.gain.value=0;node.connect(windNode).connect(windLevel).connect(bus);node.start()
 }audioCtx.resume().catch(()=>{});score.init()}catch(e){}
}
function soundIcon(){
 const icon=(shape)=>'<svg viewBox="0 0 24 24">'+shape+'</svg>';
 const s=$('sound'),m=$('music');
 s.innerHTML=icon('<path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="'+(on?'M16 8q3 4 0 8m3-11q5 7 0 14':'M16 9l6 6m0-6-6 6')+'"/>');
 m.innerHTML=icon('<path d="M8.4 17V6l11-2v11M8.5 9l11-2"/><ellipse cx="5.8" cy="17.8" rx="2.9" ry="2.15" fill="currentColor" transform="rotate(-23 5.8 17.8)"/><ellipse fill="currentColor" cx="16.8" cy="15.8" rx="2.9" ry="2.15" transform="rotate(-23 16.8 15.8)"/>'+(score.musicOn()?'':'<path d="M3 3l18 18" stroke-width="2.4"/>'));
 s.title=s.ariaLabel=on?'关闭环境音和音效':'开启环境音和音效';m.title=m.ariaLabel=score.musicOn()?'关闭配乐':'播放配乐';
 s.setAttribute('aria-pressed',on);m.setAttribute('aria-pressed',score.musicOn());
}
try {on=localStorage.getItem('wind.fx')!=='off'}catch{}
soundIcon();
$('sound').onclick=()=>{on=!on;audioInit();soundIcon();if(bus)bus.gain.setTargetAtTime(on?.61:0,audioCtx.currentTime,.037);try{localStorage.setItem('wind.fx',on?'on':'off')}catch{}};
$('music').onclick=()=>{audioInit();score.toggleMusic();soundIcon()};
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{
 try{
  if(document.fullscreenElement)return await document.exitFullscreen();
  await document.documentElement.requestFullscreen();
  if(touch)await window.screen.orientation?.lock?.('landscape')
 }catch{} // Manual rotation remains available if the browser disallows locking.
};
$('keys').innerHTML=touch?'<span>左右拖动转向</span><span>轻触跳跃</span><span>长按滑翔</span>':'<span><kbd>←</kbd><kbd>→</kbd>转向</span><span><kbd>空格</kbd>跳跃 / 长按滑翔</span><span><kbd>Shift</kbd>冲刺</span><span><kbd>Esc</kbd>暂停</span>';
let aim=null,drag=null,held=false,pressed=new Set(),flashTime=0,flyHint=0,secured=false;
function resetInput(){aim=null;drag=null;actionPointer=null;held=false;pressed.clear();$('action').classList.remove('down')}
function reset(){
 resetInput();Object.assign(state,{walk:false,facing:0,x:0,y:ground(0,0),s:0,speed:0,vy:0,vx:0,air:false,wings:0,tumble:0,stride:0,flight:-1,glide:false,paint:0,lifts:0,perfect:0,boost:0,top:0,flyTime:0,ride:0,slow:0,elapsed:0,realElapsed:0,held:0,bank:0,off:0,combo:0,boosted:false,lastT:-1,fall:0,fallY:0,shake:0,look:0,camY:ground(0,0)+2.58,camZ:6.22,camX:0,pitch:-.092,zoom:55,gliding:false});
 tripReset(state);for(let p of drops)p.taken=false;for(let w of winds)w.passed=false;
 for(let f of fences){f.done=f.hit=false;f.obj.rotation.x=0}
 for(let b of bursts)scene.remove(b.obj);bursts=[];flashTime=0;flyHint=0;secured=false;$('flash').textContent='';if(chapter===3)room.reset();else if(chapter)nightReset();resetLetters();if(!chapter)resetColor();
}
function mode(next){
 phase=next;const intro=phase==='intro',run=phase==='run';
 $('game').className=(intro?'intro ':'')+(chapter===1?'night river':chapter===2?'night star':chapter===3?'bed':'');for(let n of ['keys','credit'])$(n).hidden=!intro;
 $('dash').hidden=!run;$('hud').hidden=!run;$('pause').hidden=!run;$('action').hidden=!run||!touch;$('overlay').hidden=next!=='pause';
 if(!run){resetInput();if(windLevel)windLevel.gain.setTargetAtTime(0,audioCtx.currentTime,.16)}
 score.mode(next);if(intro){exhibit();if(!chapter)hangArt();else album.open()}else if(chapter)album.hide();previous=performance.now()
}
function start(){if(chapter&&phase==='intro'){if(act==='opening')album.skip();else album.begin();return}if(!chapter&&phase==='intro'){if(act==='hall')crossFrame();else if(act==='entry'||act==='depart')skipScene();return}beginRun()}
function beginRun(){setAct('race');if(!chapter){courseVisible(true);$('unlock').hidden=true;}audioInit();reset();startCollection(state);mode('run');score.fx('cape',.21,1.1);hud()}
$('stepInside').onclick=start;$('again').onclick=start;
$('resume').onclick=()=>{if(phase==='pause')mode('run');else start()};
$('back').onclick=()=>foyer.show(chapter);
function panel(stop){if(pair){resetInput();return}
 if(stop){mode('pause');completePage();return}
 const ok=missionDone();
 if(phase==='run'){
  interlude.record(ok);
  if(!chapter&&ok&&act==='race'){sealCanvas();return}
  score.cue(ok?'complete':'miss')
 }
 mode('finish');interlude.show(chapter,ok?'run':'miss')
}
function pause(){if(phase==='run')panel(true);else if(phase==='pause')mode('run')}
$('pause').onclick=pause;
function flash(msg,t=1.2){
 if(!chapter&&glowTime>.16&&!msg.includes('　·　')&&!/碰到|错过|听见/.test(msg))return;
 $('flash').textContent=msg;flashTime=t
}
function jump(){
 if(phase!=='run')return;let q=state;held=true;$('action').classList.add('down');
 if(chapter===3)return room.jump();
 if(chapter===2)return;
 if(q.air&&q.flight<0&&!q.hop){q.hop=true;q.vy=7.2;q.held=0;score.fx('cape',.5,1.4);flash('再踏一步',.58);return}
 if(!q.air){q.air=true;q.vy=8.25;q.held=0;q.flight=-1;score.fx('cape',.23,1.37);if(chapter)spray(q,8);else burst(q.x,q.y+.32,q.s,6)}
}
function release(){held=false;state.held=0;$('action').classList.remove('down')}
addEventListener('keydown',e=>{if(pair&&pair.key(e))return;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const c=e.code;
 if($('story').open||motion.open())return;
 if(!$('folio').hidden){folioKey(e);return}
 if(!$('moment').hidden){interlude.key(e);return}
 if(phase==='museum'){foyer.keyDown(e);return}
 if(phase==='intro'&&(act==='hall'||act==='sheet')&&c==='Escape'){foyer.show(chapter);return}
 if($('game').classList.contains('listing')){if(c==='Escape')galleryList(false);return}
 if(phase!=='run'&&e.target.closest?.('button')&&(c==='Enter'||c==='Space'))return;
 if(chapter&&phase==='intro'&&album.key(e))return;
 if((!chapter||phase==='walk')&&actKey(e))return;
 if(c==='KeyJ'&&phase==='intro'){openFolio(chapter);return}
 if(e.target.closest?.('button')&&c==='Enter')return;
 if(phase==='intro'&&['Digit1','Digit2','Digit3','Digit4'].includes(c)){selectMap(order[Number(c.slice(-1))-1]);return}if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(c))e.preventDefault();
 if(e.repeat)return;
 if(c==='ShiftLeft'||c==='ShiftRight'||c==='KeyE'){dashNow();return}
 if(c==='KeyR'){start();return}
 if(c==='Escape'||c==='KeyP'){pause();return}
 if(phase!=='run'){if(c==='Enter'||c==='Space'){if(phase==='pause')mode('run');else start()}return}
 pressed.add(c);if(['Space','KeyW','ArrowUp'].includes(c))jump()
});
addEventListener('keyup',e=>{pressed.delete(e.code);if(['Space','KeyW','ArrowUp'].includes(e.code))release()});
let actionPointer=null;
$('action').onpointerdown=e=>{
 e.preventDefault();
 if(actionPointer!==null)return;
 actionPointer=e.pointerId;$('action').setPointerCapture(e.pointerId);jump()
};
$('action').onpointerup=$('action').onpointercancel=$('action').onlostpointercapture=e=>{
 if(actionPointer===e.pointerId){actionPointer=null;release()}
};
$('game').addEventListener('pointerdown',e=>{if(pair&&pair.blocked())return;
 if(phase!=='run'||e.target.closest('button,nav')||drag)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,orig:state.x,swipe:false,ts:performance.now(),tap:true};
 $('game').setPointerCapture(e.pointerId)
});
$('game').addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(abs(dx)+abs(dy)>8)drag.tap=false;
 if(!drag.swipe&&dy< -33){jump();drag.swipe=true}
 if(chapter!==2&&dy>55&&state.air){release();state.flight=-1;state.vy=-8}
 if(abs(dx)>5)aim=clamp(drag.orig+dx*12/min(innerWidth,770),-7,7)
});
function dragEnd(e){if(drag&&drag.id===e.pointerId){if(drag.tap&&performance.now()-drag.ts<320&&e.type==='pointerup'&&!held){jump();release()}aim=null;const owned=drag.swipe;drag=null;if(owned)release()}}
$('game').addEventListener('pointerup',dragEnd);$('game').addEventListener('pointercancel',dragEnd);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase==='run')pause()});
window.addEventListener('blur',()=>{if(phase==='run'&&!motion.open())pause()});
function pick(q,p){
 p.taken=true;gather(q);q.boost=min(1,q.boost+.13);
 score.pickup();
 burst(p.x,p.y,p.s,6);$('count').animate([{transform:'translateY(-3px)'},{transform:'translateY(0)'}],{duration:215});
 if(q.paint===1)flash('金彩  +10 分',.84);
 else if(q.paint===2*goal)flash('带回了双份金彩',1.5);

}
function tick(dt){
 if(phase!=='run')return;
 const q=state;let air=q.air;q.realElapsed+=dt;collectionTime(q,dt);
 if(!air)q.hop=false;
 if(q.focus>0)q.focus=max(0,q.focus-dt);
 if(q.cooldown>0)q.cooldown=max(0,q.cooldown-dt);
 const physics=dt*(q.focus>0?.72:1);
 advance(physics);
 if(phase==='run'){if(!pair)readTrail();score.update(dt,air)}
}
function advance(dt){
 if(chapter===3){room.move(dt);return}
 if(chapter){if(phase==='run')nightMove(dt);return}
 let q=state;if(phase!=='run')return;
 q.dash=max(0,q.dash-dt);q.showStamp=max(0,q.showStamp-dt);q.elapsed+=dt;flashTime-=dt;flyHint-=dt;q.slow=max(0,q.slow-dt);q.tumble=max(0,q.tumble-dt*2.3);q.shake=max(0,q.shake-dt*2.6);
 const axis=steeringAxis();
 let steer=axis*7.3;
 if(!axis&&aim!==null)steer=clamp((aim-q.x)*7,-11,11);
 const bend=path(q.s+1)-path(q.s),offset=path(q.s)-q.x;
 if(!axis&&aim===null&&abs(offset)<1.65)steer+=clamp(offset*1.27,-2.15,2.15)+bend*q.speed*.49;
 if(q.dash>0&&!axis&&aim===null)steer=clamp((path(q.s+4.6)-q.x)*5.5,-10.8,10.8);
 q.vx=approach(q.vx,steer,axis?11:14,dt);q.x=clamp(q.x+q.vx*dt,-7,7);
 q.ride=1-smoothstep(.9,2.42,abs(offset));q.off=abs(offset)>2.8?q.off+dt:0;
 q.boost=clamp(q.boost+dt*(q.ride*.49-.204));
 let target=8.96+q.boost*1.47+q.ride*1.13;
 if(q.flight>=0)target=14.6;else if(q.air)target=max(target,q.speed-.3);
 if(q.slow>0)target=4;else if(q.dash>0)target=q.air?17.6:15.3;else if(q.glint>0)target=13.5;if(pair)target+=pair.extra();
 if(!q.boosted&&q.boost>.85&&q.s<80){q.boosted=true;flash('踏浪加速',1.14)}
 q.speed=approach(q.speed,target,2.52,dt);q.s+=q.speed*dt;q.top=max(q.top,q.speed);q.stride+=dt*(q.air?3.2:4.35+q.speed*1.05);
 palette.step(q,dt);colorStep(dt);
 const h=ground(q.x,q.s);
 if(held)q.held+=dt;
 q.glide=held&&q.held>.15&&q.air;
 if(q.flight>=0){
 let d=q.s-q.flight;
 let yy=airLine(q.flight,d);
 if(d>25){if(!held)q.fall=min(q.fall+dt*.74,1);
 yy=mix(yy,h,q.fall*smoothstep(25,59,d))}
 q.vy=(yy-q.y)/dt;q.y=max(h,yy);
 if(d>airSpan-.04||d>32&&q.y<h+.07){q.y=h;q.air=false;q.flight=-1;q.vy=0;burst(q.x,h+.3,q.s,19);q.boost=1}
 }else if(q.air){
 q.vy-=dt*(q.glide&&q.vy<1?7.7:20.5);if(q.glide&&q.vy< -3.55)q.vy=-3.55;
 q.y+=q.vy*dt;if(q.y<=h&&q.vy<0){q.air=false;q.vy=0;q.y=h;burst(q.x,h+.19,q.s,7)}
 }else q.y=h;
 for(let w of winds){if(w.passed||q.s<w.s)continue;w.passed=true;
 if(abs(q.x-w.x)<w.w||q.cobalt>0){
 q.air=true;q.flight=w.s;q.lifts++;q.fall=0;q.boost=1;q.vy=10;flyHint=5;
 flash(q.cobalt>0?'钴蓝  ·  乘云而起':'乘风而起',1.32);score.cue('lift');burst(q.x,q.y+1,q.s,26)
 }else{flash('错过风道，追上下一阵风',1.3)}
 }
 for(let f of fences){
 if(f.done||q.s<f.s-.12)continue;f.done=true;
 if(abs(q.x-f.x)<f.w/2+.1){
 if(q.dash>0){f.hit=true;burst(f.x,f.h+.77,f.s,22);score.cue('impact');flash("冲破木栏",.7)}
 else if(q.y-f.h<.74){f.hit=true;q.tumble=1;q.shake=1;q.slow=.75;q.speed=3.2;q.boost=.095;breakChain(q);flash('碰到木栏 · 减速',.8);score.cue('impact')}
 else{q.perfect++;q.boost=min(q.boost+.21,1);flash('轻盈越过',.62);score.fx('cape',.16,1.2)}
 }}
 for(let p of drops){if(p.taken)continue;let d=p.s-q.s;if(d< -1.85||d>(q.dash>0||q.glint>0||q.surge>0?5.5:1.85))continue;
 if((q.dash>0||q.glint>0||q.surge>0)&&d> -1&&d<5.5&&abs(p.x-q.x)<4.5&&abs(p.y-q.y-1.03)<3.3){pick(q,p);continue}
 if((p.x-q.x)**2+(p.y-q.y-1.02)**2*.47+d*d*.46<2.19)pick(q,p)}
 passRings(q);if(q.flight>=0)q.flyTime+=dt;
 q.wings=approach(q.wings,q.air&&(q.flight>=0||q.glide)?1:0,6,dt);
 if(held&&q.flight===-1&&q.air&&q.vy<0)q.gliding=true;
 if(drag&&drag.tap&&!held&&performance.now()-drag.ts>270){jump();drag.swipe=true;drag.tap=false}
 if(q.s>=end){q.s=end;panel(false)}
}
function hud(){if(chapter===3)room.hud();else if(chapter)nightHUD();else fieldHUD();roleHud()}
function fieldHUD(){
 
 let q=state,air=q.flight>=0,d=air?q.s-q.flight:0;
 tripHud(q);$('count').textContent=q.paint;$('goal').textContent=secured?'✓':'/ '+goal;$('range').textContent=Math.round(q.s)+' / '+(pair?PairGame.end:end)+' 米';
 $('progress').style.width=(100*q.s/end)+'%';$('velo').textContent=Math.round(q.speed*3.6);$('boost').style.width=(q.boost*100)+'%';
 $('mode').textContent=q.dash>0?'乘风冲刺':air?d<22?'借风上升':q.glide?'展翼滑翔':'随风下降':q.air?q.glide?'滑翔':'腾跃':q.slow?'失速':q.ride>.55?q.boost>.81?'踏浪疾行':'顺着麦浪':'寻找麦浪';
 $('actLabel').textContent=q.air?'滑翔':'跳跃';
 let msg='',wind=winds.find(w=>w.s>q.s&&w.s-q.s<30),bar=fences.find(f=>f.s>q.s&&f.s-q.s<max(23,q.speed*1.67)),s=q.s;
 const key=touch?'轻点跳跃':'按空格跳跃';
 if(q.dash>0)msg='沿途自动吸附金彩 · 可冲破木栏';
 else if(air&&d<53)msg=held?'穿过青色风环，借风加速':touch?'长按滑翔，穿过青色风环':'长按空格滑翔，穿过青色风环';
 else if(wind)msg='对准白色旋风 · 借风起飞';
 else if(bar&&abs(q.x-bar.x)<bar.w*.65&&!q.air)msg=bar.s-s>q.speed*.59?'前方木栏 · 准备跳跃':key+' ↑';

 else if(pair&&s<53)msg='沿着朋友的风迹，加速追上去';else if(s<53)msg=touch?motion.guide()+'，沿麦浪收集 '+goal+' 份金彩':'← → 转向，沿麦浪收集 '+goal+' 份金彩';
 else if(q.branch&&q.s<211&&q.bonus<4)msg='向左沿翠绿小径，绕过木栏';
 else if(q.branch&&q.s<225&&q.bonus>=4)msg='沿花径回到麦浪';
 else if(q.off>1.1&&q.flight<0)msg=path(s+6)>q.x?'回到金色麦浪  →':'←  回到金色麦浪';
 else if(s>end-32)msg='把速写收好';
 $('hint').hidden=!msg;$('hint').textContent=msg;
 $('flash').style.opacity=clamp(flashTime*3.85);
}
function draw(dt){
 if(phase==='walk'){actTime+=dt;U.time.value=clock;if(!chapter)updatePaint(dt);wander(dt);return}
 if(chapter&&phase==='intro'&&album.draw(dt))return;
 if(!chapter){U.time.value=clock;updatePaint(dt);if(act!=='race'){actDraw(dt);return}}
 const menu=phase==='intro';
 if(menu&&chapter!==3){
 const t=cam.aspect<.91;
 cam.setViewOffset(innerWidth,innerHeight,t?0:-innerWidth*.117,t?-innerHeight*.032:innerHeight*.066,innerWidth,innerHeight)
 }else if(cam.view?.enabled)cam.clearViewOffset();
 trailView();
 if(chapter===3)room.draw(dt);else if(chapter)nightDraw(dt);else meadowDraw(dt);
 if(phase==='run'){roleHud();if(!pair&&!chapter)actHUD()}if(phase==='run')paintFX.draw(state);
}
function meadowDraw(dt){
 
 const q=state,rest=phase==='intro',alti=max(0,q.y-ground(q.x,q.s)),flight=smoothstep(0,8.3,alti),portrait=cam.aspect<.9;
 let pitchGoal=rest?-.105:-.206-.123*flight-.025*q.boost;
 let ahead=ground(q.x,q.s+10)-ground(q.x,q.s);
 pitchGoal+=rest?0:clamp(ahead*.029,-.048,.041)*(1-flight);
 let desired=rest?ground(0,0)+2.97:mix(ground(q.x,q.s),q.y,smoothstep(0,3.4,alti)*.95+.05)+3.46+1.15*flight;
 q.camY=rest?desired:approach(q.camY,desired,7.6,dt);
 q.camX=rest?-.07:approach(q.camX,q.x*.91,6.9,dt);
 q.camZ=rest?6.28:approach(q.camZ,5.94+flight*1.45+.24*q.boost,4.35,dt);
 q.pitch=rest?pitchGoal:approach(q.pitch,pitchGoal,5.7,dt);
 q.look=approach(q.look,rest?0:clamp((path(q.s+11)-q.x)*.016,-.079,.079),3.1,dt);
 let fov=rest?56:57+q.boost*5.2+4.7*flight;
 q.zoom=rest?fov:approach(q.zoom,fov,5.5,dt);
 q.cruise=approach(q.cruise,q.dash>0?1:0,5.3,dt);cam.fov=q.zoom+(portrait?10:0)+q.cruise*5.6;cam.updateProjectionMatrix();
 set(cam,q.camX,q.camY+q.shake*sin(clock*102)*.075,-q.s+q.camZ);
 q.bank=approach(q.bank,-q.vx*(q.air?.0078:.0036),5.4,dt);
 cam.rotation.set(q.pitch,-q.look,q.bank,'YXZ');
 U.time.value=clock;U.dist.value=q.s;U.heroX.value=q.x;U.tilt.value=(-q.pitch-.105)*.78-.014*flight;U.yaw.value=q.camX*.002+q.look*.145;
 U.height.value=alti;U.progression.value=q.boost;updateHero(dt);updateWoods(q.s);decor(dt);palette.draw(q,dt);rushing(q);dashFX(q);

 if(phase==='run'){
 fieldHUD();
 if(windLevel){windLevel.gain.setTargetAtTime(.056+.067*q.boost+.25*flight,audioCtx.currentTime,.24);windNode.frequency.setTargetAtTime(320+140*flight+148*q.boost+65*sin(clock*2),audioCtx.currentTime,.31)}
 }
 renderer.render(scene,cam)
}
let crawl=0;
function frame(t){
 let dt=min(phase==='run'?.14:.078,max(0,(t-previous)*.001));previous=t;if(pair){pair.frame(t);requestAnimationFrame(frame);return}
 if(summer.active&&curtain.open){summer.frame(dt);requestAnimationFrame(frame);return}
 if(motion.open()||!$('moment').hidden){requestAnimationFrame(frame);return}
 if(phase==='museum'){
  if(!$('story').open&&$('folio').hidden){clock+=dt;foyer.frame(dt)}
  requestAnimationFrame(frame);return
 }
 if(dt>.041&&detail>.55)++crawl;else crawl=max(0,crawl-1);
 if(crawl>20&&act!=='hall'&&act!=='sheet'){crawl=0;detail=max(.5,detail*.74);for(let [geo,num] of clusters)geo.instanceCount=floor(num*detail);screen()}
 if(!$('story').open&&$('folio').hidden&&(phase==='intro'||phase==='run'||phase==='walk'||phase==='return')){
 if(!chapter&&act!=='race')dt=min(.14,dt*1.08);
 clock+=state.focus>0&&phase==='run'?dt*.47:dt;
 if(phase==='run')for(let a=0,n=max(1,Math.ceil(dt*90));a<n;a++)tick(dt/n);
 draw(dt)
 }
 requestAnimationFrame(frame)
}
function createPair(){
 const ui=$('duetUI'),sheet=$('pSheet'),content=$('pContent'),panel=$('pScene'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const colors=['#229787','#d33922','#e3a327','#3959ac','#875695'],names=['松石绿','朱红','铬黄','钴蓝','鸢尾紫'];
 const people=[runners.kid,runners.postSculpt()],other=group(foyer.groupScene);
 const ink='#13383b',gold='#f8d381';
 let local,user,ticket,socket,snap,me,friend,screenName='',prev=performance.now(),lastMsg=0,timeout,retry=0;
 let online=false,pairTime=prev;
 const seat=()=>me?.seat||0,otherSeat=()=>1-seat();
 const text=(el,value)=>{if(el.textContent!==value)el.textContent=value};
 function message(s,duration=2300){
  $('pMsg').textContent=s;$('pMsg').hidden=false;clearTimeout(lastMsg);
  lastMsg=setTimeout(()=>$('pMsg').hidden=true,duration)
 }
 function openSheet(title,body){
  resetDuo();content.replaceChildren();journalText(content,'h2',title).id='pHeading';for(const [tag,msg,cls] of body)journalText(content,tag,msg,cls);journalText(content,'div',undefined,'pairButtons');
  if(!sheet.open)sheet.showModal();sheet.scrollTop=0
 }
 function button(label,fn,main=false,dest=content){
  const b=document.createElement('button');b.textContent=label;b.className=main?'psMain':'';b.onclick=fn;
  dest.querySelector('.pairButtons').append(b);return b
 }
 function shut(){if(sheet.open)sheet.close()}
 $('pClose').onclick=shut;sheet.addEventListener('click',e=>{if(e.target===sheet&&!sheet.getBoundingClientRect().toJSON)return;
  if(e.target===sheet){const b=sheet.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)shut()}
 });
 function book(){
  openSheet('画廊同行',[['small','一封信，两个人，一片麦田。'],['p','点画框选画，点地板散步。挥挥手，看看朋友怎样回应。点围巾可以换色。'],['p','第一幅画可以一起跑过麦田。沿麦浪追上朋友，送一阵风给对方。另三幅画可以一起看画、读信。'],['small',touch?'左右拖动转向，轻触跳跃，长按滑翔。':'← → 移动　Q 挥手　空格跳跃　Enter 入画　Shift 送风']]);

  button('回画廊',shut,true)
 }
 function wardrobe(){
  openSheet('今天，系哪条围巾？',[['p','为'+(seat()?'小邮差':'孩子')+'挑一种颜色。'],['div','','pChoices']]);
  colors.forEach((c,i)=>{
   const b=document.createElement('button');journalText(b,'i').style.setProperty('--swatch',c);b.appendChild(document.createTextNode(names[i]));
   b.setAttribute('aria-pressed',String(i===me.scarf));b.onclick=()=>{send('scarf',{value:i});shut();sound('cape');try{localStorage.setItem('pair.scarf.'+seat(),i)}catch{}};
   content.querySelector('.pChoices').append(b)
  })
 }
let dual=false,secondAxis=0,hopAt=-20,secondHold=false,secondWing=0;
const slots=[null,null],duetKeys=new Set();
const guest=()=>local.players[1];
function play2(type,data={}){
 if(dual&&guest())local.act(guest(),{type,round:snap.round,...data},pairTime)
}
function invite(){
 openSheet('画廊同行',[['p','同屏双人共用一台设备。一个人时，选「电脑同行」，小邮差会陪你。'],['p',touch?'左边是孩子，右边是邮差。各自在半边屏幕左右拖动转向，轻触跳跃，按住滑翔。点送风帮对方加速。':'孩子用 A、D 转向，W 跳跃，F 送风。邮差用方向键移动和跳跃，斜杠键送风。按回车一起入画。'],['small','第一幅一起跑过麦田，另三幅一起看画、读信。']]);
 button('电脑同行',()=>choosePartner(false));button('同屏双人',()=>choosePartner(true),true)
}
function choosePartner(value){
 shut();dual=value;guest().bot=!dual;guest().ready=user.ready=false;guest().goal=user.goal;
 document.body.classList.toggle('twoHands',value);resetDuo();
 message(value?'左边是孩子，右边是小邮差。':'小邮差会跟着你走。',2100)
}
function resetDuo(){
 // Releasing the controls must not cancel a jump or an active updraft.
 secondAxis=0;secondHold=false;duetKeys.clear();
 slots.fill(null);resetInput()
}
function send(type,data={}){
 const t=pairTime,msg={type,round:snap?.round,...data};
 local.act(user,msg,t);
 if(!dual)return;
 if(type==='step')play2('step',data);
 if(type==='ready'){
  if(guest().goal!==user.goal)play2('step',{to:user.goal});
  if(guest().ready!==user.ready)play2('ready')
 }
 if(type==='again'&&local.phase==='results'&&guest().votes!==user.votes)play2('again')
}
function offline(){
 local=PairGame.room('');user=local.add('孩子');local.add('小邮差',true);
 snap=me=null;screenName='';receive(local.view(pairTime));
 try{const v=localStorage.getItem('pair.scarf.0');if(v!==null&&colors[+v])send('scarf',{value:+v})}catch{}
}
function liftTwo(){
 if(!dual||guest().finish)return;
 if(state.elapsed-hopAt>.87){hopAt=state.elapsed;secondHold=true;sound('cape')}
}
function giveTwo(){
 if(!dual||guest().cool>0||user.finish)return;
 play2('wind');score.cue('lift');burst(guest().x,guest().y+.87,guest().s,15)
}
function peerStep(t,dt){
 const p=guest();if(p.finish)return;
 const gap=user.s-p.s,axis=secondAxis||Number(duetKeys.has('ArrowRight'))-Number(duetKeys.has('ArrowLeft'));
 const steps=max(1,Math.ceil(dt*70)),d=dt/steps;
 let {x,s,y,paint,points}=p,air=false,fly=false,speed=0;
 for(let i=0;i<steps;i++){
  const tickTime=state.elapsed-d*(steps-1-i),onGround=ground(x,s),height=y-onGround;
  const ride=1-smoothstep(.9,2.42,abs(x-path(s)));
  speed=9.3+ride*2.15+(p.gift>0?4.2:p.runup>0?3:0)+(p.draft?4.3:p.streak>.85?2.7:0);
  if(p.slowUntil>tickTime)speed=4;
  if(s>=103&&s<167&&secondWing)speed=14.6+(p.gift>0?3:0);
  speed=clamp(speed+clamp(gap*.55,-6,7),3,22);
  const old=s;s=min(finishAt,s+d*speed);
  x=clamp(axis?x+axis*d*7.3:approach(x,path(s+1)+.7,3.15,d),-7,7);
  if(old<103&&s>=103)secondWing=abs(x-path(103))<2.6?1:0;
  const jumpTime=tickTime-hopAt,span=secondHold?1.12:.83;
  let lift=jumpTime>=0&&jumpTime<span?1.65*sin(pi*jumpTime/span):0;
  for(const f of fences)if(f.s>old&&f.s<=s&&abs(x-f.x)<f.w/2+.1&&lift<.74&&!p.gift&&!p.runup){p.slowUntil=tickTime+.65;sound('wood0')}
  y=ground(x,s)+lift;
  if(secondWing&&s>=103&&s<167)y=max(y,airLine(103,s-103)*(secondHold?1:1-smoothstep(25,57,s-103))+ground(x,s)*(secondHold?0:smoothstep(25,57,s-103)));
  air=y-ground(x,s)>.07;fly=air&&(secondHold||!!secondWing&&s<167);
  for(const drop of drops)if(drop.s>old&&drop.s<=s&&abs(x-drop.x)<(p.gift?4.2:1.55)&&abs(y+1-drop.y)<2.8){paint++;points+=10}
 }
 local.act(p,{type:'pose',round:snap.round,s,x,y,air,fly,speed,paint,points},t)
}
function bindHands(){
 for(const [a,b] of [['pWave','postWave'],['pJump','postHop'],['pScarf','postHue']])$(b).prepend($(a).querySelector('svg').cloneNode(true));
 $('spaceMenu').addEventListener('click',resetDuo); document.addEventListener('visibilitychange',()=>{prev=performance.now();resetDuo()});
 for(const i of [0,1]){
  const el=$('side'+i);
  el.addEventListener('pointerdown',e=>{
   if(!dual||slots[i]||screenName!=='race')return;
   e.preventDefault();el.setPointerCapture(e.pointerId);
   slots[i]={id:e.pointerId,x:e.clientX,at:performance.now(),steer:false,held:false};
   const a=slots[i];setTimeout(()=>{if(slots[i]===a&&!a.steer&&screenName==='race'){a.held=true;if(i)liftTwo();else if(!user.finish)jump()}},215)
  });
  el.addEventListener('pointermove',e=>{
   const a=slots[i];if(!a||a.id!==e.pointerId)return;
   const dx=e.clientX-a.x;if(abs(dx)>6)a.steer=true;if(!a.steer)return;
   if(i)secondAxis=clamp(dx/47,-1,1);
   else aim=clamp(state.x+clamp(dx/38,-1,1)*1.55,-7,7);
  });
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
   const a=slots[i];if(!a||a.id!==e.pointerId)return;
   slots[i]=null;
   if(!a.steer&&!a.held&&e.type==='pointerup'&&screenName==='race'){if(i)liftTwo();else if(!user.finish)jump()}
   if(i){secondAxis=0;secondHold=false}else{aim=null;release()}
  }
 }
 $('postWind').onclick=giveTwo;
 $('postWave').onclick=()=>play2('wave');$('postHop').onclick=()=>play2('jump');
 $('postHue').onclick=()=>play2('scarf',{value:(guest().scarf+1)%5});
 addEventListener('keyup',e=>{duetKeys.delete(e.code);if(e.code==='ArrowUp')secondHold=false});
 addEventListener('blur',resetDuo);
}
function pairedKey(e){
 if(!dual)return false;
 const k=e.code;
 if(screenName==='lobby'&&(k==='Period'||k==='ArrowUp')){
  e.preventDefault();if(!e.repeat)play2(k==='Period'?'wave':'jump');return true
 }
 if(screenName!=='race')return false;
 if(k==='KeyF'){if(!e.repeat)sendWind();return true}
 if(!['ArrowUp','ArrowLeft','ArrowRight','Slash','Numpad0'].includes(k))return false;
 e.preventDefault();duetKeys.add(k);
 if(!e.repeat){if(k==='ArrowUp')liftTwo();if(k==='Slash'||k==='Numpad0')giveTwo()}
 return true
}

 function sound(n){score.fx(n,.28,1.02)}
 function receive(v){
  const old=snap,prevMe=me;snap=v;me=v.players.find(p=>p.id===(ticket?.id||1))||v.players[0];
  friend=v.players.find(p=>p!==me);if(!me)return;
  if(online&&old?.players.length===1&&friend){shut();message('小邮差到了。挥挥手吧！');sound('open')}
  if(online&&old?.players.length===2&&!friend&&prevMe){message('朋友离开了，可以再邀请一位。');shut()}
  if(v.phase!==screenName||prevMe?.seat!==me.seat){
   screenName=v.phase;
   if(v.phase!=='lobby'){shut();$('greeting').hidden=$('letterFly').hidden=$('pMsg').hidden=true}
   if(v.phase==='lobby')enterHall();
   if(v.phase==='door')openDoor();
   if(v.phase==='view')showArt();
   if(v.phase==='race')startWheat();
   if(v.phase==='arrival')arrive();
   if(v.phase==='results')results();
  }
  if(screenName==='results'&&$('oneMore'))text($('oneMore'),me.votes?'等朋友 · 取消':friend?.votes?'回应再跑一次':'再跑一次');
  if(screenName==='race'&&prevMe&&me.gift>prevMe.gift+.6)score.cue('lift');
  if(screenName==='race'&&old&&v.passed>old.passed)crossing()
 }
 function frame(t){
  if($('spacePanel')?.open||sheet.open||motion.open()||document.hidden){prev=t;return}const dt=clamp((t-prev)*.001,0,1.55);prev=t;clock+=dt;pairTime+=dt*1000;t=pairTime;
  if(local&&screenName!=='race'){
   local.tick(t,screenName==='lobby'?min(dt,.35):dt);receive(local.view(t))
  }
  if(!snap||!me)return;
  if(screenName==='lobby')gallery(t,min(.12,dt));
  if(screenName==='door')dissolve();
  if(screenName==='race')run(t,dt);
  if(screenName==='arrival')waitTogether(dt)
 }
 function blocked(){return screenName!=='race'||me.finish||sheet.open||state.s>=PairGame.end}
 function key(e){
  if($('spacePanel')?.open)return true;
  if(!motion.open()&&!sheet.open&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&pairedKey(e))return true;
  if(motion.open()||sheet.open)return true;
  const k=e.code;
  if(k==='Escape'){
   if(!e.repeat&&screenName!=='lobby')askBack();
   return true
  }
  if(screenName==='race'){
   if(['ShiftLeft','ShiftRight','KeyE'].includes(k)){if(!e.repeat)sendWind();return true}
   return !!blocked()||['KeyR','KeyP','KeyJ'].includes(k)
  }
  if(screenName!=='lobby'||e.ctrlKey||e.metaKey||e.altKey)return true;
  if(e.target.closest?.('button:focus-visible')&&(k==='Enter'||k==='Space')&&e.isTrusted)return true;
  if(['KeyD','ArrowRight','ArrowLeft','KeyA','Enter','Space','KeyQ','KeyC','ArrowUp','KeyW'].includes(k))e.preventDefault();
  if(e.repeat)return true;
  if(k==='KeyQ')wave();else if(k==='KeyC')wardrobe();else if(k==='Space'||k==='ArrowUp'||k==='KeyW')hop();
  else if(k==='KeyA'||k==='ArrowLeft')shift(-1);else if(k==='KeyD'||k==='ArrowRight')shift(1);
  else if(k==='Enter')ready();else if(/^Digit[1-4]$/.test(k))pick(+k.at(-1)-1);
  return true
 }
 function askBack(){
  if(screenName!=='race'){send('back');return}
  openSheet('一起回画廊？',[['p','这趟麦田之行会结束，两人一起回到画框前。']]);
  button('回画廊',()=>{shut();send('back')});button('接着跑',shut,true)
 }
 const matsByActor=people.map(person=>{
 const items=[];
 person.root.traverse(o=>{
  if(!o.isMesh)return;
  const rgb=o.geometry.getAttribute('color');
  if(rgb&&o.geometry.userData.neckcloth){
   items.push({rgb,source:rgb.array.slice(),bands:o.geometry.userData.neckcloth});return
  }
  if(!rgb||o.material.type!=='MeshBasicMaterial'||!o.material.vertexColors||rgb.count!==217)return;
  items.push({rgb,source:rgb.array.slice()})
 });
 return items
});
const suit=[-1,-1],bodies=people.map(()=>({pos:0,last:0,vel:0,angle:pi,stride:0,wave:0,jump:0,x:0,y:0}));
let fly=null,bubbleTime=0,selected=-1,panAt=0,lastFoot=0,doorBox,flip=0,tiltReady=false;
function scarf(p){
 const k=p.seat;
 if(suit[k]===p.scarf)return;
 suit[k]=p.scarf;
 const tone=new T.Color(colors[p.scarf]);
 for(const {rgb,source,bands} of matsByActor[k]){
  rgb.array.set(source);
  if(bands){
   if(p.scarf!==k)for(const [start,end,mult] of bands)for(let i=start;i<end;i++){
    const j=i*3,v=mult*(.8+.22*max(source[j],source[j+1],source[j+2]));
    rgb.setXYZ(i,tone.r*v,tone.g*v,tone.b*v)
   }
  }else if(p.scarf!==k)for(let i=0;i<rgb.count;i++){
   if(floor(i/7)===28||i%7===6)continue;
   const v=[.4,.65,.95,1.27,1,.74,1][i%7];
   rgb.setXYZ(i,tone.r*v,tone.g*v,tone.b*v)
  }
  rgb.needsUpdate=true
 }
}
function actor(p){return p.seat===seat()?hero:other}
function enterHall(){
 shut();finishCleanup();
 if(phase!=='museum')foyer.show(0);
 const s=seat();
 for(const rig of people){rig.root.removeFromParent();rig.reset()}
 hero.add(people[s].root);other.add(people[1-s].root);foyer.groupScene.add(other);
 hero.visible=true;other.visible=false;hero.scale.setScalar(s?.93:1);other.scale.setScalar(s?1:.93);
 $('atrium').hidden=false;$('racePaper').hidden=panel.hidden=$('pText').hidden=$('pZoom').hidden=true;
 $('pZoom').style.opacity=1;selected=-1;fly=null;clearTimeout(bubbleTime);
 $('greeting').hidden=$('letterFly').hidden=true;
 for(const [k,v] of bodies.entries())Object.assign(v,{angle:k?pi*.75:pi*1.25,pos:snap.players.find(p=>p.seat===k)?.at??3.92,vel:0,wave:0,jump:0});
 panAt=me.at;foyer.layout();
 [...$('artTrack').children].forEach((b,k)=>{
  b.setAttribute('aria-label','走到《'+pieces[order[k]].name+'》前');b.onclick=()=>pick(k)
 });
 if(local&&!dual&&snap.round===0){local.players[1].wave=0;flip=1}
}
function pick(k){
 if(screenName!=='lobby'||!Number.isFinite(k)||sheet.open)return;
 audioInit();document.activeElement?.blur?.();send('step',{to:clamp(k,-.38,3.38)})
}
function shift(n){pick((Math.round(me.goal)+n+4)%4)}
function wave(){audioInit();send('wave')}
function hop(){audioInit();send('jump')}
function ready(){
 audioInit();document.activeElement?.blur?.();
 if(!friend){invite();return}
 if(!friend.online){message('等朋友重新连上，再一起出发。');return}
 if(friend.ready&&Math.round(me.goal)!==friend.goal&&!me.ready)pick(friend.goal);
 send('ready')
}
function setupFloor(){
 let gesture=null;
 const floor=$('stepFloor');
 function at(e){
  const v=foyer.wallView(panAt);
  return (e.clientX+v.pan-v.location(0))/v.pitch
 }
 floor.onpointerdown=e=>{if(!e.isPrimary)return;gesture={x:e.clientX,start:me.goal,time:performance.now()};floor.setPointerCapture(e.pointerId)};
 floor.onpointermove=e=>{
  if(!gesture||abs(e.clientX-gesture.x)<8||performance.now()-gesture.time<70)return;
  gesture.time=performance.now();pick(at(e))
 };
 floor.onpointerup=e=>{if(!gesture)return;const k=at(e);gesture=null;pick(abs(k-Math.round(k))<.17?Math.round(k):k)};
 floor.onpointercancel=()=>gesture=null;
 let start;
 $('museum').addEventListener('pointerdown',e=>{start=e.clientX});
 $('museum').addEventListener('pointerup',e=>{
  if(screenName!=='lobby'||abs(e.clientX-start)<38)return;
  shift(e.clientX<start?1:-1);const ignore=ev=>{ev.preventDefault();ev.stopImmediatePropagation()};
  document.addEventListener('click',ignore,true);setTimeout(()=>document.removeEventListener('click',ignore,true),140)
 })
}
function say(s,at=1,duration=1800){
 const b=$('greeting');b.hidden=false;b.textContent=s;b.dataset.who=at;
 clearTimeout(bubbleTime);bubbleTime=setTimeout(()=>b.hidden=true,duration)
}
function faceToward(v,goal,dt){
 const diff=goal-v.angle;
 v.angle+=Math.atan2(sin(diff),cos(diff))*(1-exp(-dt*11))
}
function greetArm(rig,u,d){
 if(u<=0)return;
 const l=rig.hips.find(h=>h.d===d),beat=clamp(min(u*4,(1-u)*5));
 l.arm.rotation.z=mix(l.arm.rotation.z,d*(2.12+.16*sin(u*16)),beat);
 l.arm.rotation.x=mix(l.arm.rotation.x,.28,beat);l.elbow.rotation.x=mix(l.elbow.rotation.x,.44,beat);
 l.hand.rotation.z=.55*beat*sin(21*u);rig.neck.rotation.z+=.16*d*beat;rig.body.rotation.z-=.08*d*beat;
 rig.hat.rotation.x+=.22*sin(u*pi)
}
function gallery(t,dt){
 if(!sheet.open&&motion.on()){
  const x=motion.value();
  if(abs(x)<.15)tiltReady=true;
  if(tiltReady&&abs(x)>.46){shift(Math.sign(x));tiltReady=false}
 }
 const k=clamp(Math.round(me.goal),0,3);
 panAt=reduced?me.at:approach(panAt,clamp(me.at,0,3),6,dt);
 const v=foyer.wallView(panAt),{pitch,pan,unit,w,h,groundY,eye}=v;
 if(k!==selected){
  selected=k;
  [...v.track.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(k===j)));
 }
 const status=dual?'左边孩子　右边邮差':!friend?'等朋友入场':!friend.online?'朋友重连中':friend.bot?'小邮差 · 电脑同行':friend.ready?'朋友在等你 · '+pieces[order[friend.goal]].name:'与'+friend.name+'同行';
 text($('pCompanion'),status);text($('pInvite').querySelector('span'),dual?'同屏双人':'选择同伴');
 text($('pEnter'),!friend?'邀请朋友':me.ready?'取消准备':friend.ready&&k!==friend.goal?'跟过去':friend.ready?'一起出发':k?'一起看画':'一起入画');
 $('pScarf').querySelector('svg').style.fill=colors[me.scarf];if(dual&&friend)$('postHue').querySelector('svg').style.fill=colors[friend.scarf];
 const near=friend&&abs(friend.at-me.at)<.86;
 if(!friend){other.visible=false;$('feet').children[otherSeat()].hidden=true;bodies[otherSeat()].pos=3.93}
 if(!dual&&flip&&near&&friend&&abs(friend.at-me.at)<.15&&local){flip=0;local.players[1].wave=1.42;say('信送到啦。',1,2000)}
 for(const p of snap.players){
  const i=p.seat,who=people[i],obj=actor(p),b=bodies[i],shadow=$('feet').children[i];
  obj.visible=!!p.online;shadow.hidden=!p.online;
  if(!p.online)continue;
  scarf(p);
  const delta=p.at-b.pos;b.pos+=delta*(1-exp(-dt*21));if(abs(delta)>2.4)b.pos=p.at;
  const vel=clamp((b.pos-b.last)/max(dt,.005),-2,2);b.last=b.pos;
  b.vel=approach(b.vel,vel,14,dt);const walking=abs(b.vel)>.035;
  const dir=i?-1:1;
  const dx=friend?abs(friend.at-me.at):2;
  const spread=1-smoothstep(.21,.83,dx);
  const side=friend&&snap.players[0].at>snap.players[1].at+.08?-1:1;
  const offset=-dir*min(.79*unit,.22*pitch)*spread*side;
  b.offset=approach(b.offset||0,offset,10,dt);
  const x=b.x=v.location(b.pos)-pan+b.offset;
  b.stride+=min(.7,abs(vel)*pitch/unit*2.64*dt);
  const j=p.jump>0?sin(pi*p.jump/.67):0;
  const y=b.y=groundY-unit*j*.56;
  if(p.jump>b.jump+.1)sound('cape');
  if(p.wave>b.wave+.15){
   if(i===1&&near){fly={time:t,from:i};sound('flip')}
   else sound('cape');
   if(i!==seat()&&(!local||!flip)&&!p.bot)say('嗨，在这儿！',i);
   if(i===1&&p.bot&&near&&me.wave>0)say('给你，一封风的信。',1,1650)
  }
  b.jump=p.jump;b.wave=p.wave;
  if(walking&&t-lastFoot>260){lastFoot=t;score.fx('wood'+(floor(t/290)%3),.1,.98+.08*i)}
  const facing=walking?-Math.sign(b.vel)*pi*.5:near?pi+dir*.58*side:pi+dir*.23;
  faceToward(b,p.wave?pi+dir*.32:facing,dt);
  const data={x:0,y:0,s:0,air:j>.15,wings:0,vx:0,vy:p.jump?cos(pi*(1-p.jump/.67))*4:0,tumble:0,speed:clamp(abs(b.vel)*2.8,0,3),stride:b.stride,facing:b.angle,walk:true};
  who.pose(dt,data,obj);obj.rotation.y=b.angle;
  set(obj,(x-w*.5)/unit,(h*.5-y)/unit+.015,i?.01:0);
  greetArm(who.rig,p.wave?1-p.wave/1.42:0,i?1:-1);
  if(p.ready)who.rig.neck.rotation.x+=.14;
  shadow.style.left=x+'px';shadow.style.top=groundY+'px';shadow.style.opacity=1-j*.57
 }
 const greeting=$('greeting');
 if(!greeting.hidden){
  const a=bodies[+greeting.dataset.who];
  greeting.style.left=clamp(a.x+unit*.85,90,w-90)+'px';greeting.style.top=(a.y-unit*1.61)+'px'
 }
 if(fly){
  const u=clamp((t-fly.time)/1050),l=$('letterFly'),a=bodies[fly.from],b=bodies[1-fly.from];
  l.hidden=u>=1;
  l.style.left=mix(a.x,b.x,u)+'px';l.style.top=(mix(a.y,b.y,u)-unit*(1.05+1.12*sin(pi*u)))+'px';
  l.style.transform='translate(-50%,-50%) rotate('+(-18+44*u)+'deg)';
  if(u>=1){fly=null;sound('string')}
 }
 renderer.render(foyer.groupScene,eye)
}
function openDoor(){
 if(phase!=='museum')enterHall();
 $('atrium').hidden=true;$('pZoom').hidden=false;
 const k=snap.painting,rect=$('artTrack').children[k].querySelector('img').getBoundingClientRect();
 doorBox={x:rect.x,y:rect.y,w:rect.width,h:rect.height};
 $('pZoom').querySelector('img').src=paperPrints[order[k]].src;
 $('pText').hidden=false;$('pText').textContent=['“抓紧我的围巾，风要来了。”','“你看，灯也在水里走。”','“这把椅子留给你。”','“我把信寄到了星星上。”'][k];
 sound('open');dissolve()
}
function dissolve(){
 const u=smoothstep(.07,reduced?.38:1.52,snap.age),b=doorBox;
 Object.assign($('pZoom').style,{left:mix(b.x,-innerWidth*.055,u)+'px',top:mix(b.y,-innerHeight*.055,u)+'px',width:mix(b.w,innerWidth*1.11,u)+'px',height:mix(b.h,innerHeight*1.11,u)+'px',opacity:1});
 $('pText').style.opacity=smoothstep(.9,1.65,snap.age);
}
function pairCard(image,alt,caption,heading,title){
 panel.replaceChildren();panel.scrollTop=0;
 const art=journalText(panel,'article'),fig=journalText(art,'figure'),img=journalText(fig,'img');
 img.alt=alt;img.src=image;journalText(fig,'figcaption',caption);
 const details=journalText(art,'div');journalText(details,'small',heading);journalText(details,'h2',title);
 return details
}
function readPairLetter(i,src){
 const messages=['','“河面上的灯拉得那么长，就像你跑起来时，飘在身后的围巾。”','“夜里赶路的时候，我数着亮起的窗子。总有一扇，是为我留的。”','“我数了一下，这间屋子有两把椅子。正好，我们一人一把。”'];
 const details=pairCard(src,'',pieces[i].name+'　·　'+pieces[i].year,'画廊同行　 /　 小邮差的信',pieces[i].en);details.querySelector('h2').lang='en';
 journalText(details,'p',messages[i]);journalText(details,'div',undefined,'pairButtons')
}
function showPairResult(a,b,sent,paint,lead){
 const details=pairCard(savedPhoto||photo.src,'孩子和小邮差的麦田合影',pieces[0].en+'　·　1889','画廊同行　·　'+lead,'一起走过的麦田');panel.querySelector('figcaption').lang='en';
 const row=journalText(details,'p','并肩 '+snap.shared.toFixed(1)+' 秒　·　互相送风 '+sent+' 次');
 row.appendChild(document.createElement('br'));
 row.appendChild(document.createTextNode('共同拾起 '+paint+' 份金彩　·　反超 '+snap.passed+' 次'));
 journalText(journalText(details,'p'),'small','孩子　'+a.points+' 分　 /　 小邮差　'+b.points+' 分');
 journalText(details,'div',undefined,'pairButtons')
}

function showArt(){
 $('pZoom').hidden=$('pText').hidden=true;panel.hidden=false;
 const i=order[snap.painting],src=paperPrints[i].src;
 panel.style.setProperty('--scene','url("'+src+'")');
 readPairLetter(i,src);button('一起回画廊',()=>send('back'),true,panel)
}

 const finishAt=PairGame.end,windStage=group(scene);
windStage.visible=false;
let partnerPos,windStamp=0,poseStamp=0,sharedTime=0,botAim=0,savedPhoto='',turnTime=0,gotTogether=false;
const arch=group(windStage);
for(const d of [-1,1]){
 const x=path(finishAt)+d*4.85,base=ground(x,finishAt);
 const post=group(arch,x,base,-finishAt);
 drum(post,0x855436,0,2.95,0,.058,.085,6.1);
 ball(post,0xffd869,0,6.08,0,.105);
 for(let j=0;j<4;j++){
  const strip=box(post,j%2?0xe1b447:0xb13720,-d*.25,5.82-j*.32,0,.65,.13,.07);
  strip.rotation.z=d*(.39-.044*j)
 }
}
const hoopColor=basic('#ffdd86',{side:T.DoubleSide});
cable(arch,hoopColor,Array.from({length:17},(_,i)=>{
 const x=path(finishAt)+(i-8)*4.85/8;
 return [x,mix(ground(path(finishAt)-4.85,finishAt),ground(path(finishAt)+4.85,finishAt),i/16)+5.57-.7*sin(pi*i/16),-finishAt]
}),.037);
const fan=[];
for(let j=0;j<9;j++){
 const u=(j+1)/10,geo=new T.BufferGeometry();
 attr(geo,'position',[-.31,0,0,.31,0,0,0,-.61,0],3);geo.setIndex([0,1,2]);
 fan.push(mesh(arch,geo,basic(['#d8592b','#fff7cf','#328675'][j%3],{side:T.DoubleSide}),path(finishAt)+(u-.5)*9.7,
  mix(ground(path(finishAt)-4.85,finishAt),ground(path(finishAt)+4.85,finishAt),u)+5.57-.7*sin(pi*u),-finishAt))
}
const wisps=Array.from({length:7},(_,i)=>{
 const g=new T.BufferGeometry(),idx=[];
 attr(g,'position',new Float32Array(44*6),3);
 for(let j=0;j<43;j++){let k=j*2;idx.push(k,k+1,k+2,k+2,k+1,k+3)}
 g.setIndex(idx);
 const o=mesh(windStage,g,basic(i===2?'#fffdeb':'#ffe6a1',{transparent:true,opacity:i<3?.88:.63,side:T.DoubleSide,depthWrite:false}));
 o.frustumCulled=false;return o
});
function paintAir(){
 const tr=friend.trail||[],span=partnerPos.s-state.s;
 for(const [i,o] of wisps.entries()){
  o.visible=screenName==='race'&&span>.35&&span<55&&tr.length>2&&friend.online;
  if(!o.visible)continue;
  const a=o.geometry.attributes.position;
  let n=0;
  if(i===0||i===4)o.material.color.set(colors[friend.scarf]);
  for(const [s,x,y] of tr){
   if(s<state.s-1.1)continue;
   const off=s*.43-clock*3+i,dx=(i-3)*.122+.16*sin(off*.7),size=(i%3===0?.045:.021)*(.9+.4*sin(off));
   const h=max(ground(x,s)+.5,y+.39)+.13*cos(off),z=-s;
   a.setXYZ(n++,x+dx-size,h,z);a.setXYZ(n++,x+dx+size,h+.028,z)
  }
  a.needsUpdate=true;o.geometry.setDrawRange(0,max(0,(n/2-1)*6))
 }
}
function finishCleanup(){
 windStage.visible=false;other.visible=false;hero.visible=true;
 $('racePaper').hidden=true;
 if(phase==='run')mode('finish');
 cam.clearViewOffset();
}
function startWheat(){
 if(!friend)return;
 resetDuo();secondWing=0;hopAt=-20;selectMap(0,'run');scene.add(other);other.visible=windStage.visible=true;
 hero.scale.setScalar(seat()?.94:1);other.scale.setScalar(seat()?1:.94);
 state.x=me.x;state.s=me.s;state.y=ground(me.x,me.s);state.camX=me.x*.65;
 state.speed=me.speed;state.camZ=6.5;state.paint=me.paint;state.points=me.points;
 partnerPos={x:friend.x,y:ground(friend.x,friend.s),s:friend.s,stride:0,vx:0,vy:0,air:false,tumble:0,speed:0,wings:0,walk:false};
 turnTime=poseStamp=windStamp=sharedTime=0;gotTogether=false;savedPhoto='';prev=performance.now();
 $('atrium').hidden=panel.hidden=$('pText').hidden=$('pZoom').hidden=true;
 $('racePaper').hidden=false;$('finishWord').textContent='';
 if(!reduced)$('game').animate([{opacity:.35,filter:'brightness(1.8)'},{opacity:1,filter:'brightness(1)'}],{duration:700});
 $('dash').ariaLabel='送风';$('dash').querySelector('strong').textContent='送风';
 $('goal').textContent='';
}
function sendWind(){
 if(screenName!=='race'||!friend||friend.finish||me.cool>0||performance.now()-windStamp<500)return;
 windStamp=performance.now();send('wind');score.cue('lift');burst(state.x,state.y+1,state.s,20)
}
function extra(){
 if(!me||screenName!=='race'||state.slow>0)return 0;
 return (me.draft?4.35:me.streak>.85?2.7:0)+(me.runup>0?1.55:0)
}
function crossing(){
 if(screenName!=='race')return;
 sound('cape');burst(state.x,state.y+1,state.s,20)
}
function bot(t,dt){
 const p=local.players[1];if(!p||p.finish)return;
 const gap=me.s-p.s;
 const pace=10.65+1.13*sin(t*.00145)+clamp(gap*.47,-3.5,5.2)+(p.gift>0?4.3:0)+(p.draft?1.7:p.streak>.85?2.7:0);
 const s=min(finishAt,p.s+dt*pace);
 const x=approach(p.x,path(s+2)+.77+.56*cos(s*.095),8,dt);
 const d=s-103,flying=d>=0&&d<63;
 let y=ground(x,s);
 if(flying)y=max(y,airLine(103,d));
 for(const f of fences)if(abs(s-f.s)<4.5&&abs(x-f.x)<f.w/2+.15)y+=1.39*cos((s-f.s)/4.5*pi*.5);
 const paint=drops.filter(o=>s>=o.s&&abs(o.x-path(o.s)-.78)<1.26).length;
 local.act(p,{type:'pose',round:snap.round,s,x,y,air:y-ground(x,s)>.1,fly:flying,speed:pace,paint,points:paint*10},t)
}
function pose(dt){
 if(!friend||!partnerPos){runners.pose(dt);return}
 const q=partnerPos,final=screenName==='arrival',waiting=!!me.finish;
 for(const f of fan)f.rotation.x=.35*sin(clock*4+f.position.x);
 if(final){
  hero.visible=other.visible=true;
  const mid=path(finishAt);
  for(const p of snap.players){
   const rig=people[p.seat],obj=actor(p),x=mid+(p.seat?.65:-.65),y=ground(x,finishAt);
   rig.pose(dt,{x,y,s:finishAt,air:false,wings:0,vx:0,vy:0,tumble:0,speed:0,stride:0},obj);
   obj.rotation.y=pi+(p.seat?-.29:.29);greetArm(rig.rig,clamp((snap.age-.55)/2),p.seat?-1:1)
  }
  for(const o of wisps)o.visible=false;
  arch.visible=false;
  const dist=cam.aspect<.89?5.4:4.25,camS=finishAt-dist;
  cam.fov=42;cam.updateProjectionMatrix();
  const aimY=(ground(mid-.65,finishAt)+ground(mid+.65,finishAt))/2+1.04;
  set(cam,mid,aimY+1.1+.65*(1-clamp(snap.age/2)),-camS);
  cam.lookAt(mid,aimY,-finishAt);
  return
 }
 arch.visible=true;
 // The server sees the previous tick. Compare its two positions at the
 // same instant, then move the companion forward to this rendered frame.
 const before=q.x,progress=dual?1:1-exp(-dt*13);
 const unseen=local||friend.finish||!friend.online?0:max(0,state.s-me.s);
 const correction=clamp(friend.speed-state.speed,-6,6)*min(.16,unseen/max(4,state.speed));
 const target=min(finishAt,friend.s+unseen+(me.streak||!friend.speed?0:correction));
 q.s=abs(target-q.s)>2.9?target:mix(min(finishAt,q.s+friend.speed*dt),target,progress);
 const diff=q.s-state.s;
 const bend=unseen>0?path(target)-path(friend.s):0;
 q.x=mix(q.x,clamp(friend.x+bend,-7,7),unseen>3?1:progress);q.speed=friend.speed;q.air=friend.air;
 q.vx=approach(q.vx,clamp((q.x-before)/max(.01,dt),-9,9),8,dt);
 q.y=friend.air?approach(q.y,friend.y,18,dt):ground(q.x,q.s);
 if(!local&&unseen>3&&abs(friend.s-me.s)<2.6&&state.flight>=0&&q.s>103&&q.s<167){
  q.y=max(ground(q.x,q.s),airLine(103,q.s-103));q.air=true
 }
 q.stride+=dt*(q.speed?4.35+q.speed*1.05:0);q.wings=approach(q.wings,friend.fly?1:0,8,dt);
 const dx=q.x-state.x,ds=abs(q.s-state.s);
 if(!q.side||ds>4||abs(dx)>1.18)q.side=abs(dx)>.4?Math.sign(dx):seat()?-1:1;
 const spread=q.side*max(0,1.24-dx*q.side)*(1-smoothstep(1.3,5,ds));
 q.offset=approach(q.offset||0,spread,15,dt);
 const rival={...q,x:q.x+q.offset};
 if(!rival.air)rival.y=ground(rival.x,rival.s);
 people[seat()].pose(dt,state,hero);
 other.visible=friend.online&&diff>-3&&diff<94;
 if(other.visible){
  people[otherSeat()].pose(dt,rival,other);
  if(friend.finish){other.rotation.y=pi;greetArm(people[otherSeat()].rig,(clock*.65)%1,1)}
 }
 if(waiting){hero.rotation.y=pi;greetArm(people[seat()].rig,(clock*.65)%1,-1)}
 if(me.runup>0){const u=1-me.runup/1.08;greetArm(people[seat()].rig,u,seat()?1:-1)}
 if(friend.runup>0)greetArm(people[otherSeat()].rig,1-friend.runup/1.08,seat()?-1:1);
 paintAir();
}
function run(t,dt){
 if(!friend)return;
 if(!me.finish&&state.s<finishAt&&dt>0){
  const n=Math.ceil(dt*80),step=dt/n;
  for(let i=0;i<n&&state.s<finishAt;i++){
   if(me.gift>0||me.runup>0)state.dash=max(.083,state.dash);
   tick(step)
  }
  state.s=min(finishAt,state.s)
 }else{
  state.speed=0;state.air=false;state.wings=0;state.vx=0;state.y=ground(state.x,state.s);
  state.dash=0;flashTime=0;turnTime+=dt;resetInput()
 }
 if(!me.finish&&(local||t-poseStamp>=48)){
  poseStamp=t;const {s,x,y,speed,air,paint,points}=state;
  send('pose',{s,x,y,speed,air,paint,points,fly:state.flight>=0||state.glide})
 }
 // Evaluate the local pair together so drafting and the camera use
 // positions from the same moment, including on slow touch devices.
 if(local){
  if(dual)peerStep(t,dt);else bot(t,dt);local.tick(t,dt);receive(local.view(t));
  if(screenName!=='race')return
 }
 if(dt>.17&&detail>.53&&state.elapsed>1.2){detail=max(.52,detail*.72);for(const [geo,num] of clusters)geo.instanceCount=floor(num*detail);screen()}
 draw(clamp(dt,.001,.105));
 const wait=state.s>=finishAt;
 const diff=partnerPos.s-state.s,near=abs(diff)<2.6,tag=seat()?'孩子':'小邮差';
 $('range').textContent=Math.round(state.s)+' / '+finishAt+' 米';
 $('progress').style.width=100*state.s/finishAt+'%';$('goal').textContent='';
 const mark=$('friendMark');mark.hidden=!friend.online;
 mark.style.left=(100*partnerPos.s/finishAt)+'%';mark.style.background=colors[friend.scarf];
 $('action').hidden=wait||!touch||dual;
 const dash=$('dash'),cool=Math.ceil(me.cool);
 if(dual){
  const left=$('kidWind'),right=$('postWind');
  left.disabled=!!friend.finish||me.cool>0;right.disabled=!!me.finish||friend.cool>0;
  left.hidden=!!friend.finish;right.hidden=!!me.finish;
  text(left,'孩子　'+(cool?cool+' 秒':'送风'));
  text(right,'邮差　'+(friend.cool>0?Math.ceil(friend.cool)+' 秒':'送风'))
 }
 dash.hidden=dual||!!friend.finish;dash.classList.toggle('ready',cool===0);dash.classList.toggle('on',me.runup>0);
 dash.style.setProperty('--fuel',(1-me.cool/6)*100+'%');
 text(dash.querySelector('strong'),cool?cool+' 秒':'送风');text($('fuel'),touch?'':dual?(seat()?'/':'F'):'Shift');
 if(me.streak>.85&&!gotTogether){gotTogether=true;sound('string');burst(state.x,state.y+.54,state.s,8)}
 if(me.streak===0)gotTogether=false;
 const line=!friend.online?'朋友正在重新连接':friend.finish?'邮差在终点等你':wait?'孩子在终点等你':me.gift>0?tag+'送来一阵风':me.runup>0?'风送到了':me.streak>.85?'并肩乘风　'+Math.floor(snap.shared)+' 秒':me.draft?'借风而行　↑':near?'并肩前行':tag+(diff>0?'在前方 ':'在身后 ')+Math.round(abs(diff))+' 米';
 text($('windLine'),line);
 if(wait){$('hint').hidden=true;text($('finishWord'),friend.finish?'一起到了！':'给邮差送一阵风吧')}
 else if(state.s<33){$('hint').hidden=false;text($('hint'),dual?(touch?'左侧孩子，右侧邮差。拖动转向，轻触跳跃':'孩子用 A D W F　邮差用方向键和斜杠'):touch?'拖动转向，轻触跳跃':'← → 转向　空格跳跃　Shift 送风')}
 else if(state.s>finishAt-35){$('hint').hidden=false;text($('hint'),'前方的彩旗就是终点')}
}
function arrive(){
 shut();$('racePaper').hidden=true;
 if(phase!=='run'||!partnerPos)return;
 resetInput();state.s=finishAt;state.x=path(finishAt);state.speed=0;
 state.y=ground(state.x,state.s);state.air=false;state.vx=0;state.dash=0;
 $('dash').hidden=$('action').hidden=$('hud').hidden=true;score.cue('complete');
 $('pText').style.opacity=1;$('pText').hidden=false;
 $('pText').textContent='“到啦。把今天的风寄给明天吧。”';
 waitTogether(.03)
}
function waitTogether(dt){
 if(phase!=='run')return;
 draw(clamp(dt,.001,.1));
 if(!savedPhoto&&snap.age>1.28){
  try{savedPhoto=renderer.domElement.toDataURL('image/jpeg',.94)}catch{}
 }
}
function results(){
 if(!savedPhoto&&phase==='run')try{savedPhoto=renderer.domElement.toDataURL('image/jpeg',.92)}catch{}
 mode('finish');$('pText').hidden=true;panel.hidden=false;
 const [a,b]=snap.players;
 const sent=a.sent+b.sent,paint=a.paint+b.paint;
 const lead=(!a.finish&&!b.finish)?'风吹过麦田':a.finish&&(!b.finish||a.finish<b.finish)?'孩子先到一步':'小邮差先到一步';
 panel.style.setProperty('--scene','url("'+photo.src+'")');
 showPairResult(a,b,sent,paint,lead);
 button('回画廊',()=>send('back'),false,panel);
 if(savedPhoto)button('保存合影',()=>{
  const link=document.createElement('a');link.href=savedPhoto;link.download='画廊同行·麦田合影.jpg';link.click()
 },false,panel);
 button('再跑一次',()=>send('again'),true,panel).id='oneMore'
}

 function init(){
  document.body.classList.add('paired');ui.hidden=false;
  $('pScarf').onclick=wardrobe;$('pWave').onclick=wave;$('pJump').onclick=hop;$('pMore').onclick=book;
  $('pInvite').onclick=()=>invite();$('pEnter').onclick=ready;$('oneLeft').onclick=()=>shift(-1);$('oneRight').onclick=()=>shift(1);
  $('pStop').onclick=askBack;
  $('dashIcon').innerHTML='<svg viewBox="0 0 32 32"><path d="M2 13 30 3 20 29l-5-10-13-6Zm13 6L30 3 10 15m0 0v9l5-5"/></svg>';
  journalText($('line'),'span').id='friendMark';
  $('dash').ariaLabel='送风';
  setupFloor();offline();
  bindHands();$('kidWind').onclick=sendWind;
 }
 return {init,frame,pose,key,blocked,pick,sendWind,extra}
}

initMuseum();initAct();album.install();foyer.init();motion.init();foyer.show(inStore.map);
$('readOpening').onclick=()=>showOpening(inStore.invitation==='stay');
pair=createPair();pair.init();
$('loading').hidden=true;requestAnimationFrame(frame);


}
