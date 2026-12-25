// V8.4.0-R2 Carved Dharma-Bronze Golden Bell Ward (金钟罩).
// Rich antique bronze Fresnel silhouette, soft bottom fade, bold carved Yunlei reliefs,
// NO thin plastic wire hoops, crisp unoccluded Wukong interior, and faceted bronze shatter!
const profile=[[0,1.10],[.034,1.16],[.087,1.13],[.12,1.045],[.21,.954],[.4,.899],[.62,.864],[.7,.85],[.737,.861],[.755,.814],[.813,.76],[.88,.63],[.936,.46],[.96,.228],[.98,.20],[1,.001]];
const bellHeight=2.34;
function radius(v){
 v=sat(v);
 for(let i=1;i<profile.length;i++){
  const a=profile[i-1],b=profile[i];
  if(v<=b[0])return mix(a[1],b[1],(v-a[0])/(b[0]-a[0]));
 }
 return 0;
}
function bellPoint(p,u,v,puff=0){
 const d=radius(v)+puff;return pt(p.x+cos(u)*d,p.y+.036+bellHeight*v,p.z+sin(u)*d);
}
function makeWard(){
 const g=new Je(),xyz=[],uv=[],index=[],n=72;
 for(let j=0;j<profile.length;j++)for(let i=0;i<=n;i++){
  const [y,r]=profile[j],a=TAU*i/n;
  xyz.push(cos(a)*r,.036+y*bellHeight,sin(a)*r);uv.push(i/n,y);
  if(i&&j){const k=j*(n+1)+i;index.push(k-1,k,k-n-2,k,k-n-1,k-n-2)}
 }
 g.setAttribute('position',new yt(new Float32Array(xyz),3));g.setAttribute('uv',new yt(new Float32Array(uv),2));
 g.setIndex(index);g.computeVertexNormals();
 const uniforms={age:{value:0},flow:{value:1},dissolve:{value:0},flash:{value:0}};
 const mat=new dt({uniforms,transparent:true,depthWrite:false,side:2,toneMapped:false,
  vertexShader:`varying vec2 st;varying vec3 N,V;
  void main(){
   st=uv;vec4 mv=modelViewMatrix*vec4(position,1.);
   V=-mv.xyz;N=normalMatrix*normal;gl_Position=projectionMatrix*mv;
  }`,
  fragmentShader:`uniform float age,flow,dissolve,flash;
  varying vec2 st;varying vec3 N,V;
  float wire(float v,float width){
   float d=max(.0011,fwidth(v)*.82);return 1.-smoothstep(width-d,width+d,abs(v));
  }
  float seal(vec2 p){
   vec2 q=abs(p);float d=q.x+q.y;
   float cut=wire(d-.408,.018)+wire(d-.30,.011);
   float tooth=wire(max(q.x,q.y)-.126,.022);
   float core=wire(min(q.x,q.y),.020)*step(max(q.x,q.y),.24);
   return clamp(cut+tooth+core,0.,1.);
  }
  void main(){
   float v=st.y, u=st.x;
   float grain=sin(u*480.+sin(v*32.+age*1.4)*2.4)*.025;
   float ndotv=clamp(abs(dot(normalize(V+vec3(1e-5)),normalize(N+vec3(1e-5)))),0.,1.);
   // Strong Fresnel rim keeps Wukong crystal clear in center while sculpting glowing bronze walls
   float rim=pow(max(0.0001,1.-ndotv),2.25);
   float rimHalo=pow(max(0.0001,1.-ndotv),1.25);
   float travel=age*.024;
   float glint=pow(max(0.0001,.5+.5*cos(25.132*u+sin(v*5.+age*.9)+age*1.1)),5.);
   float light=pow(max(0.0001,.5+.5*cos(12.566*u-age*1.6+v*3.4)),2.6);
   // Subtle antique bronze cast-bevel ribs (NO harsh bright neon wire hoops!)
   float bevel=wire(v-.055,.016)*.45+wire(v-.235,.009)*.35+wire(v-.725,.012)*.40+wire(v-.945,.010)*.38;
   // Rich scrolling Yunlei / dharma-seal carved relief bands (lower skirt & upper shoulder)
   vec2 key=vec2(fract((u+travel)*22.)-.5,(v-.145)*8.4);
   float carved=seal(key)*step(abs(key.y),.50);
   vec2 collar=vec2(fract((u-travel*.75)*18.)-.5,(v-.815)*6.8);
   carved+=seal(collar)*step(abs(collar.y),.46);
   // Sculpted bronze lotus bosses & vertical pillar ribs
   vec2 stud=vec2(fract((u+.004)*10.)-.5,(v-.56)*2.4);
   float knot=wire(length(stud)-.115,.014)+wire(length(stud)-.068,.018);
   float strut=wire(fract((u+.004)*10.)-.5,.012)*step(.24,v)*step(v,.71)*.45;
   // Soft ground feathering at very bottom rim so bell never slices harshly into stone/wood!
   float groundSoft=smoothstep(0.0,0.065,v);
   float baseGlow=exp(-((v-0.05)*(v-0.05))/0.0022)*0.42;
   float amber=.18+light*.44+glint*.26+grain;
   float cut=dissolve-.18*sin(43.*v+u*62.83)-.07*cos(113.*u+4.*v);
   if(dissolve>0.0 && v<cut)discard;
   // Pattern intensity boosted by Fresnel so the bell feels thick & three-dimensional
   float relief=(carved*.62+knot*.34+strut*.28+bevel*.36)*(0.38+0.62*rimHalo);
   float alpha=clamp((.016+rim*.58+relief+baseGlow+flash*.24)*groundSoft*flow,0.,.84);
   vec3 bronzeDark=vec3(.18,.075,.018);
   vec3 bronzeGold=vec3(.94,.58,.14);
   vec3 body=mix(bronzeDark,bronzeGold,amber);
   vec3 col=body+vec3(.72,.56,.26)*(relief*.75+rim*.62+baseGlow*.55+glint*.18+flash*.68);
   gl_FragColor=vec4(min(col,vec3(1.04)),alpha);
  }`
 });
 const mesh=new ke(g,mat);mesh.renderOrder=11;mesh.frustumCulled=false;mesh.visible=false;
 return mesh;
}
function shock(bank,a,hit,now,index){
 const age=now-hit.t;if(age<0||age>.58)return;
 const f=bank.lit,angle=hit.angle,h=hit.h??.48,p=bellPoint(a,angle,h,.035);
 const power=1-ease(.15,.58,age),spread=1-(1-sat(age/.48))**3;
 f.sprite(p.x,p.y,p.z,.42+spread*.22,.42+spread*.22,age*4,gold,.82*(1-sat(age/.36)),3);
 for(let j=0;j<(bank.low?1:3);j++){
  const r=(spread-j*.105)*1.28;if(r<.02)continue;
  let last;
  for(let i=0;i<=40;i++){
   const arc=TAU*i/40,u=angle+r*cos(arc),v=h+.41*r*sin(arc),q=bellPoint(a,u,v,.028);
   if(last&&v>.018&&v<.97)f.line(last,q,.0085*(1-j*.23),j?gold:sun,power*(1-.24*j));
   last=q;
  }
 }
}
function fault(bank,a,hit,t,index,fade){
 const f=bank.lit,age=t-hit.t,reach=sat(age/.19),count=bank.low?5:9,seed=23*index;
 const ray=(u,v,x,y,i,level)=>{
  const a0=bellPoint(a,u,v,.021),a1=bellPoint(a,x,y,.021);
  f.line(a0,a1,.005*level,ivory,.88*fade);f.line(a0,a1,.013*level,gold,.46*fade);
  if(!bank.low&&i%3===0)f.sprite(a1.x,a1.y,a1.z,.076,.060,0,gold,.68*fade,3);
 };
 for(let j=0;j<count;j++){
  const dir=j*TAU/count+rng(j+seed)*.52,sz=(.58+.48*rng(8*j+seed+3))*(1+index*.18);
  let u=hit.angle,v=hit.h??.48;
  for(let i=1;i<9&&i<=reach*9;i++){
   const d=dir+1.52*(rng(i*9+j+seed)-.5),x=u+cos(d)*.142*sz,y=v+sin(d)*.055*sz;
   if(y<.025||y>.94)break;
   ray(u,v,x,y,i,1.09-i*.083);
   if(i===3||i===5){
    const d2=d+(j%2?1.19:-1.19);
    ray(x,y,x+.14*cos(d2),y+.057*sin(d2),4,.49);
   }
   u=x;v=y;
  }
 }
}
function scatter(bank,p,age,dir){
 const u=sat(age/.84),fade=1-ease(.24,1,u);
 const f=bank.lit,high=!bank.low&&!bank.calm;
 if(fade<=0)return;
 bank.veil.arc(p,.95+2.5*easeOutExpo(u),.14,dir-1.45,2.9,.14*fade,ink,.48*fade,0,.12);
 f.arc(p,.9+2.5*easeOutExpo(u),.16,dir-1.45,2.9,.075*fade,sun,.72*fade,0,.12);
 f.sprite(p.x,p.y+1.0,p.z,1.15*(1-ease(0,.35,u)),1.15*(1-ease(0,.35,u)),age*3,gold,(bank.calm?.25:.76)*(1-ease(0,.32,u)),3);
 for(let i=0;i<(high?72:26);i++){
  const a=i*2.39996+.33,b=rng(i+3),j=rng(i*4+16),spin=a+u*(2+11*b);
  const h=.13+b*1.91,force=(.52+max(0,cos(a-dir))*.65)*(bank.calm?.54:1);
  const r=radius(h/bellHeight)+u*(3.5+2.1*j)*force*(1-u*.32);
  const x=p.x+cos(a)*r,z=p.z+sin(a)*r,y=p.y+h+u*(.35+2.6*rng(31+i))-3.65*u*u;
  if(y<p.y+.035)continue;
  const size=(.056+j**3*.22)*(1-u*.41);
  const p1=pt(x,y,z),p2=pt(x+size*cos(spin),y+size*sin(spin),z+size*cos(a)),
   p3=pt(x+size*cos(spin+1.8),y+size*.72*sin(spin+1.8),z-size*.51);
  bank.veil.strip(p1,p2,p3,p1,[.74,.44,.14],.86*fade,.48*fade);
  f.line(p1,p2,.008,sun,fade);
  if(i%4===0){
   f.line(p2,p3,.005,ivory,fade*.84);f.sprite(x,y,z,.075,.068,spin,gold,.68*fade,3);
  }
 }
}
function drawWard(stage,v,bank,w){
 const mesh=bank.ward||(bank.ward=makeWard());if(!mesh.parent)bank.root.add(mesh);
 mesh.visible=false;
 if(!w||!actorVisible(v,'monkey')||stage.hideSelf8&&v.me==='monkey')return;
 const t=v.time,end=w.end,age=t-w.start,spent=w.broken!==undefined;
 if(age<0||t>end+.86)return;
 const a=spent?w.pos:v.actors.monkey,relative=t-end;
 const collapse=spent?ease(.08,.34,relative):ease(-.04,.34,relative);
 const fade=1-collapse;
 if(fade>.002){
  const pop=easeOutBack(sat(age/.16));
  const scale=(.80+.20*pop)*(1-(spent?.07:.81)*collapse);
  mesh.position.set(a.x,a.y,a.z);mesh.scale.set(scale,scale,scale);mesh.visible=true;
  const un=mesh.material.uniforms;un.age.value=age;un.flow.value=(.24+.76*ease(0,.10,age))*fade;
  un.dissolve.value=spent?collapse*1.28:0;un.flash.value=spent?pulse(0,.10,.28,relative):pulse(0,.08,.26,age)*.5;
  // Subtle rotating calligraphic bronze dust motes rising inside the rim (NO concentric rings!)
  for(let i=0;i<(bank.low?8:20);i++){
   const y=fract(i*.618+age*.36),b=bellPoint(a,i*2.4+age*.42,y,.02);
   bank.lit.sprite(b.x,b.y,b.z,.016,.048,0,sun,sin(PI*y)*.76*fade,3);
  }
 }
 for(const [i,hit] of w.hits.entries()){
  if(t<hit.t)continue;
  if(fade>0)fault(bank,a,hit,t,i,fade);
  shock(bank,a,hit,t,i);
 }
 if(spent&&relative>=.14)scatter(bank,a,relative-.14,w.hits.at(-1)?.angle||0);
}
