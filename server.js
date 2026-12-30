import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const root=process.argv[2]==='dist'?'dist':'.'
const port=Number(process.env.PORT||4173)
createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 try{
  if(!/^\/(?:index\.html|(?:src|content)\/[\w-]+\.(?:js|css))?$/.test(path))throw Error()
  const data=await readFile(root+(path==='/'?'/index.html':path))
  res.writeHead(200,{'Content-Type':(path.endsWith('.css')?'text/css':path.endsWith('.js')?'text/javascript':'text/html')+'; charset=utf-8','Cache-Control':'no-cache'})
  res.end(data)
 }catch{res.writeHead(404);res.end('Missing file')}
}).listen(port,'127.0.0.1',()=>console.log('DevAtlas http://127.0.0.1:'+port))
