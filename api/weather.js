import {validLocation} from '../src/weather.js'

const cache=new Map()
let requests=0
let reset=0

export default async function handler(req,res,env=process.env){
 res.setHeader('Content-Type','application/json')
 res.setHeader('Cache-Control','no-store')
 function send(code,body){
  res.statusCode=code
  res.end(JSON.stringify(body))
 }
 if(req.method!=='GET')return send(405,{error:'method'})
 const location=new URL(req.url,'http://localhost').searchParams.get('location')?.trim()
 if(!validLocation(location))return send(400,{error:'location'})
 if(!env.WEATHER_API_KEY)return send(503,{error:'unconfigured'})

 const now=Date.now()
 const cacheKey=location.toLowerCase()
 const cached=cache.get(cacheKey)
 if(cached?.expires>now)return send(200,cached.data)
 if(now>reset){
  reset=now+60_000
  requests=0
 }
 if(++requests>30)return send(429,{error:'rate'})
 const url=new URL('https://api.weatherapi.com/v1/current.json')
 url.search=new URLSearchParams({key:env.WEATHER_API_KEY,q:location})
 try{
  const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(6000)})
  const {current,location:place,error}=await response.json()
  if(error?.code===1006)return send(404,{error:'no-location'})
  if(!response.ok||!place?.name||!current?.condition?.text)return send(502,{error:'unavailable'})
  const data={city:place.name,region:place.region,country:place.country,
   celsius:current.temp_c,feelsLike:current.feelslike_c,condition:current.condition.text}
  if(cache.size>=64)cache.delete(cache.keys().next().value)
  cache.set(cacheKey,{expires:now+300_000,data})
  return send(200,data)
 }catch{
  return send(502,{error:'unavailable'})
 }
}
