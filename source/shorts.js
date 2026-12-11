import {BufferAttribute} from 'three'
// Replace the pelvis surface with a fitted, opaque, continuous shorts mesh.
export function tailor(g){
 const {position,normal,dye}=g.attributes
 const a=position.array,b=normal.array,c=dye.array
 const pos=Array.from(a),rgb=Array.from(c),ns=Array.from(b),idx=[]
 const old=g.index.array
 for(let i=0;i<old.length;i+=3){
 const ids=old.subarray(i,i+3)
 if(ids.every(t=>a[t*3+1]>.724&&a[t*3+1]<1.016&&Math.abs(a[t*3])<.189))continue
 idx.push(...ids)
 }
 // The legs join along the inseam at the last ring of the upper section.
 const ring=[[1035,155,126,9],[1014,157,128,10],[1008,160,130,11],[980,162,130,9],[950,166,130,5],[915,174,135,0],[874,181,137,-5],[841,184,134,-6],[810,186,125,-8],[785,187,117,-11],[765,187,112,-12],[747,188,110,-12],[727,188,109,-13],[707,188,109,-13],[697,188,109,-13]]
 const N=96
 for(const sign of [-1,1]){
 const base=pos.length/3
 for(let i=0;i<ring.length;i++){
 const [y,w,d,z]=ring[i],k=Math.max(0,Math.min(1,(795-y)/58))
 for(let j=0;j<=N;j++){
 const angle=Math.PI*j/N
 const sx=Math.sin(angle),cz=Math.cos(angle)
 const X=w*Math.pow(sx,.78),Z=d*Math.sign(cz)*Math.pow(Math.abs(cz),.81)
 const dx=Math.abs(X/w-.5)*2
 const inseam=Math.max(0,1-Math.pow(dx,2.2))
 const newZ=(1-k)*Z+k*Math.sign(cz)*d*Math.pow(inseam,.41)
 pos.push(sign*(X+(1-X/w)*k*2)*.001,y*.001,(z+newZ)*.001)
 ns.push(0,0,0);rgb.push(24,80,62)
 if(i&&j){
 const q=base+i*(N+1)+j,h=q-N-1
 if(sign===1)idx.push(h-1,q-1,h,h,q-1,q)
 else idx.push(h-1,h,q-1,h,q,q-1)
 }
 }
 }
 }
 g.setAttribute('position',new BufferAttribute(new Float32Array(pos),3))
 g.setAttribute('dye',new BufferAttribute(new Uint8Array(rgb),3,true))
 g.setIndex(new BufferAttribute(new Uint16Array(idx),1))
 g.deleteAttribute('normal');g.computeVertexNormals()
 const buf=g.attributes.normal.array
 for(let j=0;j<b.length;j++)buf[j]=b[j]/127
 g.computeBoundingBox();g.computeBoundingSphere()
}
