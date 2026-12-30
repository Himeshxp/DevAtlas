import {opener} from './ui.js'
import {library} from './library.js'
import {starts} from '../content/routes.js'
import {paths,topics} from './model.js'
import {levels,routePath} from './planner.js'
import {icon} from './art.js'

export function road(main,p,requested,state,save){
 const current=p.ids.includes(requested)?requested:p.next||p.ids[0]
 const done=k=>state.done.includes(k)||state.known.includes(k)
 const stageIndex=p.stages.findIndex(s=>s.ids.includes(current))
 const options=paths.map(x=>`<option value="${x.id}" ${x.id===p.id?'selected':''}>${x.title}</option>`).join('')
 const mark=k=>state.done.includes(k)?'Complete':state.known.includes(k)?'Known':state.skip.includes(k)?'Skipped':p.next===k?'Up next':''
 let step=0
 main.innerHTML=`<section class="journey">
 <div class="routeMenu">
 <label>Learning path<select id="pickPath">${options}</select></label>
 ${p.needsJava?`<label>Java experience<select id="pickLevel">${starts.map((s,i)=>`<option value="${i}" ${i===p.level?'selected':''}>${s}</option>`).join('')}</select></label>`:''}
 <div class="routeProgress"><small>${p.covered} of ${p.ids.length} covered</small><progress aria-label="Route progress" max="${p.ids.length}" value="${p.covered}"></progress></div>
 <div class="stageList"><span class="eyebrow">Path stages</span>${p.stages.map((s,i)=>`<button data-jump="${i}" aria-pressed="${stageIndex===i}"><b>${i+1}</b>${s.title}</button>`).join('')}</div>
 </div>
 <section class="routeBody">
 <div class="routeHead"><div><h2>${p.title}</h2><small>Select to preview · Double-tap a step to open it</small></div>
 <select id="stagePicker" aria-label="Jump to stage">${p.stages.map((s,i)=>`<option value="${i}" ${stageIndex===i?'selected':''}>${i+1}. ${s.title}</option>`).join('')}</select></div>
 <div class="routeScroll" tabindex="0" aria-label="Study sequence">
 ${p.stages.map((s,i)=>`<section class="routeStage" data-stage="${i}">
 <h3><small>Stage ${i+1} of ${p.stages.length}</small>${s.title}</h3>
 ${s.ids.map(k=>`<button class="routeStep ${done(k)?'covered':''}" data-pick="${k}" aria-pressed="${k===current}">
 <b>${++step}</b><span>${topics.get(k).name}</span><small>${mark(k)||library[k].minutes+" min"}</small></button>
 ${step<p.ids.length?'<div class="down" aria-hidden="true">'+icon('arrow',23)+'</div>':''}`).join('')}</section>`).join('')}
 </div>
 <div class="routeFoot" aria-live="polite"></div>
 </section></section>`
 const get=s=>main.querySelector(s)
 const scroll=get('.routeScroll')
 function pick(k,move=false){
  const index=p.ids.indexOf(k),stage=p.stages.findIndex(s=>s.ids.includes(k))
  const node=get('[data-pick="'+k+'"]')
  main.querySelectorAll?.('[data-pick]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.pick===k)))
  main.querySelectorAll?.('[data-jump]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.jump===stage)))
  get('#stagePicker').value=String(stage)
  get('.routeFoot').innerHTML=`<div><small>Step ${index+1} of ${p.ids.length} · ${library[k].minutes} min read</small><strong>${topics.get(k).name}</strong></div><a class="link" href="#graph/${k}/${p.id}/explore">${icon("graph",16)}Connections</a><a class="primary" href="#topic/${k}/${p.id}/guided">${done(k)?'Review':'Open lesson'} ${icon('arrow')}</a>`
  if(move&&node.getBoundingClientRect){
   const anchor=p.stages[stage].ids[0]===k?node.parentElement:node
   scroll.scrollTop+=anchor.getBoundingClientRect().top-scroll.getBoundingClientRect().top-16
  }
 }
 function select(k,move){
  pick(k,move)
  history.replaceState(null,'','#graph/'+k+'/'+p.id+'/guided')
 }
 get('#pickPath').onchange=e=>{location.hash='#graph/route/'+e.target.value}
 if(p.needsJava)get('#pickLevel').onchange=e=>{
  state.level=levels[Number(e.target.value)];save()
  history.replaceState(null,'','#graph/route/'+p.id)
  road(main,routePath(p,state),'',state,save)
 }
 get('#stagePicker').onchange=e=>select(p.stages[Number(e.target.value)].ids[0],true)
 const open=opener(get('.journey'),'[data-pick]',b=>'#topic/'+b.dataset.pick+'/'+p.id+'/guided')
 get('.journey').onkeydown=e=>{
  if(e.key==='Enter'&&e.target.dataset.pick){
   e.preventDefault()
   location.hash='#topic/'+e.target.dataset.pick+'/'+p.id+'/guided'
  }
 }
 get('.journey').onclick=e=>{
  const b=e.target.closest('button')
  if(b?.dataset.pick){select(b.dataset.pick,false);open(e,b)}
  if(b?.dataset.jump)select(p.stages[+b.dataset.jump].ids[0],true)
 }
 pick(current,current!==p.ids[0])
}

