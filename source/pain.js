import {Vector3,Matrix4} from 'three'
// Project skin vertices into the drawn loop. A local depth buffer rejects the far surface.
export function circlePatch(mesh,cam,canvas,pts,locate){
 if(!mesh||pts.length<3)return []
 const W=canvas.clientWidth,H=canvas.clientHeight,g=mesh.geometry,pos=g.attributes.position.array,ind=g.index.array
 const xmin=Math.max(0,Math.floor(Math.min(...pts.map(p=>p[0])))-2),ymin=Math.max(0,Math.floor(Math.min(...pts.map(p=>p[1])))-2)
 const xmax=Math.min(W,Math.ceil(Math.max(...pts.map(p=>p[0])))+2),ymax=Math.min(H,Math.ceil(Math.max(...pts.map(p=>p[1])))+2)
 if(xmax-xmin<4||ymax-ymin<4)return []
 const s=2,w=Math.ceil((xmax-xmin)/s)+1,h=Math.ceil((ymax-ymin)/s)+1,depth=new Float32Array(w*h).fill(9),mask=new Uint8Array(w*h)
 for(let y=0;y<h;y++){
 const py=y*s+ymin,cuts=[]
 for(let a=0,b=pts.length-1;a<pts.length;b=a++){const p=pts[a],q=pts[b];if((p[1]>py)!==(q[1]>py))cuts.push((q[0]-p[0])*(py-p[1])/(q[1]-p[1])+p[0])}
 cuts.sort((a,b)=>a-b)
 for(let j=0;j+1<cuts.length;j+=2){const start=Math.max(0,Math.ceil((cuts[j]-xmin)/s)),end=Math.min(w-1,Math.floor((cuts[j+1]-xmin)/s));if(end>=start)mask.fill(1,y*w+start,y*w+end+1)}
 }
 const mat=new Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(mesh.matrixWorld),v=new Vector3(),q=new Float32Array(pos.length)
 for(let i=0;i<pos.length;i+=3){v.fromArray(pos,i).applyMatrix4(mat);q[i]=((v.x+1)*W/2-xmin)/s;q[i+1]=((1-v.y)*H/2-ymin)/s;q[i+2]=v.z}
 const used=new Uint8Array(pos.length/3)
 for(let i=0;i<ind.length;i+=3){
 const a=3*ind[i],b=3*ind[i+1],c=3*ind[i+2],x0=q[a],x1=q[b],x2=q[c],y0=q[a+1],y1=q[b+1],y2=q[c+1]
 const l=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),r=Math.min(w-1,Math.floor(Math.max(x0,x1,x2))),t=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),e=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)))
 const det=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);if(!det||l>r||t>e)continue
 used[a/3]=used[b/3]=used[c/3]=1
 for(let y=t;y<=e;y++)for(let x=l;x<=r;x++){const k=y*w+x;if(!mask[k])continue;const u=((y1-y2)*(x-x2)+(x2-x1)*(y-y2))/det,vv=((y2-y0)*(x-x2)+(x0-x2)*(y-y2))/det,ww=1-u-vv;if(u<0||vv<0||ww<0)continue;depth[k]=Math.min(depth[k],u*q[a+2]+vv*q[b+2]+ww*q[c+2])}
 }
 const groups={}
 for(let i=0;i<used.length;i++){
 if(!used[i])continue
 const j=i*3,x=Math.round(q[j]),y=Math.round(q[j+1]),k=y*w+x;if(x<0||x>=w||y<0||y>=h||!mask[k]||depth[k]>8||q[j+2]>depth[k]+.0007)continue
 const n=locate(v.fromArray(pos,j)),a=groups[n]||=[];a.push(i)
 }
 return Object.entries(groups).filter(([,ids])=>ids.length>2).map(([name,ids])=>({name,ids}))
}
export function tintPain(mesh,marks,names,locate){
 if(!mesh)return
 const p=mesh.geometry.attributes.position,attr=mesh.geometry.attributes.pain;if(!attr)return
 attr.array.fill(0)
 const exact=new Set()
 for(const piece of marks.flat())if(names.includes(piece.name)){exact.add(piece.name);for(const i of piece.ids)attr.array[i]=255}
 const broad=new Set(names.filter(n=>!exact.has(n)).map(n=>n.toLowerCase()))
 if(broad.size){let v=new Vector3();for(let i=0;i<p.count;i++){const n=locate(v.fromBufferAttribute(p,i)).toLowerCase();if(broad.has(n)||broad.has(n.replace(/^(left|right) /,'')))attr.array[i]=Math.max(attr.array[i],150)}}
 attr.needsUpdate=true
}
