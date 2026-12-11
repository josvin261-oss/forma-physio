import {BufferAttribute} from 'three'
const bump=t=>Math.exp(-t*t)
const smooth=(a,b,t)=>{const q=Math.max(0,Math.min(1,(t-a)/(b-a)));return q*q*(3-2*q)}
// Common landmark transformation keeps joints, soft tissues and skin in register.
// Only the external surface gets the additional definition of the muscle contours.
export function shape(g,key){
 const p=g.attributes.position.array,external=key==='skin',coat=key==='muscles'||external
 for(let i=0;i<p.length;i+=3){
  const x=p[i],y=p[i+1],z=p[i+2],a=Math.abs(x),s=Math.sign(x)
  const shoulder=bump((y-1.355)/.146),thorax=bump((y-1.245)/.15),waist=bump((y-1.055)/.107)
  const limb=smooth(.133,.172,a)*smooth(.702,.85,y)*(1-smooth(1.38,1.48,y))
  const front=smooth(.012,.065,z),back=smooth(.018,.084,-z)
  const sides=smooth(.066,.134,a)*(1-limb)
  let X=a*(1+.102*shoulder+.043*thorax-.05*waist*(1-limb))+.017*limb*bump((y-1.095)/.265)
  let Z=z*(1+.043*thorax-.045*waist*(1-limb))
  if(coat){
   const strength=external?1:.36
   const cap=bump((y-1.35)/.067)*smooth(.128,.205,a)
   const arm=bump((y-1.243)/.08)*limb
   const fore=bump((y-1.035)/.068)*limb
   const leg=bump((y-.598)/.115)*smooth(.095,.155,a)
   const calves=bump((y-.317)/.087)*smooth(.104,.145,a)
   const outer=smooth(.163,.205,a+.21*(y-1.30))
   X+=strength*(.012*cap+.009*arm*(2*outer-1)+.005*fore*(2*smooth(.222,.253,a)-1)+.007*leg+.004*calves+.005*sides*thorax)
   Z+=strength*(.014*cap+.011*arm+.009*fore)*Math.tanh((z+.008)*28)
   const pec=bump((a-.077)/.068)*bump((y-(1.29+.14*a))/.06)
   const trunk=(1-smooth(.104,.151,a))
   const abs=bump((a-.035)/.036)*bump((y-1.148)/.118)
   const definition=(.0044*bump(a/.008)*bump((y-1.21)/.174)+.0048*bump((y-1.24-.14*a)/.009)*trunk+.0029*(bump((y-1.166)/.009)+bump((y-1.105)/.008)+bump((y-1.053)/.009))*abs)
   const quad=bump((y-.625)/.103)*bump((a-.09)/.064)
   Z+=strength*front*(.023*pec+.008*abs+.008*quad-definition-.003*bump((a-.082)/.011)*bump((y-1.132)/.096))
   Z-=strength*back*(.009*bump((a-.105)/.047)*shoulder+.011*bump((a-.081)/.065)*bump((y-.308)/.066)-.0035*bump(a/.012)*thorax)
  }
  p[i]=s*X;p[i+2]=Z
 }
 if(external){g.deleteAttribute('normal');g.computeVertexNormals()}
 g.setAttribute('pain',new BufferAttribute(new Uint8Array(p.length/3),1,true))
 g.computeBoundingBox();g.computeBoundingSphere()
}
