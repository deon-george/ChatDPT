import test from 'node:test'
import assert from 'node:assert/strict'
import {allowedGitHub,rank,search} from '../server/search.js'
import handler from '../api/search.js'
import {targets,profiles,keywords,webKeywords} from '../src/search.js'
test('modes and source selection',()=>{
 assert.deepEqual(targets('latest projects',null,'off'),[])
 assert.deepEqual(targets('skills',null,'on'),['GitHub','Web'])
 assert.deepEqual(targets('LinkedIn internship',null,'auto'),['Web'])
 assert.deepEqual(targets('college life',null,'auto'),['Web'])
 assert.deepEqual(targets('GitHub repositories',null,'auto'),['GitHub'])
 assert.deepEqual(targets('Quantum entanglement','missing','auto'),['Web'])
 assert.deepEqual(keywords('Show my recent GitHub projects in Python'),['python'])
 assert.deepEqual(webKeywords('കേരളത്തിലെ കാലാവസ്ഥ'),['കേരളത്തിലെ','കാലാവസ്ഥ'])
})
test('GitHub still filters to the portfolio owner and ranks matching snippets',()=>{
 assert.ok(allowedGitHub(profiles.GitHub))
 assert.ok(!allowedGitHub('https://github.com/other'))
 assert.ok(!allowedGitHub('https://github.com.evil.invalid/deon-george'))
 const row={title:'PaperMatch',text:'Slides',url:profiles.GitHub}
 assert.equal(rank([row,row],['papermatch']).length,1)
 assert.equal(rank([row],['travel']).length,0)
})
test('Web API searches arbitrary domains and keeps Serper result order',async t=>{
 assert.equal((await search('Web','travel',{})).status,'unconfigured')
 const fetchMock=t.mock.method(globalThis,'fetch',async(url,options)=>{
  assert.equal(url,'https://google.serper.dev/search')
  assert.equal(options.method,'POST')
  assert.equal(options.headers['X-API-KEY'],'mock')
  assert.deepEqual(JSON.parse(options.body),{q:'python tutorials'})
  return Response.json({organic:[
   {link:'javascript:alert(1)',title:'Invalid'},
   {link:'https://docs.python.org/3/tutorial/',title:'Tutorial',snippet:'<b>Python</b> projects'},
   {link:'https://example.com/learn?id=1',title:'Learn programming'}
  ]})
 })
 const res={setHeader(){},end(body){this.body=JSON.parse(body)}}
 await handler({method:'POST',headers:{'content-type':'application/json'},body:{site:'Web',query:'Find Python tutorials'}},res,{SERPER_API_KEY:'mock'})
 assert.equal(res.statusCode,200)
 assert.equal(fetchMock.mock.callCount(),1)
 assert.equal(res.body.status,'ok')
 assert.deepEqual(res.body.hits.map(hit=>hit.url),['https://docs.python.org/3/tutorial/','https://example.com/learn?id=1'])
 assert.equal(res.body.hits[0].text,'Python projects')
 const removed={setHeader(){},end(){}}
 await handler({method:'POST',headers:{'content-type':'application/json'},body:{site:'LinkedIn',query:'Python'}},removed,{})
 assert.equal(removed.statusCode,400)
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
