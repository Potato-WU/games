// Engraved ground seal with separate concentric arcs and radial key marks.
function inscription(bank,p,r,alpha,t,col,part=1){
 const f=bank.lit,end=part*TAU;
 if(alpha<.012||r<.06)return;
 const q=(a,b)=>pt(p.x+cos(a)*b*r,p.y+.045,p.z+sin(a)*b*r);
 for(const k of [1,.956,.762,.74,.414]){
    f.arc(p,r*k,.04,t*.09,end,k===1?.021:.009,col,alpha,0,0,false);
 }
 for(let i=0;i<32*part;i++){
    const a=i*TAU/32+t*.09;
    f.line(q(a,.964),q(a,i%4?.92:.866),.007,col,alpha*.86);
    if(i%2===0){
      const b=q(a,.77),c=q(a-.067,.843),d=q(a,.915),e=q(a+.067,.843);
      f.line(b,c,.009,col,alpha);f.line(c,d,.009,col,alpha);
      f.line(d,e,.009,col,alpha);f.line(e,b,.009,col,alpha);
      if(!bank.low)f.line(q(a-.033,.84),q(a+.033,.84),.007,col,alpha);
    }
 }
 for(let i=0;i<8*part;i++){
    const a=i*TAU/8-t*.22;
    f.arc(q(a,.475),r*.218,.01,a-1.49,2.98,.014,col,alpha);
    f.arc(q(a+.281,.465),r*.189,.017,a+PI/3,2.34,.013,col,alpha*.71);
 }
}
// Material injection uses post-skinning position. Never scale/stretch the rig.
function entryClip(model,ground,amount,tint){
 if(!model.threshold){
   const edge={value:-200},t={value:pt(...tint)};
   const mats=new Set();
   model.root.traverse(o=>{
    if(o.isSkinnedMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])mats.add(m);
   });
   for(const m of mats){
    const prev=m.onBeforeCompile;
    m.onBeforeCompile=function(sh,renderer){
     prev.call(this,sh,renderer);
     sh.uniforms.emergeY=edge;sh.uniforms.emergeTint=t;
     sh.vertexShader='varying vec3 wardPos;\n'+sh.vertexShader.replace('#include <project_vertex>',
       '#include <project_vertex>\n wardPos=(modelMatrix*vec4(transformed,1.)).xyz;');
     sh.fragmentShader='varying vec3 wardPos;uniform float emergeY;uniform vec3 emergeTint;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',
       'if(emergeY>-80.){float dy=wardPos.y-emergeY+.026*sin(wardPos.x*34.+wardPos.z*13.)+.016*sin(wardPos.z*61.);if(dy>0.)discard;outgoingLight+=emergeTint*exp(dy*30.)*2.8;}\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey=()=> 'ridge-entry-821';m.needsUpdate=true;
   }
   model.threshold={edge,t};
 }
 model.threshold.edge.value=amount>=1?-200:ground-.14+3.07*amount;
 model.threshold.t.value.set(...tint);
 model.root.visible=amount>.015;
}
function threshold(stage,v,bank,u){
 const id=v.me,me=v.actors[id],model=stage.models.get(id);
 if(u>=1||u<0){
    if(model.threshold)model.threshold.edge.value=-200;
    return;
 }
 const color=id==='bone'?ice:sun,blue=id==='bone'?aqua:gold;
 const settle=1-ease(.67,1,u),power=ease(0,.24,u)*settle;
 const reveal=bank.calm?1:ease(.2,.74,u);
 if(!stage.hideSelf8&&!me.concealed)entryClip(model,me.y,reveal,color);
 const r=.46+.96*ease(.02,.39,u)+.27*ease(.68,1,u);
 inscription(bank,me,r,power*.82,u*3.1,gold);
 const fx=bank.lit,veil=bank.veil;
 for(let i=0;i<(bank.low?16:37);i++){
   const a=i*2.39996+u*.62,b=rng(i+2),k=sin(PI*u);
   const rad=.47+b*1.67+1.19*(1-k);
   const x=me.x+cos(a)*rad,z=me.z+sin(a)*rad,y=me.y+.052+.34*b;
   veil.sprite(x,y,z,1.28,.47+b*.42,sin(a)*.31,ink,.62*settle,1);
   veil.sprite(x,y+.12,z,1.15,.27+b*.33,sin(a)*.32,ash,.32*settle,1);
   fx.sprite(x,y,z,.84,.32,0,blue,.088*power,1);
 }
 // Two torn luminous edges part and reseal from opposite ends.
 const gate=sin(PI*ease(.07,.82,u)),yaw=me.yaw;
 if(!bank.calm)for(let side of [-1,1]){
  let last;
  for(let i=0;i<=21;i++){
   const q=i/21,a=sin(PI*q);
   const off=.03*sin(i*.98+u*6)+.017*sin(i*3.26);
   const p=localPos(me,side*(a*.76*gate+off)+a*.13*sin(q*9+u),q*2.44,-.26);
   const fill=localPos(me,0,q*2.44,-.28);
   if(last){
      const inner=localPos(me,0,(i-1)/21*2.44,-.28);
      veil.strip(last,p,fill,inner,ink,.23*gate,.67*gate);
      if(!bank.low&&i>2&&i<19){
        const mote=localPos(me,side*a*gate*(.63+rng(i+4)*.53),q*2.44,-.21);
        fx.sprite(mote.x,mote.y,mote.z,.016,.054,i*.23+u,sun,.89*gate,2);
      }
   }
   if(last){
     fx.line(last,p,.006,color,gate*.74);fx.line(last,p,.018,blue,.22*gate);
   }
   fx.sprite(p.x,p.y,p.z,.25,.35,q,blue,.082*gate,1);
   last=p;
  }
 }
 for(let i=0;i<(bank.low?24:81);i++){
   const k=fract(rng(i*3)+u*(.69+rng(i+2)*.34)),b=rng(i+7);
   const a=i*2.4+u*(.62+b),radius=(.33+b*1.51)*(1-.53*gate);
   const x=me.x+cos(a)*radius,z=me.z+sin(a)*radius,y=me.y+.04+k*k*2.89;
   const f=sin(k*PI)*settle,s=.012+.021*b;
   fx.sprite(x,y,z,s*.67,s*1.29,a,i%3?color:sun,f,i%4?2:3);
   if(i%6===0)fx.sprite(x,y,z,s*4,s*7,0,blue,f*.48);
 }
 for(let j=0;j<4;j++){
  const a=j*PI/2-2.16*u+yaw;
  fx.arc(me,.93,.075,a,1.87,.032,blue,power*.46,.42*gate,-.21);
  if(!bank.low)fx.arc(me,.81,.11,a+.61,1.61,.012,color,power*.52,.66*gate,-.194);
 }
 plasma(bank,me,1.05,1.03,blue,.36*gate);
}


