// Build V8.4.0 playable single-HTML bundle (Sun Wukong + White Bone Spirit AAA Combat VFX & Audio)
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.join(__dirname,'dist-v82-base-v821.html');
const enhance=require('./enhance840.cjs');
const html=enhance(fs.readFileSync(base,'utf8'));
const outDir=path.join(__dirname,'dist-v840');
fs.mkdirSync(outDir,{recursive:true});
const outFile=path.join(outDir,'index.html');
fs.writeFileSync(outFile,html);
// Strict JS syntax verification of the entire inlined bundle
new vm.Script(html.split('<script>')[1].split('</script>')[0]);
console.log('V8.4.0 built OK:', outFile, Buffer.byteLength(html), 'bytes');
