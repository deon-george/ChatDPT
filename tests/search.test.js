import test from 'node:test'
import assert from 'node:assert/strict'
import {allowed,rank,search} from '../server/search.js'
import {targets,profiles,keywords} from '../src/search.js'
test('modes and source selection',()=>{
 assert.deepEqual(targets('latest projects',null,'off'),[])
 assert.equal(targets('skills',null,'on').length,3)
 assert.deepEqual(targets('LinkedIn internship',null,'auto'),['LinkedIn'])
 assert.deepEqual(targets('college life',null,'auto'),['Instagram'])
 assert.deepEqual(keywords('Show my recent GitHub projects in Python'),['python'])
})
test('only profile-owned sources and matching snippets',()=>{
 for(const [site,url] of Object.entries(profiles))assert.ok(allowed(site,url))
 assert.ok(!allowed('LinkedIn',profiles.LinkedIn+'other'))
 assert.ok(!allowed('Instagram','https://instagram.com/p/unverified'))
 assert.ok(!allowed('GitHub','https://github.com.evil.invalid/deon-george'))
 const row={title:'PaperMatch',text:'Slides',url:profiles.GitHub}
 assert.equal(rank([row,row],['papermatch']).length,1)
 assert.equal(rank([row],['travel']).length,0)
})
test('mock web search rejects unrelated profiles and handles missing key',async t=>{
 assert.equal((await search('Instagram','travel',{})).status,'unconfigured')
 t.mock.method(globalThis,'fetch',async()=>Response.json({web:{results:[
  {url:profiles.LinkedIn,title:'Deon',description:'<b>Python</b> projects'},
  {url:'https://linkedin.com/in/other',title:'Other',description:'Python'}
 ]}}))
 const result=await search('LinkedIn','Python',{BRAVE_SEARCH_API_KEY:'mock'})
 assert.equal(result.hits.length,1)
 assert.equal(result.hits[0].text,'Python projects')
})
test('mock GitHub matches repo and extracts README',async t=>{
 t.mock.method(globalThis,'fetch',async url=>Response.json(url.endsWith('/readme')?
  {content:Buffer.from('PaperMatch compares research papers with slides.').toString('base64')}:
  url.includes('/repos?')?[{name:'PaperMatch',html_url:profiles.GitHub+'/PaperMatch',stargazers_count:1,forks_count:0}]:{name:'Deon'}))
 const result=await search('GitHub','PaperMatch',{})
 assert.match(result.hits[0].text,/compares research/)
})

test('weather reports missing keys and returns current conditions through the server',async t=>{
 const {default:weather}=await import('../api/weather.js')
 const req={method:'GET',url:'/api/weather?location=Kottayam'}
 function response(){
  return {setHeader(){},end(body){this.body=JSON.parse(body)}}
 }
 const missing=response()
 await weather(req,missing,{})
 assert.equal(missing.body.error,'unconfigured')
 t.mock.method(globalThis,'fetch',async url=>{
  assert.equal(url.origin,'https://api.weatherapi.com')
  assert.equal(url.searchParams.get('q'),'Kottayam')
  return Response.json({location:{name:'Kottayam',region:'Kerala',country:'India'},current:{
   temp_c:27,feelslike_c:29,condition:{text:'Partly cloudy'}
  }})
 })
 const found=response()
 await weather(req,found,{WEATHER_API_KEY:'mock'})
 assert.equal(found.statusCode,200)
 assert.equal(found.body.celsius,27)
 assert.equal(found.body.city,'Kottayam')
})
