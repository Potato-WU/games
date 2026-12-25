// Keep the match's renderer, textures and loaded rigs. No external image requests.
let active=null;
function newReel(){
 const scene=new _a(),cam=new un(32,1,.04,30);
 const fill=new ho(0xfff5dc,0x69616a,1.67),key=new Qi(0xffe4b2,1.8),rim=new Qi(0xfaecd6,2.6);
 key.position.set(-3,5,4);rim.position.set(3,4,-3);scene.add(fill,key,rim);
 return {scene,cam,key,rim,fill,cast:new Map()};
}
function hold(model,kind,time){
 const t=min(time,1.68),k=ease(.08,1.52,t),win=kind==='win',loss=kind==='lose';
 const breath=.028*sin(3*t)*(1-k);
 model.animate({time:1.2+t*.72,speed:0,wave:false,attack:0,carried:false,carrying:false,down:false,stunned:false});
 model.root.rotation.set(0,(win?-.36:loss?.51:.24)+.14*(1-k),0);
 const r=model.rig;if(!r)return;
 r.chest.bone.rotation.x+=breath+(loss?.28:win?-.09:.073)*k;
 r.head.bone.rotation.x+=(loss?.48:win?-.10:-.018)*k;
 r.head.bone.rotation.y+=(win?.26:loss?-.21:-.18)*k;
 for(const l of r.limbs){
   const side=l.side;
   l.upper.bone.rotation.x+=(loss?.09:win?(side===1?-.39:.19):-.35)*k;
   l.upper.bone.rotation.z+=side*(loss?-.05:win?.094:.22)*k;
   l.lower.bone.rotation.x-=(win&&side===1?.46:loss?.03:.26)*k;
 }
}
function still(stage,id,kind,time,clean=false){
 const reel=stage.ridgeReel??(stage.ridgeReel=newReel());
 const {cam,scene,key,fill,rim}=reel, renderer=stage.renderer;
 const aspect=renderer.domElement.width/renderer.domElement.height;
 const low=stage.quality<.76,calm=stage.quiet.matches,portrait=aspect<1.08;
 const h=low?640:Math.min(1080,Math.max(720,renderer.domElement.height)),w=Math.round(aspect*h);
 const wing=clean?.5:portrait?.5:.334,foot=clean?.868:portrait?.524:.875;
 const duration=calm?2.3:time,u=ease(0,2.26,duration);
 const span=(portrait&&!clean?4.92:2.64)+(1-u)*(calm?0:.81);
 const unit=h/span;
 let hero=reel.cast.get(id);
 if(!hero){
    hero=rs(id);scene.add(hero.root);reel.cast.set(id,hero);
    if(hero.shadow)hero.shadow.visible=false;
 }
 for(const m of reel.cast.values())m.root.visible=m===hero;
 const spec=[w,h,kind,wing].join('/');
 if(reel.spec!==spec){
    reel.tex?.dispose();reel.spec=spec;
    reel.c=canvas(w,h);reel.paper=backdrop(w,h,kind,w*wing);
    scene.background=reel.tex=texture(reel.c);reel.tex.colorSpace=Vn;
    reel.tex.generateMipmaps=false;reel.tex.minFilter=1006;
    key.color.setHex(kind==='win'?0xffdb9c:0xc1d4df);
    fill.intensity=kind==='lose'?1.01:1.68;
    rim.color.setHex(kind==='win'?0xffc470:0xa2dbfa);
    rim.intensity=kind==='win'?3.15:2.15;
 }
 hold(hero,kind,duration);scenery(reel,kind,duration,calm,wing,foot,unit);
 cam.aspect=aspect;cam.position.set((.5-wing)*aspect*span,(foot-.5)*span,span/(2*Math.tan(cam.fov*PI/360)));
 cam.updateProjectionMatrix();renderer.setRenderTarget(null);renderer.render(scene,cam);
}
function result(stage,v,kind){
 if(!stage||!v?.me)return;
 reset(stage);const dialog=K('dialog');
 dialog.dataset.verdict=kind;
 const reel=active={stage,v,kind,start:performance.now()-(v.chase&&jo>0?jo*1000:0),last:-100};
 function update(now){
   if(reel!==active||nt!=='end')return;
   const t=(now-reel.start)/1000;
   if(stage.quiet.matches||t>=3.66||now-reel.last>=(stage.quality<.76?62:33)){
     still(stage,v.me,kind,t);
     reel.last=now;
   }
   if(!stage.quiet.matches&&t<3.66)requestAnimationFrame(update);
 }
 requestAnimationFrame(update);
}
function resize(){
 if(nt==='end'&&active){
   const {stage,v,kind,start}=active;stage.resize();still(stage,v.me,kind,(performance.now()-start)/1000);
 }
}
function leave(){
 active=null;delete K('dialog').dataset.verdict;
}
return {draw,lens,reset,necklace,result,resize,leave,still};

