// Apply only to the V8.2.1 dual-bell VFX build. No change to game rules or the input file.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=__dirname, read=p=>fs.readFileSync(path.join(dir,p),'utf8').replaceAll('\r\n','\n');
module.exports=function cloudEntry(raw){
let html=raw.replaceAll('\r\n','\n');
if(!html.includes('const ridgeArts=')||html.includes('const cloudGate='))throw Error('请使用上版的 V8.2.1 双铃特效版');
function patch(a,b){
 const i=html.indexOf(a);
 if(i<0||html.indexOf(a,i+a.length)>=0)throw Error(a.slice(0,82));
 html=html.slice(0,i)+b+html.slice(i+a.length);
}
function range(a,b,s){
 const i=html.indexOf(a),j=html.indexOf(b,i+a.length);
 if(i<0||j<i)throw Error(a+' / '+b);
 html=html.slice(0,i)+s+html.slice(j);
}
range('curtain821(e,t){','curtain(e,t){', '');
range('let O=i?7:Math.round((w?33:57)*f);','wind(){this.clearWind()}', '}');
range('function confirm(profile){','function attachBell(actor){','const projection=new U();\n');
range('function choose(room,id,normal){','function pose(id,performer,center,floor,span,alpha,light,state){','function choose(room,id,normal){return normal}\n ');
range("prepared=_f(['girl'])", 'function reset(){','return prepared=Promise.resolve();}\n ');
range('const fly=1-S(t,.88,1.19)','return {center,floor,span,alpha};\n }\n function uniform',read('actors.js')+'\n   ');
range("if(id==='monkey'){\n     b.mirror.value", 'return {mount,prepare,play,confirm,has,acting,reset,level,frame,paint,choose,pose,uniform};',read('cloud.js')+'\n ');
patch('return {mount,prepare,play,confirm,has,acting,reset,level,frame,paint,choose,pose,uniform};','return {mount,prepare,play,has,acting,reset,level,frame,paint,choose,pose,uniform};');
patch('water:{value:0},mirror:{value:0},stepUV:{value:0}','water:{value:0},mirror:{value:0},stepUV:{value:0},veilIn:{value:0}');
patch('clock,fade,blur,focus,echo,water,mirror,stepUV;', 'clock,fade,blur,focus,echo,water,mirror,stepUV,veilIn;');
patch('gl_FragColor=vec4(rgb,clamp(c.a*fade*shine,0.,1.));',`
        if(veilIn>0. && depth<=0.){
          float k=smoothstep(.0,.86,1.-veilIn);
          float detail=uv.y-water+.025*sin(uv.x*34.+clock*1.3);
          float mist=smoothstep(-.32,.26,detail-.58*(1.-k));
          rgb=mix(vec3(.075,.204,.226)+.5*rgb, rgb, k);
          shine*=smoothstep(.0,.96,k)*mix(.68+.32*mist,1.,k);
        }
        gl_FragColor=vec4(rgb,clamp(c.a*fade*shine,0.,1.));`);
patch('uv.y=water+depth*1.29+', 'uv.y=water+depth*(1.29+veilIn*3.23)+');
patch('stageSound.uniform(M,b,O,l,Se,Le,we,B)','b.veilIn.value=0,stageSound.uniform(M,b,O,l,Se,Le,we,B)');
patch('const stageSound=(()=>{',read('gate.js')+'\nconst stageSound=(()=>{');
patch('document.body.classList.add("entryWarp"),stageSound.confirm(t),gn.confirm(t),_f()', 'gn.film=!0,gn.stop(),cloudGate.begin(),_f().catch(()=>{})');
patch('gn.transition(),this.valley.clearWind()','this.valley.clearWind()');
patch('this.elapsed>=2.5&&(this.set("transitioning")','this.elapsed>=.31&&(this.set("transitioning")');
patch('this.phase==="transitioning"&&this.elapsed>=.74','this.phase==="transitioning"&&this.elapsed>=.14');
patch('get film(){return this.locked?this.elapsed+(this.phase==="transitioning"?2.5:0):0}', 'get film(){return 0}');
patch('nt="loading",Bo(),Wr("go"),n8(),','nt="loading",Bo(),cloudGate.begin(),n8(),');
patch('Qt.reveal(),view8.enter(Wt)','Qt.reveal(),cloudGate.finish(),view8.enter(Wt)');
patch('Qt.reveal(),console.error(r)','Qt.reveal(),cloudGate.cancel(),console.error(r)');
patch('function WV(){','function WV(){cloudGate.cancel();');
patch('reveal(){K("petals").classList.add("reveal"),this.valley.partWind()}','reveal(){this.valley.clearWind()}');
patch('threshold(stage,v,bank,u);','threshold(stage,v,bank,1);');
patch('if(u>.66) dress(stage,v,bank,hidden);','if(u>=0) dress(stage,v,bank,hidden);');
patch('点选下方头像，重听入场。','点选头像，重播入场。');
patch('</head>','<style>'+read('gate.css')+'</style></head>');
new vm.Script(html.split('<script>')[1].split('</script>')[0]);
return html;
};
