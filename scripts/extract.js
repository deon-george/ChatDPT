import {extractProfile} from './profile.js'
import {spawnSync} from 'node:child_process'
import {spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,copyFileSync} from 'node:fs'
const file='deonGeorge.pdf', output='src/resume.json'
const digest=createHash('sha256').update(readFileSync(file)).digest('hex')
function run(cmd,flag){
 return new Promise((resolve,reject)=>{
  const child=spawn(cmd,[flag,file,...(cmd==='pdftotext'?['-']:[])])
  let data=''
  child.stdout.setEncoding('utf8').on('data',s=>data+=s)
  child.on('error',reject).on('close',n=>n?reject(Error(cmd)):resolve(data))
 })
}
async function extract(){
 let raw,urls
 try {
  raw=await run('pdftotext','-raw')
  urls=await run('pdfinfo','-url')
 }catch(e){
  if(e.code==='ENOENT' && JSON.parse(readFileSync(output)).digest===digest)return
  throw e
 }
 const [header,summary,education,skills,experience,projects,awards,languages]=raw.replaceAll('\f','\n').split(/^(?:PROFILE SUMMARY|EDUCATION|SKILLS|EXPERIENCE|PROJECTS|ACHIEVEMENTS|LANGUAGES)$/m).map(s=>s.trim())
 const [title,details,profiles]=header.split('\n')
 const name=title.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())
 const [phone,location]=details.split(' — ')
 const links=urls.match(/https:\/\/\S+/g)
 const socials=Object.fromEntries(profiles.split(' — ').map(label=>[label,links.shift()]))
 const items=projects.split(/(?:GitHub|Scratch) Link/).filter(s=>s.trim()).map((s,i)=>{
  const [title,...body]=s.trim().split('\n')
  return {title,body:body.join(' '),url:links[i]}
 })
 if(items.length!==links.length||!items.length||!languages||!socials.GitHub)throw Error('Check PDF sections and link ordering')
 const roles=experience.split(/\n(?=[^•\n]+(?:\d{4}|Present)$)/m)
 writeFileSync(output,JSON.stringify({digest,name,phone,location,socials,summary:summary.replaceAll('\n',' '),education,skills,roles,items,awards,languages},null,2)+'\n')
}
await extract()
copyFileSync(file,'public/'+file)
extractProfile(JSON.parse(readFileSync(output)).socials.GitHub)

const images=spawnSync(process.execPath,['scripts/images.js'],{stdio:'inherit'})
if(images.status!==0)throw Error('Failed to copy named Images into the portfolio')
