import {guides} from '../src/guides.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {library,chapters,introductions} from '../src/library.js'
import {article} from '../src/reader.js'
import {topics,paths} from '../src/model.js'
import {sources} from '../content/sources.js'
import {requiredPairs,recommendedTargets} from '../content/curriculum.js'

test('every graph node opens distinct reading material with a valid chapter and source',()=>{
 assert.deepEqual(Object.keys(library).sort(),[...topics.keys()].sort())
 const pages=new Set()
 for(const id of Object.keys(introductions))assert.ok(library[id],id)
 for(const c of chapters){
  assert.ok(c.title&&c.body&&c.refs.length&&c.sections.length)
  for(const ref of c.refs){
   const [label,url]=sources[ref]
   assert.ok(label)
   assert.equal(new URL(url).protocol,'https:')
  }
  for(const section of c.sections){
   assert.ok(section.ids.length&&section.heading&&section.body.length>300,section.heading)
   assert.equal(section.body.split('```').length%2,1)
   for(const id of section.ids){
    const entry=library[id]
    assert.ok(entry.minutes>0&&entry.intro.length>60,id)
    if(section.ids.length>1)assert.ok(entry.lesson||introductions[id],id)
    const page=article(entry,'')
    assert.doesNotMatch(page.replace(/<pre>.*?<\/pre>/gs,''),/```|\*\*|data-correct|data-step|Practice project|undefined/)
    assert.match(page,/Read more/)
    for(const [,slug] of page.matchAll(/href="#topic\/([^/]+)\//g))assert.ok(topics.has(slug))
    assert.ok(!pages.has(page),id)
    pages.add(page)
   }
  }
 }
})
test('background links are reciprocal and separate from prerequisites',()=>{
 for(const k of recommendedTargets)assert.ok(topics.get(k)?.recommended.length,k)
 for(const pair of requiredPairs){
  const [parent,id]=pair.split('|')
  assert.ok(topics.get(id).pre.includes(parent),pair)
 }
 for(const [id,n] of topics){
  for(const p of n.recommended){
   assert.ok(topics.get(p).suggested.includes(id))
   assert.ok(!n.pre.includes(p))
  }
  assert.ok(n.pre.length+n.next.length+n.related.length+n.recommended.length+n.suggested.length>0,id)
 }
 assert.ok(!topics.get('flyway').alternative.includes('jpa-and-hibernate'))
 assert.ok(paths.find(p=>p.id==='design').ids.includes('payment-design'))
})

test('each article has its own walkthrough and renders the cited resources',()=>{
 assert.deepEqual([...guides.keys()].sort(),[...topics.keys()].sort())
 const seen=new Set()
 for(const [id,{body,refs}] of guides){
  assert.ok(!seen.has(body),id)
  seen.add(body)
  assert.match(body,/^## .+\n/)
  assert.equal(body.split('```').length%2,1,id)
  const html=article(library[id],'')
  assert.ok(html.includes(body.split('\n')[0].slice(3).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')),id)
  assert.ok(refs.length>0,id)
  for(const [label,link] of refs){
   assert.ok(label.trim()&&new URL(link).protocol==='https:',id)
   assert.ok(html.includes('href="'+link.replaceAll('&','&amp;')+'"'),id)
  }
  assert.ok(library[id].search.includes(body.split('\n')[0].slice(3).toLowerCase()),id)
 }
})
