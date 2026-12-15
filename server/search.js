import {profiles,keywords,webKeywords} from '../src/search.js'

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
async function json(url,options,timeout=4300){
 const response=await fetch(url,{...options,redirect:'error',signal:AbortSignal.timeout(timeout)})
 if(!response.ok)throw Error(String(response.status))
 return response.json()
}
function resultUrl(link){
 try{
  const url=new URL(link)
  if(['https:','http:'].includes(url.protocol)&&!url.username&&!url.password)return url
 }catch{}
}
export function allowedGitHub(link){
 const url=resultUrl(link)
 return url?.protocol==='https:'&&!url.port&&url.hostname.replace(/^www\./,'')==='github.com'&&/^\/deon-george(?:\/[\w.-]+)?\/?$/i.test(url.pathname)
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
  const key=r.url.split(/[?#]/)[0].replace(/\/$/,'')
  if(seen.has(key))return false
  seen.add(key)
  return true
 }).slice(0,3)
}
async function github(terms,token){
 const headers={'User-Agent':'ChatDPT-portfolio',...(token?{Authorization:'Bearer '+token}:{})}
 const get=path=>cached(path,()=>json('https://api.github.com/'+path,{headers}))
 const [user,repos]=await Promise.allSettled(['users/deon-george','users/deon-george/repos?sort=pushed&per_page=100&type=owner'].map(get))
 if(!user.value&&!repos.value)throw Error('GitHub unavailable')
 const rows=(repos.value||[]).filter(r=>!r.private&&/^[a-z0-9_.-]+$/i.test(r.name)&&allowedGitHub(r.html_url)).map(r=>({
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
 if(site==='GitHub')return github(keywords(query),env.GITHUB_TOKEN)
 const q=webKeywords(query).join(' ')
 if(!q)return {hits:[],status:'ok'}
 if(!env.SERPER_API_KEY)return {hits:[],status:'unconfigured'}
 const body=JSON.stringify({q})
 try{
  const data=await cached('serper:'+body,()=>json('https://google.serper.dev/search',{
   method:'POST',
   headers:{'X-API-KEY':env.SERPER_API_KEY,'Content-Type':'application/json'},
   body
  },9000))
  const hits=[]
  const seen=new Set()
  for(const result of data.organic||[]){
   const url=resultUrl(result?.link)
   const title=strip(result?.title).slice(0,120)
   if(!url||!title||seen.has(url.href))continue
   seen.add(url.href)
   hits.push({title,text:strip(result.snippet).slice(0,420),url:url.href,source:url.hostname,score:-hits.length})
   if(hits.length===3)break
  }
  return {hits,status:'ok'}
 }catch{return {hits:[],status:'unavailable'}}
}
