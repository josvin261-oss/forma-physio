function risk(){
 if(storyRisk?.level===3)return storyRisk
 const a=state.alerts,h=state.history,loc=state.selected.map(region)
 const danger=(level,reason)=>({level,reason})
 if(redFlags.slice(0,3).some(v=>a.includes(v)))return danger(3,'You marked a possible emergency warning sign. These symptoms need immediate medical attention.')
 if(a.includes(redFlags[4]))return danger(3,'Being unable to walk, bear weight or use an injured area can indicate a serious injury. Get emergency assessment now.')
 if(loc.includes('Chest'))return danger(3,'New or unexplained chest pain can be serious. If pain is current, sudden, persistent or accompanied by sweating, nausea or shortness of breath, call emergency services now.')
 if(state.response===responses[2])return danger(3,'New weakness or loss of feeling can need emergency assessment.')
 if(a.includes(redFlags[3])||a.includes(redFlags[5]))return danger(2,'You marked a warning sign or were unsure about one. Do not test the painful area. If an emergency sign may be present, call emergency services now.')

 if(storyRisk?.level===2)return storyRisk
 if(state.intensity>=7||state.response===responses[3])return danger(2,'Severe pain or loss of function needs an in-person assessment before exercise.')
 if(state.quality.includes(pains[4]))return danger(2,'New numbness or tingling needs assessment. If it followed an injury or comes with weakness, seek emergency care now.')
 if(state.cause===causes[3])return danger(2,'After a fall or impact, a clinician should check for an injury before movement testing, especially after a head injury.')
 if(loc.some(x=>['Head','Abdomen','Groin'].includes(x)))return danger(2,'Pain here can have causes outside muscles and joints. A medical professional should assess it before exercise.')
 if(state.quality.includes('Swollen')&&loc.includes('Calf'))return danger(2,'Pain and swelling in a calf need prompt assessment for a possible clot. Chest pain or shortness of breath is an emergency.')
 if(storyRisk)return storyRisk
 if(state.report?.flag||state.report?.restricted)return danger(1,'Your report may contain a restriction or finding that needs review. Follow any urgent instructions in the report. Ask the treating clinician what movement is safe.')
 if(h.some(x=>![histories[0],histories[7]].includes(x))||state.age==='Under 18')return danger(1,'Your history or age calls for an individual assessment. A clinician can check which activities and movements suit you.')
 if(state.onset===onsets[0]&&state.cause===causes[2])return danger(1,'You described a recent strain or twist. Protect the area and pause strenuous activity. Ask a clinician when to start gentle movement.')
 if(state.quality.includes('Swollen')||state.quality.includes('Sharp')||state.quality.includes('Burning'))return danger(1,'A clinician should check the symptoms you selected before you try exercises.')
 if(loc.some(n=>!areas[n]||areas[n][1]===-1)||new Set(loc.map(n=>areas[n][1])).size>1)return danger(1,'The areas you selected need a broader assessment than a single movement check can provide.')
 if(state.response&&state.response!==responses[0])return danger(1,state.response===responses[1]?'The movement increased your pain. Stop this exercise and ask a clinician to review it.':'You skipped the movement check. A physiotherapist can help you find a comfortable starting point.')
 return null
}
function care(level){
 return [null,['Check with a clinician first','Arrange a doctor or physiotherapy appointment before beginning a new exercise.'],['Get medical help today','Contact a doctor or urgent care service now for assessment today.'],['Seek emergency care now','Call your local emergency number or go to an emergency department now. Do not drive yourself.']][level]
}
function alertBlock(r){
 if(!r)return ''
 const [h,body]=care(r.level)
 return '<div role="alert" class="notice danger level'+r.level+'">'+ico('triangle-alert')+'<div><h3>'+h+'</h3><p>'+body+'</p><p>'+r.reason+'</p></div></div>'
}
function advice(){
 let a=[programs[planIndex()].advice]
 if(state.cause===causes[1])a.push('Reduce the length or frequency of the task that brings this on. Reintroduce it in short sessions with breaks.')
 else if(state.cause===causes[2])a.push('Avoid loading the injured tissue heavily. If pain or swelling returns, stop and get it checked.')
 else a.push('Space activity through the day and rest between tasks. Avoid forcing or stretching into pain.')
 if(state.history.includes(histories[0]))a.push('Tell your physiotherapist about the previous injury here and what helped last time.')
 if(onsets.slice(2).includes(state.onset))a.push('Because this has lasted at least two weeks, book a clinical review now, even if gentle movement is comfortable.')
 else a.push('See a doctor if the pain worsens, disrupts sleep or daily tasks, keeps returning or has not improved after two weeks.')
 return a
}
function resultView(){
 const r=risk(),idx=planIndex(),prog=programs[idx]
 let start='<div class="eyebrow">'+ico('clipboard-check')+'Assessment summary</div><h1>'+(r?care(r.level)[0]:'Your next steps')+'</h1>'
 let summary='<div class="summary"><strong>'+esc(state.selected.join(', ')||'Area not recorded')+'</strong><span>'+(!hasPain?'Pain score not recorded':'Pain '+state.intensity+'/10')+'</span></div>'
 const plan=r?'<div class="notice danger level'+r.level+'">'+ico('triangle-alert')+'<div><strong>'+care(r.level)[1]+'</strong><p>'+r.reason+'</p></div></div><p>Pause exercises and movement checks. '+(r.level===1?'If symptoms worsen or warning signs develop, seek urgent care.':'Do not wait to finish this assessment or collect paperwork before getting help.')+'</p>'+action('safety','Review warning signs','textlink','shield-alert'):
 '<div class="notice">'+ico('shield-check')+'<p>Discuss these suggestions with a doctor or physiotherapist. A comfortable movement cannot rule out an injury.</p></div><div><h2>Day-to-day care</h2><ul>'+advice().map(x=>'<li>'+x+'</li>').join('')+'</ul></div>'+
 '<div><h2>Gentle movements</h2><p class="subtitle">If your clinician agrees, try one movement for 2 or 3 easy repetitions. Rest between attempts.</p></div>'+
 prog.moves.map((m,i)=>'<details class="exercise" '+(i===0?'open':'')+'><summary>'+m[0]+ico('chevron-down')+'</summary>'+moveButton(m)+'<ol>'+m.slice(1).map(t=>'<li>'+t+'</li>').join('')+'</ol>'+action('done',state.done.includes(i)?'Completed':'Mark complete','textlink','circle-check','data-num="'+i+'" aria-pressed="'+state.done.includes(i)+'"')+'</details>').join('')+
 '<p>'+stopLine+'</p><div><h3>Building back up</h3><p class="subtitle">'+prog.later+'</p></div>'+link(sources[idx],'See the NHS inform movement guide')
 return start+summary+(r?plan+carePlan(r):carePlan(r)+plan)+clinicianPlan(r)+action('askPlan','Ask about my plan','primary full','messages-square')+disclaimer+ (state.report?'<div class="report-note">'+ico('file-check-2')+'Report reviewed for keywords. '+action('viewReport','View text','textlink')+'</div>':'')+
 '<div class="navend"><button class="vEnter" type="button" data-voice>Call Forma</button><p class="hint">General guidance only. Your doctor can examine you and advise on treatment.</p>'+(chatLog.length?action('startChat','Return to chat','secondary full','messages-square'):'')+action('download','Download visit summary','primary full','download')+'<div class="title-row">'+action('edit','Review answers','textlink')+action('restart','Start over','textlink','rotate-ccw')+'</div></div>'
}
function next(){
 let fail=msg=>{const e=$('#err');e.textContent=msg;e.focus()}
 if(state.step===1){
  if(!state.selected.length)return fail('Choose a point on the map or search for a body area to continue.')
  hasPain=true
  if(storyRisk?.level>=2||state.selected.includes('Chest')){resultsFrom=1;return go(5)}
  return go(2)
 }
 if(state.step===2){
  if(!state.alerts.length)return fail('Select any warning signs or choose “None of these”.')
  if(!state.alerts.includes(redFlags[6])){resultsFrom=2;return go(5)}
  if(!state.onset||!state.cause||!state.quality.length)return fail('Choose when and how this started and at least one symptom.')
  if(risk()?.level>=2){resultsFrom=2;return go(5)}
  return go(3)
 }
 if(state.step===3){
  if(!state.age||!state.history.length)return fail('Choose your age group and select your relevant history.')
  if(risk()){resultsFrom=3;return go(5)}
  return go(4)
 }
 if(!state.response)return fail('Select how the movement felt or choose “Skipped”.')
 resultsFrom=4;go(5)
}
function choose(btn){
 const {key,value}=btn.dataset,multi=btn.dataset.multi
 if(multi){
 let a=state[key]
 if(a.includes(value))a=a.filter(t=>t!==value)
 else if(value==='None of these')a=[value]
 else a=[...a.filter(t=>t!=='None of these'),value]
 state[key]=a
 }else state[key]=value
 const prev=window.scrollY
 drawPanel()
 const b=$$('button[data-key]').find(b=>b.dataset.key===key&&b.dataset.value===value);b?.focus({preventScroll:true});window.scrollTo(0,prev)
 if(key==='alerts'&&risk()&&state.alerts.length&&!state.alerts.includes(redFlags[6]))$('.notice.danger')?.scrollIntoView({block:'nearest'})
 if(key==='response'&&risk()?.level===3){resultsFrom=4;go(5)}
}
function saveSummary(){
 const r=risk()
 let lines=['Forma | Visit summary','For discussion with a healthcare professional. General guidance only.','', 'Areas — '+(state.selected.join(', ')||'Not recorded'),'Pain — '+(!hasPain?'Not recorded':state.intensity+'/10')]
 for(let [key,label] of Object.entries({alerts:'Warning signs',quality:'Symptoms',cause:'Onset type',onset:'Duration',age:'Age group',history:'History',notes:'Notes for clinician',response:'Movement response'})){
 const v=state[key];if(v.length)lines.push(label+' — '+(Array.isArray(v)?v.join(', '):v))
 }
 if(chatLog.length)lines.push('', 'Guided conversation',...chatLog.map(x=>(x.user?'You — ':'Guide — ')+x.text),'')
 if(state.custom)lines.push('Your description — '+state.custom)
 if(state.circles?.length)lines.push('Pain marks — '+state.circles.map((l,i)=>'Circle '+(i+1)+' ('+l.map(p=>p.name).join(', ')+')').join(', '))
 if(state.report)lines.push('Report available — '+state.report.name,'Bring the original report. Its full text is omitted for privacy.')
 lines.push('','Next steps')
 if(r)lines.push(care(r.level).join('. '),r.reason,'Pause exercise until medically assessed.')
 else{let p=programs[planIndex()];lines.push(...advice(),'Discuss these movements with your clinician before trying them.',...p.moves.map(m=>m.join(' · ')),stopLine,p.later,sources[planIndex()])}
 const context=learnPlan(r);lines.push('','Educational guide');learnLabels.forEach((name,i)=>lines.push(name+' — '+context[i]));
 lines.push('','At your appointment','Ask what the examination suggests, whether you need any tests, which exercises are safe and which medicines fit your history.','General guidance only. Get a clinical assessment for diagnosis and treatment.')
 const url=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/plain;charset=utf-8'})),a=document.createElement('a')
 a.href=url;a.download='Forma-visit-summary.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
function anatomyHint(n){
 const idx=areas[region(n)][1]
 const labels=[
 ['The quadriceps help straighten the knee.','The femur, tibia and kneecap meet here.','The popliteal vessels pass behind the knee.','The tibial and common fibular nerves travel behind the knee.'],
 ['Trunk muscles help support the spine.','Five lumbar vertebrae form the lower back.','Small lumbar vessels supply tissues around the spine.','Lumbar nerve roots carry signals towards the legs.'],
 ['Neck muscles turn and support your head.','The neck contains seven cervical vertebrae.','Carotid arteries and jugular veins travel through the neck.','Cervical nerves send signals towards the shoulders and arms.'],
 ['The rotator cuff helps stabilise your shoulder.','The upper arm bone meets the shoulder blade.','The axillary vessels travel through the armpit.','A network of nerves called the brachial plexus supplies the arm.'],
 ['Calf muscles and the Achilles tendon help you rise onto your toes.','The tibia and fibula meet the talus at the ankle.','Blood travels through arteries and veins along the shin and calf.','Branches of the tibial nerve supply the sole.'],
 ['Gluteal muscles steady the pelvis as you walk.','The rounded head of the thigh bone fits into the pelvis.','Femoral vessels travel through the groin.','The sciatic nerve passes behind the hip.'],
 ['The biceps and triceps bend and straighten your elbow.','The upper arm meets the radius and ulna at the elbow.','The brachial artery divides near the elbow.','The ulnar nerve passes behind the inner elbow.'],
 ['Tendons from forearm muscles help bend your fingers.','Small carpal bones form the wrist.','The radial and ulnar arteries supply the hand.','The median nerve passes through the carpal tunnel.']]
 return labels[idx]?.[Object.keys(layers).indexOf(layer)]||'Use this landmark to record your pain location. A medical examination can help pinpoint the cause.'
}
function rehabView(){
 return '<section class="library">'+'<div class="libHero"><div><span class="sectionKicker">MOVEMENT GUIDES</span><h1>Rehab library</h1><p>Find a movement by body area. Open a guide to see the steps, watch the motion and learn when to stop.</p></div><div class="libCounts"><span><b>'+programs.length+'</b>body areas</span><span><b>'+programs.reduce((n,p)=>n+p.moves.length,0)+'</b>movements</span></div></div>'+
 '<div class="notice">'+ico('shield-check')+'<div>'+caution+' '+action('safety','Check warning signs','textlink')+'</div></div>'+
 '<div class="libtools"><div class="chips">'+['All','Upper body','Spine','Lower body'].map(t=>action('filter',t,'chip','','aria-pressed="'+(library===t)+'" data-value="'+t+'"')).join('')+'</div><div class="searchbox">'+ico('search')+'<input id="libquery" value="'+esc(libraryQ)+'" aria-label="Search rehab library" placeholder="Search exercises…"></div></div><p id="guideCount" class="guideCount" aria-live="polite"></p><div class="cards"></div></section>'
}
function filterCards(){
 const matches=programs.map((p,i)=>({...p,i})).filter(p=>(library==='All'||p.region===library)&&[p.name,p.kind,p.moves.map(m=>m[0]).join(' ')].join(' ').toLowerCase().includes(libraryQ.trim().toLowerCase()))
 $('#guideCount').textContent=matches.length+' '+(matches.length===1?'guide':'guides')+(library==='All'?'':' · '+library)
 $('.cards').innerHTML=matches.map(p=>'<button class="card rehab-card" data-act="guide" data-num="'+p.i+'"><span class="guideArt" aria-hidden="true">'+motionDiagram(motionNames.indexOf(p.moves[0][0]),.42).split('</svg>')[0]+'</svg></span><span class="cardcopy"><small>'+p.region+' · 2 movements</small><strong>'+p.kind+'</strong><span>'+p.moves[0][0]+' and '+p.moves[1][0].toLowerCase()+'</span></span></button>').join('')||'<p>No guides found. Try another area or '+action('resetFilter','clear filters','textlink')+'.</p>'
}



