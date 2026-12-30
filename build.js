import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {Script} from 'node:vm'
execFileSync(process.execPath,['--test'],{stdio:'inherit'})
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
// Bundle this project's named imports and declaration exports in dependency order.
const files=['content/curriculum','content/miniProjects','content/volume0','content/volume1','content/volume2','content/volume3','content/volume4','content/volume5','content/volume6','content/volume7','content/volume8','content/volume9','content/sources','content/traces','content/coreGuide','content/dataGuide','content/algorithmGuide','content/springGuide','content/systemsGuide','content/opsGuide','content/caseGuide','content/interviewGuide','src/guides','src/model','src/library','src/art','src/landscape','src/reader','content/projects','content/practice','content/simdata','src/sims','content/routes','src/planner','src/ui','src/graph','src/routeMap','src/builds','src/profile','src/studio','src/app']
const modules=files.map(file=>{
 const source=read(file+'.js'),name=file.split('/').pop()
 const exports=[...source.matchAll(/^export (?:const|function) (\w+)/gm)].map(m=>m[1])
 const body=source.replace(/^import \{(.+?)\} from '.*\/([\w-]+)\.js'$/gm,(_,names,key)=>'const {'+names.replaceAll(' as ',':')+'}=modules.'+key+';').replace(/^export /gm,'')
 return 'modules.'+name+'=(()=>{\n'+body+'\nreturn {'+exports.join(',')+'}})();'
}).join('\n')
const script='"use strict";const modules={};\n'+modules
new Script(script)
const html=read('index.html').replace(/<link rel="stylesheet" href=".\/(src\/\w+.css)">/g,(_,file)=>'<style>'+read(file)+'</style>').replace(/<script .*?<\/script>/,()=>'<script>'+script.replaceAll('</script','<\\/script')+'</script>')
mkdirSync('dist',{recursive:true})
writeFileSync('dist/index.html',html)
console.log('Built dist/index.html',Buffer.byteLength(html),'bytes')
