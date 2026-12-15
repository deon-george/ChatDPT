import test from 'node:test'
import assert from 'node:assert/strict'
import {answer} from '../src/engine.js'
import data from '../src/resume.json' with {type:'json'}
const cases={
 'Deon George':['Who are you?','Hello','Introduce yourself','Tell me about Deon','What are your interests?'],
 'Kottayam':['Where are you from?','Where do you live?','Your hometown?'],
 'Python':['Technical skills','Your programming languages?','Do you know C?','HTML','CSS','Which technologies do you know?'],
 'Linux':['OS','Do you know Linux?','Operating systems?','Windows'],
 'Figma':['tools','Canva','VS Code'],
 'Agentic AI':['AI skills','prompt engineering'],
 'Malayalam':['Languages spoken','Do you speak English?'],
 'Mathematics':['Where did you study?','Education','college?','B.Tech','school','qualifications'],
 'IPSR':['internships?','work experience','marketing','Where have you worked?'],
 'National Cadet':['NCC','cadet','Certificates'],
 'Byte Arena':['Volunteer','Byte Arena'],
 'Level 4':['MuLearn','musprint'],
 'Bio-Mimicry':['awards','achievements','prizes','competitions'],
 '+91':['contact','How can I reach you?','your phone number'],
 'doesn’t cover':['salary','capital of France','age','email'],
 'Deon George’s projects':['projects','What have you built?','games'],
 'résumé':['CV','download resume']
}
for(const [expected,questions] of Object.entries(cases))
 for(const q of questions)test(q,()=>assert.ok(answer(q).text.includes(expected),answer(q).text))
for(const [i,q] of ['CRM','Armstrong','travel','Chrome extension','OpenCV','Scratch','cybersecurity','RAG'].entries()){
 test(q+' and follow-ups',()=>{
  const p=data.items[i]
  assert.equal(answer(p.title).topic,p.title)
  const a=answer(q)
  assert.equal(a.topic,p.title)
  assert.ok(answer('How does it work?',a.topic).text.includes(p.body))
  assert.ok(Object.values(answer('Give me its GitHub link',a.topic).links).includes(p.url))
 })
}
for(const q of ['GitHub stats','Show my contributions','Top languages','How long is your streak?','GitHub activity','commits','productive time','profile views','GitHub trophies']){
 test(q,()=>assert.equal(answer(q).topic,'github'))
}
test('GitHub profile and project links remain distinct',()=>{
 assert.equal(answer('GitHub').links.GitHub,data.socials.GitHub)
 assert.equal(answer('PaperMatch GitHub link').topic,'PaperMatch')
})
for(const q of ['Who is Deon George?','Tell me about Deon','About yourself','Who are you?','എന്നെപ്പറ്റി പറയൂ']){
 test(q+' displays profile image',()=>assert.equal(answer(q).topic,'profile'))
}
for(const [q,name] of [
 ['show my friends','friends'],
 ['another self photo','Another self Photo'],
 ['college life','College Life'],
 ['show me family photos','Family'],
 ['tell me about my family','Family']
]){
 test(q+' selects matching image',()=>assert.equal(answer(q).topic,'image:'+name))
}

test('small talk responds as the portfolio assistant',()=>{
 for(const prompt of ['Hai','Hello!','How are you?','How old are you?','I love you','How you doing?', "What's up?"]){
  assert.equal(answer(prompt).topic,'conversation',prompt)
 }
 assert.match(answer('Who are you?').text,/Chat Deon's Portfolio Transformer/)
})

test('ChatDPT identity questions give its full form',()=>{
 for(const prompt of ['What is ChatDPT?', 'Tell me about ChatDPT', 'What does ChatDPT stand for?', 'ChatDPT full form', 'പോർട്ട്ഫോളിയോ ChatDPT പറ്റി പറയൂ']){
  const reply=answer(prompt)
  assert.match(reply.text,/Chat Deon's Portfolio Transformer/,prompt)
  assert.equal(reply.topic,'conversation',prompt)
 }
})

test('current weather accepts a city or asks for one',()=>{
 assert.equal(answer('weather in Kottayam today?').location,'Kottayam')
 assert.equal(answer('How’s the weather?').topic,'weather:location')
 assert.equal(answer('Kottayam','weather:location').location,'Kottayam')
 assert.equal(answer('New Delhi, India','weather:location').location,'New Delhi, India')
 assert.equal(answer('Weather in Delhi tomorrow?').topic,'conversation')
 assert.notEqual(answer('Show me your weather API project').topic,'weather')
})
