import {simulations as models} from '../content/simdata.js'
export const simulations=models

function snapshot(steps,index){
 const step=steps[index]
 return `<div class="simHeading"><strong>${step.label}</strong><small>${index+1} / ${steps.length}</small></div>
 <progress value="${index+1}" max="${steps.length}" aria-label="Simulation progress"></progress>
 <dl>${step.cells.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
 <p>${step.note}</p>`
}

export function simulator(index){
 const model=models[index]
 if(!model)return ''
 const steps=model.trace(0)
 return `<section class="simLab" data-model="${Number(index)}">
 <small>Simplified educational model</small>
 <h3>${model.title}</h3><p>${model.question}</p>
 <label>${model.control}<select>${model.options.map((name,i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>
 <div class="simFrame" aria-live="polite" aria-atomic="true">${snapshot(steps,0)}</div>
 <div class="simNav">
 <button type="button" disabled>Back</button>
 <button type="button" class="primary">${steps.length>1?'Next step':'Replay'}</button>
 <button type="button">Reset</button>
 </div></section>`
}

export function bindSimulator(root,onFinish=()=>{}){
 if(!root?.querySelectorAll)return
 const panels=root.matches?.('.simLab')?[root]:root.querySelectorAll('.simLab')
 for(const panel of panels){
  const model=models[panel.dataset.model]
  const select=panel.querySelector('select')
  const [back,next,reset]=panel.querySelectorAll('button')
  let index=0
  function show(n){
   const steps=model.trace(Number(select.value))
   index=n>=steps.length?0:Math.max(0,n)
   panel.querySelector('.simFrame').innerHTML=snapshot(steps,index)
   back.disabled=index===0
   next.textContent=index===steps.length-1?'Replay':'Next step'
  }
  select.onchange=()=>show(0)
  back.onclick=()=>show(index-1)
  next.onclick=()=>{
   show(index+1)
   if(index===model.trace(Number(select.value)).length-1)onFinish()
  }
  reset.onclick=()=>{select.value='0';show(0)}
 }
}
