import {readdirSync,readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
for(const dir of ['src','content','tests','.']){
 for(const f of readdirSync(dir).filter(f=>f.endsWith('.js'))){
  const path=dir+'/'+f
  execFileSync(process.execPath,['--check',path])
  const s=readFileSync(path,'utf8')
  assert.doesNotMatch(s,/^(<<<<<<<|>>>>>>>|=======)|[\t ]+$|\uFFFD/m,path)
  if(dir==='src')assert.doesNotMatch(s,/\beval\(|\bdebugger\b/,path)
 }
}
console.log('JavaScript syntax, whitespace, conflict markers and runtime code policies passed')
