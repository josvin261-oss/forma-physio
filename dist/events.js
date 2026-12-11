function modal(title,content){
 dialog.innerHTML='<div class="modalbar"><h2 id="dialog-title">'+title+'</h2>'+tool('close','Close','x','close')+'</div><div class="modal-body">'+content+'</div>'
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function safety(){
 modal('Help & safety','<p>Forma offers general information for adults. A doctor or physiotherapist can examine you, diagnose an injury and tailor your treatment.</p>'+
 '<div class="notice danger level3">'+ico('triangle-alert')+'<div><h3>Emergency signs</h3><p>Call your local emergency number now. Do not drive yourself.</p></div></div><ul>'+redFlags.slice(0,3).map(x=>'<li>'+x+'.</li>').join('')+'<li>Inability to bear weight after an injury.</li></ul><h3>Get urgent care today</h3><p>'+urgent+'. If you are unsure, seek urgent help. Do not try to exercise through these symptoms.</p>'+
 '<h3>Using the map</h3><p>Tap the body or use search. Left and right refer to your own body. Select a chip again to remove it. Drag to turn the model. Use the wheel or pinch to zoom. Shift-drag or move two fingers to pan. Tap skin to separate the nearby layers. Choose Structures to search, or select a structure and choose Isolate. Whole body returns to the start.</p>'+
 '<h3>How guidance works</h3><p>Guided chat uses fixed questions and local keyword matching. It can misunderstand context, including negations. Fixed rules use your answers and report keywords to suggest care. They can miss important signs and cannot clear you for exercise. Exercises are optional. '+stopLine+'</p>'+
 '<h3>Clinical references</h3><div class="references">'+evidence.map(([name,url])=>link(url,'NHS · '+name)).join('')+sources.map((url,i)=>link(url,'NHS inform · '+programs[i].name)).join('')+'</div>')
}
function privacy(){
 modal('Privacy on this device','<div class="notice">'+ico('lock-keyhole')+'<p>Forma processes assessment answers, files and pasted text in this browser. It does not send them to a report service or save them to an account.</p></div><p>Remove names and identifiers before adding a report. Refresh the page or start over to clear the assessment. Downloaded summaries stay in your downloads until you delete them.</p><p>Voice calls transcribe microphone audio on your device using an English speech model. Audio is discarded after each turn. If you explicitly choose browser voice, your browser may send microphone audio to its speech provider. Only a local system voice is used for playback. Transcribed messages appear in the same temporary chat history. External reference links open other websites. Your assessment answers are not included in their URLs.</p>'+link('assets/licenses.txt','Software & font licences')+' · '+link('assets/atlas/credits.txt','3D model credits'))
}
function guide(i){
 const p=programs[i],r=risk()
 const hide=!!r||(!(state.step===5&&state.response===responses[0])&&!!state.selected.length)
 modal(p.kind,'<p>'+caution+'</p>'+(r?alertBlock(r):'')+
 (hide?'<div class="notice">'+ico('shield-check')+'<p>Exercise instructions are paused. Review your assessment and get medical advice before trying movements.</p></div>'+action('toAssessment','Return to assessment','primary'):'<p>'+p.advice+'</p><div class="notice">'+ico('info')+'<p>Only start when cleared to exercise. Try one movement at a time for 2 or 3 easy repetitions. '+stopLine+'</p></div>'+p.moves.map(movement).join('')+'<h3>Returning to activity</h3><p>'+p.later+'</p>')+
 link(sources[i],'NHS inform · '+p.name))
}
function openReport(){
 const r=state.report
 reportFile=r?.name||''
 modal('Medical report','<p>Add a report to review its text and flag possible restrictions. Personal details can be removed before you continue.</p>'+
 '<label class="filepick" id="drop">'+ico('cloud-upload')+'<strong>Choose a file or drop it here</strong><span>PDF, DOCX, TXT, JPG, PNG or WebP · Up to 12 MB</span><input type="file" id="file" accept=".pdf,.docx,.txt,.jpeg,.jpg,.png,.webp"></label>'+
 '<div class="hint" role="status" id="readStatus">'+(r?esc(r.name):'Read on this device. Image text recognition supports English.')+'</div>'+
 '<div class="field"><label for="reportText">Review the text or paste it here</label><textarea id="reportText" maxlength="60000" rows="5" placeholder="Paste findings or instructions from your clinician…">'+esc(r?.text)+'</textarea></div><div id="clues"></div>'+
 '<div class="field"><label for="restrictions">Did your clinician limit movement or loading?</label><select id="restrictions"><option value="">Choose an answer</option><option value="no">No restrictions given</option><option value="yes">Yes or unsure</option></select></div>'+
 '<p class="hint">Check the text against the original. The reader can miss words and cannot interpret scans or clear you to exercise.</p><p class="error" id="reportErr" role="alert"></p><div class="row">'+(r?action('removeReport','Remove','secondary','trash-2'):action('close','Cancel'))+action('useReport','Use reviewed text','primary')+'</div>')
 if(r)$('#restrictions').value=r.restricted?'yes':'no'
 updateClues()
}
function updateClues(){
 const str=$('#reportText').value,clues=reportClues(str)
 $('#clues').innerHTML=!str.trim()?'':(clues.found.length?'<p class="hint"><strong>Areas mentioned</strong> · '+esc(clues.found.join(', '))+'</p>':'')+
 (clues.shown.length?'<strong>Lines to review</strong><ul>'+clues.shown.map(t=>'<li>'+esc(t.slice(0,340))+(t.length>340?'…':'')+'</li>').join('')+'</ul>':'')+
 '<div class="notice '+(clues.flag?'danger':'')+'">'+ico('info')+'<p>'+(clues.flag?'Possible restriction or injury wording found. We will pause movement suggestions for clinician review, even if the wording describes an old or excluded finding.':'Keyword checks can miss instructions. Follow your original report and ask your clinician about anything unclear.')+'</p></div>'
}
async function loadFile(file){
 if(!file)return
 const job=++reportJob
 const dead=()=>job!==reportJob||!dialog.open||!$('#readStatus')
 const progress=s=>{if(!dead())$('#readStatus').textContent=s}
 $('#reportErr').textContent='';progress('Reading on this device…');$('[data-act="useReport"]').disabled=true;$('#reportText').disabled=true
 try{
 const str=await readReport(file,progress,dead);if(dead())return
 reportFile=file.name;$('#reportText').value=str;$('#restrictions').value=''
 progress(file.name+' · Please check the extracted text.');updateClues()
 }catch(e){if(!dead()){
 progress('Could not read the file.')
 $('#reportErr').textContent=/^(Choose|No readable|This report|Cannot read|The local)/.test(e.message)?e.message:'Try a readable, unlocked document or paste the report text.'
 }}finally{if(!dead()){$('[data-act="useReport"]').disabled=false;$('#reportText').disabled=false;$('#file').value=''}}
}
function saveReport(){
 const str=$('#reportText').value.trim(),choice=$('#restrictions').value
 if(str.length<5||!choice){$('#reportErr').textContent=str.length<5?'Add a readable report or paste its text first.':'Choose whether your clinician gave you restrictions.';return}
 state.report={name:reportFile||'Pasted report',text:str,flag:reportClues(str).flag,restricted:choice==='yes'}
 dialog.close();if(chatting)chatReportChanged();drawPanel()
}
function resetAll(){
 if(circling)endCircle();state=fresh();clearConversation();viewerState();back=0;layer='skin';spread=false;resetZoom();resultsFrom=4;reportFile=''
 dialog.close();go(1)
}
function full(){
 expanded=!expanded;document.body.classList.toggle('no-scroll',expanded)
 for(const e of [$('#question'),$('header'),$('footer')])if(e)e.inert=expanded
 drawViewer();$('.expand').focus({preventScroll:true})
}
function doAction(b){
 const {act,value,num}=b.dataset
 if(extraAction(b))return
 if(act.endsWith('3d'))return handleAtlas(b)
 if(['startChat','leaveChat','sayChat','chatResult','chatBack','chatSend'].includes(act))return handleChat(b)
 switch(act){
 case 'mapHelp':modal('Using the body map','<div class="mapHelpList"><p><b>Rotate and zoom</b>Drag to rotate. Scroll or pinch to zoom. With the map focused, use the arrow keys to rotate, + or − to zoom and Home to reset.</p><p><b>Mark where it hurts</b>In the assessment, tap the skin or choose Circle pain and draw over a sore area. Choose Done marking when finished. You can also use the body-area search.</p><p><b>Look inside</b>Select an area or choose Exploded view to separate the layers. Select a structure to see its name. Left and right refer to the model’s own sides.</p></div>');break
 case 'expand':full();break
 case 'common':case 'removeArea':toggleArea(value);break
 case 'pickList':focusAreaSearch();break
 case 'dropdown':if($('#matches').hidden){$('#lookup').focus();searchArea()}else closeSearch();break
 case 'next':next();break
 case 'back':go(state.step-1);break
 case 'edit':state.response='';go(resultsFrom);break
 case 'download':saveSummary();break
 case 'done':{const i=Number(num);state.done=state.done.includes(i)?state.done.filter(n=>n!==i):[...state.done,i];b.innerHTML=ico('circle-check')+(state.done.includes(i)?'Completed':'Mark complete');b.setAttribute('aria-pressed',state.done.includes(i));break}
 case 'restart':modal('Start a new assessment?','<p>Your answers and report will be cleared from this page. Download a visit summary first if you need a copy.</p><div class="row">'+action('close','Cancel')+action('reset','Clear & start over','primary')+'</div>');break
 case 'reset':resetAll();break
 case 'safety':safety();break
 case 'privacy':privacy();break
 case 'close':dialog.close();break
 case 'report':openReport();break
 case 'removeReport':state.report=null;reportFile='';dialog.close();if(chatting){reportStamp='';tell('The report was removed. Any previous instructions from your clinician still apply.')}drawPanel();break
 case 'viewReport':modal('Reviewed report','<p class="hint">Check all wording with the original document.</p><div class="reading">'+esc(state.report.text)+'</div>');break
 case 'useReport':saveReport();break
 case 'addAtlas':state.step=1;state.response='';if(!state.selected.includes(focusArea)){state.selected=state.selected.filter(n=>n!==region(focusArea));state.selected.push(focusArea)}location.hash='assessment';break
 case 'toAssessment':dialog.close();location.hash='assessment';break
 case 'filter':library=value;$$('[data-act="filter"]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.value===library));filterCards();gentleReveal($('.cards'));break
 case 'resetFilter':library='All';libraryQ='';paint();break
 case 'guide':guide(Number(num));break
 }
}
document.addEventListener('click',e=>{
 if(!e.target.closest('.search'))closeSearch()
 const b=e.target.closest('button')
 if(b){
 const d=b.dataset
 if(d.area)return toggleArea(d.area,true)
 if(d.match)return toggleArea(d.match)
 if(d.key)return choose(b)
 if(d.act)return doAction(b)
 }
 if(e.target.id==='lookup'||e.target.closest('.select-area .searchbox')){$('#lookup').focus();searchArea()}
})
document.addEventListener('input',e=>{
 const t=e.target
 if(t.id==='pain'){hasPain=true;state.intensity=Number(t.value);$('#score').textContent=t.value;t.style.setProperty('--filled',(+t.value*10)+'%')}
 if(t.id==='lookup')searchArea()
 if(t.id==='libquery'){libraryQ=t.value;filterCards()}
 if(t.id==='notes')state.notes=t.value
 if(t.id==='reportText')updateClues()
})
document.addEventListener('change',e=>{if(e.target.id==='file')loadFile(e.target.files[0])})
for(const ev of ['dragover','drop'])dialog.addEventListener(ev,e=>{if(!$('#drop'))return;e.preventDefault();if(ev==='drop')loadFile(e.dataTransfer.files[0])})
dialog.addEventListener('close',()=>{reportJob++;dialog.innerHTML='';reportFile=''})
document.addEventListener('keydown',e=>{
 if(dialog.open)return
 if(e.key==='Escape'){if(expanded)full();closeSearch()}
 if(e.target.id==='lookup'&&['ArrowDown','ArrowUp','Enter'].includes(e.key)){
 e.preventDefault();if($('#matches').hidden)searchArea()
 const opts=$$('#matches button');if(!opts.length)return
 if(e.key==='Enter'){opts[Math.max(0,searchIndex)].click();return}
 searchIndex=Math.max(0,Math.min(opts.length-1,searchIndex+(e.key==='ArrowDown'?1:-1)))
 opts.forEach((o,i)=>o.classList.toggle('current',i===searchIndex));opts[searchIndex].scrollIntoView({block:'nearest'});e.target.setAttribute('aria-activedescendant',opts[searchIndex].id)
 }
})
document.addEventListener('focusin',e=>{if(!e.target.closest('.search'))closeSearch()})
window.addEventListener('hashchange',currentView)

currentView()


