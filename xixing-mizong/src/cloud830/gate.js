const cloudGate=(()=>{
 const node=document.createElement('div');
 node.id='cloudGate';node.setAttribute('role','status');node.setAttribute('aria-label','白骨岭，正在入岭');
 node.innerHTML=`<canvas aria-hidden="true"></canvas>
 <div class="gateTitle"><div class="gateEmblem"><span></span>
 <svg viewBox="0 0 104 48" width="104" height="48" stroke="currentColor" stroke-width="1.6" fill="none">
 <g transform="rotate(-12 42 12)"><path d="M40 3c-10 1-9 12-9 19l-4 5v2h27v-2l-4-5C49 12 50 4 40 3ZM31 21h19M35 14h10M36 30q4 11 9 0"/><path d="m36 12 4-4 5 4-5 4Z" fill="currentColor"/></g>
 <g transform="translate(57 17) rotate(18 9 8) scale(.73) translate(-27 0)"><path d="M40 3c-10 1-9 12-9 19l-4 5v2h27v-2l-4-5C49 12 50 4 40 3ZM31 21h19M36 30q4 11 9 0"/><path d="m36 12 4-4 5 4-5 4Z" fill="currentColor"/></g>
 </svg><span></span></div><strong>白骨岭</strong></div>
 <div class="gateStatus">入岭中<i></i><i></i><i></i></div>`;
 document.body.append(node);
 const canvas=node.querySelector('canvas');
 let open=false,stamp='',cycle=0;
 function landscape(){
    const W=canvas.width=Math.round(Math.min(innerWidth*1.25,1920));
    const H=canvas.height=Math.round(Math.min(innerHeight*1.25,1600));
    const p=canvas.getContext('2d');
    let seed=361;
    const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    const sky=p.createRadialGradient(W*.535,H*.675,0,W*.55,H*.48,Math.max(W*.63,H*.72));
    sky.addColorStop(0,'#405250');sky.addColorStop(.36,'#152123');sky.addColorStop(.76,'#080e10');sky.addColorStop(1,'#030506');
    p.fillStyle=sky;p.fillRect(0,0,W,H);
    for(let j=0;j<86;j++){
      const x=rng()*W,y=(.47+rng()*.39)*H;
      p.save();p.translate(x,y);p.scale(W*(.09+.32*rng()),H*(.009+.09*rng()));
      const g=p.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(190,202,178,.061)');g.addColorStop(1,'rgba(141,187,171,0)');
      p.fillStyle=g;p.fillRect(-1,-1,2,2);p.restore();
    }
    const ridge=(layer)=>{
      const heights=new Float32Array(2049);
      function summit(k){return H*(.66+.064*layer-.28*Math.pow(Math.abs(k*2-1),1.33)+.064*Math.sin(k*16+layer*3.1))}
      heights[0]=summit(0);heights[2048]=summit(1);
      const subdivide=(a,b)=>{
        if(b-a<2)return;const i=(a+b)/2;
        const edge=Math.pow((b-a)/2048,.64);
        heights[i]=(heights[a]+heights[b])/2+.46*(summit(i/2048)-.5*(summit(a/2048)+summit(b/2048)))+H*edge*(rng()-.52)*.365;
        subdivide(a,i);subdivide(i,b)
      };
      subdivide(0,2048);
      const ink=['#31403f','#172427','#10191b','#0b1011','#050909','#030505'][layer];
      const grad=p.createLinearGradient(0,H*(.49+layer*.046),0,H*(.76+layer*.064));
      grad.addColorStop(0,ink);grad.addColorStop(1,layer<3?'#65716a':ink);
      p.fillStyle=grad;p.beginPath();p.moveTo(0,H);
      for(let i=0;i<=2048;i++)p.lineTo(W*i/2048,heights[i]);
      p.lineTo(W,H);p.closePath();p.fill();
      p.fillStyle=ink;
      for(let j=0;j<270;j++){
       const k=Math.floor(rng()*2048),x=k/2048*W,y=heights[k]+3,h=H*(.007+.048*rng()**3)*(.45+.17*layer);
       for(let d=0;d<5;d++){
        const r=h*(1-d*.16)*.21;
        p.beginPath();p.moveTo(x-r,y-h*.17*d);p.lineTo(x+.015*h,y-h*(d*.17+.32));p.lineTo(x+r,y-h*(d*.17+.035));p.fill();
       }
      }
    };
    for(let i=0;i<6;i++)ridge(i);
    const mist=p.createLinearGradient(0,0,0,H);
    mist.addColorStop(0,'#00030596');mist.addColorStop(.32,'#0105085a');mist.addColorStop(.75,'#05070730');mist.addColorStop(1,'#000407cd');
    p.fillStyle=mist;p.fillRect(0,0,W,H);
    for(let i=0;i<220;i++){
      const x=rng()*W,y=rng()*H;
      p.fillStyle='rgba(255,221,156,'+(.03+.43*rng())+')';p.fillRect(x,y,rng()*1.63,rng()*2);
    }
 }
 function redraw(){
  if(!open)return;
  const s=innerWidth+'/'+innerHeight;
  if(stamp!==s){stamp=s;landscape()}
 }
 function begin(){
   if(open)return;
   open=true;cycle++;redraw();node.classList.add('passage');
   if(gn.usable)gn.bell(524,.104,.028);
   Su(false,.4);
 }
 function cancel(){cycle++;open=false;node.classList.remove('passage')}
 function finish(){
   const code=cycle;
   requestAnimationFrame(()=>{if(cycle===code)cancel()});
 }
 window.addEventListener('resize',redraw);
 return {begin,cancel,finish};
})();
