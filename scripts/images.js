import {readdirSync,copyFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {extname,join,basename} from 'node:path'

const source='Images'
const destination='public/images'
const supported=new Set(['.png','.jpg','.jpeg','.webp','.gif'])
const entries=readdirSync(source,{withFileTypes:true})
 .filter(entry=>entry.isFile()&&supported.has(extname(entry.name).toLowerCase()))
 .map(entry=>({
  name:basename(entry.name,extname(entry.name))
   .replace(/([a-z0-9])([A-Z])/g,'$1 $2')
   .replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim(),
  src:'/images/'+encodeURIComponent(entry.name)
 }))
mkdirSync(destination,{recursive:true})
for(const entry of entries)copyFileSync(join(source,decodeURIComponent(entry.src.split('/').at(-1))),join(destination,decodeURIComponent(entry.src.split('/').at(-1))))
writeFileSync('src/images.json',JSON.stringify(entries,null,2)+'\n')
