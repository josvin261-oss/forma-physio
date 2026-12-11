// Detect separate spoken turns in a 16 kHz AudioContext. Do not retain silence.
class FormaVoiceInput extends AudioWorkletProcessor{
 constructor(){super();this.reset();this.live=false;this.port.onmessage=e=>{if(e.data==='finish'&&this.live&&this.started)this.finish();else{this.reset();this.live=e.data==='listen'}}}
 reset(){this.blocks=[];this.pre=[];this.started=false;this.quiet=0;this.voiced=0;this.samples=0;this.noise=.0025}
 finish(){if(!this.started||this.voiced<sampleRate*.22){this.reset();return}
  const x=new Float32Array(this.samples);let n=0;for(const p of this.blocks){x.set(p,n);n+=p.length}
  this.live=false;this.reset();this.port.postMessage({type:'audio',audio:x,rate:sampleRate},[x.buffer])
 }
 process(inputs){if(!this.live)return true;const input=inputs[0]?.[0];if(!input?.length)return true
 let sum=0;for(const x of input)sum+=x*x;const rms=Math.sqrt(sum/input.length)
 const active=rms>Math.max(.007,this.noise*2.9)
 if(!this.started&&!active)this.noise=Math.min(.018,.988*this.noise+.012*rms)
 const buf=input.slice()
 if(!this.started){this.pre.push(buf);if(this.pre.length*buf.length>sampleRate*.22)this.pre.shift();if(!active)return true
 this.started=true;this.blocks=this.pre;this.samples=this.blocks.reduce((n,x)=>n+x.length,0);this.pre=[];this.port.postMessage({type:'speaking'})}
 else {this.blocks.push(buf);this.samples+=buf.length}
 if(active){this.voiced+=buf.length;this.quiet=0}else this.quiet+=buf.length
 if(this.quiet>sampleRate*.95||this.samples>=sampleRate*24)this.finish();return true}
}
registerProcessor('forma-voice-input',FormaVoiceInput)
