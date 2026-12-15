export const profiles={
 GitHub:'https://github.com/deon-george',
 LinkedIn:'https://www.linkedin.com/in/deon-george-vadakkel/',
 Instagram:'https://www.instagram.com/deongeorgevadakkel/'
}
export const searchSources=['GitHub','Web']
export function targets(question,topic,mode){
 if(mode==='off')return []
 if(mode==='on')return searchSources
 const q=question.toLowerCase()
 if(/github|ഗിറ്റ്ഹബ്/.test(q))return ['GitHub']
 if(/web search|search the web|search online|linkedin|instagram|ലിങ്ക്ഡിൻ|ലിങ്ക്ഡ്ഇൻ|ഇൻസ്റ്റാഗ്രാം|ഇൻസ്റ്റഗ്രാം/.test(q))return ['Web']
 if(/latest|recent|activity|about deon|who is deon|who are you|introduce|social media/.test(q))return searchSources
 if(/family|friends|college life|photos?|captions?|reels?|images?|certificat|intern|education|experience|career|qualification|college|study|work history|achievements?|events?|awards?|posts?/.test(q))return ['Web']
 if(/പ്രോജക്ട്|പ്രോജക്റ്റ്|projects?|repository|repositories|repo\b|programming|skills?|python|react|javascript|coding|technology|cybersecurity/.test(q))return searchSources
 if(topic==='missing'||!topic)return ['Web']
 if(topic==='github'||(!topic.includes(':')&&topic!=='profile'))return ['GitHub']
 return []
}
const webNoise=new Set('a an the and or of for on in from with about what are do does is was have has how tell me my your you can i please find show get give search web online'.split(' '))
export function webKeywords(q){
 return [...new Set((q.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}+#-]*/gu)||[]).filter(word=>!webNoise.has(word)&&word.length<40))].slice(0,8)
}
const noise=new Set('a the and or of for on in from with about what are do does is was have has how many tell me my your deon george vadakkel his her you he can i please find show get give any all list did built by where who latest recent recently new search web github instagram linkedin profile projects project repo repos repository repositories post posts activity details information more share link links regarding based related public using use update updates worked working made developing developed create created has been also at to most'.split(' '))
export function keywords(q){
 return [...new Set((q.toLowerCase().replace(/['’]s\b/g,'').match(/[a-z0-9]+/g)||[]).filter(w=>!noise.has(w)&&(w.length>1||w==='c')&&w.length<40))].slice(0,8)
}
