const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),zlib=require('node:zlib')
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist'),read=p=>fs.readFileSync(p,'utf8')
test('documentation links and screenshots resolve in this checkout',()=>{
 for(const name of ['README.md','docs/DEVELOPMENT.md']){
  const file=path.join(root,name),body=read(file)
  for(const m of body.matchAll(/\]\(([^)]+)\)/g)){
   const dest=m[1];if(/^[a-z]+:|^#/i.test(dest))continue
   const target=path.resolve(path.dirname(file),dest.split('#')[0]);assert(fs.existsSync(target),name+' links to missing '+dest)
  }
 }
 for(const name of ['cover','assessment','anatomy','library','movement','voice','chat','mobile']){
  const b=fs.readFileSync(path.join(root,'docs/images',name+'.webp'));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP')
 }
})
test('script and style entry points are present and classic scripts parse',()=>{
 const html=read(path.join(dist,'index.html')),scripts=Array.from(html.matchAll(/<script[^>]+src="([^"]+)"/g),m=>m[1]);assert(scripts.length>10)
 for(const name of scripts)new vm.Script(read(path.join(dist,name)),{filename:name})
 for(const m of html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g))assert(fs.statSync(path.join(dist,m[1])).size>0)
})
test('all anatomy files decompress and contain a nonempty mesh catalog',()=>{
 for(const name of ['skin','muscles','deep','skeleton','joints','vessels','nerves','organs']){
  const data=zlib.gunzipSync(fs.readFileSync(path.join(dist,'assets/atlas',name+'.bin'))),nl=data.indexOf(10);assert(nl>0 && nl<data.length-1,name)
  const meshes=JSON.parse(data.subarray(0,nl).toString());assert(Array.isArray(meshes)&&meshes.length>0,name)
  for(const mesh of meshes){assert.equal(typeof mesh[0],'string');assert(mesh[1]>0,name)}
 }
})

test('changing region or editing selected areas releases the pain drawing overlay',()=>{
 const overlay={active:false,remove(){this.active=false}}
 const document={querySelector(s){return s==='#drawPain'&&overlay.active?overlay:s==='#live'?{}:null},querySelectorAll(){return []},addEventListener(){}}
 const context=vm.createContext({document,atlas:{},areas:{Knee:[1,0,'knee']},icons:{}})
 for(const name of ['core.js','map.js','care.js'])vm.runInContext(read(path.join(dist,name)),context)
 const run=code=>vm.runInContext(code,context)
 overlay.active=true;run("circling=true;viewerState('Left knee','skin',true)")
 assert.equal(overlay.active,false);assert.equal(run('circling'),false)
 overlay.active=true;run("circling=true;state.selected=['Left knee'];toggleArea('Left knee')")
 assert.equal(overlay.active,false);assert.equal(run('state.selected.length'),0)
})
