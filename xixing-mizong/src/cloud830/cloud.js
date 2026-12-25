   if(id==='monkey'){
     b.mirror.value*=S(t,1.14,1.22);
     for(const o of O.tips){if(o.name==='staff-top')pt.top=project(o);else pt.base=project(o)}
   }else{
     b.veilIn.value=1-S(t,.30,1.84);
     b.mirror.value=1.25-.63*S(t,.74,1.74);
     if(waist)pt.bell=project(waist);
   }
 }
 function flight(q,t){
   const a=sat(t/1.18),k=S(a,0,.635),jump=S(a,.591,.982);
   const arc=sin(PI*sat(a/.94)),drift=.656*(1-k)-.187*arc;
   return {x:q.home+drift*min(q.h,innerWidth*.63),
     y:q.floor-q.h*(.452-.203*k+.097*sin(2.48*PI*a))*(1-jump),
     s:.247+.347*S(a,0,.645)+.406*S(a,.545,.99)+.029*gate(t,1.35,1.96,2.2,3.6)};
 }
 const sheets=['mistBehind','mistFront'].map(id=>K(id).getContext('2d'));
 let tufts,glimmer;
 const noise=i=>{const v=sin(47.32*i+2.31)*4867.93;return v-Math.floor(v)};
 // Bake a shaded, domain-warped billow into a small sprite once. Draw clusters at different depths.
 function vapor(tone){
   const c=document.createElement('canvas');c.width=c.height=128;
   const p=c.getContext('2d'),field=p.createImageData(128,128),out=field.data;
   for(let j=0;j<128;j++)for(let i=0;i<128;i++){
     const x=(i-63.5)/63,y=(j-63.5)/63,idx=(128*j+i)*4;
     const a=sin(7*x+1.7*sin(8*y))*cos(9*y+1.72*cos(5*x));
     const b=sin(18*x+2.2*cos(13*y)+a)*cos(18*y+2.16*sin(10*x));
     const d=.7+.123*a+.063*b+.033*sin(37*x+3*b)*sin(48*y+2*a)+.013*sin(110*(x+y))-x*x-y*y;
     if(d<0)continue;
     let light=sat(.52-.51*y+.26*x+.16*a+.075*b+.065*sqrt(d));
     const rim=S(d,.005,.09)*(1-S(d,.11,.23))*sat(.56-y+.34*x);
     light=sat(light+.25*rim);
     const colors=tone===0?[[129,66,22],[236,157,54],[255,247,189]]:tone===1?[[85,67,57],[194,166,118],[255,242,214]]:[[28,48,57],[92,135,144],[212,240,235]];
     for(let l=0;l<3;l++){
       const [u,v,w]=colors;out[idx+l]=u[l]+(v[l]-u[l])*sat(light*2)+(w[l]-v[l])*sat(light*2-1);
     }
     out[idx+3]=255*S(d,0,.21)*(.68+.32*S(d,0,.4))*S(1-x*x-y*y,0,.16);
   }
   p.putImageData(field,0,0);return c;
 }
 function warm(){
   if(tufts)return;
   tufts=[vapor(0),vapor(1),vapor(2)];
   glimmer=document.createElement('canvas');glimmer.width=glimmer.height=128;
   const p=glimmer.getContext('2d'),g=p.createRadialGradient(64,64,0,64,64,64);
   for(const [v,c] of [[0,'#fffbcb'],[.15,'#ffe791cc'],[.43,'#ffbd534e'],[1,'#f38f1100']])g.addColorStop(v,c);
   p.fillStyle=g;p.fillRect(0,0,128,128);
 }
 function clearPaint(){
   for(const p of sheets){p.setTransform(1,0,0,1,0,0);p.clearRect(0,0,p.canvas.width,p.canvas.height)}
 }
 function billow(p,x,y,w,h,a,rot,color){
   if(a<.003||w<.2||h<.2)return;
   p.save();p.translate(x,y);p.rotate(rot);p.globalAlpha=sat(a);
   p.drawImage(tufts[color],-w*.5,-h*.5,w,h);p.restore();
 }
 function ripple(p,x,y,H,v,gold,strength){
   if(v<=0||v>=1)return;
   p.save();p.translate(x,y);p.scale(1,.114);
   p.lineCap='round';p.globalCompositeOperation='screen';
   for(let j=0;j<5;j++){
     const r=H*(.07+.91*(1-pow(1-v,2)))*(1-.115*j);
     p.globalAlpha=strength*sat(v*9)*pow(1-v,1.54)*(1-j*.16);
     p.lineWidth=H*(j===0?.007:.003);p.strokeStyle=gold?j%2?'#ed9d44':'#fff1a2':'#e2fff9';
     for(let k=0;k<6;k++){
       const start=k*PI/3+v*.19+j*.16;
       p.beginPath();p.arc(0,0,r,start,start+.57+.44*noise(j+7*k));p.stroke();
     }
   }
   p.restore();
 }
 function cloud(q,b,f){
   const t=q.t,H=q.h,{x,y,H:h}=q.anchor;
   const age=max(0,t-.89),weight=gate(t,0,.13,.94,1.48);
   const hit=gate(t,1.13,1.198,1.24,1.64);
   const small=innerWidth<710;
   if(weight>0){
     const carrier=flight(q,min(t,.89)),r=h*(.89+.077*sin(5*t)),cx=carrier.x-.105*age*H,cy=carrier.y-r*.038+.047*age*H;
     // A single tapered, calligraphic trail follows the exact flight curve.
     for(let j=small?21:36;j>=0;j--){
       const v=j/(small?21:36),k=min(t,.89)-.58*v;
       if(k<0)continue;
       const a=flight(q,k),w=H*a.s*(.22-.12*v);
       const X=a.x+H*(.08*v+.12*age),Y=a.y+w*(.24*sin(v*6)+.25*v-.14)+age*H*.18;
       billow(b,X,Y,w*(1.35+noise(j)),w*(.56+.62*noise(j+14)),weight*.59*(1-v),-.12+sin(k*11)*.45,j%3?0:1);
     }
     b.save();b.globalCompositeOperation='screen';b.globalAlpha=.79*weight;
     b.drawImage(glimmer,cx-.72*r,cy-.26*r,r*1.56,r*.54);
     b.restore();
     // Luminous underside, shaded head and narrower sunlit scrolls.
     for(let i=0;i<(small?24:41);i++){
       const side=i%2?1:-1,u=noise(i+27),fade=weight*(1-.55*age);
       const angle=i*2.399+t*(.5+noise(i+1));
       const w=r*(.24+.205*noise(i+81))*(1+age*.37);
       const X=cx+(u-.5)*r*.525+side*r*age*(.52+noise(i+26)*.54);
       const Y=cy+r*(.021+.057*sin(angle)+.066*abs(u-.5)-age*(.17*noise(i+32)));
       billow(i>33&&abs(u-.5)>.24?f:b,X,Y,w,w*(.42+.27*sin(i*.83)**2),fade*(i<13?.55:.82),.12*cos(i+3*t),i<19?1:0);
     }
     for(let i=0;i<5;i++){
       const ox=cx+r*(i-2)*.128,oy=cy+r*(.033+.021*sin(i*7+t*5));
       const sign=i%2?1:-1;
       b.save();b.globalAlpha=weight*.75;b.strokeStyle='#ffefad';b.lineWidth=max(.6,r*.004);
       b.lineCap='round';b.beginPath();
       for(let j=0;j<=41;j++){
         const v=j/41,rad=(.003+.091*v)*r,z=sign*(v*6.58+t*.96)+i;
         b.lineTo(ox+cos(z)*rad,oy+sin(z)*rad*.76);
       }
       b.stroke();b.restore();
     }
   }
   if(hit){
     f.save();f.globalCompositeOperation='screen';f.globalAlpha=hit*.9;
     f.drawImage(glimmer,x-H*.44,y-H*.06,H*.88,H*.12);f.restore();
   }
   const k=t-1.175;
   ripple(f,x,y,H,k/.96,true,1);ripple(b,x,y,H,(k-.097)/1.39,true,.77);
   if(k>0&&k<1.1)for(let j=0;j<(small?34:79);j++){
      const u=k/(.33+.66*noise(j+11));if(u>1)continue;
      const sign=j%2?1:-1,dx=sign*(.136+.51*noise(j+7)),dy=.026+.194*noise(j+1);
      const X=x+H*(sign*.051+dx*u),Y=y-H*dy*4*u*(1-u);
      f.save();f.globalAlpha=1-u*u;f.strokeStyle=j%3?'#fff0b6':'#ffb244';f.lineWidth=H*(.002+.003*noise(j+33));
      f.beginPath();f.moveTo(X,Y);f.lineTo(X+H*.026*dx,Y-H*dy*(1-u*2)*.11);f.stroke();f.restore();
   }
 }
 function apparition(q,b,f){
   const t=q.t,{x,y,H}=q.anchor,drift=gate(t,0,.44,1.91,3.21);
   ripple(f,x,y,H,t/1.61,false,.96);ripple(b,x,y,H,(t-1.62)/1.44,false,.91);
   for(let j=0;j<(innerWidth<680?28:51);j++){
     const v=noise(j+8),u=noise(j+17),a=j*2.4+.32*t,front=sin(a)>.2;
     const uncoil=S(t,1.01,2.38),side=j%2?1:-1;
     const X=x+H*(.63*cos(a)*(1-.64*S(t,0,1.42))+side*uncoil*(.2+.58*v));
     const Y=y-H*((front?.064:.31)*u+(.52+v*.21)*gate(t,.6,1.83,1.93,3.02)*u);
     const w=H*(.32+v*.51);
     billow(front?f:b,X,Y,w,w*(.24+.24*v),drift*(front?.109:.192),-.37*cos(a),2);
   }
   for(let j=0;j<39;j++){
     const v=noise(j+4),k=(t*(.31+noise(j)*.46)+v)%1;
     const X=x+H*(.44+.19*k)*cos(j*2.34+2.3*k),Y=y-H*(.31+.74*v)*k;
     f.save();f.translate(X,Y);f.rotate(j+k*6);f.globalAlpha=drift*sin(PI*k);
     f.fillStyle='#dcfffb';f.beginPath();f.moveTo(-.003*H,0);f.lineTo(.003*H,.003*H);f.lineTo(.002*H,-.016*H);f.fill();f.restore();
   }
 }
 function paint(){
   const q=active;
   if(!q||q.quiet||!q.anchor||q.t<0||q.t>(q.id==='monkey'?2.65:3.23)){
     if(posted&&!q?.cleared){clearPaint();if(q)q.cleared=true}return;
   }
   q.cleared=false;warm();clearPaint();
   const d=min(devicePixelRatio||1,innerWidth<700?1:1.5);
   for(const p of sheets){
     const c=p.canvas,w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);
     if(c.width!==w||c.height!==h){c.width=w;c.height=h}
     p.setTransform(d,0,0,d,0,0);
   }
   if(q.id==='monkey')cloud(q,...sheets);else apparition(q,...sheets);
 }
