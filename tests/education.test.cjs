const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
function start(){
 const ctx=vm.createContext({icons:{},window:{addEventListener(){}},document:{querySelectorAll(){return []},querySelector(){return null},addEventListener(){}}})
 for(const f of ['data','core','app','map','chat','education','care'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',f+'.js'),'utf8'),ctx)
 return code=>vm.runInContext(code,ctx)
}
test('a routine phrase does not mask the emergency sign in the same reply',()=>{
 const run=start();run("state.selected=['Left knee'];phase='trend';quick=['Improving','About the same','Getting worse'];sendChat('My knee is better but I now have chest pain')")
 assert.equal(run('risk().level'),3);assert.equal(run('phase'),'end');assert.match(run('chatLog.at(-1).text'),/emergency/i)
})
test('the existing emergency rule takes precedence over an urgent flag',()=>{
 const run=start();run('state.alerts=[redFlags[3]];state.response=responses[2]');assert.equal(run('risk().level'),3)
})
test('every mapped location has four nonempty explanations; urgent plans stay assessment-first',()=>{
 const run=start();for(const name of run('Object.keys(areas)')){run('state.selected=['+JSON.stringify(name)+']');const plan=run('learnPlan(risk())');assert.equal(plan.length,4);for(const p of plan)assert(p.length>20)}
 run("state.selected=['Left knee'];state.cause=causes[1];phase='end'")
 assert.match(run("freeAnswer('Why does it hurt on stairs?')"),/kneecap/);assert.match(run("freeAnswer('What can I do now?')"),/handrail/);assert.match(run("freeAnswer('How can I prevent a flare-up?')"),/level walking/)
 run('state.report={restricted:true}');assert.match(run("freeAnswer('What can I do now?')"),/restrictions/)
 run("state.selected=['Chest']");assert.match(run("freeAnswer('How can I prevent it?')"),/emergency/i);assert.doesNotMatch(run('carePlan(risk())'),/data-act="medHelp"/)
})
test('unreported pain score remains unknown when an early warning leads directly to results',()=>{
 const run=start();run("state.selected=['Chest'];storyRisk={level:3,reason:'Warning sign'}")
 assert.match(run('resultView()'),/Pain score not recorded/);assert.doesNotMatch(run('resultView()'),/Pain 5\/10/)
})
test('an incomplete movement check cannot unlock a routine exercise plan in chat',()=>{
 const run=start();run("state.selected=['Left knee'];state.response='';phase='end';chatting=true;openChatResult()")
 assert.equal(run('phase'),'area');assert.equal(run('chatting'),true)
})
