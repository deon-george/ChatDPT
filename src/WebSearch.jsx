import React from 'react'
import {Globe,ArrowUpRight,LoaderCircle,Check} from 'lucide-react'
import {profiles} from './search'

export function SearchMode({mode,change,expanded,toggle}){
 return <>
  <button type="button" className="web-toggle" title={'Web search · '+mode} aria-label={'Web search · '+mode} aria-expanded={expanded} onClick={toggle}>
   <Globe/><span>{mode==='auto'?'Auto':mode==='on'?'Search':'Off'}</span>
  </button>
  {expanded&&<>
   <div className="dismiss" onClick={toggle}/>
   <div className="menu modes" role="group" aria-label="Web search">
    <strong>Web search</strong>
    {[['auto','Auto','Search when relevant'],['on','On','Search the web and GitHub'],['off','Off','Use local answers only']].map(([id,label,hint])=>
     <button key={id} type="button" aria-pressed={mode===id} onClick={()=>change(id)}><div>{label}<small>{hint}</small></div>{mode===id&&<Check/>}</button>)}
   </div>
  </>}
 </>
}
const notices={unavailable:'Search unavailable',unconfigured:'Live search not configured',partial:'Some data unavailable',interrupted:'Search stopped'}
export function Sources({web,summary}){
 if(!web)return null
 const rows=Object.entries(web)
 const pending=rows.filter(([,r])=>r.status==='loading').map(([name])=>name)
 const results=rows.flatMap(([site,r])=>r.hits.map(hit=>({...hit,site}))).sort((a,b)=>b.score-a.score)
 return <section className="sources" aria-label="Web search results">
  {pending.length>0&&<div className="searching" role="status"><LoaderCircle/>Searching {pending.join(', ')}…</div>}
  {results.length>0&&<><strong><Globe/>Sources</strong>
   {results.map((r,i)=><a key={r.url+i} href={r.url} target="_blank" rel="noreferrer">
    <small>{r.source||r.site}{r.saved?' · Saved profile excerpt':''}{r.date?' · '+r.date:''}</small>
    <strong>{r.title}<ArrowUpRight/></strong>{(!summary||r!==results[0])&&<span>{r.text}</span>}
   </a>)}</>}
  {rows.map(([site,r])=>{
   const note=notices[r.status]||(r.status==='ok'&&!r.hits.length?'No matching public results':'')
   return note?<small key={site}>{Object.hasOwn(profiles,site)?<a href={profiles[site]} target="_blank" rel="noreferrer">{site} ↗</a>:site} · {note}</small>:null
  })}
 </section>
}
