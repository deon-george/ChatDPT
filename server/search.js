import {profiles,keywords} from '../src/search.js'
import saved from './profile-data.json' with {type:'json'}

const cache=new Map()
async function cached(key,load){
 const now=Date.now()
 const old=cache.get(key)
 if(old?.expires>now)return old.value
 if(cache.size>=128)cache.delete(cache.keys().next().value)
 const value=load().catch(error=>{cache.delete(key);throw error})
 cache.set(key,{value,expires:now+600000})
 return value
}
async function json(url,headers){
 const response=await fetch(url,{headers,redirect:'error',signal:AbortSignal.timeout(4300)})
 if(!response.ok)throw Error(String(response.status))
 return response.json()
}
export function allowed(site,link){
 try{
  const u=new URL(link)
  if(u.protocol!=='https:'||u.port||u.username||u.password)return false
  const host=u.hostname.replace(/^www\./,'')
  if(host!==new URL(profiles[site]).hostname.replace(/^www\./,''))return false
  const path=u.pathname.toLowerCase()
  if(site==='LinkedIn')return /^\/(in\/deon-george-vadakkel\/?|posts\/deon-george-vadakkel_[\w-]+\/?)$/.test(path)
  if(site==='Instagram')return /^\/deongeorgevadakkel\/(?:p\/[\w-]+\/?|reel\/[\w-]+\/?)?$/.test(path)||path==='/deongeorgevadakkel'
  return /^\/deon-george(?:\/[\w.-]+)?\/?$/.test(path)
 }catch{return false}
}
const strip=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim()
const synonyms={cybersecurity:'security phishing malware',internship:'intern internships',certifications:'certificate certification',education:'degree student college',skills:'programming developer',friends:'friend',ai:'artificial intelligence',games:'game'}
export function rank(rows,terms){
 const scored=rows.map(row=>{
  const title=strip(row.title).toLowerCase().replace(/[^a-z0-9]/g,'')
  const words=new Set((row.title+' '+row.text+' '+(row.tags||'')).toLowerCase().split(/[^a-z0-9]+/))
  let score=0
  for(const term of terms){
   if(title===term)score+=15
   else if(words.has(term))score+=6
   else if(term.length>3&&title.includes(term))score+=5
   else if(Object.hasOwn(synonyms,term)&&synonyms[term].split(' ').some(w=>words.has(w)))score+=3
  }
  return {...row,score}
 }).filter(r=>!terms.length||r.score).sort((a,b)=>b.score-a.score)
 const seen=new Set()
 return scored.filter(r=>{
  const key=r.url.split(/[?#]/)[0].replace(/\/$/,'')+(r.saved?' '+r.text:'')
  if(seen.has(key))return false
  seen.add(key)
  return true
 }).slice(0,3)
}
async function github(terms,token){
 const headers={'User-Agent':'ChatDPT-portfolio',...(token?{Authorization:'Bearer '+token}:{})}
 const get=path=>cached(path,()=>json('https://api.github.com/'+path,headers))
 const [user,repos]=await Promise.allSettled(['users/deon-george','users/deon-george/repos?sort=pushed&per_page=100&type=owner'].map(get))
 if(!user.value&&!repos.value)throw Error('GitHub unavailable')
 const rows=(repos.value||[]).filter(r=>!r.private&&/^[a-z0-9_.-]+$/i.test(r.name)&&allowed('GitHub',r.html_url)).map(r=>({
  title:r.name,url:r.html_url,date:r.pushed_at?.slice(0,10),
  text:[r.description,r.language,r.topics?.join(', '),r.stargazers_count+' stars',r.forks_count+' forks'].filter(Boolean).join(' · '),tags:'repository'
 }))
 const u=user.value
 if(u)rows.unshift({title:u.name||u.login,url:profiles.GitHub,text:[u.bio,u.public_repos+' public repositories',u.followers+' followers'].filter(Boolean).join(' · ')})
 const commits=terms.some(t=>['commits','commit'].includes(t))
 const specific=terms.filter(t=>!['commit','commits','stats','contributions','activity','streak','statistics','languages','top'].includes(t))
 const hits=rank(commits?rows.filter(r=>r.url!==profiles.GitHub):rows,specific)
 const top=hits.find(r=>r.url!==profiles.GitHub)
 if(top&&terms.length){
  const path='repos/deon-george/'+encodeURIComponent(top.title)

  try{
   const data=await get(path+(commits?'/commits?per_page=1':'/readme'))
   if(commits)top.text+=' · Latest commit: '+data[0].commit.message.slice(0,160)
   else{
    const lines=Buffer.from(data.content,'base64').toString().split('\n').map(strip)
    const line=lines.find(l=>l.length>32&&!/https?:|[!#`|]/.test(l)&&terms.some(t=>l.toLowerCase().includes(t)))
    if(line)top.text+=' — '+line.slice(0,220)
   }
  }catch{/* A missing README should not hide repository metadata. */}
 }
 return {hits,status:user.value&&repos.value?'ok':'partial'}
}
export async function search(site,query,env){
 const terms=keywords(query)
 if(site==='GitHub')return github(terms,env.GITHUB_TOKEN)
 const rows=saved[site].filter(r=>allowed(site,r.url)).map(r=>({...r,saved:true}))
 let status='unconfigured'
 if(env.BRAVE_SEARCH_API_KEY){
  const scope=site==='LinkedIn'?'site:linkedin.com "deon-george-vadakkel"':'site:instagram.com/deongeorgevadakkel'
  const params=new URLSearchParams({q:scope+' '+terms.join(' '),count:'15',text_decorations:'false'})
  try{
   const data=await cached(params.toString(),()=>json('https://api.search.brave.com/res/v1/web/search?'+params,{'X-Subscription-Token':env.BRAVE_SEARCH_API_KEY,Accept:'application/json'}))
   for(const r of data.web?.results||[]){
    if(allowed(site,r.url)&&r.description)rows.push({title:strip(r.title).slice(0,120),text:strip(r.description).slice(0,420),url:r.url.split(/[?#]/)[0]})
   }
   status='ok'
  }catch{status='unavailable'}
 }
 return {hits:rank(rows,terms),status}
}
