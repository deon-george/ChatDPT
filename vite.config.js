import {defineConfig,loadEnv} from 'vite'
import search from './api/search.js'
import weather from './api/weather.js'
export default defineConfig(({mode})=>{
 const env=loadEnv(mode,process.cwd(),['BRAVE_SEARCH_API_KEY','GITHUB_TOKEN','WEATHER_API_KEY'])
 const mount=server=>{
  server.middlewares.use('/api/search',(req,res)=>search(req,res,env))
  server.middlewares.use('/api/weather',(req,res)=>weather(req,res,env))
 }
 return {plugins:[{name:'portfolio-search',configureServer:mount,configurePreviewServer:mount}]}
})
