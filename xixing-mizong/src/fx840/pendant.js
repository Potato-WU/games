// V8.4.0 Waist Bronze Bell Pendant with Heroic High-Arc Reversal Flight.
function joinBronze(parts){
 const pos=[],col=[],idx=[];
 for(const m of parts){
  m.updateMatrix();const g=m.geometry;
  const offset=pos.length/3,v=pt(),ps=g.attributes.position,cs=g.attributes.color;
  for(let i=0;i<ps.count;i++){
   v.fromBufferAttribute(ps,i).applyMatrix4(m.matrix);
   pos.push(v.x,v.y,v.z);col.push(cs.getX(i),cs.getY(i),cs.getZ(i));
  }
  for(const i of g.index.array)idx.push(offset+i);
  g.dispose();
 }
 const g=new Je();g.setAttribute('position',new yt(new Float32Array(pos),3));
 g.setAttribute('color',new yt(new Float32Array(col),3));g.setIndex(idx);g.computeVertexNormals();
 const mat=parts[0].material;for(let j=1;j<parts.length;j++)parts[j].material.dispose();
 return new ke(g,mat);
}
function necklace(){
 const bronze=[.62,.285,.063],light=[.91,.52,.16],copper=[.55,.2,.041];
 const part=(g,y,angle=0)=>{g.position.y=y;g.rotation.x=angle;return g};
 function loop(r,y,dir){
  const prof=[];for(let i=0;i<=7;i++)prof.push([1+.215*cos(i*TAU/7),.215*sin(i*TAU/7),1.21]);
  const m=part(oldBronze(r,prof,light,16),y,PI/2);
  m.rotation.order='YXZ';m.rotation.y=dir;return m;
 }
 const hook=loop(.022,0,0);
 const pin=oldBronze(.019,[[0,-2.06,.48],[.45,-2,.47],[.48,-.37,.78],[1,-.3,.88],[.76,.18,1.33],[0,.31,1]],copper,12);
 pin.rotation.z=-PI/2;pin.position.y=.018;
 const shell=oldBronze(.067,[[.04,-.76,.16],[.83,-.82,.28],[.93,-.83,.96],[1,-.74,1.36],[.97,-.62,1.1],[.89,-.59,.33],[.9,-.53,1.35],[.77,-.34,.67],[.716,.22,.88],[.742,.25,1.32],[.706,.34,1.16],[.63,.37,.41],[.56,.61,.95],[.36,.76,1.34],[.14,.8,.66],[.101,.88,1.35],[0,.9,1]],bronze,28);
 const mesh=shell.geometry,cols=mesh.attributes.color;
 for(let i=0;i<28;i++){
  const k=7*28+i;
  if(i%4===0||i%4===1)cols.setXYZ(k,.93,.47,.088);
  else cols.setXYZ(k,.16,.061,.014);
 }
 const pieces=[
  loop(.015,-.018,PI/2),
  part(oldBronze(.008,[[.74,-7,.48],[1,-6.8,.78],[1,0,.87],[.78,.3,1]],[.36,.024,.006],9),-.025),
  loop(.015,-.088,0),part(shell,-.157),
  part(oldBronze(.016,[[0,-.99,.71],[.84,-.7,.94],[1,0,1.35],[.44,.79,.95],[.34,1.6,.54]],copper,10),-.217)
 ];
 const root=new qn(),pivot=new qn(),weight=joinBronze(pieces);
 root.add(hook,pin,pivot);pivot.add(weight);root.visible=false;
 return {root,pivot,weight,hook,pin,kick:0,v:0,tilt:0,u:0};
}
function wear(stage,v,bank,slot,id,amount,order,flight){
 const piece=bank.sash[slot]??(bank.sash[slot]=necklace());
 const actor=v.actors[id],model=stage.models.get(id),pelvis=model?.rig?.pelvis?.bone;
 const b=piece.root;
 if(!b.parent)bank.root.add(b);
 if(!pelvis||!actorVisible(v,id)||!model.root.visible||stage.hideSelf8&&v.me===id){b.visible=false;return}
 const m=id==='monkey',sign=m?-1:1,side=(m?.154:.119),along=(amount>1?(order-(amount-1)/2)*.104:-.015);
 const waist=pt(sign*(side-1.75*along*along),m?.063:.195,along);(model.rig.chest?.bone||pelvis).localToWorld(waist);
 const facing=model.root.rotation.y,turn=wrap(facing-(piece.lastYaw??facing));
 const tick=min(.067,max(0,v.time-(piece.lastTime??v.time)));
 if(!b.visible||piece.owner!==id||v.time<(piece.lastTime??0)||v.time-piece.lastTime>.33){
  piece.kick=piece.tilt=piece.v=piece.u=0;piece.speed=actor.speed||0;
 }
 b.visible=true;piece.owner=id;
 const speed=min(10,actor.speed||0),amp=sat(speed/7.2);
 const phase=(v.chase.motion?.[id]?.next?.phase||v.time*2)*TAU+slot*1.2;
 if(tick>0){
  const accel=max(-8,min(8,speed-piece.speed));
  piece.v+=accel*.35;piece.u-=turn*2.5;
  const target=.068*amp+.21*amp*sin(phase)+.021*sin(v.time*3.3);
  const sideSwing=sign*(.235+.065*amp+.059*sin(phase+1.35));
  const steps=Math.ceil(tick*100),dt=tick/steps;
  for(let i=0;i<steps;i++){
   piece.v+=((target-piece.kick)*135-8*piece.v)*dt;
   piece.u+=((sideSwing-piece.tilt)*117-9*piece.u)*dt;
   piece.kick=max(-.42,min(.48,piece.kick+piece.v*dt));
   piece.tilt=sign*max(.21,min(.59,sign*(piece.tilt+piece.u*dt)));
  }
 }
 piece.lastYaw=facing;piece.lastTime=v.time;piece.speed=speed;
 piece.pin.rotation.z=-sign*PI/2;b.position.copy(waist);b.rotation.set(0,facing,0);b.scale.setScalar(m?.87:.76);
 piece.pivot.rotation.set(piece.kick,.067*cos(phase),piece.tilt||sign*.25,'ZXY');
 if(flight){
  const f=smooth(flight.u);
  b.position.lerp(flight.from,1-f);b.position.y+=.82*sin(f*PI);
  b.rotation.z=sin(PI*f)*1.85;
  b.scale.setScalar((m?.87:.76)*(1+.38*sin(PI*f)));
 }
}
