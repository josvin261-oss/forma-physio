// Session-only guided conversation. No transcript, file or answer is sent to a service.
let chatting=false,chatLog=[],storyRisk=null,phase='story',quick=[],draft='',suggested={},checkNo=0,moveStep=0,askedArea='',priorChat='',reportStamp='',hasPain=false
const times=['Under 18','18–64','65 or older']
const chatStart='Tell me the full story in your own words. Where does it hurt, when did it start, and what were you doing? Include what makes it better or worse.'
const skipMove='Skip movement'
const privateGuide='On this device · Guided questions only'
function clearConversation(){
 chatting=false;chatLog=[];storyRisk=null;phase='story';quick=[];draft='';suggested={};checkNo=moveStep=0;askedArea=priorChat=reportStamp='';hasPain=false
}
function tell(text,user=false){chatLog.push({text,user})}
function ask(step,text,opts=[]){phase=step;quick=opts;tell(text);priorChat=text}
function patientArea(){return state.selected.join(', ')}
function rating(text){return text.match(/\b(10|[0-9])\s*(?:\/\s*10|out of (?:ten|10))\b/i)?.[1]}
function mentioned(text){
 const t=text.toLowerCase().replace(/\b(?:no|denies|without) (?:any )?chest pain\b/g,' ').replace(/\blow back\b/g,'lower back').replace(/\bback of (?:my |the )?knee/g,'knee').replace(/\bsore back\b/g,'lower back')
 const found=[]
 for(const root of Object.keys(areas)){
 const alt={Shoulder:'rotator cuff|deltoid',Knee:'kneecap|patella',Neck:'cervical',Foot:'feet|heel|toe',Hand:'finger|thumb',Hip:'buttock|glute',Thigh:'hamstring|quad',Calf:'calves',Abdomen:'stomach|belly',Chest:'chest tightness',Ankle:'achilles','Lower back':'lumbar|low back','Upper arm':'bicep|tricep'}
 const m=new RegExp('\\b(?:(left|right|both)[ -]?(?:side of (?:my |the )?)?)?(?:'+root.toLowerCase()+(alt[root]?'|'+alt[root]:'')+')s?\\b').exec(t)
 if(!m)continue
 const side=m[1]||t.slice(m.index+m[0].length,m.index+m[0].length+24).match(/^ (?:on (?:the |my )?)?(left|right)\b/)?.[1]
 const n=side&&side!=='both'&&areas[root][0]?side.charAt(0).toUpperCase()+side.slice(1)+' '+root.toLowerCase():root
 found.push(n)
 }
 if(!found.length&&/\bback (?:ache|pain|hurts)|backache/.test(t))found.push('Lower back','Upper back')
 return [...new Set(found)]
}
function storyDetails(t){
 const duration=t.match(/\b(\d+|a|one|two|three|four|five|six|seven|eight|nine|ten)\s*(day|week|month|year)s?\b/i)
 const days=duration?(Number(duration[1])||Math.max(1,'zero one two three four five six seven eight nine ten'.split(' ').indexOf(duration[1].toLowerCase())))*({day:1,week:7,month:30,year:365})[duration[2].toLowerCase()]:/today|last night|yesterday|this morning/i.test(t)?1:0
 const onset=days?onsets[days<=3?0:days<=14?1:days<=42?2:3]:''
 const cause=/fell|fall|crash|hit|impact/i.test(t)?causes[3]:/twist|strain|sprain/i.test(t)?causes[2]:/running|gym|lifting|repet|cycling|training|typing/i.test(t)?causes[1]:/gradual|slowly/i.test(t)?causes[0]:''
 const quality=pains.filter((_,i)=>[/aching|ache|dull/i,/stiff|tight/i,/sharp|stab/i,/burn/i,/tingl|numb/i,/swell|swollen/i][i].test(t))
 return {areas:mentioned(t),onset,cause,quality,pain:rating(t)}
}
function symptomRisk(text){
 const t=text.toLowerCase().replace(/[’]/g,"'").replace(/\b(?:no|without|denies) (?:any )?(?:chest pain|shortness of breath|fever|numbness|weakness|tingling|swelling|blood clot|history of cancer|pain with movement)\b/g,' ')
 const danger=/chest (?:pressure|pain|hurts|tight)|pain (?:in|across) (?:the |my )?chest|short(?:ness)? of breath|breathless|trouble breathing|difficulty breathing|can'?t breathe|faint(?:ed|ing)|pass(?:ed|ing) out|face droop|facial droop|slurred|sudden.{0,18}(?:headache|weak|numb)|new (?:weakness|numbness)|trouble speaking|bladder|bowel|saddle (?:area|numb)|(?:groin|genital).{0,14}numb|numb.{0,18}(?:groin|genital)|both legs.{0,20}(?:hurt|pain|numb|weak)|(?:pain|weak|numb).{0,20}both legs|(?:can'?t|cannot|unable to|couldn'?t|not able to) (?:stand|walk|move|use|bear weight|put (?:any )?weight|feel)|(?:heard|felt) (?:a )?crack|major accident|deform|misshapen|car crash|turned blue|gone cold/
 const urgent=/numb|tingl|weakness|pins and needles|lost feeling|fever|hot (?:and )?swollen|rapidly worsening|(?:fell|fall|collision|accident|was hit)\b|blood clot|dislocat|broken|fractur|excruciating|severe pain|unbearable|(?:swoll|swell).{0,24}(?:calf|leg|arm)|(?:calf|leg|arm).{0,24}(?:swoll|swell)|dizz|lock(?:ed|ing)|giv(?:es|ing) way/
 const hold=/surgery|operat(?:ion|ed)|pregnan|steroid|blood thinner|osteoporosis|cancer|night pain|weight loss|told me not to|restrict|no weight bearing|sharp|burning|swollen|swelling|torn|tear\b/
 if(danger.test(t))return {level:3,reason:'Your message mentions a possible emergency sign. This guide cannot rule it out. Stop any movement.'}
 if(urgent.test(t)||Number(rating(t))>=7)return {level:2,reason:'Your message may describe an injury or symptom that needs prompt medical assessment. Avoid testing the area.'}
 if(hold.test(t))return {level:1,reason:'Your story mentions a symptom, health condition or possible restriction that needs a clinician’s review before exercise.'}
}
function holdStory(r){if(r&&(!storyRisk||r.level>storyRisk.level))storyRisk=r}
function finishChat(){
 const r=risk(),p=programs[planIndex()]
 if(!r&&(!p||state.response!==responses[0]))return askArea()
 if(r)ask('end',care(r.level)[0]+'. '+care(r.level)[1]+' '+r.reason+' Pause all exercises and movement checks.'+(r.level>1?' Do not wait to finish this chat.':''),['View next steps','Add a note'])
 else ask('end','You described a comfortable movement. That cannot rule out injury. '+p.advice+' '+stopLine+' A physiotherapist can check your movement and reflexes in person.',['View next steps','What should I track?','Add a note'])
}
function askArea(){
 const opts=[...new Set([...state.selected,...(suggested.areas||[])])]
 ask('area',opts.length?'I picked up '+opts.join(', ').toLowerCase()+'. Which area should we focus on? Choose one, tap the model, or type a correction.':'Where is the pain? Tap the model or enter a location such as “left knee”.',opts.length?[...opts,...(opts.length>1?['All these areas']:[])]:common)
}
function confirmArea(n){
 state.selected=[...new Set(n)];state.response='';askedArea=patientArea()
 if(state.selected.length===1&&engine&&mapArea!==state.selected[0])viewerState(state.selected[0],'skin',true)
 if(risk()?.level===3)return finishChat()
 ask('safety','Before we discuss movement, check these warning signs. Do any apply now?',['Emergency sign','Urgent sign','I’m unsure','None of these'])
}
function chatMapChange(){
 if(!chatting||view!=='assessment'||!chatLog.length)return
 if(phase==='story'){drawPanel();return}
 if(patientArea()===askedArea&&phase!=='area')return
 if(phase==='end'&&risk()?.level>=2)return
 if(storyRisk?.level>=2)finishChat()
 else {state.response='';askArea()}
 drawPanel()
}
function chatReportChanged(){
 reportStamp=state.report?.text||''
 if(!chatting)return
 tell('The reviewed report is attached. I only check its text for possible restrictions. Your clinician’s instructions come first.')
 if(risk()&&['check','permission','review','second','after','end'].includes(phase))finishChat()
 else tell(priorChat)
}
function askPain(){
 const p=suggested.pain
 ask('pain',(p?'You mentioned '+p+'/10. ':'')+'How intense is your pain now? Choose 0 for no pain or 10 for the worst pain you can imagine.',Array.from({length:11},(_,i)=>String(i)))
}
function askWhen(){
 const s=suggested.onset
 ask('onset',(s?'It sounds like this started in the “'+s+'” range. ':'')+'When did this begin?',onsets)
}
function askCause(){
 const s=suggested.cause
 ask('cause',(s?'Your story may fit “'+s+'”. ':'')+'What best describes how it started?',causes)
}
function askQuality(){
 const s=suggested.quality
 ask('quality',(s?.length?'You mentioned '+s.join(' and ').toLowerCase()+'. ':'')+'Which symptoms do you have now? Select all that apply, then confirm.',[...pains,'Something else','Confirm symptoms'])
}
function askAge(){ask('age','Which age group are you in? The movement guidance is for adults.',times)}
function askHistory(){
 ask('history','Which of these apply to you? Choose all that fit. You can add more detail in your next reply.',[...histories,'Confirm history'])
}
function functionQuestion(){
 const prompts=['How do stairs or getting out of a chair feel?','How do sitting, walking or getting out of bed feel?','How does turning your head during the day feel?','How does reaching for clothing or a shelf feel?','How do walking or standing feel?','How do getting up and taking a few steps feel?','How do bending your arm or carrying a cup feel?','How do writing or holding a cup feel?']
 ask('function',(prompts[planIndex()]||'Which daily activities are difficult?')+' Think back to today, without trying anything now.',['Usual tasks feel fine','Some discomfort','Unable to use the area','Skip this question'])
}
function reviewChat(){
 if(risk())return finishChat()
 if(!state.selected.length)return askArea()
 if(!state.alerts.includes(redFlags[6])||!state.age||!state.history.length||!hasPain||!state.quality.length||!state.cause||!state.onset)return confirmArea(state.selected)
 ask('review','Let’s check the details before any movement.\n'+patientArea()+' · '+state.intensity+'/10\n'+[state.onset,state.cause,state.quality.join(', '),state.age].join(' · ')+'\nHistory — '+state.history.join(', ')+'.\nIs that accurate, with no warning signs or new restrictions?',['Yes, that’s accurate','Review answers','Something changed'])
}
function permission(){
 if(risk())return finishChat()
 const name=programs[planIndex()].moves[0][0].toLowerCase()
 ask('permission','Has your clinician cleared you for gentle movement here, and do you feel steady and comfortable trying one '+name+'? You can skip it. Reflex testing needs an in-person examination.',['Cleared and comfortable',skipMove])
}
function promptMove(){
 if(risk())return finishChat()
 const m=programs[planIndex()].moves[checkNo]
 ask('check',m[0]+' · Step '+(moveStep+1)+' of '+(m.length-1)+'\n'+m[moveStep+1]+'\nStop if pain increases or anything feels unusual. How does this step feel?',[...responses.slice(0,4),skipMove])
}
function afterMotion(){
 ask('after','Rest in a comfortable position. Compared with before the movement, how does the area feel now?',['Same or easier','More painful','New weakness or numbness','I’m unsure'])
}
function skipped(){state.response=responses[4];finishChat()}
function continueMotion(i){
 if(i!==0){state.response=responses[i]||responses[4];return finishChat()}
 if(moveStep+2<programs[planIndex()].moves[checkNo].length){moveStep++;return promptMove()}
 afterMotion()
}
function sendChat(msg,button=false){
 const input=msg.trim();if(!input)return
 const t=input.toLowerCase().replace(/[’]/g,"'")
 const exact=quick.find(x=>x.toLowerCase().replace(/[’]/g,"'")===t)||''
 const incoming=!button&&!exact?symptomRisk(input):null
 const match=exact||(!button&&!incoming&&chatAlias(t))||''
 const ans=match||input
 if((phase==='quality'||phase==='history')&&quick.includes(ans)&&!ans.startsWith('Confirm')){
 const key=phase==='quality'?'quality':'history'
 const old=state[key]
 if(ans===histories[7])state[key]=[ans]
 else if(old.includes(ans))state[key]=old.filter(v=>v!==ans)
 else state[key]=[...old.filter(v=>v!==histories[7]),ans]
 if(key==='quality'&&ans===pains[4]&&state.quality.includes(ans)){tell(ans,true);return finishChat()}
 if(key==='history'&&ans===histories[7])return sendChat('Confirm history',true)
 return
 }
 const confirmed=ans==='Confirm symptoms'?state.quality:ans==='Confirm history'?state.history:null
 if(confirmed&&!confirmed.length){tell('Choose at least one answer so I know what applies.');return}
 tell(confirmed?confirmed.join(', '):input,true)
 if(incoming)holdStory(incoming)
 if(!button&&phase==='story'&&/\b(?:pain|ache|hurt|sore|stiff)/i.test(input)&&/\b(reflex|drug|tablet|medicine|treat|doctor)\b/i.test(input)){suggested=storyDetails(input)}
 if(phase==='story'){const parsed=storyDetails(input);if(!state.selected.length&&parsed.areas.length)state.selected=parsed.areas;if(parsed.pain!==undefined){state.intensity=Number(parsed.pain);hasPain=true}}
 if(incoming?.level>=2)return finishChat()
 if(phase==='end'&&storyRisk?.level>=2&&!match&&!freeAnswer(input))return finishChat()
 if(storyRisk?.level>=2&&phase!=='end')return finishChat()
 if(risk()?.level===3&&!['end','note'].includes(phase))return finishChat()
 if((!button&&!match)||(phase==='end'&&['What might explain it?','Why does it hurt?','What can I do now?','How can I prevent a flare-up?','What would a doctor check?','Do’s and don’ts','Pain relief options'].includes(ans))){const answer=freeAnswer(input);if(answer){tell(answer);if(phase!=='end')tell(priorChat);return}}
 if(!match&&/\b(reflex|reflexes)\b/.test(t)){
 tell('A clinician needs to test reflexes and compare both sides. Please don’t strike a tendon or force a joint. I can record what you already noticed about your movement.');if(phase!=='story'){tell(priorChat);return}
 }
 if(!match&&/^(?:why|why are|what does|is it safe|can you diagnose|what is wrong|do i have)\b/.test(t)){
 tell('I use your answers to check for reasons to pause movement and help you prepare for a visit. I can’t diagnose an injury, examine reflexes or clear you for exercise. A clinician can do that in person.');tell(priorChat);return
 }
 if(!match&&/^(repeat|again|show question|what was the question)\??$/.test(t)){tell(priorChat);return}
 if(!match&&/^(?:skip|stop|done|no more|i want to stop)(?: please)?[.!]?$/.test(t)&&['permission','check','after','second'].includes(phase))return skipped()
 if(!match&&phase!=='story'&&/^(?:summary|summarize|what next|what now|what should i do)\??$/.test(t)){
 if(risk())return finishChat()
 tell((patientArea()?'So far I have '+patientArea().toLowerCase()+(hasPain?' at '+state.intensity+'/10':'')+'. ':'')+'I can help you prepare a visit summary. Please finish the safety questions before trying movement.');tell(priorChat);return
 }
 if(['check','permission','second','after','review'].includes(phase)&&risk())return finishChat()
 switch(phase){
 case 'story':
 suggested=storyDetails(input)
 if(suggested.areas.includes('Chest')){state.selected=['Chest'];return finishChat()}
 if(suggested.pain!==undefined){hasPain=true;state.intensity=Number(suggested.pain)}
 return askArea()
 case 'area':{
 const opts=[...new Set([...state.selected,...(suggested.areas||[])])]
 const found=ans==='All these areas'?opts:areaNames.includes(ans)?[ans]:mentioned(input)
 if(found.length)return confirmArea(found)
 tell('I couldn’t match that area. Try the body map, or type the side and area, such as “right shoulder”.');return
 }
 case 'safety':
 if(!match){tell('Please use one of the four answers so I don’t guess about warning signs.');return}
 state.alerts=[redFlags[[0,3,5,6][quick.indexOf(ans)]]]
 if(ans!=='None of these')return finishChat()
 return askPain()
 case 'pain':{
 const p=rating(input)??t.match(/^(?:about |around |a |it'?s |maybe )?(10|\d)(?:[.!]| today| now)?$/)?.[1]
 if(p==null){tell('Please choose a number from 0 to 10.');return}
 hasPain=true;state.intensity=+p
 if(risk()?.level>=2)return finishChat()
 return askWhen()
 }
 case 'onset':
 state.onset=match||storyDetails(t).onset
 if(!state.onset){tell('Choose the closest time range, or tell me how many days, weeks or months.');return}
 return askCause()
 case 'cause':
 state.cause=match||storyDetails(t).cause
 if(!state.cause){tell('I’ve kept that detail. Choose the closest cause, or select Unsure.');return}
 if(risk()?.level>=2)return finishChat()
 state.quality=[];return askQuality()
 case 'quality':
 if(!confirmed){const found=storyDetails(t).quality;state.quality=[...new Set([...state.quality,...found])];tell((found.length?'I marked '+found.join(', ')+'. ':'I’ve saved your description. ')+'Check the choices and confirm your symptoms.');return}
 if(state.quality.includes('Something else'))holdStory({level:1,reason:'A symptom outside this guide needs clinical review before movement.'})
 if(risk()?.level>=2)return finishChat()
 return askAge()
 case 'age':{
 const n=Number(t.match(/^(?:i am |i'm |age )?(\d{1,3})(?: years old|yo)?$/)?.[1])
 state.age=match||(n>0&&n<125?times[n<18?0:n<65?1:2]:'')
 if(!state.age){tell('Please choose your age group.');return}
 if(state.age===times[0])return finishChat()
 state.history=[];return askHistory()
 }
 case 'history':
 if(!confirmed){tell('I’ve kept that history in your notes. Please confirm the options that apply.');return}
 if(!state.history.includes(histories[7]))return ask('past','What happened last time, and what treatment or restrictions were you given? Leave out names or personal identifiers.',['No more details'])
 return functionQuestion()
 case 'past':return functionQuestion()
 case 'function':
 if(ans==='Unable to use the area'){state.alerts=[redFlags[4]];return finishChat()}
 if(risk())return finishChat()
 return ask('trend','Over the last few days, is this getting easier, staying about the same, or getting worse?',['Improving','About the same','Getting worse','Too early to tell'])
 case 'trend':
 if(ans==='Getting worse'||/wors|increas|more pain/.test(t)){holdStory({level:2,reason:'Your symptoms are worsening. Arrange an assessment before trying exercises.'});return finishChat()}
 if(!match&&!/better|improv|same|stable|unchanged/.test(t)){tell('I saved that detail. Which of the changes below fits best?');return}
 return reviewChat()
 case 'review':
 if(ans==='Review answers')return leaveChat()
 if(ans==='Something changed'){state.alerts=[];return ask('story','What has changed? Include any new symptoms.')}
 if(ans!=='Yes, that’s accurate'){tell('Please confirm the details below or choose Review answers to change them.');return}
 return permission()
 case 'permission':
 if(ans===skipMove||/^(?:no|unsure|not sure)/.test(t))return skipped()
 if(ans!=='Cleared and comfortable'){tell('Only choose the first option if both statements are true. Otherwise, skip the check.');return}
 checkNo=0;moveStep=0;return promptMove()
 case 'check':{
 const i=quick.indexOf(ans)
 if(i>=0)return continueMotion(i)
 if(/hurt|worse|pain|uncomfortable|sor(e|er)/.test(t)&&!/no pain|pain.free/.test(t))return continueMotion(1)
 if(/unable|can'?t|cannot/.test(t))return continueMotion(3)
 if(/^(ok(?:ay)?|fine|easy|comfortable|no pain|feels (?:good|fine|okay)|pain.free)[.!]?$/.test(t))return continueMotion(0)
 tell('Pause here. Please choose how that step felt before we continue.');return
 }
 case 'after':
 if(ans==='More painful'||/hurt|worse|more pain/.test(t))return continueMotion(1)
 if(ans==='New weakness or numbness')return continueMotion(2)
 if(ans==='I’m unsure')return skipped()
 if(ans!=='Same or easier'&&!/^(same|easier|better|fine|ok)$/.test(t)){tell('Please choose how it feels now. Stay at rest while you decide.');return}
 state.response=responses[0]
 if(!checkNo)return ask('second','Rest for a moment. If you’re still comfortable and cleared for it, would you like the steps for one more movement, '+programs[planIndex()].moves[1][0].toLowerCase()+'?',['Guide me through it','Finish here'])
 return finishChat()
 case 'second':
 if(ans==='Guide me through it'){checkNo=1;moveStep=0;state.response='';return promptMove()}
 return finishChat()
 case 'end':
 if(ans==='View next steps')return openChatResult()
 if(ans==='Add a note')return ask('note','What else would you like your clinician to know?')
 if(ans==='What should I track?'){tell('Note what you did, pain before and after, changes in day-to-day tasks, and how you feel the next morning. Stop if symptoms worsen. Share these notes at your visit.');return}
 if(/worse|hurts more|more pain/.test(t))holdStory({level:2,reason:'You describe worsening symptoms. Stop and arrange medical review.'})
 tell('I’ve added your message to the visit notes.');return finishChat()
 case 'note':tell('Your note will be included in the visit summary.');return finishChat()
 }
}
function leaveChat(){
 chatting=false;state.step=1;paint();window.scrollTo(0,0)
}
function openChatResult(){
 if(!risk()&&(!programs[planIndex()]||state.response!==responses[0])){
  tell('There is no completed movement check for this plan. Let’s confirm the painful area and your answers before showing exercises.')
  askArea();drawPanel();return
 }
 resultsFrom=1;chatting=false;go(5)
}
function startConversation(){
 chatting=true;state.step=1
 if(!chatLog.length){
 ask('story',chatStart);if(state.custom){tell(state.custom,true);suggested=storyDetails(state.custom);if(risk())finishChat();else askArea()}
 if(state.selected.includes('Chest')||storyRisk?.level>=2)finishChat()
 }else if(storyRisk?.level>=2||risk()?.level>=2)finishChat()
 else if(askedArea&&patientArea()!==askedArea){state.response='';askArea()}
 else if(phase!=='story'&&phase!=='end'){state.response='';askArea()}
 else if(reportStamp!==(state.report?.text||''))chatReportChanged()
 paint()
 if(window.matchMedia?.('(max-width:760px)').matches)$('#question').scrollIntoView({block:'start',behavior:'instant'})
}
function drawChat(q){
 q.className='panel conversation'
 const log=chatLog.map((x,i)=>'<div class="bubble '+(x.user?'mine':'guideText')+(i===chatLog.length-1&&phase==='end'&&risk()?' consequential':'')+'">'+esc(x.text)+'</div>').join('')
 const warning=phase==='safety'?'<div class="chatFlags"><strong>Emergency signs</strong><ul>'+[...redFlags.slice(0,3),redFlags[4]].map(s=>'<li>'+s+'.</li>').join('')+'</ul><strong>Urgent signs</strong><p>'+urgent+'.</p></div>':''
 const choices=quick.map(s=>{
 const multi=phase==='quality'||phase==='history'
 const selected=multi&&state[phase]?.includes(s)
 return action('sayChat',esc(s),'quick'+(selected?' marked':'')+(/^(Confirm |View next|Cleared and|Yes, that|Guide me)/.test(s)?' confirm':'')+(phase==='pain'?' num':''),'','data-value="'+esc(s)+'"'+(multi&&!s.startsWith('Confirm')?' aria-pressed="'+!!selected+'"':''))
 }).join('')
 q.innerHTML='<div class="chatHeading"><div><h1>Guided chat</h1><p>'+privateGuide+'</p></div>'+'<div class="entryLinks"><button class="vEnter" type="button" data-voice>Call Forma</button>'+action('leaveChat','Use form','chatLink','clipboard-list')+'</div>'+'</div>'+
 '<div class="thread" id="thread" role="log" aria-label="Conversation">'+log+warning+'<div class="replies">'+choices+'</div></div>'+
 '<div class="chatComposer"><div class="chatBelow">'+
 (phase==='check'&&!risk()?moveButton(programs[planIndex()].moves[checkNo]):'')+(phase==='end'&&!risk()?.level?action('medHelp','Pain relief options','textlink'):'')+(phase==='story'?'<p class="chatWarning">This guide can miss symptoms. '+action('safety','Check urgent signs','textlink')+' before starting. Leave out identifying details.</p>':'')+
 (phase==='end'?action('chatResult','View next steps','textlink','clipboard-check'):'')+
 '</div><div class="composeBox"><textarea rows="2" maxlength="15000" id="chatText" aria-label="Your message" placeholder="'+(phase==='story'?'Write your story here…':'Type a reply or add detail…')+'">'+esc(draft)+'</textarea><div class="chatActions">'+action('report',state.report?'Report attached':'Add report','textlink',state.report?'file-check-2':'paperclip')+action('chatSend','Send','sendBtn','','aria-label="Send message"')+'</div></div><div class="chatMeta">'+action('safety','Help & safety','textlink','shield-check')+action('restart','Start over','textlink','rotate-ccw')+'</div></div>'
 const th=$('#thread'),latest=$$('.bubble',th).at(-1)
 if(latest)th.scrollTop=Math.min(th.scrollHeight-th.clientHeight,Math.max(0,latest.offsetTop-20))
 if(phase!=='story')gentleReveal(latest)
}
function handleChat(b){
 const act=b.dataset.act
 if(act==='startChat')return startConversation()
 if(act==='leaveChat')return leaveChat()
 if(act==='chatResult')return openChatResult()
 const userText=act==='chatSend',t=userText?$('#chatText').value:b.dataset.value
 if(!t.trim()){$('#chatText').focus();return}
 if(userText)draft=''
 sendChat(t,!userText)
 if(!chatting)return
 drawPanel()
 if(userText&&!window.matchMedia?.('(max-width:760px)').matches)$('#chatText').focus({preventScroll:true})
}
document.addEventListener('input',e=>{if(e.target.id==='chatText'){draft=e.target.value;e.target.style.height='auto';e.target.style.height=Math.min(136,e.target.scrollHeight)+'px'}})
document.addEventListener('keydown',e=>{if(!dialog.open&&e.target.id==='chatText'&&!e.isComposing&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();handleChat($('[data-act="chatSend"]'))}})

