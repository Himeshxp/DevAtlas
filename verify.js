import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
import {topics,paths} from './src/model.js'
const html=readFileSync('dist/index.html','utf8')
const script=html.split('<script>')[1].split('</script>')[0]
const elements=new Map(),events={},storage=new Map()
function element(key){
 if(!elements.has(key))elements.set(key,{dataset:{},style:{},classList:{toggle(){}},children:[{},{},{}],value:'',isConnected:true,clientWidth:900,clientHeight:620,scrollIntoView(){},close(){},showModal(){},focus(){},querySelector:element,querySelectorAll:()=>[],getContext(){return {createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}},fillRect(){}}}})
 return elements.get(key)
}
const listen=(k,f)=>(events[k]??=[]).push(f)
const ctx={history:{replaceState(a,b,url){ctx.location.hash=url}},setTimeout(){},clearTimeout(){},document:{documentElement:element('html'),querySelector:element,querySelectorAll:()=>[],addEventListener:listen},location:{hash:'#home'},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},ResizeObserver:class{observe(){}},addEventListener:listen,scrollTo(){}}
const route=hash=>{ctx.location.hash=hash;events.hashchange[0]({})}
const click=action=>events.click.forEach(f=>f({target:{closest:()=>({dataset:{action},hasAttribute:()=>false})}}))
runInNewContext(script,ctx)
assert.match(element('#cards').innerHTML,/Java from Scratch/)
for(const p of paths){
 route('#graph/route/'+p.id)
 assert.match(element('main').innerHTML,/routeStep/)
 route('#graph/'+p.ids[0]+'/'+p.id+'/explore')
 assert.match(element('.world').innerHTML,/Focus/)
}
route('#graph/route/backend')
element('#pickLevel').onchange({target:{value:'2'}})
assert.doesNotMatch(element('main').innerHTML,/webflux|your-first-java-program/i)
element('.routeScroll').scrollTop=215
element('.journey').onclick({target:{closest:()=>({dataset:{pick:'spring-mvc'}})}})
assert.equal(element('.routeScroll').scrollTop,215)
assert.match(element('.routeFoot').innerHTML,/#topic\/spring-mvc\/backend\/guided/)
route('#topic/spring-mvc/backend/guided')
assert.match(element('main').innerHTML,/#topic\/request-validation\/backend\/guided/)
route('#graph/spring-mvc/backend/explore')
element('.zoom').children[1].onclick()
const transform=element('.world').style.transform
const positions=()=>new Map([...element('.world').innerHTML.matchAll(/data-node="([^"]+)" class="[^"]+" style="([^"]+)"/g)].map(m=>[m[1],m[2]]))
const initial=positions()
assert.ok(initial.size>1)
element('.world').onclick({target:{closest:()=>({dataset:{preview:'rest-apis'}})},preventDefault(){}})
assert.match(element('.info').innerHTML,/Focus here/)
assert.equal(ctx.location.hash,'#graph/spring-mvc/backend/explore')
const expand=element('.world').innerHTML.match(/data-expand="([^"]+)"/)[1]
for(let i=0;i<2;i++){
 element('.world').onclick({target:{closest:s=>s==='button'?{dataset:{expand}}:null}})
 assert.equal(element('.world').style.transform,transform)
 for(const [key,value] of initial)assert.equal(positions().get(key),value)
}
for(const [id,n] of topics){
 route('#topic/'+id)
 assert.match(element('main').innerHTML,/Read more/)
 assert.doesNotMatch(element('main').innerHTML,/Curriculum outline|still being written|Coming soon/)
 assert.match(element('main').innerHTML,/Practice library/);assert.ok(element('main').innerHTML.includes('<h1>'+n.name+'</h1>'),id)
}
route('#topic/variables-and-types/start')
click('bookmark');click('check')
element('textarea').oninput({target:{value:'<example>'}})
click('search')
const input=element('dialog input')
input.value='write skew'
input.oninput()
assert.match(element('dialog section').innerHTML,/Isolation levels/)
input.value='HashMap'
input.oninput()
assert.match(element('dialog section').innerHTML,/HashMap internals/)
click('sun')
route('#dashboard')
const data=JSON.parse(storage.get('atlas:1'))
assert.equal(data.theme,'light')
assert.deepEqual(data.saved,['variables-and-types'])
assert.deepEqual(data.done,data.saved)
assert.equal(data.notes[data.done[0]],'<example>')
route('#topic/variables-and-types/start')
assert.match(element('main').innerHTML,/&lt;example&gt;/)
console.log('Bundle smoke checks passed using simulated DOM',topics.size,'topics and',paths.length,'paths')

const screen=()=>element('main').innerHTML
route('#plan')
events.change[0]({target:{dataset:{field:'path'},value:'backend'}})
assert.match(screen(),/Spring Boot/)
route('#plan/dirty-checking')
assert.match(screen(),/Persistence context/)
function study(study,id){
 const next={hash:ctx.location.hash}
 const btn={dataset:{study,id},closest:()=>({querySelector:()=>next})}
 events.click.at(-1)({target:{closest:()=>btn}})
}
study('skip','persistence-context')
assert.match(screen(),/Skipped gaps/)
study('skip','persistence-context')
route('#practice/Debug/stale-binary')
assert.match(screen(),/Hello.java/)
study('again','stale-binary')
route('#review')
assert.match(screen(),/1 due/)
study('got','stale-binary')
assert.match(screen(),/0 due/)
for(let i=0;i<18;i++){route('#sim/'+i);assert.match(screen(),/Simplified educational model/)}
for(let i=0;i<2;i++){route('#project/'+i);assert.match(screen(),/Complete stage/)}
console.log('Plan, skip, review, simulation and project routes passed')

route('#topic/eviction/db')
assert.match(screen(),/part-memory-limits-and-policies/)
click('bookmark')
assert.ok(JSON.parse(storage.get('atlas:1')).saved.includes('ttl'))
route('#topic/scenes-and-stages/desktop/guided')
assert.match(screen(),/part-window-identity-and-navigation/)
route('#topic/pagination/backend/guided/how-the-database-finds-the-next-batch')
assert.match(screen(),/#topic\/pagination\/backend\/guided\/read-more/)
assert.match(screen(),/<table>/)
assert.doesNotMatch(screen(),/Reference solution|Interview question|data-study="quiz"/)
route('#project')
assert.match(screen(),/Small projects/)
route('#practice/Quiz/lesson-transactions')
assert.match(screen(),/recipient update/)
route('#practice/Interview')
assert.match(screen(),/Interview Preparation/)
console.log('Legacy URLs, section links and relocated study material passed')
route('#study')
assert.match(screen(),/Start learning|Continue learning/)
assert.match(screen(),/Interviews/)
route('#graph/route/start')
const step={dataset:{pick:'variables-and-types'}}
element('.journey').onkeydown({key:'Enter',target:step,preventDefault(){}})
assert.equal(ctx.location.hash,'#topic/variables-and-types/start/guided')
route('#graph/spring-mvc/backend/explore')
element('.world').ondblclick({target:{closest:()=>({dataset:{preview:'spring-mvc'}})},preventDefault(){}})
assert.equal(ctx.location.hash,'#topic/spring-mvc/backend')
route('#project/1')
study('stage','1-0')
assert.match(screen(),/Undo completion/)
route('#project/1')
assert.match(screen(),/Stage 2 of 8/)
route('#project/small/transactions')
study('mini','transactions')
route('#profile')
assert.match(screen(),/My profile/)
assert.match(screen(),/Active days/)
assert.match(screen(),/Small projects/)
route('#dashboard/notes')
assert.match(element('.shelfList').innerHTML,/&lt;example&gt;/)
console.log('Study overview, keyboard, double-click, project progress, profile and library checks passed')
