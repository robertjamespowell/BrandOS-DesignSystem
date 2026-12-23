// Inject the last reviewed offline guide when packaging the Sites Worker.
const backup = /*OFFLINE_GUIDE*/ ""
const upstream = 'https://raw.githubusercontent.com/robertjamespowell/BrandOS-DesignSystem/main/index.html'
const files = new Map([
 ['/',['page','text/html']],['/index.html',['page','text/html']],
 ['/AGENTS.md',['rules','text/plain']],['/tokens.json',['tokens','application/json']],
 ['/audit.js',['audit','text/javascript']],['/brandos.js',['scriptText','text/javascript']],
 ['/brandos.css',['sheet','text/css']],['/example.html',['example','text/html']],['/tool.html',['tool','text/html']]
])
function unpack(page){
 if(!page.startsWith('<!doctype html>') || !page.trimEnd().endsWith('</html>')) throw Error('Incomplete guide')
 const data=JSON.parse(page.match(/<script>const DATA=(.+);\n/)[1])
 if(!data.rules || !data.audit || !data.sheet || !data.tool || !data.tokens?.type?.h1 || !data.example || !data.scriptText) throw Error('Missing files')
 return {...data,page}
}
export default {
 async fetch(request){
   if(!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405})
   const path=new URL(request.url).pathname
   if(!files.has(path))return new Response('Not found',{status:404})
   const [key,mime]=files.get(path)
   let bundle,source='github'
   try {
     const response=await fetch(upstream,{redirect:'error',signal:AbortSignal.timeout(4500)})
     if(!response.ok)throw Error('Source unavailable')
     bundle=unpack(await response.text())
   }catch{
     source='bundled'
     bundle=unpack(backup)
   }
   const value=key==='tokens'?JSON.stringify(bundle[key],null,2):bundle[key]
   return new Response(request.method==='HEAD'?null:value,{headers:{
     'Content-Type':mime+'; charset=utf-8','Cache-Control':'public, max-age=60',
     'X-Interface-Source':source,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'
   }})
 }
}
