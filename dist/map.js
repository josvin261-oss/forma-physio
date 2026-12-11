const systems={skin:'Skin',joints:'Joint tissues',muscles:'Muscles',deep:'Deep muscles',skeleton:'Bones',vessels:'Vessels',nerves:'Nerves',organs:'Organs'}
const sysInfo={
 joints:['Joint tissues','Explore the ligaments, tendons, bursae and joint capsules included in this atlas.'],
 skin:['Explore the body','Drag to rotate the body. Tap an area to separate its layers, then select a muscle, bone or vessel.'],
 deep:['Deep muscles','These muscles sit beneath the surface muscles. Choose one to highlight it or view it in isolation.'],
 organs:['Internal organs','Inspect a selection of organs in the head and torso. A medical examination is needed to assess pain here.'],...atlas}
let engine=null,model=null,desired='',mapArea='',lastHit='',loading=false
function viewerState(area='',key='skin',open=false,keep=false){
 if(circling)endCircle()
 mapArea=area;layer=key;spread=open
 if(area)focusArea=area
 else if(!keep)focusArea=''
 if(!keep)back=Number(['Lower back','Upper back','Calf'].includes(region(area)))
 desired=JSON.stringify([area,key,open])
 engine?.show(area,key,open,!!back,keep)
}
function drawViewer(){
 const v=$('.viewer');if(!v)return
 v.className='viewer atlas-viewer'+(expanded?' expanded':'')
 if(!$('#body3d',v)){
 v.innerHTML='<div class="atlas-floor"></div><canvas id="body3d" tabindex="0" aria-label="3D body. Drag to rotate, scroll or pinch to zoom, Shift-drag to pan. Use the arrow keys to rotate, plus and minus to zoom, or Home to reset."></canvas><div id="mapBar"></div><div id="hoverTip" hidden></div><div id="mapWait" role="status"></div>'
 try{engine=window.createAtlas($('#body3d'),mapEvent)}catch(e){mapEvent('error',e);return}
 }
 if(!engine)return
 if(desired!==JSON.stringify([mapArea,layer,spread]))viewerState(mapArea,layer,spread)
 mapTools()
}
function mapEvent(type,d){
 const v=$('.viewer',heldWorkspace);if(!v)return
 const load=$('#mapWait',v),tip=$('#hoverTip',v)
 if(type==='hover'){
 const hit=d?.hit
 tip.hidden=!hit
 if(hit){
 const r=v.getBoundingClientRect()
 tip.textContent=hit.key==='skin'?hit.area:hit.name
 tip.style.left=Math.max(8,Math.min(r.width-tip.offsetWidth-8,d.x-r.left+12))+'px'
 tip.style.top=Math.max(5,d.y-r.top-tip.offsetHeight-12)+'px'
 }
 return
 }
 if(type==='loading'){loading=true;load.innerHTML='<i></i> Loading 3D anatomy…';return}
 if(type==='error'){loading=false;load.innerHTML='Unable to load this layer. '+action('retry3d','Retry','textlink');console.warn('Map unavailable',d);return}
 if(type==='tap'){
 if(loading)return
 tip.hidden=true;lastHit=d.area
 if(!model.area&&d.key==='skin'){
 if(view==='assessment'&&state.step===1&&!state.selected.includes(d.area))toggleArea(d.area,true)
 focusArea=d.area
 viewerState(d.area,'skin',true)
 if(chatting&&view==='assessment')chatMapChange()
 }else{
 if(!model.area)focusArea=d.area
 engine.select(d.id)
 }
 return
 }
 if(type==='ready'||type==='selected'){
 model=d;syncPain();loading=false;load.innerHTML=''
 if(view==='rehab')return
 mapTools();if(view==='anatomy')drawPanel()
 }
}
function mapTools(){
 const v=$('.viewer'),bar=$('#mapBar');if(!v||!bar)return
 const m=model||{mode:'skin',area:'',names:[]},chosen=m.picked
 const single=m.alone,split=m.split&&!single,local=!!m.area,plain=!local&&!split&&!single
 v.classList.toggle('in-parts',!!split)
 v.classList.toggle('in-close',local||single)
 v.classList.toggle('at-home',plain)
 v.classList.toggle('tiny-area',!!m.area&&m.area.length>11)
 v.classList.toggle('has-picked',!!chosen)
 v.dataset.layer=m.mode
 const orient='<div class="orientation" aria-label="Body orientation">'+['Front','Back'].map((n,i)=>action('face3d',n,'','','data-side="'+i+'" aria-pressed="'+(back===i)+'"')).join('')+'</div>'
 const home=action('home3d','Whole body','back-body','rotate-ccw')
 const layersUI='<div class="layers" aria-label="Anatomy layers">'+['skin','muscles','skeleton','vessels','nerves'].map(k=>'<button class="layer" data-act="system3d" data-value="'+k+'" aria-pressed="'+(k===m.mode)+'">'+'<img src="assets/atlas/'+k+'.webp" alt="">'+systems[k]+'</button>').join('')+'</div>'
 const top=(plain?orient:home)+tool('expand',expanded?'Exit full screen':'View full screen',expanded?'minimize':'maximize','expand')
 const zoomers='<div class="zoom">'+tool('zoomIn3d','Zoom in','plus')+tool('zoomOut3d','Zoom out','minus')+tool('recenter3d','Reset view','scan')+'</div>'
 const cap=m.area?'<div class="areaLabel">'+esc(m.area)+'</div>':''
 const labels=split?'<div class="gridNames">'+m.names.map(k=>action('system3d',systems[k],'gridTag','','data-value="'+k+'"')).join('')+'</div>':''
 const mark=chosen&&view==='assessment'&&state.step===1&&focusArea&&!state.selected.includes(focusArea)?action('mark3d','Mark pain','textlink'):''
 const selected=chosen?'<div class="pickedPart"><span>'+esc(chosen)+'</span>'+mark+action('isolate3d',single?'Show all':'Isolate','textlink')+tool('deselect3d','Clear structure','x')+'</div>':''
 const browse=action('browse3d',plain&&m.mode==='skin'?'Layers':'Structures','atlas-browse','layers-3')
 bar.innerHTML=top+(!single?browse:'')+(plain?layersUI:'')+labels+cap+
 (!single?action('explode3d',split?'Reassemble':'Exploded view','explode '+(split?'on':''),split?'fold-horizontal':'unfold-horizontal','aria-pressed="'+split+'"'):'')+
 zoomers+selected+(view==='assessment'&&state.step===1&&plain&&m.mode==='skin'?circleControls():'')+(split?'<label class="spacing">Spacing<input aria-label="Layer spacing" type="range" id="space3d" min="0" max="100" value="100"></label>':'')+(plain&&!chosen?'<div class="drag-hint">'+ico('rotate-3d')+' Drag to rotate</div>':'')+
 (!split&&!plain&&!single?'<div class="layerChip">'+esc(systems[m.mode])+'</div>':'')+
 ''
}
function setModelLayer(k){
 if(circling)endCircle()
 if(dialog.open)dialog.close()
 viewerState(mapArea,k,false,true)
}
function structureList(items){
 return items.length?items.map(x=>'<button class="partRow" data-act="pick3d" data-num="'+x.id+'"><span>'+esc(x.label)+'</span><small>'+esc(systems[x.key])+'</small></button>').join(''):'<p class="hint">No matching structures in this view. Choose another layer or return to the whole body.</p>'
}
function browseAtlas(){
 const m=model;if(!m)return
 modal(m.area||'3D anatomy','<div class="systemOptions">'+Object.keys(systems).filter(k=>!mapArea||k!=='organs'||['Neck','Head','Chest','Abdomen','Upper back','Lower back'].includes(region(mapArea))).map(k=>action('system3d',systems[k],'choice','','data-value="'+k+'" aria-pressed="'+(!m.split&&m.mode===k)+'"')).join('')+'</div>'+
 (m.mode==='skin'&&!m.split?'<h3>Explore an area</h3><p>Choose a region to see its layers. Left and right refer to the person shown.</p><div class="regionMenu">'+areaNames.filter(n=>!areas[region(n)][0]||n!==region(n)).map(n=>action('region3d',n,'choice','','data-value="'+n+'"')).join('')+'</div>':
 '<div class="searchbox">'+ico('search')+'<input id="partQuery" aria-label="Search structures" placeholder="Search visible structures" autocomplete="off"></div><div class="structureList" id="partList">'+structureList(m.items)+'</div>')+
 '<p class="hint">This educational model shows selected structures. Thin vessels and nerves are enlarged for visibility. '+link('assets/atlas/credits.txt','Model credits')+'</p>')
}
document.addEventListener('input',e=>{
 if(e.target.id==='space3d'){engine.space(+e.target.value/100);$('.gridNames').style.opacity=String(Math.max(0,(+e.target.value-65)/35))}
 if(e.target.id==='partQuery')$('#partList').innerHTML=structureList(model.items.filter(x=>e.target.value.toLowerCase().trim().split(/\s+/).every(s=>(x.label+' '+systems[x.key]).toLowerCase().includes(s))))
})
function handleAtlas(b){
 const {act,value,num,side}=b.dataset
 switch(act){
 case 'mark3d':if(focusArea&&!state.selected.includes(focusArea)){toggleArea(focusArea,true);mapTools();if(chatting)chatMapChange()}break
 case 'retry3d':if(engine)viewerState(mapArea,layer,spread);else location.reload();break
 case 'face3d':back=Number(side);engine.orient(!!back);mapTools();break
 case 'home3d':if(circling)endCircle();lastHit='';viewerState();break
 case 'zoomIn3d':engine.magnify(1.35);break
 case 'zoomOut3d':engine.magnify(1/1.35);break
 case 'recenter3d':engine.reset(!!back);break
 case 'system3d':setModelLayer(value);break
 case 'explode3d':if(circling)endCircle();viewerState(mapArea,'skin',!spread,true);break
 case 'browse3d':browseAtlas();break
 case 'isolate3d':engine.isolate(!model.alone);break
 case 'deselect3d':engine.select(-1);break
 case 'region3d':dialog.close();if(view==='assessment'&&state.step===1&&!state.selected.includes(value))toggleArea(value,true);viewerState(value,'skin',true);if(chatting)chatMapChange();break
 case 'pick3d':dialog.close();if(!mapArea)focusArea='';engine.select(+num);engine.isolate(true);break
 }
}
function anatomyPanel(){
 const m=model||{mode:'skin'},a=sysInfo[m.mode],n=m.area||focusArea
 return '<div class="eyebrow">'+ico('layers-3')+'Anatomy explorer</div>'+intro(esc(m.picked||m.area||(m.split?'Separated layers':a[0])),m.split?'Choose a structure on the model to highlight it. Select a layer name to see it on its own.':a[1])+
 '<div class="systemOptions">'+Object.entries(systems).filter(([k])=>!mapArea||k!=='organs'||['Neck','Head','Chest','Abdomen','Upper back','Lower back'].includes(region(mapArea))).map(([k,label])=>action('system3d',label,'choice','','data-value="'+k+'" aria-pressed="'+(!m.split&&m.mode===k)+'"')).join('')+'</div>'+
 (m.picked?'<div class="notice">'+ico('focus')+'<div>'+esc(systems[m.items[m.id].key])+' · '+esc(m.picked)+'<br>'+action('isolate3d',m.alone?'Show surrounding structures':'Isolate structure','textlink')+'</div></div>':'')+
 action('browse3d',m.mode==='skin'&&!m.split?'Browse body areas':'Find a structure','secondary','search')+
 (n?'<div class="notice">'+ico('info')+'<div><strong>'+esc(n)+'</strong><p>'+anatomyHint(n)+'</p></div></div>':'')+
 '<p class="hint">This is a simplified educational model. Fine nerve branches and vessels are enlarged for visibility. A pain location cannot identify the injured structure. '+link('assets/atlas/credits.txt','Model credits')+'</p>'+
 action(n?'addAtlas':'toAssessment',n?'Assess '+esc(n.toLowerCase()):'Go to assessment','primary full')
}
