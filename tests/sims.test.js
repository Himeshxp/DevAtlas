import test from 'node:test'
import assert from 'node:assert/strict'
import {simulations,simulator,bindSimulator} from '../src/sims.js'
import {topics} from '../src/model.js'
test('all simulation settings generate deterministic traces for real topics',()=>{
 simulations.forEach((model,i)=>{
  assert.match(simulator(i),/Simplified educational model/)
  for(const id of model.ids)assert.ok(topics.has(id),id)
  const variants=model.options.map((_,j)=>{
   const steps=model.trace(j)
   assert.deepEqual(steps,model.trace(j))
   assert.ok(steps.length)
   for(const {label,note,cells} of steps){
    assert.ok(label&&note&&cells.length)
    for(const [k,v] of cells)assert.ok(k&&v!=null)
   }
   return JSON.stringify(steps)
  })
  assert.equal(new Set(variants).size,variants.length,model.title)
 })
})
test('lost update versus serialized increments',()=>{
 const race=simulations.find(m=>m.ids.includes('race-conditions'))
 assert.equal(Object.fromEntries(race.trace(0).at(-1).cells).Shared,1)
 assert.equal(Object.fromEntries(race.trace(1).at(-1).cells).Shared,2)
})
test('step, back, change parameters, replay and reset',()=>{
 const select={value:'0'},frame={},buttons=[{},{},{}]
 const panel={matches:()=>true,dataset:{model:'0'},querySelectorAll:()=>buttons,querySelector:s=>s==='select'?select:frame}
 bindSimulator(panel)
 buttons[1].onclick()
 assert.match(frame.innerHTML,/same array/)
 buttons[0].onclick()
 assert.equal(buttons[0].disabled,true)
 select.value='1';select.onchange()
 buttons[1].onclick()
 assert.match(frame.innerHTML,/Cloning/)
 buttons[1].onclick();buttons[1].onclick()
 assert.equal(buttons[1].textContent,'Replay')
 buttons[1].onclick()
 assert.equal(buttons[0].disabled,true)
 buttons[2].onclick()
 assert.equal(select.value,'0')
})
