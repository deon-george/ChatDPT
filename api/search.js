import {searchSources} from '../src/search.js'
import {search} from '../server/search.js'

let reset=0,requests=0
export default async function handler(req,res,env=process.env){
 res.setHeader('Content-Type','application/json')
 res.setHeader('Cache-Control','no-store')
 function send(code,body){res.statusCode=code;res.end(JSON.stringify(body))}
 if(req.method!=='POST')return send(405,{error:'POST required'})
 if(!req.headers['content-type']?.startsWith('application/json'))return send(415,{error:'JSON required'})
 try{
  let body=req.body
  if(body===undefined){
   let raw=''
   for await(const chunk of req){raw+=chunk;if(raw.length>2000)return send(413,{})}
   body=JSON.parse(raw)
  }
  const {site,query}=body
  if(!searchSources.includes(site)||typeof query!=='string'||query.length>400)return send(400,{})
  if(Date.now()>reset){reset=Date.now()+60000;requests=0}
  if(++requests>90)return send(429,{})
  try{return send(200,await search(site,query,env))}
  catch{return send(503,{hits:[],status:'unavailable'})}
 }catch{return send(400,{})}
}
