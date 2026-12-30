import test from 'node:test'
import assert from 'node:assert/strict'
import {topics,paths,ancestors,layout,progress} from '../src/model.js'
import {lessons} from '../content/lessons.js'
test('all paths and all concepts are reachable',()=>{
 assert.equal(new Set(paths.map(p=>p.id)).size,12)
 for(const p of paths){
  assert.ok(p.ids.length)
  for(const [index,k] of p.ids.entries()){
   assert.ok(topics.has(k),k)
   for(const dependency of ancestors(k))assert.ok(p.ids.indexOf(dependency)<index,p.id+' order '+k)
  }
 }
 for(const [id,n] of topics){
  assert.ok(paths.some(p=>p.ids.includes(id)),id)
  assert.ok(!ancestors(id).has(id),'cycle at '+id)
  for(const k of n.next)assert.ok(topics.get(k).pre.includes(id))
  for(const type of ['related','alternative'])for(const k of n[type])assert.ok(k!==id&&topics.get(k)[type].includes(id))
 }
})
test('core Java stands alone',()=>{
 for(const p of paths.filter(p=>p.category==='Core Java'))for(const id of p.ids) assert.ok(!id.startsWith('spring')&&!ancestors(id).has('spring-boot'))
})
test('lessons have complete exercises, known topics and fenced examples',()=>{
 for(const [id,l] of Object.entries(lessons)){
  assert.ok(topics.has(id),id)
  assert.ok(l.body.length>700&&l.minutes>0&&l.diagram.length>=2)
  assert.equal(l.body.split('```').length%2,1)
  assert.ok(l.quiz.options[l.quiz.answer]&&l.quiz.why&&l.quiz.question)
  for(const pair of [l.interview,l.project])assert.ok(pair.length===2&&pair.every(Boolean))
 }
})
test('layout stays bounded, directed and collision free',()=>{
 for(const [k,n] of topics){
  const {positions,edges}=layout(k,[...n.next,...n.pre,...topics.keys()])
  assert.ok(positions.size<=22)
  assert.equal(positions.size,new Set([...positions.values()].map(p=>p.x+','+p.y)).size)
  for(const e of edges)if(['next','pre'].includes(e.key))assert.ok(topics.get(e.a).next.includes(e.b))
  assert.equal(layout(k,[],'pre').positions.size,n.pre.length+1)
 }
})
test('completion carries across paths without double counting',()=>{
 const done=['variables-and-types','variables-and-types']
 for(const p of paths.slice(0,2)){
  assert.equal(progress(p,done).count,1)
  assert.equal(progress(p,p.ids).percent,100)
  assert.equal(progress(p,p.ids).next,undefined)
 }
})
