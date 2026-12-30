import test from 'node:test'
import assert from 'node:assert/strict'
import {routePath,plan,restore,schedule,levels,goals} from '../src/planner.js'
import {topics,paths} from '../src/model.js'
const state=restore({done:[],saved:[]})
test('all destinations order prerequisites once',()=>{
 for(const id of topics.keys()){
  const {steps}=plan(state,id)
  assert.equal(steps.at(-1),id)
  assert.equal(new Set(steps).size,steps.length)
  steps.forEach((k,i)=>topics.get(k).pre.forEach(p=>assert.ok(steps.slice(0,i).includes(p))))
 }
})
test('experience, profiles and skipped gaps',()=>{
 for(const path of paths)for(const level of levels)for(const goal of goals){
  const {steps}=plan({...state,path:path.id,level,goal})
  const guided=routePath(path,{...state,level})
  assert.ok(guided.ids.length>0)
  assert.equal(new Set(guided.ids).size,guided.ids.length)
  assert.deepEqual(steps.slice(0,guided.ids.length),guided.ids)
  guided.ids.forEach((k,i)=>topics.get(k).pre.forEach(pre=>{
   if(level===levels[0]||guided.ids.includes(pre))assert.ok(guided.ids.slice(0,i).includes(pre),k+' requires '+pre)
  }))
 }
 const p=plan({...state,skip:['methods'],known:['arrays'],done:['operators']},'binary-search')
 assert.deepEqual(p.gaps,['methods'])
 assert.ok(!p.steps.includes('operators'))
})
test('restoring data ignores unsafe records and schedules review',()=>{
 assert.throws(()=>restore({}))
 assert.deepEqual(restore({...state,done:['maps','maps','<b>'],last:'javascript:x'}).done,['maps'])
 const r=schedule(null,true,0)
 assert.equal(r.due,86400000)
 assert.equal(schedule(r,false,2).due,2)
})

test('Spring MVC route starts at the chosen level and preserves guided links',()=>{
 const backend=paths.find(p=>p.id==='backend')
 const routes=levels.map(level=>routePath(backend,{...state,level}))
 assert.deepEqual(routes.map(r=>r.ids[0]),['your-first-java-program','classes-and-objects','maven'])
 for(const r of routes){
  assert.ok(r.ids.includes('spring-mvc'))
  assert.ok(!r.ids.some(k=>k.includes('webflux')))
  assert.equal(r.ids.at(-1),'rest-project')
 }
 const last='#topic/maven/backend/guided'
 assert.equal(restore({...state,last}).last,last)
})
