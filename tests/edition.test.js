import test from 'node:test'
import assert from 'node:assert/strict'
import {article,explore} from '../src/reader.js'
import {library} from '../src/library.js'
import {topics,paths,canonical} from '../src/model.js'
import {restore} from '../src/planner.js'
import {mergedTopics} from '../content/curriculum.js'
import {miniProjects} from '../content/miniProjects.js'
import {practice} from '../content/practice.js'

test('every heading is linked once and every recommendation has a valid path',()=>{
 for(const [id,entry] of Object.entries(library)){
  const path=paths.find(p=>p.ids.includes(id))
  const html=article(entry,path.id)
  const targets=[...html.matchAll(/<h2 id="part-([^"]+)"/g)].map(m=>m[1])
  const links=[...html.matchAll(/href="#topic\/[^/]+\/[^/]+\/read\/([^"]+)"/g)].map(m=>m[1])
  assert.deepEqual(links,targets,id)
  assert.equal(new Set(targets).size,targets.length,id)
  assert.ok(targets.length>=4,id)
  assert.deepEqual(targets.slice(-2),['read-more','explore-further'])
  assert.doesNotMatch(html,/Read the rest of this chapter|data-study|Reference solution|<summary>Read answer|## /)
  const further=explore(entry)
  assert.equal(further.length,5,id)
  assert.ok(!further.includes(id))
  for(const k of further){
   const dest=paths.find(p=>p.ids.includes(k)&&html.includes('href="#topic/'+k+'/'+p.id+'"'))
   assert.ok(dest,id+' -> '+k)
  }
  const rows=entry.guide.body.split('\n')
  let columns=0
  for(const row of rows){
   if(!row.startsWith('|')){columns=0;continue}
   const cells=row.split('|').length-2
   columns=columns||cells
   assert.ok(cells>=2&&cells===columns&&row.endsWith('|'),id)
  }
 }
})
test('old bookmarks, completion and both notes survive repeated restore',()=>{
 for(const [old,[id,part]] of Object.entries(mergedTopics)){
  assert.equal(canonical(old),id)
  const path=paths.find(p=>p.ids.includes(id))
  assert.ok(article(library[id],path.id).includes('id="part-'+part+'"'))
  const backup={format:'devatlas-1',done:[old,id],saved:[old],notes:{[id]:'primary',[old]:'second'},last:'#topic/'+old+'/'+path.id,
   reviews:{'ttl-policy':{streak:2,due:4000}},stages:['0-3']}
  const state=restore(backup)
  assert.deepEqual(state.done,[id])
  assert.deepEqual(state.saved,[id])
  assert.equal(state.notes[id],'primary\n\nsecond')
  for(const k of ['last','reviews','stages'])assert.deepEqual(state[k],backup[k])
  assert.deepEqual(restore(state),state)
 }
})
test('study prompts stay accessible and separate from ordinary articles',()=>{
 for(const [id,[task,answer]] of Object.entries(miniProjects)){
  assert.ok(topics.has(id)&&task&&answer)
  assert.ok(practice.some(c=>c.topic===id&&c.id==='lesson-'+id&&c.kind==='Quiz'))
  assert.ok(!article(library[id],'').includes(task))
 }
 assert.ok(library.pagination.search.includes('keyset pagination'))
 assert.ok(library.redis.search.includes('cache hit'))
 assert.ok(library['control-flow'].search.includes('loops in java'))
})
