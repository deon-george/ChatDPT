import test from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {build} from 'vite'
import {writeFile,unlink} from 'node:fs/promises'
test('render desktop, mobile and stored chat',async()=>{
 const {output}=await build({logLevel:'silent',build:{write:false,ssr:'src/App.jsx'}})
 const tmp=new URL('./rendered.mjs',import.meta.url)
 await writeFile(tmp,output[0].code)
 try{
  const {App,GitHub}=await import(tmp)
  const render=width=>{
   globalThis.innerWidth=width
   return renderToStaticMarkup(React.createElement(App))
  }
  const charts=renderToStaticMarkup(React.createElement(GitHub))
  assert.match(render(1440),/GitHub stats/)
  assert.match(charts,/profile-details\?username=deon-george/)
  assert.match(charts,/streak-stats.demolab.com/)
  assert.match(charts,/18 tools and technologies/)
  assert.equal((charts.match(/<figure/g)||[]).length,8)
  assert.match(render(1440),/Recent chats/)
  assert.match(render(375),/Open sidebar/)
  assert.match(render(375),/Where should we begin/)
  globalThis.localStorage={getItem:key=>key==='deon.chats'?JSON.stringify([{id:1,title:'Hi',turns:[{question:'Hi',text:'Stored reply',links:{}}]}]):null}
  assert.match(render(1440),/Hi<\/span>/)
 }finally{await unlink(tmp)}
})
