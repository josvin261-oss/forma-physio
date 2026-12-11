import * as T from 'three'
import {gunzipSync} from 'fflate'
import {tailor} from './shorts.js'
import {shape} from './athlete.js'
import {circlePatch,tintPain} from './pain.js'
import {software} from './software.js'
const V=T.Vector3,clamp=T.MathUtils.clamp
const catalogs={},pending={}
const vtx='attribute float pain;varying float marked;uniform float boost;varying vec3 pos, N, tint; attribute vec3 dye; void main(){marked=pain;pos=position;N=normalMatrix*normal;tint=dye;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*boost,1.);}'
const frag='varying float marked;varying vec3 pos,N,tint;uniform vec3 low,high;uniform float skin,selected;uniform vec3 spot;void main(){if(any(lessThan(pos,low))||any(greaterThan(pos,high)))discard;vec3 n=normalize(N);vec3 c=tint;if(skin>0.5 && pos.y<1.036 && pos.y>.696 && abs(pos.x)<.19){c=vec3(.077,.321,.244);if(abs(pos.x)>.172&&pos.y<.93)c*=1.22;if(pos.y>1.011||pos.y<.711)c*=.76;}vec3 light=normalize(vec3(-.47,.73,.67));float diffuse=dot(n,light);float soft=clamp((diffuse+.48)/1.48,0.,1.);float k=.555+.51*soft+.05*n.y+.08*max(n.z,0.);vec3 bounce=vec3(.40,.49,.46)*.26*max(0.,-n.x*.4-n.y*.66+.18);vec3 edge=vec3(.125,.165,.157)*pow(1.-abs(n.z),3.)*max(0.,n.x+.24);vec3 tone=c*(k+bounce)+vec3(.112,.091,.078)*pow(max(0.,dot(n,normalize(vec3(-.31,.41,.86)))),14.)+edge;if(skin>.5&&spot.y>0.){float d=length(pos-spot);float line=1.-smoothstep(.0025,.0045,abs(d-.025));tone=mix(tone,vec3(.085,.69,.435),.42*(1.-smoothstep(0.,.065,d))+.7*line);}if(skin>.5&&marked>.01)tone=mix(tone,vec3(.87,.23,.115)*(.86+.2*diffuse),.67*marked);if(selected>.5)tone=mix(tone,vec3(.10,.75,.48)*(.8+.35*diffuse),.86);gl_FragColor=vec4(tone,1.);}'
function entry(key,label,g,kind){
 g.computeBoundingBox();g.computeBoundingSphere()
 const uniforms={spot:{value:new V(0,-3,0)},boost:{value:0},low:{value:new V(-2,-2,-2)},high:{value:new V(2,2,2)},skin:{value:key==='skin'?1:0},selected:{value:0}}
 const mat=new T.ShaderMaterial({vertexShader:vtx,fragmentShader:frag,uniforms,side:T.DoubleSide})
 const mesh=new T.Mesh(g,mat)
 mesh.name=label;mesh.userData={key,kind}
 return mesh
}
async function load(key){
 if(catalogs[key])return catalogs[key]
 if(pending[key])return pending[key]
 return pending[key]=(async()=>{
 const r=await fetch('assets/atlas/'+key+'.bin')
 if(!r.ok)throw Error(key)
 const buf=gunzipSync(new Uint8Array(await r.arrayBuffer()))
 let offset=buf.indexOf(10)+1
 const header=JSON.parse(new TextDecoder().decode(buf.subarray(0,offset-1)))
 const arr=header.map(([label,n,count,kind])=>{
 const g=new T.BufferGeometry(),p=new Float32Array(n*3),normal=new Int8Array(n*3),dye=new Uint8Array(n*3)
 const dv=new DataView(buf.buffer,buf.byteOffset+offset)
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){
 p[i*3+j]=dv.getInt16(i*12+j*2,true)*.0001
 normal[i*3+j]=dv.getInt8(i*12+6+j)
 dye[i*3+j]=dv.getUint8(i*12+9+j)
 }
 offset+=n*12
 const idx=new Uint16Array(buf.slice(offset,offset+count*2).buffer)
 offset+=count*2
 g.setAttribute('position',new T.BufferAttribute(p,3))
 g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
 g.setAttribute('dye',new T.BufferAttribute(dye,3,true))
 g.setIndex(new T.BufferAttribute(idx,1))
 return entry(key,label,g,kind)
 })
 if(key==='skin')tailor(arr[0].geometry)
 for(const mesh of arr)shape(mesh.geometry,key)

 return catalogs[key]=arr
 })().finally(()=>delete pending[key])
}
// Anatomical left is +X. Bounds in millimetres allow a small margin either side of a joint.
const bounds={
 Head:[-112,112,1503,1724], Neck:[-81,81,1415,1532], Shoulder:[86,275,1284,1458],
 'Upper arm':[145,295,1150,1332], Elbow:[163,321,1032,1187], Forearm:[186,307,927,1113],
 Wrist:[209,338,843,974], Hand:[200,355,690,886],
 Chest:[-155,155,1130,1429,-18,159], Abdomen:[-152,152,958,1174,-20,160],
 'Upper back':[-156,156,1133,1442,-160,18], 'Lower back':[-152,152,919,1174,-165,20],
 Groin:[-105,105,795,965], Hip:[4,186,798,1020], Thigh:[1,182,517,834],
 Knee:[1,169,371,555], Calf:[1,161,106,403], Shin:[1,161,106,403], Ankle:[14,153,14,151], Foot:[9,174,-1,97]
}
function forArea(area){
 const root=area.replace(/^(Left|Right) /,'').replace(/^./,c=>c.toUpperCase())
 let [a,b,l,h,f=-180,t=180]=bounds[root]||[-400,400,0,1720]
 if(area.startsWith('Right '))[a,b]=[-b,-a]
 return new T.Box3(new V(a,l,f).multiplyScalar(.001),new V(b,h,t).multiplyScalar(.001))
}
function locate({x,y,z}){
 const side=x>0?'Left ':'Right ',a=Math.abs(x)
 if(y>1.508)return 'Head'
 if(y>1.438&&a<.09)return 'Neck'
 if(y>1.305&&a>.118)return side+'shoulder'
 if(y>.685&&a>Math.min(.205,.153+Math.max(0,1.275-y)*.19))
 return side+(y>1.174?'upper arm':y>1.05?'elbow':y>.947?'forearm':y>.858?'wrist':'hand')
 if(y>.975)return z<-.019?(y>1.159?'Upper back':'Lower back'):(y>1.159?'Chest':'Abdomen')
 if(y>.81)return a<.058?(z<-.01?'Lower back':'Groin'):side+'hip'
 return side+(y>.548?'thigh':y>.374?'knee':y>.13?(z<-.027?'calf':'shin'):y>.056&&z<.041?'ankle':'foot')
}
const groupMap={joints:['joints'],skin:['skin'],muscles:['muscles','deep','skeleton'],deep:['deep'],skeleton:['skeleton'],vessels:['vessels'],nerves:['nerves'],organs:['organs']}
function regionMesh(mesh,box){
 const g=mesh.geometry
 if(!box.intersectsBox(g.boundingBox))return
 const i=g.index.array,p=g.attributes.position.array,kept=[],lo=box.min.toArray(),hi=box.max.toArray()
 outer:for(let j=0;j<i.length;j+=3){
 const a=i[j]*3,b=i[j+1]*3,c=i[j+2]*3
 for(let k=0;k<3;k++)if(Math.max(p[a+k],p[b+k],p[c+k])<lo[k]||Math.min(p[a+k],p[b+k],p[c+k])>hi[k])continue outer
 kept.push(i[j],i[j+1],i[j+2])
 }
 if(!kept.length)return
 const geo=new T.BufferGeometry()
 for(const [k,attr] of Object.entries(g.attributes))geo.setAttribute(k,attr)
 geo.setIndex(new T.BufferAttribute(new Uint16Array(kept),1))
 geo.boundingBox=g.boundingBox.clone().intersect(box)
 geo.boundingSphere=geo.boundingBox.getBoundingSphere(new T.Sphere())
 const m=new T.Mesh(geo,mesh.material)
 m.name=mesh.name;m.userData={...mesh.userData,cut:true}
 return m
}
export function createAtlas(canvas,notify){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,32),ray=new T.Raycaster()
 cam.position.z=12
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:false})
 const render=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true,premultipliedAlpha:false}):software(canvas)
 if(gl)render.setClearColor(0,0)
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 let target={yaw:0,pitch:0,scale:1,x:0,y:0,gap:0},live={...target},center=new V(0,.86,0),box=forArea('')
 let ghost=null,request=0,frame=0,last=0,dirty=true,scale=1,W=0,H=0,current=[],picked=null,alone=false,area='',split=false,mode='skin',names=[],idx=-1
 function reset(rear=false){Object.assign(target,{yaw:rear?Math.PI:0,pitch:0,scale:1,x:0,y:0});wake()}
 function size(){
 W=canvas.clientWidth;H=canvas.clientHeight
 if(!W||!H)return
 render.setPixelRatio(gl?Math.min(2,Math.max(W*H<550000?1.5:1,window.devicePixelRatio||1)):Math.min(window.devicePixelRatio||1,1.2))
 render.setSize(W,H,false)
 wake()
 }
 new ResizeObserver(size).observe(canvas)
 function wake(){dirty=true;if(!frame)frame=requestAnimationFrame(draw)}
 function draw(t){
 frame=0;if(!W||!H||!canvas.isConnected)return
 const dt=clamp(t-last,8,48);last=t
 let moving=false
 for(const k in target){
 const diff=target[k]-live[k]
 if(Math.abs(diff)<.00008||reduced)live[k]=target[k]
 else{live[k]+=diff*(1-Math.exp(-dt/(k==='gap'?108:59)));moving=true}
 }
 if(!dirty&&!moving)return
 const local=area||alone,sz=box.getSize(new V()),wide=sz.x,tall=sz.y,deep=sz.z
 const cols=split?(local?3:names.length):1,rows=split?Math.ceil(names.length/cols):1
 const cellW=(W-(local?20:0))/cols,cellH=(H-(local?16:0))/rows
 const fitW=alone?Math.max(wide,deep*.85):local?Math.max(wide,Math.min(deep*.78,wide*1.32)):.68
 scale=live.scale*Math.min((cellW-(local?13:8))/Math.max(fitW,.05),(cellH-(split?41:16))/Math.max(tall,.055))
 cam.left=-W/(2*scale);cam.right=-cam.left;cam.top=H/(2*scale);cam.bottom=-cam.top;cam.updateProjectionMatrix()
 const rot=new T.Quaternion().setFromEuler(new T.Euler(live.pitch,live.yaw,0,'XYZ'))
 const origin=center.clone().negate().applyQuaternion(rot)
 for(const m of current){
 const col=m.userData.slot%cols,row=Math.floor(m.userData.slot/cols)
 const dx=(col-(cols-1)*.5)*cellW,dy=((rows-1)*.5-row)*cellH
 m.quaternion.copy(rot);m.position.copy(origin)
 m.position.x+=(live.x+dx*live.gap)/scale;m.position.y+=(-live.y+dy*live.gap-(split?12:0))/scale
 m.material.uniforms.selected.value=m===picked?1:0
 const kind=m.userData.key
 m.material.uniforms.boost.value=kind==='nerves'&&!/Brain|Cerebellum|cord/i.test(m.name)?Math.min(.00158,.72/scale):kind==='vessels'?Math.min(.00085,.47/scale):0
 m.visible=!alone||picked===m
 }
 if(ghost){const m=current[0];ghost.visible=!alone&&!split&&!area&&!!m;if(m){ghost.quaternion.copy(m.quaternion);ghost.position.copy(m.position)}}
 dirty=false
 render.render(scene,cam)
 if(moving)wake()
 }
 function info(){return {area,mode,split,names,items:current.map((m,i)=>({id:i,label:m.name,key:m.userData.key,kind:m.userData.kind})),picked:picked?.name,id:idx,alone}}
 async function show(nextArea='',key='skin',spread=false,rear=false,keepAngle=false){
 const ticket=++request
 clearSpot()
 const slots=spread?(nextArea?['skin','muscles','deep','skeleton','vessels','nerves']:['skin','muscles','skeleton','vessels']):[key]
 notify('loading',true)
 try{
 await Promise.all([...new Set(['skin',...slots.flatMap(s=>groupMap[s])])].map(load))
 if(request!==ticket)return
 if(ghost){scene.remove(ghost);ghost.material.dispose();ghost=null}
 for(const m of current){scene.remove(m);if(m.userData.cut)m.geometry.dispose()}
 picked=null;idx=-1;alone=false;split=spread;mode=key;area=nextArea
 box=forArea(area);center=box.getCenter(new V());names=slots
 current=[]
 if(!area&&!split&&['nerves','vessels','organs','joints','skeleton','deep'].includes(key)){
 const surf=catalogs.skin[0]
 const mat=new T.ShaderMaterial({vertexShader:'varying vec3 N;void main(){N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.z*.04+.92*gl_Position.w;}',fragmentShader:'varying vec3 N;void main(){vec3 n=normalize(N);float rim=pow(1.-max(0.,n.z),2.);vec3 c=mix(vec3(.863,.925,.906),vec3(.48,.642,.605),rim)+.039*dot(n,vec3(-.7,.6,.52));gl_FragColor=vec4(c,1.);}',side:T.DoubleSide})
 ghost=new T.Mesh(surf.geometry,mat);ghost.userData.ghost=true;ghost.renderOrder=-1;scene.add(ghost)
 }
 slots.forEach((k,slot)=>{
 for(const m of (spread&&area?[k]:spread&&k==='muscles'?['muscles','deep']:groupMap[k]).flatMap(n=>catalogs[n])){
 const part=area?regionMesh(m,box):m
 if(!part)continue
 part.userData.slot=slot
 const u=part.material.uniforms
 u.low.value.copy(box.min);u.high.value.copy(box.max)
 current.push(part);scene.add(part)
 }
 })
 if(!keepAngle)reset(rear)
 else {target.scale=1;target.x=target.y=0}
 live.gap=0;target.gap=spread?1:0
 if(!keepAngle){live.yaw=target.yaw;live.pitch=target.pitch;live.scale=1;live.x=live.y=0}
 size();notify('ready',info());wake()
 if(key==='skin'&&!spread&&!area&&!(navigator.connection?.saveData))setTimeout(()=>Promise.all(['skeleton','muscles','deep','vessels','nerves'].map(load)).catch(()=>{}),650)
 }catch(err){if(ticket===request)notify('error',err)}
 }
 function clearSpot(){const u=catalogs.skin?.[0]?.material.uniforms.spot.value;if(u&&u.y>=0){u.y=-3;wake()}}
 function hit(x,y){
 clearSpot()
 const b=canvas.getBoundingClientRect()
 ray.setFromCamera(new T.Vector2((x-b.left)/W*2-1,1-(y-b.top)/H*2),cam)
 for(const result of ray.intersectObjects(alone?[picked]:current,false)){
 const p=result.object.worldToLocal(result.point.clone())
 if(!box.containsPoint(p))continue
 if(!area&&!split&&mode==='skin'){result.object.material.uniforms.spot.value.copy(p);wake()}
 return {id:current.indexOf(result.object),name:result.object.name,key:result.object.userData.key,area:area||locate(p)}
 }
 }
 function select(id){
 if(alone)isolate(false)
 idx=id;picked=current[id]||null;wake();notify('selected',info())
 }
 function isolate(on){
 if(!picked)return
 alone=on;box=on?picked.geometry.boundingBox.clone():forArea(area)
 center=box.getCenter(new V());split=on?false:names.length>1
 target.gap=split?1:0;target.scale=1;target.x=target.y=0
 wake();notify('selected',info())
 }
 function magnify(f,x=0,y=0){
 const before=target.scale
 target.scale=clamp(before*f,.53,16)
 target.x=x+(target.x-x)*target.scale/before;target.y=y+(target.y-y)*target.scale/before;wake()
 }
 function spin(x,y){target.yaw+=x;target.pitch=clamp(target.pitch+y,-1.48,1.48);wake()}
 function orient(rear){const a=rear?Math.PI:0;target.yaw=a+Math.round((target.yaw-a)/(Math.PI*2))*Math.PI*2;target.pitch=0;wake()}
 const pointers=new Map()
 let moved=false,pan=false,down=[0,0],hoverFrame=0
 const middle=()=>{const [a,b]=[...pointers.values()];return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:a}
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 const xy=[e.clientX,e.clientY]
 pointers.set(e.pointerId,xy);down=xy;moved=pointers.size>1;pan=e.button!==0||e.shiftKey
 clearSpot();notify('hover',null);canvas.classList.add('held')
 }
 canvas.onpointermove=e=>{
 if(!pointers.has(e.pointerId)){
 if(e.pointerType==='mouse'&&!hoverFrame)hoverFrame=requestAnimationFrame(()=>{hoverFrame=0;if(!pointers.size&&canvas.matches(':hover'))notify('hover',{hit:hit(e.clientX,e.clientY),x:e.clientX,y:e.clientY})})
 return
 }
 const pre=middle();pointers.set(e.pointerId,[e.clientX,e.clientY]);const cur=middle(),b=canvas.getBoundingClientRect()
 if(!moved&&Math.hypot(cur[0]-down[0],cur[1]-down[1])<4)return
 moved=true
 if(cur.length===3||pan){
 if(cur[2]&&pre[2])magnify(cur[2]/pre[2],pre[0]-b.left-W/2,pre[1]-b.top-H/2)
 target.x+=cur[0]-pre[0];target.y+=cur[1]-pre[1];wake()
 }else spin((cur[0]-pre[0])*.011,(cur[1]-pre[1])*.009)
 }
 canvas.onpointerleave=()=>{clearSpot();notify('hover',null)}
 canvas.onpointerup=canvas.onpointercancel=e=>{
 if(!pointers.has(e.pointerId))return
 pointers.delete(e.pointerId)
 if(!moved&&e.type==='pointerup'&&!pan){const result=hit(e.clientX,e.clientY);if(result)notify('tap',result)}
 if(!pointers.size)canvas.classList.remove('held')
 }
 canvas.addEventListener('wheel',e=>{e.preventDefault();const b=canvas.getBoundingClientRect();magnify(Math.exp(-clamp(e.deltaY,-140,140)*.0025),e.clientX-b.left-W/2,e.clientY-b.top-H/2)},{passive:false})
 canvas.onkeydown=e=>{
 const f={ArrowLeft:()=>spin(-.23,0),ArrowRight:()=>spin(.23,0),ArrowDown:()=>spin(0,.18),ArrowUp:()=>spin(0,-.18),Home:()=>reset(),'+':()=>magnify(1.2),'=':()=>magnify(1.2),'-':()=>magnify(1/1.2)}[e.key]
 if(f){e.preventDefault();f()}
 }
 return {patch:points=>circlePatch(!area&&!split&&mode==='skin'?current[0]:null,cam,canvas,points,locate),marks:(m,n)=>{tintPain(catalogs.skin?.[0],m,n,locate);wake()},show,info,reset,orient,magnify,isolate,select,size,spin,space:n=>{target.gap=n;wake()}}
}
window.createAtlas=createAtlas

