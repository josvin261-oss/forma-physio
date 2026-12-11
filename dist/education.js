// Educational examples, selected by reported location and existing safety rules.
const painEducation={
 Neck:['Muscles or small joints in the neck can feel sore after a long time in one position.','Neck muscles support the head and work with the joints when you turn to look over a shoulder.','Vary your position during longer desk or driving sessions and take comfortable movement breaks.'],
 Shoulder:['Pain when reaching can come from shoulder muscles, tendons or the joint.','Several muscles and their tendons guide the ball of the upper arm as it lifts. Reaching farther from the body increases the effort required.','When reaching is comfortable again, start with lighter objects close by before adding more overhead work.'],
 'Upper arm':['Soreness can come from muscles used in lifting. Pain felt in the upper arm can also come from the shoulder.','The upper-arm muscles bend and straighten the elbow. Their tendons transfer that pull to bone.','Rebuild lifting with a manageable weight before increasing repetitions or load.'],
 Elbow:['Repeated gripping or lifting can make tissues near the elbow sensitive.','Several forearm muscles attach near the elbow. Gripping a handle with the hand also loads those attachments.','Alternate gripping tasks with other work and rebuild heavier tasks gradually.'],
 Forearm:['Soreness with gripping or turning the hand may involve forearm muscles or their tendons.','Forearm muscles move the wrist and fingers. Holding a tool can keep them working even while your arm looks still.','Break longer gripping or keyboard sessions into shorter periods and vary the task.'],
 Wrist:['The wrist joint and tendons crossing it can both cause discomfort during repeated hand tasks.','Finger tendons cross the wrist. A tight grip can load the wrist even when it hardly moves.','Vary repetitive hand tasks and rebuild the length of gripping sessions gradually.'],
 Hand:['Repeated gripping can irritate finger joints or the tendons that move them.','Tendons run from the forearm into the fingers. Curling the fingers pulls on the tendons and loads the small finger joints.','Take breaks during sustained gripping. Resume demanding hand tasks in short bouts as comfort returns.'],
 'Lower back':['Low back pain often has no single identifiable tissue source. Muscles and joints can both contribute.','The trunk muscles and spine share the work of bending, lifting and keeping you upright. Several structures can produce pain in the same place.','Vary sitting and standing when practical. Build back toward your usual walking or lifting in manageable steps.'],
 Hip:['Muscles, tendons or the hip joint can contribute to pain around the hip. Pain can also be felt here from the back.','The side hip muscles help hold the pelvis level while weight shifts onto one leg during a step.','When walking is comfortable, add distance gradually before adding hills or faster walking.'],
 Thigh:['Front or back thigh muscles can feel sore after unfamiliar activity. A nearby joint can also cause pain here.','The quadriceps straighten the knee and the hamstrings bend it. Walking downhill asks muscles to control movement under load.','Build up distance, hills or speed separately so that an increase in demand is easier to notice.'],
 Knee:['A sensitive knee joint, the muscles around it or their tendon attachments can all cause pain during tasks such as climbing stairs.','The thigh muscles pull through the kneecap to straighten the knee. When you lower yourself down a step, they control the bend while supporting your weight.','When level walking is comfortable, reintroduce short flights of stairs before longer climbs. Increase one part of the activity at a time.'],
 Shin:['Changes in running or walking can be associated with shin soreness. Muscle and bone pain can overlap.','The shin bone bears weight with each step. Nearby muscles control the foot as it meets the ground.','If impact keeps hurting or one spot on the bone is tender, stop impact activity and get assessed before building it up.'],
 Calf:['Calf muscles can become sore after extra walking or uphill work. New calf swelling, redness or warmth needs urgent review.','The calf muscles pull on the Achilles tendon to push the foot off the ground. Uphill walking asks more of this movement.','Once comfortable and medically appropriate, add distance on level ground before increasing hills or speed.'],
 Ankle:['A twist can irritate the soft tissues around the ankle. Ligament sprains and other injuries can feel similar.','Ligaments connect bones and help limit excessive movement. Muscles and tendons help control where the foot lands.','After recovery, rebuild comfortable walking on level ground before uneven surfaces. Ask whether balance training would suit you.'],
 Foot:['Joints, tendons or tissues under the sole can all contribute to foot pain.','The foot takes weight as it lands and helps push you forward. A longer walk repeats that cycle more often.','Return to comfortable walking distances first. Build up time on your feet before increasing speed or hills.']
}
const dailyAdjustment={
 Knee:'If stairs are the trigger, use the handrail and break up longer climbs. Choose a shorter, level route for now if that feels easier.',
 'Upper arm':'Bring objects closer to your body and reduce painful lifting for now.',
 Thigh:'Ease back from running or uphill walking if it reproduces the soreness. Keep ordinary walking within a comfortable range.',
 Shin:'Pause running and jumping while the shin is painful. Get it checked if weight-bearing hurts or tenderness is focused on one small spot.',
 Calf:'Avoid hills and forceful push-off if those provoke the pain. New one-sided swelling, warmth or redness warrants urgent assessment.',
 Foot:'Choose comfortable supportive footwear and shorter periods on your feet. Avoid repeatedly testing a painful step.'
}
const learnLabels=['What might explain it','What to do now','Why it can hurt','Reducing future flare-ups']
const learningSources=[
 ['NHS · Joint pain','https://www.nhs.uk/symptoms/joint-pain/'],
 ['AAOS · Muscles, tendons and ligaments','https://orthoinfo.aaos.org/en/diseases--conditions/sprains-strains-and-other-soft-tissue-injuries/'],
 ['IASP · Understanding pain','https://www.iasp-pain.org/resources/terminology/#pain']
]
function learnPlan(r){
 const names=[...new Set(state.selected.map(region))],entry=names.length===1?painEducation[names[0]]:null
 if(r?.level>=2)return [
  'Several conditions can feel similar. Your symptoms need an in-person assessment before assuming a muscle or joint injury.',
  care(r.level).join('. ')+' Stop movement checks and do not delay care to finish the app.',
  'Different tissues and organs can produce pain in the same region. A body map cannot distinguish them or rule out a serious cause.',
  'Prevention depends on the cause. After assessment, ask which activities are safe to resume and which changes need urgent review.'
 ]
 if(!entry)return [
  names.length>1?'You marked more than one region. The symptoms may be related or have different causes. One movement check cannot distinguish them.':'There is not enough information here to name a cause. The location, when it started and what brings it on can help a clinician narrow it down.',
  r?'Follow existing restrictions and pause activities that worsen symptoms. Arrange an assessment before starting exercises.':'Describe the location, onset and warning signs first. Avoid repeatedly provoking the pain to investigate it.',
  'The nervous system processes signals from many tissues. The place where you feel pain does not always identify where it started.',
  'Track the task, how long you did it and how you felt later. Once the cause and restrictions are clearer, ask how to build back toward that task.'
 ]
 let possible=entry[0]
 if(state.cause===causes[1])possible+=' You reported repeated activity. Note any recent increase in how long, how often or how hard you did it.'
 if(state.cause===causes[2]&&names[0]!=='Ankle')possible+=' After a twist, muscles or ligaments can be involved. An examination can help distinguish them.'
 const now=r?'Pause the provoking activity, follow any restrictions and arrange a clinician review before starting new exercises.':(dailyAdjustment[names[0]]||programs[planIndex()]?.advice||'Temporarily reduce the task that provokes the pain.')+' Notice how ordinary activity feels later that day and the next morning. Ease back if symptoms worsen.'
 const later=r?'Ask which activities are safe before making a return plan. A topic for that conversation is how to rebuild the tasks you need at home or work.':entry[2]
 return [possible,now,entry[1]+' Pain intensity alone cannot tell you how much tissue damage there is.',later]
}
function learnAnswer(input,r){
 const t=input.toLowerCase().replace(/[’']/g,'')
 if(/\b(?:diclofenac|medicine|medication|tablet|dose|pharmacist|prescription)\b/.test(t))return ''
 let i=-1
 if(/\bprevent(?:ion)?\b|flare.?ups?|avoid (?:it|this) (?:again|in future)|keep (?:it|this) from|stop (?:it|this) (?:coming|happening)/.test(t))i=3
 else if(/\bscience\b|why (?:does|is|would|can).*(?:hurt|pain|sore)|why (?:it|this) hurts|how (?:does|do).*(?:tendon|muscle|joint).*work/.test(t))i=2
 else if(/what (?:might|could|may) (?:explain|cause|be causing|it be)|what(?: is|s) (?:it|this|wrong)\b|which (?:tissue|muscle|bone)|what (?:did i|is) (?:injure|hurt)|what.*causing (?:the|my) pain/.test(t))i=0
 else if(/what (?:should|can|do) i do (?:right )?now|what to do now/.test(t))i=1
 if(i<0)return ''
 const plan=learnPlan(r)
 if(r?.level>=2)return i===1?plan[1]:plan[1]+' '+plan[i]
 if(i===1&&!r&&state.step!==5&&phase!=='end')return 'Ease off the task that makes it worse and follow existing restrictions. Complete the warning-sign and history questions before trying a movement check.'
 return plan[i]
}
function carePlan(r){
 const title=state.selected.length===1?'Understanding your '+esc(state.selected[0].toLowerCase()):'Understanding your symptoms',refs=learningSources.slice()
 if(state.selected.some(n=>region(n)==='Knee'))refs.unshift(['NHS · Knee pain','https://www.nhs.uk/symptoms/knee-pain/'])
 if(state.selected.some(n=>region(n)==='Lower back'))refs.unshift(['NHS · Back pain','https://www.nhs.uk/conditions/back-pain/'])
 return '<section class="planStrip learningPlan" aria-label="Educational care plan"><span class="eyebrow">Your care plan</span><h2>'+title+'</h2><p>These are possibilities to discuss with a clinician. A pain location alone cannot confirm a diagnosis.</p>'+learnPlan(r).map((v,i)=>'<div class="learningPoint"><h3>'+learnLabels[i]+'</h3><p>'+esc(v)+'</p></div>').join('')+(!r||r.level<2?action('medHelp','Discuss pain relief with a pharmacist','secondary','heart-handshake'):'')+'<div class="learningRefs"><span>Sources and further reading</span><div class="references">'+refs.map(([n,u])=>link(u,n)).join('')+'</div></div></section>'
}

