const sources = ["https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-knee-problems","https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-back-pain/","https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/neck-and-back-problems-and-conditions/exercises-for-neck-problems","https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-shoulder-problems","https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-ankle-pain","https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/leg-and-foot-problems-and-conditions/exercises-for-hip-problems/","https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-elbow-problems","https://www.nhsinform.scot/illnesses-and-conditions/muscle-bone-and-joints/arm-shoulder-and-hand-problems-and-conditions/exercises-for-wrist-hand-and-finger-problems/"]
const evidence=[
['Sprains and strains','https://www.nhs.uk/conditions/sprains-and-strains/'],
['Joint pain','https://www.nhs.uk/symptoms/joint-pain/'],
['Blood clot symptoms','https://www.nhs.uk/conditions/deep-vein-thrombosis-dvt/'],
['Back pain warning signs','https://www.cuh.nhs.uk/patient-information/back-pain/'],
['Stroke symptoms','https://www.nhs.uk/conditions/stroke/symptoms/'],
['Chest pain','https://www.nhs.uk/symptoms/chest-pain/'],
['Head injury','https://www.nhs.uk/conditions/head-injury-and-concussion/']]
const layers={muscles:'Muscles',skeleton:'Bones',vessels:'Vessels',nerves:'Nerves'}
const atlas={
 muscles:['Muscular system','Muscles pull on bones through tendons to move and steady your joints. Opposing groups work together to control the speed and range of a movement.','The deltoid helps lift your arm.','The quadriceps straighten the knee.','The calf muscles help lift your heel.'],
 skeleton:['Skeletal system','Bones support your body and protect organs. A joint is where bones meet. Cartilage helps them glide and ligaments help keep them stable.','The shoulder blade meets the upper arm at a ball-and-socket joint.','The pelvis transfers weight from the spine to the legs.','The kneecap sits in front of the knee joint.'],
 vessels:['Blood vessels','Arteries carry blood away from your heart. Veins return blood to it. In this illustration, red represents arteries and blue represents veins.','The brachial artery runs through the upper arm.','The femoral vessels travel through the upper thigh.','Deep and superficial veins help return blood from the legs.'],
 nerves:['Nervous system','Your brain and spinal cord exchange signals with the rest of your body through nerves. They help you sense touch and coordinate movement.','Nerves from the neck travel into the shoulder and arm.','The spinal cord runs within the spinal canal.','The sciatic nerve passes through the buttock and down the back of the thigh.']
}
const areas={
 Head:[0,-1,'headache face jaw skull temple forehead chin scalp ear eyes'],
 Neck:[0,2,'cervical throat'],
 Shoulder:[1,3,'rotator cuff deltoid collarbone trap trapezius'],
 'Upper arm':[1,3,'bicep tricep arm'],
 Elbow:[1,6,'tennis golfer arm'],
 Forearm:[1,6,'arm'],
 Wrist:[1,7,'hand carpal'],
 Hand:[1,7,'fingers thumb palm knuckles'],
 Chest:[0,-1,'rib sternum heart breast thorax'],
 Abdomen:[0,-1,'stomach belly abdominal gut'],
 'Upper back':[0,-1,'thoracic shoulder blades mid back spine'],
 'Lower back':[0,1,'lumbar low back waist spine lumbago sciatica sacrum tailbone'],
 Hip:[1,5,'glute buttocks pelvis'],
 Groin:[1,-1,'pelvic'],
 Thigh:[1,0,'quad hamstring leg'],
 Knee:[1,0,'patella leg kneecap'],
 Shin:[1,4,'lower leg tibia'],
 Calf:[1,4,'lower leg calves'],
 Ankle:[1,4,'achilles heel sprain'],
 Foot:[1,4,'heel toes feet sole arch']
}
const common=['Neck','Shoulder','Lower back','Hip','Knee','Ankle']
const programs=[
 {name:'Knee',kind:'Knee strain & stiffness',region:'Lower body',spot:[38,68],advice:'Break long walks into shorter trips. Avoid deep squats and twisting on a planted foot while the knee is sore.',later:'Build up level walking before returning to stairs for exercise or running. A knee that locks or gives way needs assessment.',moves:[
 ['Heel slide','Lie on your back with your legs resting on the bed.','Slide the affected heel a little towards you, keeping it supported.','Pause briefly, then slide it back to your starting position.'],
 ['Thigh tightening','Lie with your leg straight and supported.','Gently tighten the front of your thigh so the back of your knee eases towards the bed.','Hold for two seconds. Release completely.']]},
 {name:'Lower back',kind:'Low back stiffness',region:'Spine',spot:[50,36,1],advice:'Change position regularly. Keep up comfortable everyday activity and avoid staying in bed for long periods.',later:'Gradually extend comfortable walks. Ask a physiotherapist about returning to lifting before adding heavier loads.',moves:[
 ['Small knee rolls','Lie on your back with knees bent, feet flat and shoulders relaxed.','Let both knees drift a little to one side, keeping your shoulders down.','Return to centre, then repeat to the other side.'],
 ['Pelvic tilt','Rest on your back with your knees bent and feet flat.','Slowly rock your pelvis until your lower back moves gently towards the bed.','Let the muscles relax and return to a neutral position.']]},
 {name:'Neck',kind:'Neck tension & stiffness',region:'Spine',spot:[50,15,1],advice:'Change position during desk work. Keep frequently used items within easy reach so you do not hold your head turned for long periods.',later:'Return to your usual tasks in short blocks. Stop if movement brings on dizziness, headache or symptoms in an arm.',moves:[
 ['Seated head turn','Sit with your back supported and look ahead. Relax both shoulders.','Slowly turn your head a little to one side. Keep your chin level.','Return to centre. If comfortable, repeat to the other side.'],
 ['Gentle side tilt','Sit upright with shoulders relaxed and eyes forward.','Let one ear move a short distance towards that shoulder. Keep the shoulder down.','Return slowly to the centre and repeat on the other side.']]},
 {name:'Shoulder',kind:'Shoulder overuse',region:'Upper body',spot:[74,22],advice:'Keep objects close to your body and pause repeated overhead work. Rest your forearm on a cushion when sitting.',later:'Reintroduce reaching below shoulder height first. Wait to add overhead loads until you can reach comfortably and have discussed this with your clinician.',moves:[
 ['Supported arm swing','Stand next to a sturdy table. Support yourself with the other hand.','Lean forward slightly and relax the affected arm towards the floor.','Let it swing gently forward and back once in a small arc. Return upright with support.'],
 ['Side-to-side swing','Support yourself on a sturdy table with your other hand.','Lean forward a little so your affected arm hangs comfortably.','Let it swing a short distance from side to side, then settle.']]},
 {name:'Ankle & foot',kind:'Ankle sprain recovery',region:'Lower body',spot:[64,91],advice:'Choose supportive footwear. Avoid uneven ground, impact and sudden changes of direction while symptoms settle.',later:'When cleared to bear weight, rebuild comfortable level walking before hills or running. Get help if the ankle feels unstable.',moves:[
 ['Seated ankle bend','Sit on a chair with your leg supported and the heel resting on the floor.','Slowly point the toes a little away from your shin.','Bring them back towards you without forcing a stretch.'],
 ['Seated heel lift','Sit on a firm chair with your feet flat. Only try this when cleared to bear weight.','Keeping your toes down, slowly raise your heels a short distance.','Pause, then lower gently.']]},
 {name:'Hip',kind:'Hip stiffness & mobility',region:'Lower body',spot:[65,44],advice:'Use a stable chair that is easy to rise from. Shorten your stride and reduce long periods of standing if they bring on symptoms.',later:'Add time to comfortable walks gradually. If pain makes you limp or the hip catches, have it examined.',moves:[
 ['Supported leg slide','Stand facing a sturdy counter with both hands on it. Only try this if steady and able to bear weight.','Keep your trunk upright. Move the affected leg slightly behind you without arching your back.','Bring the foot back under you slowly.'],
 ['Supported side lift','Hold a sturdy counter with both hands. Stand tall with both feet facing ahead.','Keeping your trunk still, lift the affected leg slightly out to the side.','Lower the foot gently and pause with your weight even.']]},
 {name:'Elbow & forearm',kind:'Elbow overuse',region:'Upper body',spot:[20,36],advice:'Reduce repetitive gripping and heavy carrying for now. Use two hands and take breaks during desk or tool work.',later:'Increase time on everyday tasks before adding grip resistance or returning to racket sports.',moves:[
 ['Elbow bend','Sit upright and let your arm relax at your side.','Bend the elbow slowly, moving your hand towards your shoulder only as far as feels easy.','Lower the hand again without forcing the elbow straight.'],
 ['Forearm turn','Sit with the elbow next to your side, bent to a right angle.','Gently turn your palm towards the ceiling, then back towards the floor.','Return to the middle with your thumb upwards.']]},
 {name:'Wrist & hand',kind:'Hand and wrist stiffness',region:'Upper body',spot:[89,50],advice:'Keep your wrist in a comfortable neutral position. Break up typing or gripping and set down heavy items with two hands.',later:'Start with light everyday tasks. Get an assessment for reduced grip, persistent tingling or loss of hand control.',moves:[
 ['Open and close','Rest your forearm on a table with the hand relaxed.','Gently curl your fingers towards your palm without squeezing.','Slowly straighten the fingers and relax.'],
 ['Finger spread','Rest your palm on a table with your wrist straight.','Spread your fingers slightly apart, keeping them comfortable.','Bring them gently back together.']]}
]
const emergency='New chest pain, trouble breathing, fainting, facial droop, sudden weakness, difficulty speaking or a sudden severe headache'
const spineAlert='New bladder or bowel changes, numbness around the groin, or pain, weakness or numbness in both legs'
const trauma='Major accident, a misshapen limb, a crack during injury, or an injured area that is numb, cold or discoloured'
const urgent='Fever with pain, a hot swollen joint, one swollen painful leg or arm, rapidly worsening pain, or new weakness or tingling'
const redFlags=[emergency,spineAlert,trauma,urgent,'Unable to walk, bear weight or use the injured area','Unsure about these symptoms','None of these']
const histories=['Previous injury here','Recent surgery or fracture','A diagnosis or movement restriction','Pregnancy or recent birth','Cancer, osteoporosis or a blood clot','Blood thinners or long-term steroids','Unexplained weight loss or persistent night pain','None of these']
const onsets=['Past 3 days','4–14 days','2–6 weeks','Over 6 weeks']
const causes=['Gradually','Repeated activity','Twist or strain','Fall or impact','Unsure']
const pains=['Aching','Stiff','Sharp','Burning','Tingling or numb','Swollen']
const responses=['Comfortable','Pain increased','New weakness or numbness','Unable to do it','Skipped']
const stopLine='Stop if pain increases or you notice new symptoms. If you feel worse later or the next morning, pause and contact a clinician.'
const caution='These examples are for adults with mild, uncomplicated symptoms. Follow any restrictions from your clinician first.'

