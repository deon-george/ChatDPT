import {readFileSync,writeFileSync,existsSync,copyFileSync,readdirSync} from 'node:fs'

export function extractProfile(github){
 const source='github-profile.md'
 if(!readdirSync('.').includes(source)&&existsSync('src/github.json'))return
 const markdown=readFileSync(source,'utf8')
 const handle=new URL(github).pathname.split('/')[1]
 const images=new Map()
 for(const [tag] of markdown.matchAll(/<img\b[^>]*>/gi)){
  const alt=tag.match(/\balt="([^"]+)"/)?.[1]
  const src=tag.match(/\bsrc="([^"]+)"/)?.[1]
  if(alt&&src)images.set(alt,src.replaceAll('&amp;','&'))
 }
 const cards=[]
 for(const [name,src] of images){
  if(!src.startsWith('https://'))continue
  const url=new URL(src)
  if(!['github-readme-stats-fast.vercel.app','streak-stats.demolab.com','github-profile-summary-cards.vercel.app','komarev.com'].includes(url.hostname))continue
  if((url.searchParams.get('username')||url.searchParams.get('user'))!==handle)throw Error('GitHub username differs from résumé')
  cards.push({name,src})
 }
 if(!cards.some(c=>c.name==='Profile Details'))throw Error('Missing GitHub contribution chart in github-profile.md')
 const stack=new URL(images.get('Tech Stack')).searchParams.get('i').split(',')
 const trophy='profile-trophies.svg'
 const local=existsSync(trophy)
 if(local)copyFileSync(trophy,'public/'+trophy)
 if(images.get('GitHub Trophies')==='./'+trophy)cards.push({name:'GitHub Trophies',src:local?'/'+trophy:'https://raw.githubusercontent.com/'+handle+'/'+handle+'/HEAD/'+trophy})
 writeFileSync('src/github.json',JSON.stringify({handle,cards,stack},null,2)+'\n')
}
