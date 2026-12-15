import {weatherLocation,weatherTopic,weatherLocationTopic,validLocation} from './weather.js'
import data from './resume.json' with {type:'json'}
import {profiles} from './search.js'
import imageData from './images.json' with {type:'json'}
const {items,roles,skills,socials}=data
const aliases={
 customer:'crm|customer management',armstrong:'fifo|ipc|named pipes',travel:'travel|itinerary|multi agent',
 pocket:'diary|chrome extension|notes',retro:'gesture|opencv|pygame|mediapipe|space shooter',
 scratch:'scratch|spaceship',singham:'security|cybersecurity|phishing|malware|qr',
 papermatch:'paper match|rag|research paper|pptx|similarity'
}
const normalize=s=>s.toLowerCase().replace(/['’]s\b/g,'').replace(/[^a-z0-9]+/g,' ').trim()
function projectScore(item,q){
 const title=normalize(item.title)
 const contains=s=>(' '+q+' ').includes(' '+s+' ')
 const alias=Object.entries(aliases).find(([key])=>title.includes(key))
 let score=contains(title)?10:0
 if(alias&&alias[1].split('|').some(contains))score+=8
 for(const word of new Set(title.split(' '))){
  if(word.length>2&&!['system','project','the','and','based','tech','fest','game'].includes(word)&&contains(word))score+=5
 }
 return score
}
export const missingTopic='missing'
export function answer(input,previous){
 const q=normalize(input)
 const name=data.name
 const bio='About '+name+'\n\n'+data.summary
 const result=(text,links={},topic=null)=>({text,links,topic})
 const conversation=text=>result(text,{},'conversation')
 const identity="I’m ChatDPT, short for Chat Deon's Portfolio Transformer. I can answer questions about "+name+"."
 if(/^(?:(?:what (?:is|s)|tell me about|about|explain) (?:the )?)?(?:portfolio )?chatdpt(?: portfolio| full form)?$|^(?:what (?:is|s) (?:the )?)?full form of chatdpt$|^what does chatdpt stand for$/.test(q))
  return conversation(identity)
 if(/^(hi+|hai+|hey+|hello+)( there| chatdpt| chatgpt)?$|^good (morning|afternoon|evening)$/.test(q))
  return conversation('Hello! I’m ChatDPT. What would you like to know about '+name+'?')
 if(/^(how are you|how are you doing|how you doing|how s it going|how it going|how are things|what s up|what up|hows it going)( today| chatdpt)?$/.test(q))
  return conversation('I’m here and ready to help! How are you doing?')
 if(/^(how old are you|what is your age|what s your age|what your age|your age)$/.test(q))
  return conversation('I’m a portfolio assistant, so I don’t have a human age.')
 if(/^(i love you|love you|i like you)( chatdpt| so much)?$/.test(q))
  return conversation('That’s kind of you! I’m glad you stopped by.')
 if(/^(thanks|thank you|thanks a lot|thank you so much)$/.test(q))
  return conversation('You’re welcome!')
 if(/^(bye|goodbye|see you|see you later|good night)$/.test(q))
  return conversation('See you later!')
 if(/\b(weather|temperature)\b/.test(q) && !/\b(projects?|repositories|repo|api|github)\b/.test(q)){
  if(/\b(tomorrow|forecast|next week|yesterday|next month)\b/.test(q))
   return conversation('I can check current weather. Try asking “Weather in Kottayam.”')
  const location=weatherLocation(input)
  if(validLocation(location))return {...result('Checking the weather for '+location+'…',{},weatherTopic),location}
  return result('Which city would you like the weather for?',{},weatherLocationTopic)
 }
 const stopWords=new Set(['a','an','the','my','me','i','show','display','picture','pictures','photo','photos','image','images','of','for','please','can','you','your','about'])
 const imageMatch=imageData.map(image=>{
  const tokens=normalize(image.name).split(' ').filter(token=>token.length>2&&!stopWords.has(token))
  const matched=tokens.filter(token=>(' '+q+' ').includes(' '+token+' ')).length
  return {image,tokens,matched}
 }).filter(entry=>entry.tokens.length>0&&entry.matched===entry.tokens.length).sort((a,b)=>b.matched-a.matched||b.tokens.length-a.tokens.length)[0]
 if(imageMatch)return result(imageMatch.image.name,{},'image:'+imageMatch.image.name)
 if(/^(who are you|who is deon|who is deon george|about you|about yourself|about deon|about deon george|tell me about deon|tell me about deon george|tell me about yourself|introduce yourself|deon george|deon)$/.test(q) || /എന്നെപ്പറ്റി|എന്നെ കുറിച്ച്|ഡിയോണിനെ കുറിച്ച്/.test(input))
  return result(q==='who are you' ? identity : bio,{},'profile')
 if(/\b(contributions?|contributed|streaks?|commits?|productive time|top languages|profile views|github trophies|github stats|github statistics|github analytics|github activity|github contributions|pull requests?)\b/.test(q) ||
    (/\bgithub\b/.test(q)&&/\b(stats|statistics|analytics|activity|languages|stars|graphs?|charts?)\b/.test(q)) ||
    /കോൺട്രിബ്യൂഷൻ|ഗിറ്റ്ഹബ് സ്റ്റാറ്റ്സ്/.test(input))
  return result(name+'’s GitHub activity',{'Open GitHub profile':socials.GitHub},'github')
 const missing=()=>result(name+'’s résumé doesn’t cover that. Try asking about his skills, education or a project like PaperMatch.',{},missingTopic)
 if(/\b(salary|age|birthday|email|cgpa|gpa|married|address|hobbies)\b/.test(q)&&!q.includes('singham'))return missing()
 const ranked=items.map(item=>({item,score:projectScore(item,q)})).sort((a,b)=>b.score-a.score)
 const follow=/\b(it|its|that project|this project|repo|repository|link|stack|source code|more details)\b/.test(q)||q==='tell me more'
 const p=ranked[0].score?ranked[0].item:follow?items.find(i=>i.title===previous):null
 if(p){
  const label=p.url.includes('github.com')?'GitHub repository':'Scratch project'
  return result(p.title+'\n\n'+p.body,{[label]:p.url},p.title)
 }
 if(/\b(projects?|built|developed|portfolio|games?)\b/.test(q)){
  const filter=/\bgames?\b/.test(q)?/game/i:/\bai\b/.test(q)?/multi-agent|ai-powered|retrieval-augmented/i:null
  const list=filter?items.filter(i=>filter.test(i.body)):items
  return result(name+'’s projects. Select one to explore it.\n',{},'projects:'+list.map(i=>items.indexOf(i)).join(','))
 }
 if(/\b(resume|cv|download)\b/.test(q))return result('Download '+name+'’s résumé.',{'Download résumé':'/deonGeorge.pdf'})
 if(/\b(contact|phone|connect|reach|number|call|social)\b/.test(q))return result('You can reach '+name+' at '+data.phone+' or through these profiles.',socials)
 if(!(previous===weatherLocationTopic&&/^(in )?kottayam$/.test(q))&&/\b(location|live|based|hometown|from|kottayam)\b/.test(q)&&!q.includes('college'))return result(name+' is from '+data.location+'.')
 if(/\b(awards?|achievements?|won|prizes?|competitions?|accomplishments?|ideathon)\b/.test(q))return result(data.awards)
 if(/\b(education|college|degree|school|studying|study|studied|qualifications?|university|academic|b tech|mathematics|graduation|graduate)\b/.test(q))return result(data.education.replace(/Kerala\n/g,'Kerala\n\n').replace('Anakkal\n','Anakkal\n\n'))
 const role=[/design team|saei|posters/,/mulearn|musprint|scratchx/,/intern|ipsr|marketing/,/\bncc\b|cadet|certificate/,/volunteer|byte arena/].findIndex(r=>r.test(q))
 if(role>=0&&!q.includes('profile'))return result(roles[role])
 if(/\binstagram\b/.test(q))return result('Find '+name+' on Instagram.',{Instagram:profiles.Instagram})
 for(const key of Object.keys(socials))if(q.includes(key.toLowerCase()))return result('Find '+name+' on '+key+'.',{[key]:socials[key]})
 if(/\b(repo|repository|source code)\b/.test(q))return result('Explore '+name+'’s repositories.',{GitHub:socials.GitHub})
 const category=[/\b(programming|coding languages|python|html|css|c)\b/,/\b(tools|figma|canva|git|vs code|adobe)\b/,/\b(os|linux|macos|windows|operating systems?)\b/,/\b(ai|ml|prompt engineering)\b/].findIndex(r=>r.test(q))
 if(category>=0&&!/interest|passion/.test(q))return result(skills.split('\n')[category])
 if(/\b(skills?|technologies|technical|stack|expertise)\b/.test(q))return result(skills.replaceAll('\n','\n\n'))
 if(/\b(languages?|speak|english|malayalam)\b/.test(q))return result(name+' speaks '+data.languages.replace(', ',' and ')+'.')
 if(/\b(experience|work|worked|jobs?|roles?|career)\b/.test(q))return result(roles.join('\n\n'))
 if(/^(hi|hey|hello|hey there|hello deon)$|\b(introduce|introduction|interests?|passionate|passion|summary|your name)\b/.test(q))return result(bio,{},'profile')
 if(previous===weatherLocationTopic){
  const location=input.trim().replace(/^in\s+/i,'').replace(/[!?]+$/,'')
  if(validLocation(location))return {...result('Checking the weather for '+location+'…',{},weatherTopic),location}
 }
 return missing()
}
