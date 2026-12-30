import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {setTimeout as wait} from 'node:timers/promises'

const root='http://127.0.0.1:8092'
const authorization='Basic '+Buffer.from('editor:local-demo-editor').toString('base64')
async function request(path,options={},expected=200) {
  const response=await fetch(root+path,{signal:AbortSignal.timeout(12000),...options})
  assert.equal(response.status,expected,path+' returned '+response.status)
  return response
}
if (process.argv.includes('--metrics')) {
  console.log(await (await request('/actuator/metrics/books.pending',{headers:{authorization}})).json())
} else {
  const token=await request('/csrf',{headers:{authorization}})
  const cookie=token.headers.getSetCookie().map(s=>s.split(';')[0]).join('; ')
  assert.ok(cookie)
  const csrf=await token.json()
  const headers={'Content-Type':'application/json',authorization,cookie}
  const body=JSON.stringify({title:'Atlas'})
  await request('/books',{method:'POST',headers:{...headers,'Idempotency-Key':'invalid'},body},403)
  headers[csrf.headerName]=csrf.token
  async function create(key,title='Atlas',status=201) {
    return request('/books',{method:'POST',headers:{...headers,'Idempotency-Key':key},body:JSON.stringify({title})},status)
  }
  const first=await (await create('stable')).json()
  assert.deepEqual(await (await create('stable')).json(),first)
  await create('stable','Changed',409)
  assert.deepEqual(await (await request('/books/'+first.id)).json(),first)
  const fresh=await (await create(randomUUID())).json()
  assert.deepEqual(await (await request('/books/'+fresh.id)).json(),fresh)
  console.log('CSRF, retries, conflict and reads passed. Stable ID',first.id)
  if(!process.argv.includes('--write-only')){
    let projected=false
    for(let i=0;i<45&&!projected;i++){
      projected=await (await request('/indexed/'+fresh.id,{headers:{authorization}})).json()
      if(!projected)await wait(1000)
    }
    assert.ok(projected,'Projection missing after 45 polls')
    console.log('Projection passed for book',fresh.id)
  }
}
