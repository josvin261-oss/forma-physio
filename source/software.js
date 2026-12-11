// Orthographic, depth-buffered renderer for browsers without a WebGL2 context.
// The same meshes, transformations, section bounds and ray picking are used.
export function software(canvas){
 const c=canvas.getContext('2d'),W=()=>canvas.width,H=()=>canvas.height
 let pixels,z,ratio=1,verts=new Float32Array(0)
 return {setPixelRatio(n){ratio=n},setSize(w,h){
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
 pixels=c.createImageData(W(),H());z=new Float32Array(W()*H())
 },render(scene,cam){
 const width=W(),height=H(),scale=width/(cam.right*2),data=pixels.data
 data.fill(0);z.fill(-1000);scene.updateMatrixWorld();cam.updateMatrixWorld()
 for(const obj of scene.children){
 if(!obj.visible)continue
 const g=obj.geometry,p=g.attributes.position.array,n=g.attributes.normal.array,color=g.attributes.dye.array,ind=g.index.array
 const ghost=obj.userData.ghost,mat=obj.matrixWorld.elements,uniform=ghost?{low:{},high:{},skin:{value:0},selected:{value:0}}:obj.material.uniforms,lo=uniform.low.value,hi=uniform.high.value,skin=uniform.skin.value,sel=uniform.selected.value
 if(verts.length<p.length*2)verts=new Float32Array(p.length*2)
 for(let j=0;j<p.length;j+=3){
 const x=p[j],y=p[j+1],a=p[j+2],k=j*2
 verts[k]=(x*mat[0]+y*mat[4]+a*mat[8]+mat[12])*scale+width/2
 verts[k+1]=height/2-(x*mat[1]+y*mat[5]+a*mat[9]+mat[13])*scale
 verts[k+2]=x*mat[2]+y*mat[6]+a*mat[10]
 const div=n instanceof Int8Array?127:1,nx=n[j]/div,ny=n[j+1]/div,nz=n[j+2]/div
 const l=(nx*mat[0]+ny*mat[4]+nz*mat[8])*(-.21)+(nx*mat[1]+ny*mat[5]+nz*mat[9])*.28+(nx*mat[2]+ny*mat[6]+nz*mat[10])*.30+.745
 if(ghost){verts[k+2]-=5;verts[k+3]=193+l*29;verts[k+4]=212+l*23;verts[k+5]=205+l*25;continue}
 const pain=g.attributes.pain?.array[j/3]||0
 const shorts=skin&&y<1.036&&y>.696&&Math.abs(x)<.19
 verts[k+3]=(sel?35:shorts?23:color[j])*l
 verts[k+4]=(sel?225:shorts?87:color[j+1])*l
 verts[k+5]=(sel?143:shorts?66:color[j+2])*l
 if(pain&&skin){const t=pain*.00265;for(let h=0;h<3;h++)verts[k+3+h]=verts[k+3+h]*(1-t)+[223,60,34][h]*l*t}
 }
 const clipped=obj.userData.cut
 for(let i=0;i<ind.length;i+=3){
 const a=ind[i]*6,b=ind[i+1]*6,d=ind[i+2]*6,x=verts[a],y=verts[a+1],x1=verts[b],y1=verts[b+1],x2=verts[d],y2=verts[d+1]
 const left=Math.max(0,Math.ceil(Math.min(x,x1,x2))),right=Math.min(width-1,Math.max(x,x1,x2)|0),top=Math.max(0,Math.ceil(Math.min(y,y1,y2))),bottom=Math.min(height-1,Math.max(y,y1,y2)|0)
 if(right<left||bottom<top)continue
 const det=(y1-y2)*(x-x2)+(x2-x1)*(y-y2)
 if(!det)continue
 const ax=(y1-y2)/det,ay=(x2-x1)/det,bx=(y2-y)/det,by=(x-x2)/det
 for(let row=top;row<=bottom;row++)for(let col=left;col<=right;col++){
 const u=ax*(col-x2)+ay*(row-y2),v=bx*(col-x2)+by*(row-y2),w=1-u-v
 if(u<0||v<0||w<0)continue
 const at=row*width+col,depth=u*verts[a+2]+v*verts[b+2]+w*verts[d+2]
 if(depth<z[at])continue
 if(clipped){
 const xx=u*p[a/2]+v*p[b/2]+w*p[d/2],yy=u*p[a/2+1]+v*p[b/2+1]+w*p[d/2+1],zz=u*p[a/2+2]+v*p[b/2+2]+w*p[d/2+2]
 if(xx<lo.x||xx>hi.x||yy<lo.y||yy>hi.y||zz<lo.z||zz>hi.z)continue
 }
 z[at]=depth
 for(let k=0;k<3;k++)data[at*4+k]=u*verts[a+k+3]+v*verts[b+k+3]+w*verts[d+k+3]
 data[at*4+3]=255
 }
 }
 }
 c.putImageData(pixels,0,0)
 }}
}
