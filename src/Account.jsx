import React,{useEffect,useRef,useState} from 'react'
import {X,ArrowLeft} from 'lucide-react'
import data from './resume.json'

export const portfolioProfile='@deon'

async function passwordHash(password,salt){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},key,256)
 return btoa(String.fromCharCode(...new Uint8Array(bits)))
}

function Login({onLogin}){
 const [creating,setCreating]=useState(false)
 const [error,setError]=useState('')
 const [busy,setBusy]=useState(false)
 async function submit(event){
  event.preventDefault()
  if(busy)return
  const form=new FormData(event.currentTarget)
  const name=form.get('username').toLowerCase()
  const key='chatdpt.account.'+name
  setBusy(true)
  setError('')
  try{
   const account=JSON.parse(localStorage.getItem(key))
   if(creating&&account)return setError('This username already exists on this browser.')
   if(!creating&&!account)return setError('No account found here. Create an account first.')
   const salt=creating?crypto.getRandomValues(new Uint8Array(16)):new Uint8Array(account.salt)
   const hash=await passwordHash(form.get('password'),salt)
   if(creating){
    if(localStorage.getItem(key))return setError('Username already taken.')
    localStorage.setItem(key,JSON.stringify({salt:Array.from(salt),hash}))
   }else if(account.hash!==hash)return setError('Incorrect password.')
   onLogin(name)
  }catch{setError('Use HTTPS or localhost and allow browser storage to sign in.')}
  finally{setBusy(false)}
 }
 return <>
  <h2 id="account-title">{creating?'Create account':'Log in'}</h2>
  <p>Accounts and chats are stored in this browser. Clearing site data removes them.</p>
  <form className="login-form" onSubmit={submit}>
   <label>Username<input name="username" autoComplete="username" required pattern="[a-zA-Z0-9_]{3,32}" title="3–32 letters, numbers or underscores" placeholder="3–32 letters, numbers or underscores"/></label>
   <label>Password<input type="password" name="password" required minLength={8} placeholder="At least 8 characters" autoComplete={creating?'new-password':'current-password'}/></label>
   {error&&<div role="alert">{error}</div>}
   <button disabled={busy} type="submit">{busy?'Please wait…':creating?'Create account':'Log in'}</button>
  </form>
  <button disabled={busy} onClick={()=>{setCreating(!creating);setError('')}}>{creating?'Already registered? Log in':'Create a local account'}</button>
 </>
}

export function AccountDialog({view,close,onLogin}){
 const dialog=useRef()
 const [showOtherAccounts,setShowOtherAccounts]=useState(false)
 useEffect(()=>{dialog.current.showModal()},[])
 return <dialog ref={dialog} className="account-dialog" aria-labelledby="account-title" onClose={close}>
  <button className="dialog-close" aria-label="Close" onClick={()=>dialog.current.close()}><X/></button>
  {view==='profile'&&<>
   <img src="/deonGeorge.webp" alt=""/>
   <h2 id="account-title">{data.name}</h2>
   <small>{data.location}</small>
   <p>{data.summary}</p>
  </>}
  {view==='help'&&<>
   <h2 id="account-title">How to use ChatDPT</h2>
   <p>Ask about Deon’s skills, education or projects. Press Enter to send and Shift+Enter for a new line.</p>
   <p>Open Images for photos or select Résumé to download his CV. Use the globe to choose when to search the web.</p>
   <p>Rate a reply with the thumbs below it. Select Deon’s name to change settings or sign in.</p>
  </>}
  {view==='login'&&(showOtherAccounts?<Login onLogin={onLogin}/>:<>
   <h2 id="account-title">Log in</h2>
   <button type="button" className="profile-login" onClick={()=>onLogin(portfolioProfile)}>
    <img src="/deonGeorge.webp" alt=""/>{data.name}
   </button>
   <button type="button" onClick={()=>setShowOtherAccounts(true)}>Use another local account</button>
  </>)}
 </dialog>
}

export const defaults={size:15,color:'Default',theme:'Default'}
const colors={Default:['#ececec','#171717'],Blue:['#a8d5ff','#154b85'],Green:['#a4eac7','#155738'],Rose:['#ffbfd1','#842544']}
const themes={Default:[],Ocean:['#081725','#10283f','#173652','#edf6ff','#dfedfb','#d4e6fa'],Forest:['#091c16','#112e24','#1b392f','#effaf3','#dfefe5','#d4e9de']}
export function appearanceStyle(settings,light){
 const palette=themes[settings.theme]||themes.Default
 const offset=light?3:0
 return {fontSize:settings.size,"--input-size":Math.max(16,settings.size)+"px",'--fg':(colors[settings.color]||colors.Default)[light?1:0],
  '--bg':palette[offset],'--edge':palette[offset+1],'--field':palette[offset+2]}
}
export function Settings({settings,change,light,theme,back}){
 function options(label,key,values){
  return <label>{label}<select value={settings[key]} onChange={e=>change({...settings,[key]:e.target.value})}>
   {values.map(value=><option key={value}>{value}</option>)}
  </select></label>
 }
 return <section className="settings-page">
  <button onClick={back}><ArrowLeft/>Back</button>
  <h1>Settings</h1>
  <label>Font size · {settings.size}px<input type="range" min="13" max="22" value={settings.size} onChange={e=>change({...settings,size:Number(e.target.value)})}/></label>
  {options('Font color','color',Object.keys(colors))}
  {options('Theme color','theme',Object.keys(themes))}
  <label>Appearance<select value={light?'Light':'Dark'} onChange={e=>theme(e.target.value==='Light')}><option>Dark</option><option>Light</option></select></label>
  <p>Ask ChatDPT about Deon’s latest projects.</p>
  <button onClick={()=>{change(defaults);theme(false)}}>Restore defaults</button>
 </section>
}
