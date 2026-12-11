const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)]
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const phoneIcon='<path d="M7 3H4.8c-1 0-1.8.8-1.7 1.8.9 8.6 7.6 15.3 16.1 16.2 1.1.1 1.8-.7 1.8-1.7v-2.1c0-.7-.4-1.2-1-1.4l-3.4-1.2c-.5-.2-1.1 0-1.4.4l-1.4 1.6a14.1 14.1 0 0 1-6.4-6.4l1.5-1.3c.4-.4.6-1 .4-1.5L8.2 3.9c-.2-.6-.7-.9-1.2-.9Z"/>'
const ico=n=>'<svg class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true">'+(icons[n]||(n==='phone'?phoneIcon:''))+'</svg>'
$$('[data-icon]').forEach(i=>i.outerHTML=ico(i.dataset.icon))
const main=$('#main'),dialog=$('#modal')
const fresh=()=>({step:1,circles:[],custom:'',selected:[],intensity:5,onset:'',cause:'',quality:[],alerts:[],history:[],age:'',notes:'',report:null,response:'',done:[]})
let state=fresh(),view='assessment',layer='skin',back=0,zoom=1,panX=0,panY=0,spread=false,expanded=false,focusArea='',library='All',libraryQ='',reportJob=0,reportFile='',mode='',drag=null,suppress=false,resultsFrom=4,searchIndex=-1
const areaNames=Object.keys(areas).flatMap(n=>areas[n][0]?[n,'Left '+n.toLowerCase(),'Right '+n.toLowerCase()]:[n])
function region(n){const raw=(n||'').replace(/^(Left|Right) /,'');return raw.charAt(0).toUpperCase()+raw.slice(1)}
const link=(url,label)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>'
const action=(act,label,cls='secondary',icon='',extra='')=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+extra+'>'+(icon?ico(icon):'')+label+'</button>'
const tool=(act,name,icon,cls='',disabled=false)=>action(act,'',cls,icon,'title="'+name+'" aria-label="'+name+'" '+(disabled?'disabled':''))
function currentView(){
 if(circling)endCircle()
 view=['rehab','anatomy'].includes(location.hash.slice(1))?location.hash.slice(1):'assessment'
 if(dialog.open)dialog.close()
 for(const e of [$('header'),$('footer')])e.inert=false
 expanded=false;document.body.classList.remove('no-scroll');if(view!=='rehab'&&model?.area)focusArea=model.area;paint();window.scrollTo(0,0)
}
function gentleReveal(node){
 if(!node?.animate||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return
 node.animate([{opacity:.50,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:200,easing:'cubic-bezier(.2,.65,.3,1)'})
}
let lastScreen='',heldWorkspace=null
function paint(){
 $$('nav a').forEach(a=>{const active=a.dataset.nav===view;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 document.body.dataset.view=view;const screen=view==='assessment'?view+state.step:view
 const changed=screen!==lastScreen
 lastScreen=screen
 if(view==='rehab'){main.innerHTML=rehabView();filterCards();if(changed)gentleReveal($('.library'));return}
 if(!heldWorkspace){
  heldWorkspace=document.createElement('div')
  heldWorkspace.innerHTML='<div class="atlasCard"><div class="atlasHead"><span class="atlasName"><span class="mapGlyph" aria-hidden="true">'+ico('layers-3')+'</span>Body map</span><span class="atlasActions"><button type="button" class="mapList" data-act="pickList">Use area list</button><button type="button" class="mapHelp" data-act="mapHelp">Map controls</button></span></div><section class="viewer" aria-label="Interactive body map"></section></div><section class="panel" id="question"></section>'
 }
 heldWorkspace.className='workspace'+(state.step!==1&&view==='assessment'?' later':'')
 if(!heldWorkspace.isConnected)main.replaceChildren(heldWorkspace)
 $('#question').inert=expanded
 drawPanel();drawViewer()
 if(changed)gentleReveal($('#question'))
}
function drawPanel(){
 const q=$('#question');if(!q)return
 if(view==='assessment'&&chatting){drawChat(q);return}
 q.className='panel '+(view==='anatomy'?'anatomy':state.step===1?'initial':'follow')
 q.innerHTML=view==='anatomy'?anatomyPanel():[null,stepOne,stepTwo,stepThree,stepFour,resultView][state.step]()
 if(view==='assessment'&&state.step===1)updatePicks()
}
function resetZoom(){zoom=1;panX=panY=0}
function go(step){
 if(circling)endCircle();state.step=step;if((step===4||step===5)&&engine)viewerState();if(step<4)state.response='';if(step!==5)state.done=[]
 if(step===1&&!mapArea)spread=false
 paint();window.scrollTo(0,0)
 const h=$('h1',main);if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
}
function toggleArea(n,fromMap=false){
 if(circling)endCircle()
 if(view==='anatomy'){focusArea=n;drawPanel();drawViewer();return}
 if(state.step!==1)return
 const arr=state.selected,root=region(n),remove=arr.includes(n)||(!fromMap&&root===n&&arr.some(t=>region(t)===root))
 state.selected=arr.filter(x=>!(x===n||x===root||(root===n&&region(x)===root)))
 if(!remove)state.selected.push(n)
 else state.circles=state.circles.map(loop=>loop.filter(p=>state.selected.includes(p.name))).filter(loop=>loop.length)
 syncPain()
 if(!fromMap&&!remove){
 if(['Calf','Upper back','Lower back'].includes(root))back=1
 if(['Abdomen','Chest','Groin','Shin'].includes(root))back=0
 }
 if(!fromMap&&!remove&&engine)viewerState(n,'skin',true)
 if(remove&&mapArea&&region(n)===region(mapArea))viewerState()
 if($('#lookup'))$('#lookup').value=''
 closeSearch();updatePicks();drawViewer();$('#live').textContent=n+(remove?' removed':' selected')
}
function updatePicks(){
 const list=$('#picked');if(!list)return;const counter=$('#areaCount');if(counter)counter.textContent=state.selected.length?state.selected.length+' selected':''
 list.innerHTML=state.selected.map(n=>action('removeArea',esc(n)+ico('x'),'tag','','data-value="'+esc(n)+'" aria-label="Remove '+esc(n)+'"')).join('')
 $('#lookup').placeholder=state.selected.length?'Add another area':'Search for a body area'
 if($('#common').childElementCount){
  for(const b of $$('.area-shortcut'))b.setAttribute('aria-pressed',state.selected.some(n=>region(n)===b.dataset.value))
 }else $('#common').innerHTML=common.map(n=>{let yes=state.selected.some(x=>region(x)===n);return action('common',areaIcon(n)+'<span>'+n+'</span>','area-shortcut','','data-value="'+n+'" aria-pressed="'+yes+'"')}).join('')
 if($('#err'))$('#err').textContent=''
 const note=$('.viewer-picks');if(note)note.textContent=state.selected.join(' · ')
}
function searchArea(){
 const input=$('#lookup'),query=input.value.trim().toLowerCase(),m=$('#matches')
 let answers=areaNames.filter(n=>query.split(/\s+/).every(s=>(n+' '+areas[region(n)][2]).toLowerCase().includes(s)))
 if(!query)answers=Object.keys(areas)
 else answers.sort((a,b)=>Number(b.toLowerCase().startsWith(query))-Number(a.toLowerCase().startsWith(query)))
 m.innerHTML=answers.length?answers.map((n,i)=>'<button id="opt'+i+'" type="button" role="option" aria-selected="'+state.selected.includes(n)+'" data-match="'+esc(n)+'">'+esc(n)+ico(state.selected.includes(n)?'check':'plus')+'</button>').join(''):'<p>Try a body area such as knee, neck or wrist.</p>'
 m.hidden=false;input.setAttribute('aria-expanded','true');searchIndex=-1
}
function focusAreaSearch(){const el=$('#lookup');if(!el)return;el.focus();el.scrollIntoView({block:'center',behavior:'instant'});searchArea()}
function closeSearch(){const list=$('#matches');if(!list)return;list.hidden=true;$('#lookup').setAttribute('aria-expanded','false');$('#lookup').removeAttribute('aria-activedescendant')}
const stepLabel=n=>'<div class="routeProgress"><div class="routeLine"><span>YOUR ASSESSMENT</span><span>Step '+n+' of 4</span></div><ol aria-label="Assessment progress">'+['Location','Symptoms','History','Movement'].map((word,i)=>'<li'+(i+1===n?' aria-current="step"':'')+' class="'+(i+1<n?'passed':i+1===n?'here':'')+'"><i aria-hidden="true"></i>'+word+'</li>').join('')+'</ol></div>'
const intro=(title,sub)=>'<div class="intro"><h1>'+title+'</h1><p>'+sub+'</p></div>'
function attach(){
 const r=state.report
 return '<button class="attach" data-act="report"><span class="attach-icon">'+ico(r?'file-check-2':'paperclip')+'</span><span>'+(r?'Review report':'Add a report')+(r?'<small>'+esc(r.name)+'</small>':'')+'</span>'+ico(r?'chevron-right':'plus')+'</button>'
}
const err=()=>'<p id="err" class="error" tabindex="-1" role="alert"></p>'
function stepOne(){
 return stepLabel(1)+intro('Where does it hurt?','Tap the body, circle a sore spot, or choose an area from the list.')+
 '<div class="talkRow"><span>Prefer to talk?</span><div><button class="vEnter" type="button" data-voice>'+ico('phone')+'Call Forma</button>'+action('startChat',chatLog.length?'Resume chat':'Guided chat','chatLink','messages-square')+'</div></div>'+
 '<div class="select-area"><label class="fieldCap" for="lookup">Body area <span id="areaCount"></span></label><div class="search"><div class="searchbox">'+ico('search')+'<div id="picked" class="chips picked"></div><input id="lookup" aria-label="Search body areas" role="combobox" autocomplete="off" aria-autocomplete="list" aria-controls="matches" aria-expanded="false" placeholder="Search for a body area">'+tool('dropdown','Show body areas','chevron-down')+'</div><div id="matches" class="matches" role="listbox" aria-label="Body areas" aria-multiselectable="true" hidden></div></div></div>'+
 '<div class="common"><div class="group-title">Common areas</div><div class="chips" id="common"></div></div>'+
 '<div class="intensity"><div class="title-row"><label class="group-title" for="pain">Pain intensity</label><output for="pain" class="score"><b id="score">'+state.intensity+'</b> / 10</output></div><input type="range" min="0" max="10" id="pain" style="--filled:'+(state.intensity*10)+'%" value="'+state.intensity+'"><div class="scale"><span>0 &nbsp; No pain</span><span>Worst pain &nbsp; 10</span></div></div>'+
 '<div class="extras">'+action('customNote',state.custom?'Edit your story':'Add your story','moreNote','notebook-text')+attach()+'</div><div class="continue">'+err()+action('next','Continue','primary full')+'</div>'
}
function choices(key,title,opts,multi=false,stack=false){
 const selected=o=>multi?state[key].includes(o):state[key]===o
 return '<fieldset><legend>'+title+'</legend><div class="chips '+(stack?'stack':'')+'">'+opts.map(o=>'<button type="button" class="choice" aria-pressed="'+selected(o)+'" data-key="'+key+'" data-value="'+esc(o)+'" '+(multi?'data-multi="true"':'')+'>'+(stack?'<span class="box '+(multi?'':'round')+'">'+(selected(o)?ico('check'):'')+'</span>':'')+esc(o)+'</button>').join('')+'</div></fieldset>'
}
const actions=(label='Continue')=>'<div class="navend">'+err()+'<div class="row">'+action('back','Back','secondary')+action('next',label,'primary')+'</div></div>'
function stepTwo(){
 return stepLabel(2)+intro('What are you feeling?','First, check for warning signs. Select all that apply.')+
 choices('alerts','Do you have any of these symptoms?',redFlags,true,true)+
 (state.alerts.length&&state.alerts[0]!==redFlags[6]?alertBlock(risk()):'')+
 (state.alerts.includes(redFlags[6])?choices('onset','When did this start?',onsets)+choices('cause','How did it start?',causes)+choices('quality','How does it feel?',pains,true):'')+
 actions(state.alerts.length&&!state.alerts.includes(redFlags[6])?'See care guidance':'Continue')
}
function stepThree(){
 return stepLabel(3)+intro('Your health history','These details help decide whether a movement check is appropriate.')+
 choices('age','How old are you?',['Under 18','18–64','65 or older'])+choices('history','Does any of this apply to you?',histories,true,true)+
 '<div class="field"><label for="notes">Anything else for your clinician? <span>(optional)</span></label><textarea id="notes" maxlength="1500" placeholder="Previous treatment, medication or other health details…">'+esc(state.notes)+'</textarea><p class="hint">These notes are included in your summary. The app does not assess them.</p></div>'+attach()+actions()
}
function planIndex(){return areas[region(state.selected[0])]?.[1]??-1}
function stepFour(){
 const prog=programs[planIndex()]
 if(!prog)return resultView()
 return stepLabel(4)+intro('Try one gentle movement','For your '+esc(state.selected[0].toLowerCase())+'. Try it once only if you feel steady, comfortable and free to move.')+
 '<div class="notice">'+ico('info')+'<div>Stay within an easy range. Stop immediately if symptoms increase, or skip this check.</div></div>'+movement(prog.moves[0])+
 choices('response','How did that feel?',responses,false,true)+actions('See my guidance')
}
const movement=m=>'<div class="movement"><h3>'+m[0]+'</h3>'+moveButton(m)+'<ol>'+m.slice(1).map(x=>'<li>'+x+'</li>').join('')+'</ol></div>'



