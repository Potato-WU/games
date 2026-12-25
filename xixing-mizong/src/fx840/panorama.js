// Procedural ink mountain panorama. Render the cliffs once at each aspect ratio.
function wash(g,x,y,r,h,col,a,angle=0){
 if(a<=.002||r<.1||h<.1)return;
 g.save();g.translate(x,y);g.rotate(angle);g.scale(r,h);
 const grad=g.createRadialGradient(0,0,0,0,0,1);
 grad.addColorStop(0,col);grad.addColorStop(.36,col+'a3');grad.addColorStop(1,col+'00');
 g.globalAlpha*=sat(a);g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
}
function backdrop(w,h,kind,cx){
 const paper=canvas(w,h),g=paper.getContext('2d'),victory=kind==='win',defeat=kind==='lose';
 const grad=g.createLinearGradient(0,0,0,h);
 const stops=victory?['#14282f','#52645f','#f3d498','#59615b','#12272b']:
    defeat?['#07101c','#213241','#77828b','#344355','#0a131e']:
    ['#102524','#414f4d','#cacac0','#575f5d','#112124'];
 for(let j=0;j<5;j++)grad.addColorStop([0,.24,.53,.73,1][j],stops[j]);
 g.fillStyle=grad;g.fillRect(0,0,w,h);
 wash(g,cx,h*.37,h*.64,h*.58,victory?'#f9d795':'#bfdae1',.64);
 // Broken cliff faces with streaked brush shadows and distant pines.
 for(let j=0;j<5;j++){
   const tint=(defeat?['#525e68','#465565','#293848','#172839','#091924']:['#737d76','#536965','#30494b','#1b3437','#0a2026'])[j];
   const points=[];
   const height=x=>{
     const f=abs(x-cx)/h,k=x/h;
     let a=0;for(let i=0;i<7;i++)a+=sin(k*(8+3*j)*2**i+3.7*j+cos(k*(6+j)*2**i))*0.052*.56**i;
     return h*(.45+.09*j-ease(.08,1.28,f)*.51+a-.125*abs(cos(13*k+j*8))**.36);
   };
   g.beginPath();g.moveTo(-1,h);g.fillStyle=tint;g.globalAlpha=.39+j*.134;
   for(let x=0;x<w+2;x+=1.3){const y=height(x);points.push([x,y]);g.lineTo(x,y)}
   g.lineTo(w,h);g.closePath();g.fill();g.globalAlpha=1;
   for(let i=0;i<points.length;i++){
     const [x,y]=points[i],d=rng(i*3+j*76);
     if(i%3===0){
       g.fillStyle=i%2?'#050f1328':'#d6dfd010';g.beginPath();g.moveTo(x,y);
       g.lineTo(x+4+d*9,y+5+d*6);g.lineTo(x-4,y+h*.29*d);g.fill();
     }
     if(d<.945||j<2)continue;
     const a=h*(.018+.009*j)*rng(i+1);
     g.strokeStyle=tint;g.lineWidth=.8+j*.21;g.beginPath();
     g.moveTo(x,y+5);g.lineTo(x+a*.11,y-a);
     for(let k=0;k<5;k++){
       const u=y-a*(.4+k*.12),r=a*(.28-k*.039);
       g.moveTo(x-r,u+2);g.lineTo(x+a*.085,u-r*.51);g.lineTo(x+r,u+r*.16);
     }
     g.stroke();
   }
   wash(g,cx,h*(.42+.076*j),w*.91,h*.14,defeat?'#a8bfcc':'#e3dfca',.31);
 }
 const ground=g.createLinearGradient(0,h*.69,0,h);
 ground.addColorStop(0,'#192b3200');ground.addColorStop(.42,defeat?'#192334':'#1e3433');ground.addColorStop(1,'#070f16');
 g.fillStyle=ground;g.fillRect(0,h*.69,w,h*.31);
 for(let i=0;i<3100;i++){
   const y=h*(.767+.24*rng(i+2)),x=w*rng(i*41),len=2+rng(i+6)**3*.081*w;
   g.fillStyle=i%2?'#cdd5ba0a':'#02070d18';g.fillRect(x,y,len,.65+rng(i+1)*2.3);
 }
 for(let i=0;i<w*h/18;i++){
   g.fillStyle=i%2?'#fff5d90a':'#130f170d';
   g.fillRect(w*rng(i),h*rng(i+400),1.1,1.7);
 }
 return paper;
}
function wheel(g,cx,cy,r,amount,angle,color,power,split){
 if(power<=.006||r<=0)return;
 g.save();g.translate(cx,cy);g.scale(r,r);g.rotate(angle);g.globalAlpha=sat(power);
 g.lineCap='round';g.strokeStyle=color;g.fillStyle=color;
 const arc=(rad,a,b,w)=>{g.lineWidth=w;g.beginPath();g.arc(0,0,rad,a,b);g.stroke()};
 const path=(points,w)=>{g.lineWidth=w;g.beginPath();for(const p of points)g.lineTo(...p);g.stroke()};
 for(const k of [1,.977,.94,.775,.743,.57])arc(k,0,amount*TAU,k===.977?.009:.0035);
 const n=max(1,Math.round(amount*24));
 for(let i=0;i<n;i++){
   g.save();g.rotate(i*TAU/24);
   const f=i%3===0;
   if(split&&i%3!==2){g.rotate(.04*rng(i));g.translate(.03*rng(i),.063*rng(i))}
   path([[0,-.784],[-.063,-.862],[0,-.932],[.063,-.862],[0,-.784]],.0072);
   path([[-.02,-.842],[0,-.882],[.022,-.842]],.006);
   arc(.914,.112,.149,.018);
   for(let j=0;j<5;j++){
     const a=j*TAU/120;
     path([[.99*sin(a),-.99*cos(a)],[(j?.965:1.055)*sin(a),-(j?.965:1.055)*cos(a)]],j?.0038:.009);
   }
   if(f){
     path([[0,-1.17],[.052,-1.01],[0,-1.045],[-.052,-1.01],[0,-1.17]],.008);
     g.rotate(.014);path([[0,-1.12],[0,-.956]],.005);
   }
   g.beginPath();g.moveTo(0,-.736);g.bezierCurveTo(.12,-.641,.09,-.55,0,-.436);
   g.bezierCurveTo(-.09,-.55,-.12,-.641,0,-.736);g.stroke();
   g.restore();
 }
 g.restore();
}
function scenery(reel,kind,time,quiet,center,foot,unit){
 const c=reel.c,g=c.getContext('2d'),w=c.width,h=c.height,cx=w*center,cy=h*foot;
 const win=kind==='win',draw=kind==='draw',col=win?'#ffc677':draw?'#eae7d3':'#a2c4db';
 const t=quiet?1.95:min(3.66,time),u=ease(0,2.1,t),r=unit*1.17;
 g.drawImage(reel.paper,0,0);
 g.save();g.globalCompositeOperation='screen';
 const x0=cx-.13*h;
 for(let i=0;i<(win?12:5);i++){
  const x=x0+h*(rng(i+6)-.5)*.66,tilt=win?-.22:.06;
  const a=.28+sin(i*2.63+t)*.15;
  wash(g,x,h*.31,h*(.014+.09*rng(45+i)),h*.85,col,a*(win?.87:.39),tilt);
 }
 wash(g,cx,cy-r*1.11,r*1.45,r*1.55,col,win?.49:.27);
 if(win){
   const y=cy-r*(.37+.8*ease(.04,1.4,t)),k=.54+.46*ease(0,1.47,t);
   g.shadowColor='#ff9d39';g.shadowBlur=8;
   wheel(g,cx,y,r*k,ease(.14,1.45,t),-.8+.7*u,'#ffe3a3',.85*ease(0,1.27,t));
   g.shadowBlur=0;wheel(g,cx,y,r*k*1.156,1,.41-.3*u,'#ffe5aa',.29*ease(0,1.34,t));
   wash(g,cx-r*k*.98,y,r*.33,r*.12,col,.95);wash(g,cx+r*k*.98,y,r*.33,r*.12,col,.95);
 }else if(draw){
   g.globalCompositeOperation='source-over';
   for(let i=0;i<2;i++){
    const tone=i?'#121e23':'#ededdf';
    g.save();g.translate(cx,cy-1.12*r);g.rotate(PI*i+u*1.29-.36);
    g.strokeStyle=tone;g.globalAlpha=.72;g.lineCap='round';
    for(let k=0;k<32;k++){
      g.beginPath();g.lineWidth=r*(.032+.004*sin(k));
      g.arc(0,0,r*(.83+.23*rng(k)+.18*(1-u)),k*.007,PI-.42*rng(k+5));g.stroke();
    }
    g.restore();
   }
   wash(g,cx,cy-1.14*r,r*.9,r*.81,col,.6);
 }
 g.restore();
 for(let i=0;i<22;i++){
   const k=i%2?1:-1,x=cx+k*(.08+1.85*rng(i)+u*(win?.58:-.24))*r;
   const y=h*(.56+.22*rng(i+25))+.024*h*sin(t*1.4+i);
   wash(g,x,y,.54*r+rng(23+i)*r,.22*r,win?'#d5d9bf':'#93aab9',.21,cos(i)*.11);
 }
 g.save();g.translate(cx,cy);g.scale(1,.226);
 if(win||draw)wheel(g,0,0,r*1.26,draw?.5:1,draw?-PI/2:-t*.11,col,win?.64:.79);
 else{
   g.rotate(-.46);
   for(let i=0;i<15;i++){
    const b=i*TAU/15;
    g.strokeStyle=col;g.globalAlpha=(.18+.5*rng(i))*(1-u*.64);g.lineWidth=r*.016;
    g.beginPath();g.arc(0,0,r*(1.001+rng(i+3)*.28),b,b+.31*rng(i+4));g.stroke();
   }
 }
 g.restore();
 wash(g,cx,cy,r*.71,.105*r,'#010914',.92);
 g.save();g.globalCompositeOperation='screen';
 for(let i=0;i<(quiet?28:115);i++){
  const f=fract(rng(i+123)+(win?1:-1)*t*(.13+.15*rng(i+16)));
  const x=cx+(rng(i*21)-.5)*r*3.8+sin(i+2*t)*r*.091,y=cy-r*f*(win?2.72:1.46);
  const k=sin(PI*f)*(.13+.84*rng(i+188)),size=r*(.002+.008*rng(i+10));
  g.globalAlpha=k;g.fillStyle=col;g.fillRect(x,y,size,size*(win?2.1:.91));
  if(i%3===0)wash(g,x,y,size*6,size*6,col,.94);
 }
 g.restore();
 const shade=g.createRadialGradient(cx,h*.38,h*.14,cx,h*.38,max(h*.78,w*.65));
 shade.addColorStop(0,'#040b1100');shade.addColorStop(.55,win?'#02121712':'#050c1944');shade.addColorStop(1,'#020a15db');
 g.fillStyle=shade;g.fillRect(0,0,w,h);
 if(!win&&!draw){g.fillStyle='rgba(6,12,28,'+(.29*u)+')';g.fillRect(0,0,w,h)}
 reel.tex.needsUpdate=true;
}

