export const profiles={
 GitHub:'https://github.com/deon-george',
 LinkedIn:'https://www.linkedin.com/in/deon-george-vadakkel/',
 Instagram:'https://www.instagram.com/deongeorgevadakkel/'
}
const all=Object.keys(profiles)
export function targets(question,topic,mode){
 if(mode==='off')return []
 if(mode==='on')return all
 const q=question.toLowerCase()
 const named=all.filter(name=>q.includes(name.toLowerCase()))
 if(/ഗിറ്റ്ഹബ്/.test(q))named.push('GitHub')
 if(/ലിങ്ക്ഡിൻ|ലിങ്ക്ഡ്ഇൻ/.test(q))named.push('LinkedIn')
 if(/ഇൻസ്റ്റാഗ്രാം|ഇൻസ്റ്റഗ്രാം/.test(q))named.push('Instagram')
 if(named.length)return [...new Set(named)]
 if(/latest|recent|activity|about deon|who is deon|who are you|introduce|social media|web search|search the web/.test(q))return all
 if(/family|friends|college life|photos?|captions?|reels?|images?/.test(q))return ['Instagram']
 if(/certificat|intern|education|experience|career|qualification|college|study|work history/.test(q))return ['LinkedIn']
 if(/achievements?|events?|awards?|posts?/.test(q))return ['LinkedIn','Instagram']
 if(/പ്രോജക്ട്|പ്രോജക്റ്റ്|projects?|repository|repositories|repo\b|programming|skills?|python|react|javascript|coding|technology|cybersecurity/.test(q))return ['GitHub','LinkedIn']
 if(topic==='github'||(topic&&!topic.includes(':')&&topic!=='profile'&&topic!=='missing'))return ['GitHub']
 return []
}
const noise=new Set('a the and or of for on in from with about what are do does is was have has how many tell me my your deon george vadakkel his her you he can i please find show get give any all list did built by where who latest recent recently new search web github instagram linkedin profile projects project repo repos repository repositories post posts activity details information more share link links regarding based related public using use update updates worked working made developing developed create created has been also at to most'.split(' '))
export function keywords(q){
 return [...new Set((q.toLowerCase().replace(/['’]s\b/g,'').match(/[a-z0-9]+/g)||[]).filter(w=>!noise.has(w)&&(w.length>1||w==='c')&&w.length<40))].slice(0,8)
}
