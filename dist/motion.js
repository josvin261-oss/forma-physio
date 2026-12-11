// Illustrated kinematic demonstrations. Motions are deliberately small and unresisted.
const motionNames=programs.flatMap(p=>p.moves.map(m=>m[0]))
function moveButton(m){return action('motionHelp','Watch the movement','demoButton','eye','data-value="'+esc(m[0])+'"')}
function motionDiagram(n,t){
 const ph=.5-.5*Math.cos(t*Math.PI*2),g='#19654b',dg='#153e30',skin='#bb8063',far='#c3d3c8',ink='#365a48'
 const l=(a,b,c,w=5)=>'<path d="M'+a.join(' ')+' L'+b.join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>'
 const curve=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
 const poly=(p,c)=>'<path d="M'+p.map(a=>a.join(' ')).join(' L')+' Z" fill="'+c+'"/>'
 const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const ring=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="12" fill="#d8783417" stroke="#c96634" stroke-width="1.4" stroke-dasharray="3 3"/>'
 const joint=(a,length,degrees)=>[a[0]+length*Math.cos(degrees*Math.PI/180),a[1]+length*Math.sin(degrees*Math.PI/180)]
 const head=(x,y,deg=0,turn=1)=>'<g transform="translate('+x+' '+y+') rotate('+deg+')">'+l([0,7],[0,17],skin,8)+'<ellipse cy="-1" rx="10" ry="13" fill="'+skin+'"/>'+poly([[turn*6,-4],[turn*12,2],[turn*7,3]],skin)+curve('M-8 -4 Q-10 -17 1 -15 Q10 -15 10 -6',dg,4)+'</g>'
 const torso=(neck,hip,w=16)=>{let dx=hip[0]-neck[0],dy=hip[1]-neck[1],len=Math.hypot(dx,dy),ax=dy/len,ay=-dx/len;return poly([[neck[0]-ax*w,neck[1]-ay*w],[neck[0]+ax*w,neck[1]+ay*w],[hip[0]+ax*(w-3),hip[1]+ay*(w-3)],[hip[0]-ax*(w-3),hip[1]-ay*(w-3)]],g)}
 const limb=(a,b,c,col=skin,width=9)=>l(a,b,col,width+2)+l(b,c,col,width)+circle(c[0],c[1],width*.52,col)
 const foot=(a,deg=0,col=dg)=>l(a,joint(a,17,deg),col,7)
 const floor=l([30,158],[274,158],'#b9cfc0',2)
 const bench=(x,y,w)=>l([x,y],[x+w,y],'#6a8979',5)+l([x+5,y+2],[x+5,158],'#9db4a5',3)+l([x+w-6,y+2],[x+w-6,158],'#9db4a5',3)
 const chair=bench(102,111,54)+l([104,108],[101,69],'#6a8979',5)
 let fig='',caption=''
 if(n<=3){
 const lift=n===0?ph*31:n===1?3*(1-ph):0,knee=n<2?[181,133-lift]:[181+ph*(n===2?13:0),98+(n===2?ph*9:0)],heel=n<2?[232-(n===0?ph*24:0),140]:[216,140],hip=[139,134-(n===3?ph*3:0)]
 fig=bench(43,147,219)+head(66,129,-90)+torso([82,135],hip,9)+l([136,134],[157,134],dg,14)+limb([151,135],[186,137],[238,139],far,9)+limb(hip,knee,heel,skin,10)+foot(heel,-82)+l([91,136],[122,140],skin,6)+ring(n===3?137:knee[0],n===3?134:knee[1])
 caption=['Keep the heel supported','Gently tighten the front of the thigh','Allow a small side-to-side roll','Rock the pelvis gently'][n]
 if(n===2){fig=bench(46,146,210)+head(88,121,-65)+torso([101,127],[153,135],12)+limb([147,132],[157+ph*18,83+ph*4],[201,136],far,10)+limb([154,136],[178+ph*18,92+ph*4],[215,141],skin,10)+foot([215,141],-4)+ring(178+ph*18,92+ph*4)}
 if(n===1)fig+=curve('M153 122 Q163 '+(116-ph*4)+' 176 123','#d68c49',2)
 }else if(n===4||n===5){
 let hx=150+(n===5?ph*8:0)
 fig=bench(111,145,78)+torso([150,74],[150,130],25)+l([127,80],[121,123],skin,9)+l([173,80],[179,123],skin,9)+head(hx,53,n===5?ph*16:0,n===4?ph:0)+circle(hx+(n===4?ph*6:0),51,1.45,dg)+l([136,135],[130,152],dg,14)+l([164,135],[171,152],dg,14)+ring(150,70)
 caption=n===4?'Turn gently, keeping the chin level':'Tilt the ear a little toward the shoulder'
 }else if(n===6||n===7){
 const hand=[150+(n===6?13:19)*Math.sin(t*2*Math.PI),126],should=[149,69]
 fig=bench(188,92,65)+limb([119,102],[107,127],[98,154],far,10)+foot([98,154],0)+limb([126,104],[130,129],[124,154],skin,10)+foot([124,154],-6)+torso(should,[122,105],12)+head(161,51,29)+limb([155,71],[178,84],[204,88],skin,7)+limb(should,[(149+hand[0])/2,98],hand,skin,8)+ring(hand[0],hand[1])
 caption=n===6?'Let the relaxed arm swing forward and back':'Let the relaxed arm swing side to side'
 }else if(n===8||n===9){
 const knee=[167,111],ankle=[n===8?187:169,n===8?149:149-ph*7]
 fig=chair+head(123,49)+torso([122,65],[125,103],12)+l([124,105],knee,dg,15)+limb([125,70],[138,86],[153,97],skin,6)+l(knee,ankle,skin,10)+(n===8?foot(ankle,-38+ph*38):l(ankle,[188,153],dg,7))+ring(...ankle)
 caption=n===8?'Point the toes gently, then return':'Keep toes down as the heel lifts'
 }else if(n===10||n===11){
 const hip=[139,99],deg=90+ph*16,ankle=joint(hip,53,deg)
 fig=bench(183,84,64)+head(142,34)+torso([141,50],hip,13)+limb([142,101],[149,127],[149,153],far,10)+foot([149,153])+limb(hip,joint(hip,27,deg),ankle,skin,10)+foot(ankle)+limb([149,53],[161,70],[189,81],skin,7)+ring(...hip)
 caption=n===10?'Slide the leg behind you, keeping the trunk still':'Move the leg a little to the side'
 }else if(n===12||n===13){
 const elbow=[151,108],hand=joint(elbow,39,n===12?60-ph*106:-4)
 fig=chair+head(131,43)+torso([130,58],[128,105],13)+l([126,106],[162,111],dg,14)+l([162,111],[171,152],skin,10)+foot([171,152])+limb([138,61],elbow,hand,skin,8)+ring(...(n===12?elbow:hand))
 if(n===13)fig+='<ellipse cx="'+(hand[0]+4)+'" cy="'+hand[1]+'" rx="8" ry="'+(2+ph*3)+'" fill="'+(ph>.5?'#d8a387':skin)+'"/>'
 caption=n===12?'Bend the elbow, then lower slowly':'Turn the palm up and down with the elbow supported'
 }else{
 fig=bench(74,149,155)+l([148,141],[148,108],skin,19)+'<rect x="128" y="80" width="42" height="43" rx="15" fill="'+skin+'"/>'
 for(let j=0;j<4;j++){
 let base=[131+j*10,91],len=[24,32,29,22][j],angle=-90+(n===15?(j-1.5)*ph*14:0),mid=joint(base,len*.55,angle),tip=joint(mid,len*.51,n===14?angle+ph*134:angle)
 fig+=limb(base,mid,tip,skin,7);if(n===14&&ph>.4)fig+=circle(tip[0],tip[1],2.7,'#d9ab8d')
 }
 fig+=limb([132,109],[119,101],[115-(n===15?ph*4:0),92],skin,8)+ring(150,95);caption=n===14?'Curl the fingers without squeezing, then open':'Spread the fingers slightly, then relax'
 }
 return '<svg class="kinematics" viewBox="0 0 304 180" role="img" aria-label="'+esc(motionNames[n])+' movement illustration"><rect width="304" height="180" rx="14" fill="#eef6ee"/>'+floor+fig+'</svg><div class="demoCaption">'+esc(caption)+'</div>'
}
let animFrame=0
function showMotion(name){
 const idx=motionNames.indexOf(name),r=risk()
 if(r){modal('Movement paused',alertBlock(r));return}
 if(idx<0)return
 const move=programs[Math.floor(idx/2)].moves[idx%2]
 modal(esc(name),'<p class="hint">Illustrated movement guide. Watch first. Only try it if you are cleared, comfortable and steady.</p><div id="demostage"></div><div class="demoPlay"><button id="runDemo" class="primary">Play motion</button><input id="demoTime" type="range" min="0" max="100" value="0" aria-label="Movement demonstration position"></div><ol class="demoSteps">'+move.slice(1).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><p>'+stopLine+'</p>')
 let progress=0,playing=false,last=0
 const stage=$('#demostage'),bar=$('#demoTime'),btn=$('#runDemo')
 function render(t){stage.innerHTML=motionDiagram(idx,t);bar.value=Math.round(t*100)}
 function frame(ts){if(!dialog.open||!stage.isConnected||!playing)return;progress=(progress+Math.min(65,ts-last)/4600)%1;last=ts;render(progress);animFrame=requestAnimationFrame(frame)}
 bar.oninput=()=>{playing=false;cancelAnimationFrame(animFrame);btn.textContent='Play motion';progress=bar.value/100;render(progress)}
 btn.onclick=()=>{playing=!playing;btn.textContent=playing?'Pause motion':'Play motion';last=performance.now();cancelAnimationFrame(animFrame);if(playing)animFrame=requestAnimationFrame(frame)}
 render(0)
}
