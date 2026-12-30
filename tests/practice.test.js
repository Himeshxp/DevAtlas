import test from 'node:test'
import assert from 'node:assert/strict'
import {practice} from '../content/practice.js'
import {projects} from '../content/projects.js'
import {paths,topics} from '../src/model.js'
test('study library has unique questions and valid project stages',()=>{
 for(const key of ['id','question'])assert.equal(new Set(practice.map(c=>c[key])).size,practice.length)
 for(const card of practice){
  assert.ok(topics.has(card.topic)&&card.question&&card.hint&&card.answer)
  assert.match(card.id,/^[a-z0-9-]+$/)
 }
 for(const path of paths)assert.ok(practice.some(c=>path.ids.includes(c.topic)))
 for(const project of projects)for(const s of project.stages)assert.ok(topics.has(s.topic)&&s.why&&s.how&&s.test)
})
