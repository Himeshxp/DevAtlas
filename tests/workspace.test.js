import test from 'node:test'
import assert from 'node:assert/strict'
import {restore} from '../src/planner.js'
import {streaks,profile} from '../src/profile.js'
import {builds} from '../src/builds.js'
import {activity,day,opener} from '../src/ui.js'
import {simulations} from '../src/sims.js'

test('old backups and profile activity round-trip without guessing dates',()=>{
 const old=restore({format:'devatlas-1',done:['ttl'],saved:['ttl'],stages:['0-1','0-1']})
 assert.deepEqual(old.days,[])
 assert.deepEqual(old.stages,['0-1'])
 const current=restore({...old,name:' Ada ',bio:'<em>Profile</em>',days:['2026-02-30','bad'],recent:['eviction','ttl','unknown'],mini:['transactions'],models:['threads']})
 activity(current);activity(current)
 assert.deepEqual(current.days,[day()])
 assert.deepEqual(current.recent,['ttl'])
 assert.deepEqual(restore(JSON.parse(JSON.stringify(current))),current)
 const main={innerHTML:'',querySelector:()=>({})}
 profile(main,current,()=>{},()=>{})
 assert.match(main.innerHTML,/Ada/)
 assert.match(main.innerHTML,/&lt;em&gt;Profile&lt;\/em&gt;/)
 assert.doesNotMatch(main.innerHTML,/<em>Profile/)
 assert.equal(new Set(simulations.map(s=>s.ids[0])).size,simulations.length)
})

test('streaks use calendar days, tolerate yesterday, and ignore repeated visits',()=>{
 assert.deepEqual(streaks([]),{best:0,current:0})
 assert.deepEqual(streaks([-1,-1,-2,-6,-8,-7].map(day)),{current:2,best:3})
 assert.deepEqual(streaks([-3,-2,0].map(day)),{current:1,best:2})
})

test('project links resume the first unfinished stage and allow revisiting completed work',()=>{
 const state=restore({done:[],saved:[],stages:['1-0','1-2'],mini:['transactions']})
 assert.match(builds(state,'1'),/Stage 2 of 8/)
 assert.match(builds(state,'1','0'),/Undo completion/)
 assert.match(builds(state,'small','transactions'),/Undo completion/)
 assert.match(builds(state,'small','constructor'),/<h1>Small projects/)
})

test('touch selection requires two nearby clicks on the same article',()=>{
 const root={},a={id:'a'},b={id:'b'}
 const open=opener(root,'a',el=>'#topic/'+el.id)
 const tap=(target,x=0)=>open({detail:1,clientX:x,clientY:3},target)
 globalThis.location={hash:'#graph'}
 try{
  tap(a);tap(b);tap(b,80)
  assert.equal(location.hash,'#graph')
  tap(b,82)
  assert.equal(location.hash,'#topic/b')
  root.ondblclick({target:{closest:()=>a},preventDefault(){}})
  assert.equal(location.hash,'#topic/a')
 }finally{delete globalThis.location}
})
