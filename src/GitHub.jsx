import React,{useState} from 'react'
import profile from './github.json'
import data from './resume.json'

const labels={'Profile Details':'Contribution activity','GitHub Stats':'GitHub overview','Stats':'Activity summary','Streak Stats':'Contribution streak','Productive Time':'Commit times (IST)','Top Languages by Repo':'Languages by repository','Top Languages by Commit':'Languages by commit'}
function Chart({card}){
 const [failed,setFailed]=useState(false)
 const wide=['Profile Details','GitHub Trophies'].includes(card.name)
 return <figure className={wide?'wide':''}>
  <figcaption>{labels[card.name]||card.name}</figcaption>
  {failed?<div className="unavailable">Chart unavailable
   <button onClick={()=>setFailed(false)}>Retry</button>
   <a href={data.socials.GitHub} target="_blank" rel="noreferrer">GitHub ↗</a></div>:
   <img src={card.src} alt={card.name} loading="lazy" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>}
 </figure>
}
export function GitHub(){
 const views=profile.cards.find(c=>c.name==='Profile Views')
 const charts=profile.cards.filter(c=>c!==views)
 const graph=charts.find(c=>c.name==='Profile Details')
 return <section className="github" aria-label="GitHub analytics">
  <div className="gh-head"><a href={data.socials.GitHub} target="_blank" rel="noreferrer">@{profile.handle} ↗</a>
  {views&&<img src={views.src} alt="Profile views" referrerPolicy="no-referrer" onError={e=>e.currentTarget.hidden=true}/>}</div>
  <div className="charts">{[graph,...charts.filter(c=>c!==graph)].map(card=><Chart key={card.name} card={card}/>)}</div>
  <details><summary>Tech stack · {profile.stack.length} tools and technologies</summary>
   <ul>{profile.stack.map(skill=><li key={skill}>{skill}</li>)}</ul>
  </details>
  <small>Cards from Deon George’s GitHub README may refresh at different times.</small>
 </section>
}
