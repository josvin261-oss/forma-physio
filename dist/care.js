let circling=false,baseline=[],pathPoints=[],pathID=null
function syncPain(){engine?.marks?.(state.circles||[],state.selected)}
function circleControls(){
 return '<div class="circleTools">'+action('circleMode',circling?'Done marking':(state.circles.length?'Circle pain · '+state.circles.length:'Circle pain'),circling?'on':'','circle-dot','aria-pressed="'+circling+'"')+(circling&&state.circles.length?tool('undoLoop','Undo last circle','rotate-ccw'):'')+'</div>'
}
function endCircle(){circling=false;pathID=null;$('#drawPain')?.stopObserving?.();$('#drawPain')?.remove();$('.loopHint')?.remove();$('.atlas-viewer')?.classList.remove('drawing');mapTools()}
function beginCircle(){
 if(circling){endCircle();return}
 if(!engine||!model||loading)return
 circling=true;baseline=state.selected.filter(n=>!state.circles.some(loop=>loop.some(p=>p.name===n)))
 const canvas=$('#body3d'),v=$('.atlas-viewer')
 const ov=document.createElementNS('http://www.w3.org/2000/svg','svg')
 ov.id='drawPain';ov.setAttribute('aria-label','Draw a closed loop around every painful spot. Finish one loop at a time.');v.append(ov);v.classList.add('drawing')
 const align=()=>{ov.style.cssText='position:absolute;z-index:2;touch-action:none;cursor:crosshair;left:'+canvas.offsetLeft+'px;top:'+canvas.offsetTop+'px;width:'+canvas.clientWidth+'px;height:'+canvas.clientHeight+'px';ov.setAttribute('viewBox','0 0 '+canvas.clientWidth+' '+canvas.clientHeight)}
 align();const ro=new ResizeObserver(()=>{if(ov.isConnected)align();else ro.disconnect()});ro.observe(canvas);ov.stopObserving=()=>ro.disconnect()
 const point=e=>{const b=ov.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
 const preview=()=>{ov.innerHTML='<path d="M'+pathPoints.map(p=>p.join(' ')).join(' L')+' Z" fill="#ed643133" stroke="#bc3e24" stroke-width="2.5" stroke-dasharray="5 3"/>'}
 ov.onpointerdown=e=>{if(pathID!==null)return;pathID=e.pointerId;ov.setPointerCapture(pathID);pathPoints=[point(e)];preview()}
 ov.onpointermove=e=>{if(pathID!==e.pointerId)return;const p=point(e),last=pathPoints.at(-1);if(Math.hypot(p[0]-last[0],p[1]-last[1])>2){pathPoints.push(p);preview()}}
 ov.onpointercancel=()=>{pathID=null;ov.innerHTML=''}
 ov.onpointerup=e=>{if(pathID!==e.pointerId)return;pathID=null
 if(pathPoints.length<4){const [x,y]=point(e);pathPoints=Array.from({length:24},(_,i)=>[x+13*Math.cos(i*Math.PI/12),y+13*Math.sin(i*Math.PI/12)])}
 const pieces=engine.patch(pathPoints);ov.innerHTML=''
 if(!pieces.length){$('#live').textContent='No skin inside this circle. Try again over the body.';hintCircle('Circle a spot on the body');return}
 state.circles.push(pieces);state.selected=[...new Set([...state.selected,...pieces.map(p=>p.name)])]
 syncPain();updatePicks();mapTools();hintCircle('Marked '+pieces.map(p=>p.name.toLowerCase()).join(', '));if(chatting)chatMapChange()
 }
 mapTools();hintCircle('Draw a loop over each sore spot')
}
function hintCircle(t){const v=$('.atlas-viewer');if(!v)return;let h=$('.loopHint',v);if(!h){h=document.createElement('div');h.className='loopHint';v.append(h)}h.textContent=t;$('#live').textContent=t;clearTimeout(h._t);h._t=setTimeout(()=>h.remove(),2900)}
function undoLoop(){state.circles.pop();state.selected=[...new Set([...baseline,...state.circles.flat().map(p=>p.name)])];syncPain();updatePicks();mapTools();hintCircle('Last circle removed')}
function noteModal(){
 modal('Describe your symptoms','<p>What happened, what makes it better or worse, and what has changed? Leave out identifying details.</p><label class="field">Your description<textarea id="painStory" rows="5" maxlength="3000" placeholder="For example, my right knee aches on stairs after my run…">'+esc(state.custom)+'</textarea></label><p class="hint">Saved in this tab and included in your visit summary. Always complete the warning-sign questions.</p>'+action('saveCustom','Save description','primary full'))
}
function extraAction(b){
 switch(b.dataset.act){
 case 'askPlan':chatting=true;state.step=1;ask('end','Ask about this plan in your own words. I can explain the exercises, everyday adjustments, pain relief options or what a clinician may check.',['What would a doctor check?','Do’s and don’ts','Pain relief options','View next steps']);paint();return true
 case 'circleMode':beginCircle();return true
 case 'undoLoop':undoLoop();return true
 case 'customNote':noteModal();return true
 case 'saveCustom':{const t=$('#painStory').value.trim();state.custom=t;holdStory(symptomRisk(t));dialog.close();if(risk()?.level>=2){chatting=false;resultsFrom=1;go(5)}else {drawPanel();syncPain()}return true}
 case 'motionHelp':showMotion(b.dataset.value);return true
 case 'medHelp':modal('Pain relief options',medicineInfo());return true
 }
 return false
}
const medSources=[
 ['NHS guide to sprains and strains','https://www.nhs.uk/conditions/sprains-and-strains/'],
 ['Diclofenac safety','https://www.nhs.uk/medicines/diclofenac/who-can-and-cannot-take-or-use-diclofenac/'],
 ['Diclofenac interactions','https://www.nhs.uk/medicines/diclofenac/taking-diclofenac-with-other-medicines-and-herbal-supplements/'],
 ['Paracetamol safety','https://www.nhs.uk/medicines/paracetamol-for-adults/how-and-when-to-take-paracetamol-for-adults/']]
function medicineInfo(){
 const r=risk()
 if(r?.level>=2)return alertBlock(r)+'<p>Get assessed first. Taking a pain reliever must not delay care or be used to push through a movement check.</p>'
 const screen=state.age==='Under 18'||state.history.some(h=>h!==histories[7]&&h!==histories[0])||state.report?.restricted||state.report?.flag
 return '<p>These are options to discuss with a pharmacist. Only a professional who knows your history can tell you whether a medicine suits you.</p>'+
 (screen?'<div class="notice">'+ico('shield-check')+'<p>Because of your age, history or report, get individual advice before starting any medicine.</p></div>':'')+
 '<h3>For local muscle or joint pain</h3><p>Ask whether a topical anti-inflammatory such as diclofenac gel is appropriate. Products and age limits vary. Follow the exact product label, and never use it to make a painful exercise tolerable.</p>'+
 '<h3>When to check first</h3><p>Tell the pharmacist about pregnancy or breastfeeding, asthma, an aspirin or anti-inflammatory allergy, ulcers or bleeding, heart, liver or kidney problems, and blood thinners. Check before combining diclofenac with aspirin, ibuprofen or naproxen.</p>'+
 '<h3>Another option to ask about</h3><p>Paracetamol (acetaminophen) may help with pain. Check your other medicines for the same ingredient, including cold and flu remedies. Ask a pharmacist about liver problems or heavy alcohol use. If you may have exceeded the label limit, get urgent poison or medical advice even if you feel well.</p>'+
 '<p class="hint">Bring the names of all your medicines. No dose or prescription is supplied here.</p><div class="references">'+medSources.map(([s,u])=>link(u,s)).join('')+'</div>'
}
function carePlan(r){
 const n=state.selected.join(', '),p=programs[planIndex()]
 if(r?.level>=2)return '<section class="planStrip"><span class="eyebrow">While arranging care</span><h2>Stop the movement check</h2><p>Keep the area supported in a comfortable position. Tell the clinician when symptoms began, what changed, and whether you can use the area. Do not delay care to complete this app.</p></section>'
 if(r)return '<section class="planStrip"><span class="eyebrow">What you can do now</span><h2>Protect the sore area</h2><p>Pause the activity that triggered the pain. Keep everyday tasks within a comfortable range and follow any restrictions you were given. Avoid repeatedly testing the painful movement.</p><p><strong>Next step.</strong> Arrange a doctor or physiotherapy review. Bring your report and your notes about what makes the pain better or worse.</p>'+action('medHelp','Ask about pain relief','secondary','heart-handshake')+'</section>'
 return '<section class="planStrip"><span class="eyebrow">Your care plan</span><h2>Start with daily activity</h2><p>'+esc(p?.advice||'Reduce activities that make the area worse.')+'</p><p><strong>Monitor your response.</strong> Note how '+esc(n.toLowerCase()||'the area')+' feels now, after normal activity, and tomorrow morning. If it worsens, stop the exercise.</p>'+action('medHelp','Pain relief options','secondary','heart-handshake')+'<p><strong>Clinical follow-up.</strong> I recommend getting checked by a doctor or physiotherapist if pain limits daily life, keeps returning or is not improving. Seek urgent help if new warning signs appear.</p></section>'
}
const disclaimer='<p class="limits"><strong>About this guidance.</strong> Forma is an educational prototype. It cannot examine you, diagnose an injury, prescribe treatment or guarantee recovery. A doctor or physiotherapist can assess you in person. Follow their instructions.</p>'
function freeAnswer(input){
 const t=input.toLowerCase(),r=risk(),ids=[...new Set(state.selected.map(n=>areas[region(n)]?.[1]).filter(i=>i>=0))]
 if(/doctor.{0,18}(give|check|test|treat|do|prescribe)|(?:test|treatment).{0,16}doctor|what tests/.test(t))return (r?care(r.level).join('. ')+'. ':'')+(ids.map(i=>dailyOptions[i][2]).join(' ')||'A clinician can examine the area and check strength, sensation and joint function.')+' Treatment depends on the findings. For uncomplicated symptoms a clinician may suggest activity changes, appropriate pain relief or physiotherapy. Ask whether any investigation would change that plan.'
 if(/do.s and don|avoid|shouldn.t (?:i|do)|what not to/.test(t))return r?care(r.level).join('. ')+'. Do not test or load the sore area until assessed.':(ids.map(i=>dailyOptions[i][0]+' '+dailyOptions[i][1]).join(' ')||'Keep daily tasks comfortable and avoid repeating movements that worsen pain.')
 if(/\b(exercises?|rehab|stretches?)\b/.test(t)&&phase==='end')return r?care(r.level).join('. ')+'. Pause exercises until assessed.':programs[planIndex()]?'Your plan includes '+programs[planIndex()].moves.map(m=>m[0].toLowerCase()).join(' and ')+'. Choose View next steps, open the movement and use Watch the movement. Only try it if cleared and comfortable. Stop if symptoms increase.':'A clinician should help choose exercises after assessing the areas you described.'
 if(/\b(diclofenac|diclo|ibuprofen|paracetamol|acetaminophen|medication|medicine|painkillers?|otc|tablet|gel|drug)\b/.test(t)){
 if(r?.level>=2)return care(r.level)[0]+'. '+care(r.level)[1]+' Do not delay care for pain relief.'
 return 'A pharmacist can advise whether topical diclofenac or paracetamol suits you. I cannot prescribe a drug or dose. Mention allergies, asthma, pregnancy, ulcers, kidney/liver/heart problems, blood thinners and all other medicines. Do not combine anti-inflammatories or double up on paracetamol. Use Pain relief options for details.'
 }
 if(/\b(doctor|physio|hospital|urgent care)\b/.test(t)&&/\?|should|when|need|which|recommend/.test(t))return r?care(r.level).join('. ')+' '+r.reason:'If pain disrupts daily activities, keeps coming back or is not improving, I recommend a doctor or physiotherapist. A doctor is a good first contact if the cause is unclear. New chest pain, breathing trouble, sudden weakness or bladder/bowel changes need emergency care.'
 if(/\b(what can i do|what helps|how (to|do i) fix|treat(?:ment)?|home care)\b/.test(t))return r?care(r.level).join('. ')+' Pause the provoking activity and follow any restrictions.':(programs[planIndex()]?.advice||'Avoid forcing the painful area. Tell me the location so I can tailor the questions.')+' If it is not improving or keeps returning, get a clinical review.'
 if(/\bhow (?:do i|to)|\bshow me\b/.test(t)&&/\b(exercise|movement|test|slide|swing|bend|turn)\b/.test(t))return r?care(r.level).join('. ')+' Movement checks are paused.':phase==='check'?'Use Watch the movement below to see the demonstration. Stay in an easy range and stop if anything feels worse.':'I can show the steps once we check warning signs, history and whether movement is appropriate. You can skip any check. Reflexes need an in-person examination.'
 return ''
}
function chatAlias(t){
 const v=t.toLowerCase().replace(/[’]/g,"'").replace(/[.?!]+$/,'').trim()
 if(phase==='safety'&&/^(no|none|none of those|no warning signs|no to all)$/.test(v))return 'None of these'
 if(phase==='history'&&/^(no|none|no history|nothing applies)$/.test(v))return histories[7]
 if(phase==='quality'&&/^(done|confirm|that's all)$/.test(v))return 'Confirm symptoms'
 if(phase==='history'&&/^(done|confirm|that's all)$/.test(v))return 'Confirm history'
 if(phase==='review'&&/^(yes|correct|that's right|accurate)$/.test(v))return 'Yes, that’s accurate'
 if(phase==='trend'){if(/\bbetter|improving|eas(?:ier|ing)/.test(v))return 'Improving';if(/same|unchanged|stable/.test(v))return 'About the same';if(/worse|worsening/.test(v))return 'Getting worse'}
 if(phase==='second'&&/^(no|finish|done|no thanks)$/.test(v))return 'Finish here'
 return ''
}

const dailyOptions=[
 ['Break long walks into shorter trips and use a handrail on stairs.','Avoid deep squats, running or twisting on the sore knee.','A clinician may check swelling, how far the knee bends and straightens, and whether it gives way.'],
 ['Change position regularly and take short, comfortable walks.','Avoid prolonged bed rest and forcing a stretch into pain.','A clinician may check leg strength, sensation and walking, especially if pain travels into a leg.'],
 ['Bring screens to eye level and take short breaks from one position.','Avoid forcing the head around or asking someone to manipulate your neck.','A clinician may check comfortable neck motion and whether arm strength or sensation has changed.'],
 ['Rest the forearm on a cushion and keep objects close when carrying.','Avoid heavy overhead lifting or repeatedly reaching into a painful arc.','A clinician may compare active and assisted shoulder motion and check strength before suggesting a rehab plan.'],
 ['Choose supportive footwear and use level ground when walking is comfortable.','Avoid running, jumping and uneven ground while the ankle is painful.','A clinician may check swelling, bone tenderness and your ability to bear weight before deciding whether imaging is needed.'],
 ['Use a stable chair and shorten walks to a comfortable distance.','Avoid painful twisting, long strides and adding load too early.','A clinician may examine your gait and hip movement and check whether the pain could be coming from the back.'],
 ['Reduce repeated gripping and use two hands for heavier items.','Avoid testing grip strength against heavy resistance while sore.','A clinician may examine elbow motion, grip and sensation in the hand.'],
 ['Keep the wrist supported in a neutral position and break up repetitive tasks.','Avoid tight gripping or forcing the wrist to bend.','A clinician may check finger movement, sensation and local tenderness, and discuss whether temporary support would help.']
]
function clinicianPlan(r){
 const ids=[...new Set(state.selected.map(n=>areas[region(n)]?.[1]).filter(i=>i>=0))]
 const relevant=ids.map(i=>dailyOptions[i])
 const inspect=relevant.length?relevant.map(x=>x[2]).join(' '):'A clinician can examine the painful areas, check related symptoms and decide which tests would change treatment.'
 const treatment=r?.level>=2?'Urgent assessment may include checking circulation, sensation and strength. Imaging or other tests depend on the examination. Treatment depends on what the clinician finds.':r?'Your doctor may review your report and medicines, examine the area, and decide whether support, imaging, referral or supervised rehabilitation is useful. Ask what activity is safe while you wait.':'For an uncomplicated muscle or joint problem, a clinician may suggest activity changes, suitable pain relief and a gradual physiotherapy programme. Scans or referral depend on the examination and how symptoms change.'
 return '<section class="clinical"><h2>Do’s and don’ts</h2><div class="doGrid"><div><h3>Do</h3><ul>'+(r?.level>=2?['Seek care at the urgency indicated above.','Keep the injured area supported.']:r?['Follow clinician restrictions and avoid the movement that made symptoms worse.','Note changes and bring your report to the appointment.']:relevant.map(a=>a[0])).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div><div><h3>Avoid</h3><ul>'+(r?['Do not force a joint, self-test reflexes or exercise through new symptoms.']:relevant.map(a=>a[1])).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div></div><h2>What a clinician may consider</h2><p>'+esc(inspect)+'</p><p>'+treatment+'</p><p class="hint">These are possibilities to discuss at an appointment. Only your clinician can confirm the cause and choose treatment.</p>'+link('https://www.nhs.uk/symptoms/joint-pain/','NHS guide to joint pain')+'</section>'
}

