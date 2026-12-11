// Call Forma uses local Whisper transcription, device speech and the same assessment as text chat.
(()=>{
'use strict'
const $v=id=>document.getElementById(id),getDialog=()=>$v('voiceDialog')
let call=null,trigger=null
const label=x=>String(x||'').replace(/\s+/g,' ').trim()
const name=x=>label(x).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const reviewPhases=new Set(['area','safety','pain','age','history','review','permission','check','after','second'])
const latest=()=>chatLog.filter(m=>!m.user).at(-1)?.text||chatStart
const safe=()=>phase==='safety'?'Emergency signs: '+[...redFlags.slice(0,3),redFlags[4]].join('. ')+'. Urgent signs: '+urgent+'.':''
const text=(id,t)=>{const e=$v(id);if(e)e.textContent=t}
function stateOf(s,status,detail){if(s!==call)return;s.state=status;text('voiceState',status);text('voiceHint',detail||'');getDialog().dataset.state=status.split(' ')[0].toLowerCase();const active=s.started&&!s.muted&&!s.problem;$v('voiceMute').hidden=!s.started;$v('voiceMute').textContent=s.muted?'Unmute microphone':'Mute microphone';$v('voiceMute').setAttribute('aria-pressed',String(s.muted));$v('voiceFinish').hidden=!active||status!=='Listening';$v('voiceRepeat').hidden=!s.started}
function drawChoices(){
 const q=$v('voiceChoices');q.replaceChildren()
 for(const choice of quick){const b=document.createElement('button');b.type='button';b.textContent=choice;b.className='vChoice';if(['quality','history'].includes(phase))b.setAttribute('aria-pressed',String(!!state[phase]?.includes(choice)));b.addEventListener('click',()=>submit(choice,true));q.append(b)}
 text('voicePrompt',latest());text('voiceFlags',safe());$v('voiceFlags').hidden=!safe()
}
function stopAudio(s){s.chan++;if(s.rec){const r=s.rec;s.rec=null;r.onresult=r.onend=r.onerror=null;try{r.abort()}catch{}}if(s.timer)clearTimeout(s.timer);s.timer=null;s.tts=null;window.speechSynthesis?.cancel();s.node?.port.postMessage('pause');s.stream?.getAudioTracks().forEach(t=>t.enabled=false)}
function dispose(s){if(!s)return;stopAudio(s);s.worker?.terminate();s.worker=null;s.stream?.getTracks().forEach(t=>t.stop());s.stream=null;s.node?.disconnect();s.source?.disconnect();s.gain?.disconnect();s.ctx?.close().catch(()=>{});s.ctx=null;s.node=null;s.ready=false}
function end(){if(!call)return;const s=call;call=null;dispose(s);const d=getDialog();if(d.open)d.close();d.replaceChildren();if(trigger?.isConnected)trigger.focus({preventScroll:true});trigger=null}
function open(button){
 if(call)return
 trigger=button
 if(!chatting){if(view==='assessment'&&state.step===5){extraAction({dataset:{act:'askPlan'}})}else startConversation()}
 const s=call={chan:0,turn:0,ready:false,muted:false,started:false,problem:false}
 const d=getDialog();d.innerHTML='<div class="vTop"><span class="vBrand"><span class="vDot"></span> Forma voice</span><button class="vClose" id="vClose" type="button" aria-label="Close voice call">×</button></div><h2 id="vTitle">Call Forma</h2><p class="vSub">Talk through what hurts, one question at a time.</p><div class="vStatus"><div class="vOrb" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div><strong id="voiceState" role="status"></strong><small id="voiceHint"></small></div></div><div class="vSetup" id="vSetup"><p><b>Private English speech recognition.</b> The first call downloads about 55 MB of speech tools. Audio is processed on this device and discarded after transcription. Replies use an available local voice or captions.</p><p>Forma is a guided assessment. It cannot call emergency services or diagnose an injury.</p><label><input id="vAuto" type="checkbox" checked> Send routine spoken replies automatically</label><button id="vStart" class="primary full" type="button">Start voice call</button></div><section id="vConversation" hidden><div class="vCaption"><span>FORMA</span><p id="voicePrompt"></p><p id="voiceFlags" hidden></p></div><div id="voiceChoices" aria-label="Suggested answers"></div><label class="vLabel" for="voiceReply">Your reply</label><div class="vCompose"><textarea id="voiceReply" rows="2" maxlength="3000" placeholder="Speak when listening, or type here."></textarea><button type="button" id="voiceSend">Send reply</button></div><p id="vReview" class="vReview" role="status"></p><div class="vControls"><button id="voiceMute" type="button" hidden>Mute microphone</button><button id="voiceFinish" type="button" hidden>Finish speaking</button><button id="voiceRepeat" type="button" hidden>Repeat question</button><button id="vRetry" type="button" hidden>Retry microphone</button><button id="vEnd" type="button" class="vEnd">End call</button></div></section>'
 if(window.SpeechRecognition||window.webkitSpeechRecognition){
 const box=document.createElement('div');box.className='vFast';const btn=document.createElement('button');btn.type='button';btn.className='secondary full';btn.textContent='Use browser voice instead';btn.onclick=()=>fastCall(s);const info=document.createElement('small');info.textContent='Starts without the model download. Your browser may send microphone audio to its speech provider. Choose this only if you agree.';box.append(info,btn);$v('vSetup').append(box)}
 d.showModal();stateOf(s,'Ready to call','Microphone is off.');$v('vClose').onclick=end;$v('vEnd').onclick=end;$v('vStart').onclick=()=>start(s);$v('vRetry').onclick=()=>start(s);$v('voiceSend').onclick=()=>submit($v('voiceReply').value,false);$v('voiceReply').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();submit($v('voiceReply').value,false)}}
 $v('voiceReply').oninput=()=>{if(s.state==='Listening'&&$v('voiceReply').value.trim()){stopAudio(s);stateOf(s,'Review reply','Edit your words, then send.')}};$v('voiceRepeat').onclick=()=>speak(s);$v('voiceFinish').onclick=()=>{if(s.rec){try{s.rec.stop()}catch{}}else s.node?.port.postMessage('finish')}
 $v('voiceMute').onclick=()=>{s.muted=!s.muted;s.turn++;stopAudio(s);if(s.muted)stateOf(s,'Muted','Type or choose an answer while muted.');else if(s.ready&&!$v('voiceReply').value.trim())listen(s);else if(s.ready)stateOf(s,'Review reply','Send your reply to continue.');else stateOf(s,'Preparing','Loading private speech tools…')}
 d.oncancel=e=>{e.preventDefault();end()};d.onclose=()=>{if(call===s)end()}
}
function failure(s,message){if(call!==s)return;dispose(s);s.problem=true;s.started=false;stateOf(s,'Microphone off',message);$v('vRetry').hidden=false}
async function start(s){
 if(call!==s)return;dispose(s);s.native=false;s.problem=false;s.muted=false;s.started=true;s.auto=$v('vAuto').checked;$v('vSetup').hidden=true;$v('vConversation').hidden=false;$v('vRetry').hidden=true;drawChoices();stateOf(s,'Preparing','Allow access to your microphone.');if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.Worker||!window.AudioContext){failure(s,'This browser cannot start private voice. Open the site directly in a current browser, or type below.');return}
 try{
 const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false})
 if(call!==s){stream.getTracks().forEach(t=>t.stop());return}
 s.stream=stream;stream.getAudioTracks().forEach(t=>t.enabled=false);s.ctx=new AudioContext();await s.ctx.resume();if(call!==s)return
 const ctx=s.ctx;await ctx.audioWorklet.addModule('assets/voice/capture.worklet.js');if(call!==s)return
 s.source=ctx.createMediaStreamSource(stream);s.node=new AudioWorkletNode(ctx,'forma-voice-input');s.gain=ctx.createGain();s.gain.gain.value=0;s.source.connect(s.node).connect(s.gain).connect(ctx.destination)
 s.worker=new Worker('assets/voice/listen.worker.mjs',{type:'module'});stateOf(s,'Preparing','Loading the on-device Whisper speech model…')
 s.worker.onerror=()=>failure(s,'The speech model could not load. Retry on a supported device, or type below.')
 s.worker.onmessage=({data})=>{if(call!==s)return;if(data.type==='loading'&&!s.ready&&!s.muted){const file=String(data.file||'');text('voiceHint',file.includes('onnx')?'Downloading speech model weights. The first call may take a few minutes. You can type while it loads.':'Preparing the on-device speech engine…');return}if(data.type==='progress'&&!s.ready&&!s.muted){text('voiceHint','Loading speech files · '+Math.round(data.percent)+'% of the current file');return}if(data.type==='ready'){s.ready=true;if(s.muted)stateOf(s,'Muted','Unmute to speak.');else speak(s)}
 else if(data.type==='text'){if(data.turn!==s.turn||s.muted)return;receive(s,data.text)}
 else if(data.type==='error')failure(s,data.message)}
 s.node.port.onmessage=({data})=>{if(call!==s||s.muted||s.state!=='Listening')return
 if(data.type==='speaking'){text('voiceHint','Hearing you. Pause briefly when you finish.');return}
 if(data.type!=='audio')return;stopAudio(s);stateOf(s,'Transcribing','Converting your words to text on this device…');s.pendingTurn=s.turn
 const pcm=resample(data.audio,data.rate);s.worker.postMessage({type:'audio',audio:pcm,turn:s.turn},[pcm.buffer])}
 s.worker.postMessage({type:'init'})
 }catch(e){if(call===s)failure(s,e.name==='NotAllowedError'?'Microphone permission was declined. You can type here or allow it in your browser.':'No usable microphone or speech engine was found. Type here or retry.')}
}
function resample(x,rate){
 if(rate===16000)return x
 const r=rate/16000,y=new Float32Array(Math.floor(x.length/r))
 for(let i=0;i<y.length;i++){const a=i*r,b=Math.min((i+1)*r,x.length);let sum=0;for(let j=Math.floor(a);j<Math.ceil(b);j++)sum+=(x[j]||0)*Math.max(0,Math.min(b,j+1)-Math.max(a,j));y[i]=sum/(b-a)}
 return y
}
function fastCall(s){if(call!==s)return;dispose(s);s.native=true;s.ready=true;s.problem=false;s.muted=false;s.started=true;s.auto=$v('vAuto').checked;$v('vSetup').hidden=true;$v('vConversation').hidden=false;$v('vRetry').hidden=true;drawChoices();speak(s)}
function nativeListen(s){const Constructor=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Constructor)return failure(s,'Browser voice is unavailable. Retry the private microphone or type here.');const rec=new Constructor();s.rec=rec;rec.lang='en-US';rec.continuous=false;rec.interimResults=false
 rec.onstart=()=>{if(s===call&&s.rec===rec)text('voiceHint','Browser speech recognition is on. Speak, then pause.')}
 rec.onresult=e=>{if(s!==call||s.rec!==rec||s.muted)return;const words=Array.from(e.results).filter(r=>r.isFinal).map(r=>r[0]?.transcript||'').join(' ');if(!words.trim())return;stopAudio(s);receive(s,words)}
 rec.onerror=e=>{if(s!==call||s.rec!==rec)return;s.rec=null;rec.onend=null;if(e.error==='no-speech'){s.muted=true;stateOf(s,'Muted','No speech detected. Unmute to try again.');return}failure(s,'Browser speech is unavailable or permission was denied. Retry microphone to use the private on-device model, or type below.')}
 rec.onend=()=>{if(s===call&&s.rec===rec){s.rec=null;s.muted=true;stateOf(s,'Muted','Unmute to speak again, or type a reply.')}}
 try{rec.start()}catch{failure(s,'This browser could not start recognition. Retry to use the private model, or type.')}
}
function listen(s){if(call!==s||s.muted||!s.ready||s.problem)return;if($v('voiceReply').value.trim()){stateOf(s,'Review reply','Send the text below to continue.');return}
 s.stream?.getAudioTracks().forEach(t=>t.enabled=true);s.node?.port.postMessage('listen');stateOf(s,'Listening','Speak, then pause. Say “repeat the question” or “end call” at any time while listening.');if(s.native)nativeListen(s)}
function speak(s,override){
 if(call!==s||!s.ready||s.problem)return
 stopAudio(s);if(s.muted){stateOf(s,'Muted','Type a reply, or unmute to talk.');return}
 const msg=label(override||[latest(),safe()].filter(Boolean).join(' ')),synth=window.speechSynthesis
 const voices=synth?.getVoices?.()||[],voice=voices.find(v=>v.localService&&/^en[-_]/i.test(v.lang))||voices.find(v=>v.localService&&/^en/i.test(v.lang))
 if(!voice||!window.SpeechSynthesisUtterance){listen(s);text('voiceHint','Read the caption, then speak. No local English playback voice is available.');return}
 const token=s.chan,utter=new SpeechSynthesisUtterance(msg);s.tts=utter;utter.voice=voice;utter.lang=voice.lang;utter.rate=1
 let completed=false;const next=()=>{if(completed||call!==s||token!==s.chan)return;completed=true;if(s.timer)clearTimeout(s.timer);s.timer=null;listen(s)}
 utter.onend=next;utter.onerror=next;stateOf(s,'Forma speaking','Microphone paused during playback.');synth.speak(utter)
 s.timer=setTimeout(()=>{if(call===s&&s.chan===token){synth.cancel();next()}},Math.max(10000,msg.length*150))}
function receive(s,t){
 if(call!==s)return
 const raw=label(t),cmd=name(raw);if(/^(?:please )?(?:end (?:the )?call|hang up|goodbye forma)$/.test(cmd)){end();return}if(/^(?:please )?(?:repeat(?: the question| that)?|say that again)$/.test(cmd)){speak(s);return}if(/^(?:mute|mute my microphone)$/.test(cmd)){s.muted=true;stopAudio(s);stateOf(s,'Muted','Unmute to speak again.');return}if(!raw||/^(?:\[.*?\]|\(.*?\)|[.\s]+)$/.test(raw)){listen(s);text('voiceHint','No clear words detected. Try again or type your reply.');return}
 if($v('voiceReply').value.trim()){stateOf(s,'Review reply','Your typed reply was kept. Send it to continue.');return}
 $v('voiceReply').value=raw
 const danger=symptomRisk(raw)
 if(!s.auto||reviewPhases.has(phase)||danger||$v('voiceReply')===document.activeElement){stateOf(s,'Review reply','Check the transcript, then choose Send reply.');text('vReview',danger?.level>=2?'If you may have an emergency, contact local emergency services now. Do not wait for this call.':'Check names, numbers, side and words such as “no” before sending.');return}
 submit(raw,false)
}
function submit(t,exact){
 const s=call;if(!s||!label(t))return
 stopAudio(s);s.turn++;let a=label(t);const exactChoice=quick.find(x=>name(x)===name(a))
 if(exactChoice)a=exactChoice
 if(phase==='pain'&&!exactChoice){const n=['zero','one','two','three','four','five','six','seven','eight','nine','ten'].indexOf(name(a));if(n>=0)a=String(n)}
 $v('voiceReply').value='';text('vReview','');const before=chatLog.length
 sendChat(a,!!exact||!!exactChoice);if(!chatting){end();return}
 drawPanel();drawChoices()
 if(s.problem||!s.ready)return
 const said=chatLog.slice(before).filter(m=>!m.user).map(m=>m.text).join(' ');speak(s,said?[said,safe()].filter(Boolean).join(' '):'Selection updated. Choose another answer or confirm your selection.')
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-voice]');if(b)open(b)})
window.addEventListener('pagehide',end);window.addEventListener('hashchange',end);document.addEventListener('visibilitychange',()=>{if(document.hidden)end()})
window.speechSynthesis?.getVoices?.()
})()
