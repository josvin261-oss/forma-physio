// All scripts, model weights and inference stay on this origin. PCM is never uploaded.
import {env,pipeline} from './transformers.min.mjs'
const base=new URL('./',import.meta.url).href,ntfetch=self.fetch.bind(self)
const decoder=base+'whisper/onnx/decoder_model_merged_quantized.onnx'
self.fetch=async(input,init)=>{
 const url=new URL(typeof input==='string'||input instanceof URL?input:input.url,self.location.href)
 if(url.origin!==self.location.origin)throw Error('External requests disabled')
 if(url.href!==decoder)return ntfetch(input,init)
 const parts=await Promise.all(['.1','.2'].map(async tail=>{const r=await ntfetch(decoder+tail);if(!r.ok)throw Error('Missing speech model');return r.arrayBuffer()}))
 const blob=new Blob(parts,{type:'application/octet-stream'})
 return new Response(blob,{headers:{'Content-Type':blob.type,'Content-Length':String(blob.size)}})
}
env.allowLocalModels=true;env.allowRemoteModels=false;env.localModelPath=base;env.useBrowserCache=false
env.backends.onnx.wasm.wasmPaths=base;env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.proxy=false
let ready
self.onmessage=async({data})=>{
 try{
  ready??=pipeline('automatic-speech-recognition','whisper',{local_files_only:true,quantized:true, progress_callback:e=>{if(e.status==='initiate')self.postMessage({type:'loading',file:e.file});if(e.status==='progress'&&e.total>1000000&&Math.floor(e.progress/10)!==self.lastPct){self.lastPct=Math.floor(e.progress/10);self.postMessage({type:'progress',percent:Math.min(100,e.progress)})}}})
  const pipe=await ready
  if(data.type==='init'){self.postMessage({type:'ready'});return}
  if(data.type!=='audio')return
  const res=await pipe(data.audio,{max_new_tokens:96,do_sample:false,return_timestamps:false})
  self.postMessage({type:'text',turn:data.turn,text:String(res.text||'').trim()})
 }catch{ready=null;self.postMessage({type:'error',message:'The private speech engine could not finish. You can retry or type your reply.'})}
}
