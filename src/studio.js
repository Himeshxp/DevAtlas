import {paths,topics} from './model.js'
import {plan,levels,goals,schedule,restore,routePath} from './planner.js'
import {escape as esc} from './reader.js'
import {practice} from '../content/practice.js'
import {projects} from '../content/projects.js'
import {simulations,simulator,bindSimulator} from './sims.js'
import {miniProjects} from '../content/miniProjects.js'
import {icon} from './art.js'
import {paint} from './landscape.js'
import {library} from './library.js'
import {builds} from './builds.js'
import {link,read,head,badge,go,meter,kinds,deckMeta,due,rated,activity} from './ui.js'

const pages={study:'Overview',plan:'My plan',practice:'Practice',review:'Revision',sim:'Simulations'}
const options=(values,current)=>values.map(v=>`<option ${v===current?'selected':''}>${v}</option>`).join('')
export const extraSearch=[
 ['Study','#study','Page'],['Projects','#project','Page'],
 ...Object.entries(pages).map(([url,label])=>[label,'#'+url,'Study']),
 ...simulations.map((s,i)=>[s.title,'#sim/'+i,'Simulation']),
 ...projects.map((p,i)=>[p.title,'#project/'+i,'Project']),
 ...Object.keys(miniProjects).map(k=>[topics.get(k).name,'#project/small/'+k,'Small project']),
 ...practice.map(c=>[c.question,'#practice/'+c.kind+'/'+c.id,c.kind])
]
function models(state,count=simulations.length){
 return `<div class="grid3">${simulations.slice(0,count).map((s,i)=>`<a class="box model" href="#sim/${i}">
 ${badge(state.models.includes(s.ids[0])?'check':'play',state.models.includes(s.ids[0])?'mint':'blue')}
 <div><strong>${esc(s.title)}</strong><small>${esc(s.control)}</small></div>${icon('arrow',16)}</a>`).join('')}</div>`
}
function lessonURL(k,path,state){
 const id=routePath(path,state).ids.includes(k)?path.id:'prep'
 return 'topic/'+k+'/'+id+'/guided'
}
function overview(state){
 const {steps,path,gaps}=plan(state)
 const track=routePath(path,state)
 const next=steps[0],now=practice.filter(c=>due(state,c)).length,total=rated(state)
 const cards=kinds.map((kind,i)=>{
  const [ic,color,title,sub]=deckMeta[i]
  const pool=practice.filter(c=>c.kind===kind),n=rated(state,pool)
  return `<a class="tile box ${color}" href="#practice/${kind}"><div class="row">${badge(ic,color)}${icon('arrow',17)}</div>
  <h3>${title}</h3><p>${sub}</p><small>${n} / ${pool.length} rated</small>${meter(n,pool.length,title)}</a>`
 }).join('')
 return `${head('Study','Pick up your path, practice a skill or review what you’ve learned.',go('plan','My learning plan','secondary'))}
 <div class="columns overview">
 <section class="panorama"><canvas aria-hidden="true"></canvas><span class="eyebrow">${icon('book',16)} ${path.title}</span>
 <h2>${next?esc(topics.get(next).name):gaps.length?'Revisit skipped topics':'Plan complete'}</h2>
 <p>${next?library[next].minutes+' min read · ':''}${track.covered} of ${track.ids.length} path steps covered</p>
 <div class="actions">${go(next?lessonURL(next,path,state):'plan',next?track.covered?'Continue learning':'Start learning':'View plan')}
 ${link('graph/route/'+path.id,'View path','secondary')}</div></section>
 <div class="box inset dueBox"><div class="row">${badge('repeat','mint')}<small>${total} scheduled</small></div>
 <h2>${now?now+' due for review':total?'All caught up':'Revision'}</h2>
 <p>${now?'Recall the answer before you reveal it.':total?'Your next review is due '+new Date(Math.min(...practice.filter(c=>state.reviews[c.id]).map(c=>state.reviews[c.id].due))).toLocaleDateString()+'.':'Rate a practice answer to schedule your first review.'}</p>
 ${go(now||total?'review':'practice',now?'Start review':total?'See schedule':'Browse practice','link')}</div></div>
 <div class="sectionTitle"><h2>Practice</h2><small>${total} of ${practice.length} cards rated</small></div><div class="deckGrid">${cards}</div>
 <div class="sectionTitle"><h2>Simulations</h2>${go('sim','View all '+simulations.length,'link')}</div>${models(state,3)}`
}
function roadmap(state,id){
 const {steps,path,why,gaps}=plan(state,id)
 const known=state.known.filter(k=>!state.done.includes(k))
 const settings=`<div class="settings">
 <label>Experience<select data-field="level">${options(levels,state.level)}</select></label>
 <label>Goal<select data-field="goal">${options(goals,state.goal)}</select></label>
 <label>Learning path<select data-field="path">${paths.map(p=>`<option value="${p.id}" ${p===path?'selected':''}>${p.title}</option>`).join('')}</select></label></div>`
 const restoreList=(items,field,title)=>items.length?`<details class="restore" ${field==='skip'?'open':''}><summary>${title} · ${items.length}</summary>${items.map(k=>`<div class="step">${read(k)}<button data-study="${field}" data-id="${k}">Restore</button></div>`).join('')}</details>`:''
 const guided=new Set(routePath(path,state).ids)
 return `${id?head('How do I get here?',topics.get(id).name,go('plan','My plan','secondary')):
 head('My learning plan','Adjust your starting point and goal. Changes save automatically.',go('graph/route/'+path.id,'View path','secondary'))+settings}
 ${!id&&state.goal===goals[1]?go('project/'+(['backend','db','distributed','design'].includes(path.id)?0:1),'Open recommended project','secondary'):''}
 <div class="sectionTitle"><h2>${steps.length} steps remaining</h2><small>${steps.reduce((sum,k)=>sum+library[k].minutes,0)} min of reading</small></div>
 <p class="planHelp">Prerequisites come first. Known topics count toward your path. You can restore skipped topics at any time.</p>
 ${restoreList(gaps,'skip','Skipped gaps')}${restoreList(known,'known','Already known')}
 <div class="box planList">${steps.map((k,i)=>`<div class="step"><b>${i+1}</b><div>${read(k,id?'':(guided.has(k)?path.id:'prep')+'/guided')}<small>${library[k].minutes} min · ${esc(why.get(k))}</small></div><button data-study="known" data-id="${k}">I know this</button><button data-study="skip" data-id="${k}">Skip</button></div>`).join('')||'<div class="empty">No more steps scheduled. You can review your progress in Profile.</div>'}</div>`
}
function deck(state,review,kind,id){
 const queue=practice.filter(c=>state.reviews[c.id]).sort((a,b)=>state.reviews[a.id].due-state.reviews[b.id].due)
 const cards=review?queue.filter(c=>due(state,c)):practice.filter(c=>c.kind===kind)
 const c=cards.find(v=>v.id===id)||cards.find(v=>!state.reviews[v.id])||cards[0]
 const next=c&&cards[(cards.indexOf(c)+1)%cards.length]
 const url=v=>review&&due(state,v)?'review/all/'+v.id:'practice/'+v.kind+'/'+v.id
 const list=review?queue:cards
 const title=review?'Revision queue':kind==='Interview'?'Interview Preparation':'Practice library'
 const sub=review?cards.length+' due · '+queue.length+' scheduled. Review again keeps a card due.':'Try answering first, then reveal the answer and rate your recall.'
 return `${head(title,sub,!review&&kind==='Interview'?link('graph/route/prep','Interview path','secondary'):'')}
 ${review?'':`<div class="shelfNav practiceNav">${kinds.map((k,i)=>`<a href="#practice/${k}" ${k===kind?'aria-current="page"':''}>${icon(deckMeta[i][0],16)}${deckMeta[i][2]}<small>${practice.filter(item=>item.kind===k).length}</small></a>`).join('')}</div>`}
 <div class="columns deck">
 ${c?`<div class="box inset studyBox"><div class="row"><span class="eyebrow">${icon(deckMeta[kinds.indexOf(c.kind)][0])}${c.kind}</span><small>Card ${cards.indexOf(c)+1} of ${cards.length}</small></div>
 <h2>${esc(c.question)}</h2>${c.code?`<pre><code>${esc(c.code)}</code></pre>`:''}
 <details><summary>Show hint</summary><p>${esc(c.hint)}</p></details>
 <details class="answer"><summary>Reveal answer</summary><p>${esc(c.answer)}</p>
 <div class="actions"><button data-study="again" data-id="${c.id}" class="secondary">${icon('repeat',16)}Review again</button>
 <button data-study="got" data-id="${c.id}" class="primary">${icon('check',16)}Remembered</button></div></details>
 <div class="row">${read(c.topic)}${cards.length>1?go(url(next),'Next card','link'):''}</div></div>`:
 `<div class="box empty">${badge('check','mint')}<h2>No cards due</h2><p>${queue.length?'Next review on '+new Date(state.reviews[queue[0].id].due).toLocaleDateString():'Rate a practice card to schedule your first review.'}</p>${go('practice','Browse practice')}</div>`}
 <div class="box rail"><div class="railHead"><div class="row"><strong>${review?'Schedule':'In this deck'}</strong><small>${review?list.length+' cards':rated(state,list)+' / '+list.length+' rated'}</small></div>
 ${review?'':meter(rated(state,list),list.length,'Practice progress')}</div>
 <div class="railScroll">${list.map((v,i)=>`<a href="#${url(v)}" ${v===c?'aria-current="step"':''}><b>${!review&&state.reviews[v.id]?icon('check',15):i+1}</b>
 <div>${esc(review?topics.get(v.topic).name:v.question)}${review?`<small>${due(state,v)?'Due now':new Date(state.reviews[v.id].due).toLocaleDateString()} · ${v.kind}</small>`:''}</div></a>`).join('')||'<p>No reviews scheduled yet.</p>'}</div></div></div>`
}

function simulation(state,i){
 const s=simulations[i]
 if(!s)return head('Simulations','Change an input and step through the results. A check marks a finished simulation.')+models(state)
 return `<a class="link" href="#sim">${icon('back')} All simulations</a><div class="columns deck">
 ${simulator(i)}<div class="box inset related"><h2>Related articles</h2>${s.ids.map(k=>go('topic/'+k,topics.get(k).name,'link')).join('')}</div></div>`
}
export function studio(main,state,[page,a,b],save,toast){
 if(!Object.hasOwn(pages,page)&&page!=='project')return false
 const i=/^\d+$/.test(a)?Number(a):-1
 const body=page==='study'?overview(state):page==='plan'?roadmap(state,topics.has(a)?a:''):page==='project'?builds(state,a,b):
 page==='sim'?simulation(state,i):deck(state,page==='review',kinds.includes(a)?a:kinds[0],b)
 const nav=Object.entries(pages).map(([url,title])=>`<a href="#${url}" ${page===url?'aria-current="page"':''}>${title}</a>`).join('')
 main.innerHTML=`${page==='project'?'':`<div class="subBar"><div class="wrap" role="navigation" aria-label="Study">${nav}</div></div>`}<section class="wrap desk">${body}</section>`
 if(page==='study')paint(main.querySelector('canvas'))
 if(page==='sim'&&simulations[i])bindSimulator(main,()=>{
  const key=simulations[i].ids[0]
  if(!state.models.includes(key))state.models.push(key)
  activity(state);save();toast('Simulation finished')
 })
 const selected=main.querySelector('.railScroll [aria-current]')
 if(selected?.parentElement)selected.parentElement.scrollTop=selected.offsetTop-8
 document.title=(page==='project'?'Projects':page==='study'?'Study':pages[page])+' · DevAtlas'
 return true
}
export function controls(state,save,render,toast){
 document.addEventListener('change',async e=>{
  const el=/** @type {HTMLInputElement} */ (e.target)
  const field=el.dataset.field
  if(['path','level','goal'].includes(field)){
   state[field]=el.value;state.configured=true;save();render();
   (/** @type {HTMLElement} */ (document.querySelector('[data-field="'+field+'"]')))?.focus()
  }
  if(el.id==='backup'&&el.files[0]){
   try{
    const raw=JSON.parse(await el.files[0].text())
    if(raw.format!=='devatlas-1')throw Error('Wrong format')
    const data=restore(raw)
    if(confirm('Replace local profile and progress with '+data.done.length+' completed topics and '+Object.keys(data.notes).length+' notes?')){
     Object.assign(state,data);save();render()
    }
   }catch{toast('Invalid backup. No progress changed.')}
   el.value=''
  }
 })
 document.addEventListener('click',e=>{
  const btn=/** @type {HTMLButtonElement} */ ((/** @type {Element} */ (e.target)).closest('[data-study]'))
  if(!btn?.dataset.study)return
  const {study,id}=btn.dataset
  if(study==='export'){
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify({...state,format:"devatlas-1"})],{type:'application/json'}))
   a.download='devatlas-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return
  }
  if(['got','again'].includes(study)){
   const remembered=study==='got'
   state.reviews[id]=schedule(state.reviews[id],remembered)
   activity(state);save()
   toast(remembered?'Scheduled for '+new Date(state.reviews[id].due).toLocaleDateString():'Added to revision')
   const next=/** @type {HTMLAnchorElement} */ (btn.closest('.studyBox').querySelector('.row:last-child a:nth-child(2)'))
   if(!next||next.hash===location.hash)render()
   else location.hash=next.hash
   return
  }
  const key=study==='stage'?'stages':study
  if(!['stages','skip','known','mini'].includes(key))return
  const add=!state[key].includes(id)
  state[key]=add?[...state[key],id]:state[key].filter(k=>k!==id)
  if(add&&['stages','mini'].includes(key))activity(state)
  save()
  if(key==='stages'&&/^#project\/\d+$/.test(location.hash))history.replaceState(null,'','#project/'+id.replace('-','/'))
  render()
  if(key==='stages'||key==='mini'){
   (/** @type {HTMLElement} */ (document.querySelector('[data-study="'+study+'"]')))?.focus({preventScroll:true})
   toast(add?'Progress saved':'Completion removed')
  }
 })
}
