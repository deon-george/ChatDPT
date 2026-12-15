export {GitHub} from "./GitHub"
import React,{useState,useRef,useEffect} from 'react'
import {AccountDialog,Settings,appearanceStyle,defaults,portfolioProfile} from "./Account"
import {ThumbsUp,ThumbsDown,UserRound,CircleHelp,Settings2,LogIn,LogOut,ChevronUp,ArrowDown,ArrowUp,ArrowUpRight,PanelLeft,SquarePen,Sun,Moon,Download,FolderCode,Braces,GraduationCap,BriefcaseBusiness,Trophy,Send,Plus,Search,Library,Link2,LayoutGrid,Images,Mic,AudioLines,Brain,X,Trash2,Copy,Check,Square,Github,Linkedin,Instagram,Palette} from 'lucide-react'
import {SearchMode,Sources} from './WebSearch'
import {profiles as socialUrls,targets,keywords,webKeywords} from './search'
import {weatherReply,weatherTopic,weatherLocationTopic} from './weather'
import {answer,missingTopic} from './engine'
import data from './resume.json'
import namedImages from './images.json'
import './style.css'
import {GitHub} from './GitHub'

const galleryPhotos=[{name:data.name,src:'/deonGeorge.webp'},...namedImages]

const suggestions=[
 [Github,'GitHub stats','Show my GitHub stats and contributions'],
 [FolderCode,'Projects','What projects have you built?','#67e4bf'],
 [Braces,'Skills','What are your technical skills?','#ac9aff'],
 [GraduationCap,'Education','Where did you study?','#82baff'],
 [BriefcaseBusiness,'Experience','Tell me about your work experience.','#ffb77c'],
 [Trophy,'Achievements','What are your achievements?','#f5d069'],
 [Send,'Contact','How can I contact you?','#fa9cbb']
]
function read(key,def){
 try{return JSON.parse(localStorage.getItem(key))??def}catch{return def}
}
function save(key,value){
 try{localStorage.setItem(key,JSON.stringify(value))}catch{}
}
function Reply({msg,ask,rate,active,count}){
 const [copied,set]=useState(false)
 const {text,topic,links}=msg
 const projects=topic?.startsWith('projects:')?topic.slice(9).split(',').map(i=>data.items[i]):[]
 async function copy(){
  try{await navigator.clipboard.writeText([text,...projects.map(p=>p.title),...Object.values(links),...Object.values(msg.web||{}).flatMap(r=>r.hits.map(h=>h.text+' '+h.url))].join('\n'));set(true);setTimeout(()=>set(false),1500)}catch{window.alert('Select the response text to copy it.')}
 }
 return <article><strong><img src="/mark.svg" width="25" alt=""/>ChatDPT</strong>
 <div className="body">{active?text.slice(0,count):text}</div>
 {!active&&topic==='github'&&<GitHub/>}
 {!active&&topic==='profile'&&<img className="profile-photo" src="/deonGeorge.webp" alt="Deon George" loading="lazy"/>}
 {!active&&topic?.startsWith('image:')&&namedImages.filter(image=>image.name===topic.slice(6)).map(image=><img key={image.src} className="profile-photo" src={image.src} alt={image.name} loading="lazy"/>)}
 {!active&&<>{projects.map(p=><button className="project" key={p.title} onClick={()=>ask(p.title)}>{p.title} ↗</button>)}
 {Object.entries(links).map(([label,url])=><a className="link" key={label} href={url} target="_blank" rel="noreferrer" download={url.startsWith('/')}>{label} ↗</a>)}
 <Sources web={msg.web} summary={msg.webOnly}/>
 <div className="reply-actions">
  <button title="Copy response" onClick={copy}>{copied?<Check/>:<Copy/>}</button>
  {[[ThumbsUp,'Like'],[ThumbsDown,'Dislike']].map(([Icon,label])=>
   <button key={label} title={label} aria-label={label} aria-pressed={msg.rating===label}
    onClick={()=>rate(msg.rating===label?null:label)}><Icon/></button>)}
 </div></>}</article>
}
export function App(){
 const [user,setUser]=useState(()=>read('chatdpt.activeProfile',portfolioProfile))
 function changeUser(nextUser){
  save('chatdpt.activeProfile',nextUser)
  setUser(nextUser)
 }
 return <Portfolio key={user} user={user} changeUser={changeUser}/>
}
function Portfolio({user,changeUser}){
 const isPortfolioProfile=user===portfolioProfile
 const prefix=isPortfolioProfile?'':user?'chatdpt.user.'+user+'.':'chatdpt.guest.'
 const displayName=isPortfolioProfile?data.name:(user||'Guest')
 const [settings,changeSettings]=useState(()=>read(prefix+'appearance',defaults))
 const [settingsOpen,setSettingsOpen]=useState(()=>globalThis.location?.hash==='#/settings')
 useEffect(()=>{
  const route=()=>setSettingsOpen(location.hash==='#/settings')
  window.addEventListener('hashchange',route)
  return ()=>window.removeEventListener('hashchange',route)
 },[])
 useEffect(()=>save(prefix+'appearance',settings),[prefix,settings])
 function exitSettings(){
  if(location.hash==='#/settings')location.hash=''
 }
 function rateReply(index,rating){
  update(list=>list.map(c=>c.id===id?{...c,turns:c.turns.map((turn,i)=>i===index?{...turn,rating}:turn)}:c))
 }
 const [mode,setMode]=useState(()=>read(prefix+'chatdpt.search','auto'))
 const [chats,update]=useState(()=>{
  const stored=read(prefix+'deon.chats',[])
  for(const chat of stored)for(const turn of chat.turns){
   for(const row of Object.values(turn.web||{}))if(row.status==='loading')row.status='interrupted'
   if(turn.weatherPending){
    turn.weatherPending=false
    turn.text='The weather lookup was interrupted. Ask again to retry.'
   }
  }
  return stored
 })
 const [id,select]=useState(null)
 const chat=chats.find(c=>c.id===id)
 const [open,toggle]=useState(()=>globalThis.innerWidth>760)
 const [light,theme]=useState(()=>read(prefix+'deon.light',false))
 const [value,type]=useState('')
 const [count,tick]=useState(null)
 const [showJump,setShowJump]=useState(false)
 const [galleryOpen,setGalleryOpen]=useState(false)
 const input=useRef(),feed=useRef(),galleryHeading=useRef()
 useEffect(()=>save(prefix+'deon.chats',chats),[chats])
 useEffect(()=>save(prefix+'deon.light',light),[light])
 useEffect(()=>{
  const el=input.current
  if(!el)return
  el.style.height='auto';el.style.height=el.scrollHeight+'px'
 },[value,galleryOpen,settingsOpen,settings.size])
 useEffect(()=>{
  if(galleryOpen&&!settingsOpen)galleryHeading.current?.focus()
 },[galleryOpen,settingsOpen])
 useEffect(()=>{
  if(feed.current){
   if((chat.turns.at(-1)?.topic==='github'||chat.turns.at(-1)?.web) && count===null){
    feed.current.querySelector('article:last-child')?.scrollIntoView({block:'start'})
   }else feed.current.scrollTop=feed.current.scrollHeight
  }
  if(count===null)return
  const timer=setTimeout(()=>tick(count>=chat.turns.at(-1).text.length?null:count+8),18)
  return ()=>clearTimeout(timer)
 },[id,chat?.turns.length,chat?.turns.at(-1)?.weatherPending,count,galleryOpen,settingsOpen])
 useEffect(()=>{
  const el=feed.current
  if(!el)return
  const updateJump=()=>setShowJump(el.scrollHeight-el.scrollTop-el.clientHeight>8)
  const observer=new ResizeObserver(updateJump)
  observer.observe(el)
  observer.observe(el.firstElementChild)
  el.addEventListener('scroll',updateJump)
  updateJump()
  return ()=>{
   observer.disconnect()
   el.removeEventListener('scroll',updateJump)
  }
 },[id,galleryOpen,settingsOpen])
 function jumpToLatest(){
  const el=feed.current
  el.scrollTop=el.scrollHeight
  el.focus({preventScroll:true})
  setShowJump(false)
 }
 function switchTo(next){
  setPanel(""); setSearch(""); stopVoice()
  exitSettings()
  setGalleryOpen(false)
  select(next);type('');tick(null)
  if(!open || innerWidth>760) input.current?.focus()
 }
 async function lookup(chatId,index,site,query){
  let row
  try{
   const response=await fetch('/api/search',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({site,query}),signal:AbortSignal.timeout(11000)})
   if(!response.ok)throw Error()
   row=await response.json()
   if(!Array.isArray(row.hits))throw Error('Invalid search results')
  }catch{row={status:'unavailable',hits:[]}}
  update(list=>list.map(c=>c.id!==chatId?c:{...c,turns:c.turns.map((turn,i)=>{
   if(i!==index)return turn
   const web={...turn.web,[site]:row}
   const best=Object.entries(web).flatMap(([name,r])=>r.hits.map(hit=>({...hit,name}))).sort((a,b)=>b.score-a.score)[0]
   const text=turn.webOnly&&best?(best.source||best.name)+' · '+best.title+'\n'+best.text:turn.text
   return {...turn,text,web}
  })}))
 }
 async function lookupWeather(chatId,index,location){
  let text,links={}
  try{
   const response=await fetch('/api/weather?'+new URLSearchParams({location}),
    {signal:AbortSignal.timeout(8000)})
   const data=await response.json()
   if(response.ok){
    text=weatherReply(data)
    links={WeatherAPI:'https://www.weatherapi.com/'}
   }else if(data.error==='unconfigured')text='Live weather is unavailable until the site owner configures a WeatherAPI key.'
   else if(data.error==='no-location')text='I couldn’t find that city. Try adding the state or country.'
   else if(data.error==='rate')text='Too many weather requests. Try again in a minute.'
   else throw Error('Weather unavailable')
  }catch{
   text='I couldn’t get the current weather. Please try again in a moment.'
  }
  update(list=>list.map(chat=>chat.id!==chatId?chat:{
   ...chat,turns:chat.turns.map((turn,i)=>i===index?{...turn,text,links,weatherPending:false}:turn)
  }))
 }
 function ask(question){
  question=question.trim()
  if(!question||count!==null)return
  setPanel(""); stopVoice()
  exitSettings()
  setGalleryOpen(false)
  const current=chat||{id:Date.now(),title:question,turns:[]}
  const reply=answer(question,current.turns.at(-1)?.topic)
  const localIntent=['conversation',weatherTopic,weatherLocationTopic].includes(reply.topic)
  const sites=localIntent?[]:targets(question,reply.topic,mode)
  const project=data.items.find(p=>p.title===reply.topic)
  const searchText=(project?.title||'')+' '+question
  const turn={question,...reply}
  if(reply.location)turn.weatherPending=true
  if(sites.length){
   turn.web=Object.fromEntries(sites.map(site=>[site,{status:'loading',hits:[]}]))
   turn.webOnly=reply.topic===missingTopic
   if(turn.webOnly)turn.text='No matching details in '+data.name+'’s résumé.'
  }
  if(mode==='off'&&reply.topic==='github'){
   turn.topic=null
   turn.text='Open '+data.name+'’s GitHub profile to see current activity.'
  }
  update(list=>[{...current,turns:[...current.turns,turn]},...list.filter(c=>c.id!==current.id)])
  for(const site of sites){
   const query=(site==='Web'?webKeywords(searchText):keywords(searchText)).join(' ')
   lookup(current.id,current.turns.length,site,query)
  }
  if(reply.location)lookupWeather(current.id,current.turns.length,reply.location)
  select(current.id);type('');tick(reply.location?null:0)
 }
 const [panel,setPanel]=useState('')
 const [search,setSearch]=useState('')
 const [listening,listen]=useState(false)
 const [speaking,speak]=useState(false)
 const recorder=useRef()
 function stopVoice(){
  recorder.current?.abort()
  if(speaking)window.speechSynthesis.cancel()
 }
 function dictate(){
  if(listening)return recorder.current.stop()
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!Speech)return alert('Voice input is unavailable in this browser. Please type your question.')
  stopVoice()
  const session=new Speech()
  recorder.current=session
  session.lang='en-IN'
  session.onresult=e=>{type(e.results[0][0].transcript);input.current?.focus()}
  session.onerror=e=>{if(e.error!=='aborted')alert('Could not hear you. Check microphone access or type your question.')}
  session.onend=()=>{listen(false);recorder.current=null}
  session.start()
  listen(true)
 }
 function readAloud(){
  if(!window.speechSynthesis)return alert('Read aloud is unavailable in this browser.')
  stopVoice()
  if(speaking){speak(false);return}
  const speech=new SpeechSynthesisUtterance(chat?.turns.at(-1).text||answer('Who are you?').text)
  speech.lang='en-IN'
  speech.onend=speech.onerror=()=>speak(false)
  speak(true)
  window.speechSynthesis.speak(speech)
 }
 function show(name){
  setPanel(panel===name?'':name)
 }
 const filtered=chats.filter(c=>c.turns.some(t=>(t.question+' '+t.text).toLowerCase().includes(search.toLowerCase())))
 const profiles=[Github,Linkedin,Instagram,Palette].map((Icon,i)=>{
  const name=['GitHub','LinkedIn','Instagram','Behance'][i]
  return <a key={name} href={socialUrls[name]||data.socials[name]} target="_blank" rel="noreferrer"><Icon/>{name}<ArrowUpRight/></a>
 })
 const topics=suggestions.map(([Icon,label,prompt])=>
  <button key={label} onClick={()=>ask(prompt)}><Icon/>{label}</button>
 )
 function closeSidebar(){
  setPanel('')
  toggle(false)
 }
 return <div style={appearanceStyle(settings,light)} className={'app '+(light?'light ':'')+(open?'open ':'')+(!chat&&!galleryOpen&&!settingsOpen?'home':'')} onKeyDown={e=>{
  if(e.key==='Escape'){
   if(panel)setPanel('')
   else if(settingsOpen)exitSettings()
   else if(galleryOpen)setGalleryOpen(false)
  }
 }}>
 {open&&<><div className="shade" onClick={closeSidebar}/>
 <aside>
  <div className="brand">ChatDPT
   <button title="Search chats" onClick={()=>{setSearch('');setPanel(panel==='search'?'':'search')}}><Search/></button>
   <button title="Close sidebar" onClick={closeSidebar}><PanelLeft/></button>
  </div>
  <button className={!chat&&!galleryOpen&&!settingsOpen?'selected':''} onClick={()=>switchTo()}><SquarePen/>New chat</button>
  <button className={galleryOpen&&!settingsOpen?'selected':''} aria-pressed={galleryOpen} onClick={()=>{
   setPanel('')
   stopVoice()
   exitSettings()
   setGalleryOpen(true)
   if(innerWidth<=760)toggle(false)
  }}><Images/>Images</button>
  <button onClick={()=>ask('What projects have you built?')}><Library/>Projects</button>
  <button onClick={()=>ask('Show my GitHub stats and contributions')}><Github/>GitHub stats</button>
  <button aria-expanded={panel==='links'} onClick={()=>show('links')}><Link2/>Social links</button>
  {panel==='links'&&<div className="subnav">{profiles}</div>}
  <button aria-expanded={panel==='more'} onClick={()=>show('more')}><LayoutGrid/>More</button>
  {panel==='more'&&<div className="subnav">{topics}</div>}
  <div className="recent">Recents{chats.length>0&&<button title="Clear history" onClick={()=>{if(confirm('Clear all chats on this device?')){update([]);switchTo()}}}><Trash2/></button>}</div>
  {panel==='search'&&<input autoFocus aria-label="Search chats" placeholder="Search chats" value={search} onChange={e=>setSearch(e.target.value)}/>}
  <nav aria-label="Recent chats">{(panel==='search'?filtered:chats).map(c=><button key={c.id} className={!settingsOpen&&!galleryOpen&&id===c.id?'selected':''} onClick={()=>switchTo(c.id)}><span>{c.title}</span></button>)}
  {panel==='search'&&!filtered.length&&<small>No matches</small>}</nav>
  <div className="account">
   {panel==='account'&&<>
    <div className="dismiss" onClick={()=>setPanel('')}/>
    <div className="account-menu">
     {user&&<small>Signed in as {displayName}</small>}
     <button onClick={()=>setPanel('profile')}><UserRound/>Profile</button>
     <button onClick={()=>setPanel('help')}><CircleHelp/>Help</button>
     <a href="#/settings" onClick={()=>{setPanel('');stopVoice();if(innerWidth<=760)toggle(false)}}><Settings2/>Settings</a>
     {user?<button onClick={()=>{stopVoice();changeUser('')}}><LogOut/>Log out</button>:
      <button onClick={()=>setPanel('login')}><LogIn/>Log in</button>}
    </div>
   </>}
   <button className="identity" aria-expanded={panel==='account'} onClick={()=>show('account')}>
    {isPortfolioProfile?<b>DG</b>:<b>{user?user.slice(0,2).toUpperCase():<UserRound aria-hidden="true"/>}</b>}
    <span>{displayName}{isPortfolioProfile&&<small>{data.location}</small>}</span><ChevronUp/>
   </button>
  </div>
 </aside></>}
 {['profile','help','login'].includes(panel)&&<AccountDialog view={panel} close={()=>setPanel('')} onLogin={changeUser}/>}
 <main>
 <header>{!open&&<><button title="Open sidebar" onClick={()=>toggle(true)}><PanelLeft/></button><button title="New chat" onClick={()=>switchTo()}><SquarePen/></button></>}
 <a className="resume" download href="/deonGeorge.pdf"><Download/>Résumé</a>
 <button title="Toggle theme" onClick={()=>theme(!light)}>{light?<Moon/>:<Sun/>}</button></header>
 {settingsOpen?<Settings settings={settings} change={changeSettings} light={light} theme={theme} back={exitSettings}/>:galleryOpen?<section className="image-gallery" aria-labelledby="images-heading">
  <div className="image-gallery-heading">
   <h1 id="images-heading" ref={galleryHeading} tabIndex={-1}>Images</h1>
   <button type="button" onClick={()=>setGalleryOpen(false)}><X aria-hidden="true"/>Close gallery</button>
  </div>
  <ul className="image-grid">
   {galleryPhotos.map(photo=><li key={photo.src}>
    <a href={photo.src} target="_blank" rel="noreferrer" aria-label={photo.name+' (opens image in a new tab)'}>
     <img src={photo.src} alt={photo.name} loading="lazy" decoding="async"/>
     <span>{photo.name}</span>
    </a>
   </li>)}
  </ul>
 </section>:<>
 {chat?<div className="feed" ref={feed} tabIndex={-1}><div className="thread" aria-live="polite">{chat.turns.map((msg,i)=><React.Fragment key={chat.id+'-'+i}><div className="question">{msg.question}</div><Reply msg={msg} rate={rating=>rateReply(i,rating)} ask={ask} active={count!==null&&i===chat.turns.length-1} count={count}/></React.Fragment>)}</div></div>:null}
 <footer>
 {!chat&&<h1>Where should we begin?</h1>}
 <div className="composer">
 {chat&&showJump&&<button className="jump-to-latest" type="button" title="Jump to latest message" aria-label="Jump to latest message" onClick={jumpToLatest}><ArrowDown aria-hidden="true"/></button>}
 {panel==='topics'&&<>
 <div className="dismiss" onClick={()=>setPanel('')}/>
 <div className="menu">{topics}</div></>}
 <form onSubmit={e=>{e.preventDefault();ask(value)}}>
 <button type="button" title="Explore portfolio" onClick={()=>show('topics')}>{panel==='topics'?<X/>:<Plus/>}</button>
 <SearchMode mode={mode} expanded={panel==='web'} toggle={()=>show('web')} change={next=>{setMode(next);save(prefix+'chatdpt.search',next);setPanel('');input.current?.focus()}}/>
 <textarea aria-label="Ask about Deon" placeholder={listening?'Listening…':'Ask ChatDPT'} rows="1" maxLength="1500" value={value} ref={input} onChange={e=>type(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();ask(value)}}}/>
 <button type="button" title="Suggest a question" onClick={()=>{type(suggestions[Math.floor(Math.random()*suggestions.length)][2]);input.current?.focus()}}><Brain/><span>Ideas</span></button>
 <button type="button" aria-pressed={listening} title="Dictate question" onClick={dictate}><Mic/></button>
 {count!==null?<button type="button" title="Stop typing" onClick={()=>tick(null)}><Square fill="currentColor"/></button>:
 value.trim()?<button type="submit" title="Send message"><ArrowUp/></button>:
 <button type="button" title={speaking?'Stop reading':'Read aloud'} onClick={readAloud}>{speaking?<Square/>:<AudioLines/>}</button>}
 </form></div>
 <p className="composer-caption">ChatDPT - Chat Deon's Portfolio Transformer</p>
 </footer>
 </>}
 </main></div>
}
