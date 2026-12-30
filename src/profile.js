import {paths,topics,canonical} from './model.js'
import {routePath} from './planner.js'
import {library} from './library.js'
import {icon} from './art.js'
import {escape as esc} from './reader.js'
import {practice} from '../content/practice.js'
import {projects} from '../content/projects.js'
import {miniProjects} from '../content/miniProjects.js'
import {simulations} from './sims.js'
import {head,go,link,badge,day,avatar,due,rated,stagesDone,kinds,deckMeta,meter,backup} from './ui.js'

const notes=state=>Object.keys(state.notes).filter(k=>state.notes[k].trim())
const shelves=state=>({
 recent:['Recent',state.recent,'clock'],
 paths:['In progress',paths.filter(p=>state.last?.split('/')[2]===p.id||p.ids.some(k=>state.done.includes(k)||state.known.includes(k))).map(p=>p.id),'graph'],
 saved:['Bookmarks',state.saved,'bookmark'],
 notes:['Notes',notes(state),'note'],
 done:['Completed',state.done,'check'],
 all:['All articles',Object.keys(library),'library']
})
export function shelf(main,state,key){
 const lists=shelves(state)
 if(!Object.hasOwn(lists,key))key=state.recent.length?'recent':lists.paths[1].length?'paths':'all'
 const [title,items]=lists[key]
 main.innerHTML=`<section class="wrap desk">
 ${head('My library','Revisit your reading, bookmarks and personal notes.',go('profile','View progress','secondary'))}
 <div class="shelfNav">${Object.entries(lists).map(([k,[label,ids,ic]])=>`<a href="#dashboard/${k}" ${k===key?'aria-current="page"':''}>${icon(ic,16)}${label}<small>${ids.length}</small></a>`).join('')}</div>
 <div class="shelfTools"><h2>${title}</h2><label>${icon('search',16)}<input type="search" aria-label="Filter this list" placeholder="Filter this list"></label></div>
 <div class="box shelfList"></div>${backup()}</section>`
 const input=main.querySelector('.shelfTools input')
 function show(){
  const q=input.value.trim().toLowerCase()
  if(key==='paths'){
   const active=paths.filter(p=>items.includes(p.id)&&p.title.toLowerCase().includes(q))
   main.querySelector('.shelfList').innerHTML=active.map(p=>{
    const r=routePath(p,state)
    return `<a href="#graph/route/${p.id}" class="topicRow">${badge('graph')}<div><strong>${esc(p.title)}</strong>
    ${meter(r.covered,r.ids.length,p.title)}</div><small>${r.covered} / ${r.ids.length} covered</small>${icon('arrow')}</a>`
   }).join('')||`<div class="empty">${q?'No matching paths':'Start a lesson to see your path here.'}${go('home','Explore paths')}</div>`
   return
  }
  main.querySelector('.shelfList').innerHTML=items.filter(id=>
   [topics.get(id).name,library[id].chapter.title,key==='notes'?state.notes[id]:''].join(' ').toLowerCase().includes(q)
  ).map(id=>{
   const {chapter,minutes}=library[id]
   const href=state.last&&canonical(state.last.split('/')[1])===id?state.last:'#topic/'+id
   return `<a class="topicRow" href="${href}">${badge(state.done.includes(id)?'check':'book',state.done.includes(id)?'mint':'purple')}
   <div><strong>${esc(topics.get(id).name)}</strong><small>${esc(chapter.title)} · ${minutes} min read</small>
   ${key==='notes'?`<p>${esc(state.notes[id])}</p>`:''}</div>${state.saved.includes(id)?icon('bookmark',16):''}${icon('arrow',17)}</a>`
  }).join('')||`<div class="empty">${badge(lists[key][2])}<h3>${q?'No matching articles':'Nothing here yet'}</h3>
  <p>${q?'Try a shorter search.':({saved:'Use Bookmark at the top of an article.',notes:'Write a personal note below an article.',done:'Use Mark complete after reading an article.'})[key]||'Open an article to start your reading history.'}</p>${q?'':go('dashboard/all','Browse articles','secondary')}</div>`
 }
 input.oninput=show
 show()
}
export function streaks(days){
 const set=new Set(days)
 let current=0,best=0,run=0,previous=0
 for(const d of [...set].sort()){
  const time=Date.parse(d)
  run=time===previous+86400000?run+1:1
  previous=time
  best=Math.max(best,run)
 }
 const start=set.has(day())?0:1
 while(set.has(day(-current-start)))current++
 return {current,best}
}
function weekly(state){
 const {current,best}=streaks(state.days)
 const week=Array.from({length:7},(_,i)=>day(i-6))
 return `<div class="box inset"><div class="row"><h2>Study activity</h2><small>Last 7 days</small></div>
 <div class="week">${week.map(d=>{
  const date=new Date(d+'T12:00:00'),active=state.days.includes(d)
  return `<div title="${date.toLocaleDateString()} · ${active?'Active':'No activity'}"><small>${date.toLocaleDateString(undefined,{weekday:'short'})}</small><b class="${active?'active':''}">${active?icon('check',17):date.getDate()}</b></div>`
 }).join('')}</div>
 <div class="splitStats">${[[current,'Day streak'],[best,'Best streak'],[state.days.length,'Active days']].map(([n,label])=>`<div><strong>${n}</strong><small>${label}</small></div>`).join('')}</div>
 <p class="caption">Reading, rating a card, finishing a simulation or completing a project step counts as activity. Tracking starts with this update.</p></div>`
}
function bar(url,title,n,total){
 return `<a href="#${url}" class="metricBar"><div class="row">${esc(title)}<small>${n} / ${total}</small></div>${meter(n,total,title)}</a>`
}
export function profile(main,state,save,render){
 const path=paths.find(p=>p.id===state.path)
 const track=routePath(path,state)
 const queue=practice.filter(c=>state.reviews[c.id])
 const dueCount=queue.filter(c=>due(state,c)).length
 const remembered=queue.filter(c=>state.reviews[c.id].streak>0).length
 const finished=projects.map((_,i)=>stagesDone(state,i))
 const built=projects.filter((p,i)=>p.stages.length===finished[i]).length
 const steps=finished.reduce((a,b)=>a+b,0)
 const models=simulations.filter(s=>state.models.includes(s.ids[0])).length
 const stats=[
 ['book','purple',state.done.length,'Articles completed','dashboard/done'],
 ['bookmark','coral',state.saved.length,'Bookmarks','dashboard/saved'],
 ['note','blue',notes(state).length,'Personal notes','dashboard/notes'],
 ['layers','mint',queue.length,'Cards rated','practice'],
 ['folder','gold',steps,'Stages completed','project']
 ]
 main.innerHTML=`<section class="wrap desk profile">
 <div class="identity box">${avatar(state)}<div><span class="eyebrow">My profile</span><h1>${esc(state.name||'Java learner')}</h1>
 <p>${esc(state.bio||'Add your name and a short introduction to personalize this space.')}</p></div>
 <button class="secondary" data-edit>${icon('edit',16)} Edit profile</button></div>
 <form class="box inset" hidden><label>Display name<input name="name" maxlength="48" value="${esc(state.name)}" placeholder="Java learner"></label>
 <label>About me<input name="bio" maxlength="160" value="${esc(state.bio)}" placeholder="What are you building or learning?"></label>
 <div class="actions"><button class="primary">Save profile</button><button type="button" data-cancel>Cancel</button><small>Stored in this browser</small></div></form>
 <div class="stats">${stats.map(([ic,color,n,label,url])=>`<a href="#${url}" class="box">${badge(ic,color)}<div><strong>${n}</strong><small>${label}</small></div></a>`).join('')}</div>
 <div class="pairs">${weekly(state)}
 <div class="box inset"><div class="row"><h2>Learning plan</h2>${link('plan','Edit plan')}</div>
 ${bar('graph/route/'+path.id,path.title,track.covered,track.ids.length)}
 <dl class="facts"><dt>Experience</dt><dd>${state.level}</dd><dt>Goal</dt><dd>${state.goal}</dd>
 <dt>Marked known</dt><dd>${state.known.length}</dd><dt>Skipped</dt><dd>${state.skip.length}</dd><dt>Articles opened since update</dt><dd>${state.recent.length}</dd></dl></div>
 <div class="box inset"><div class="row"><h2>Practice</h2>${link('review',dueCount+' due')}</div>
 ${kinds.map((k,i)=>{const cards=practice.filter(c=>c.kind===k);return bar('practice/'+k,deckMeta[i][2],rated(state,cards),cards.length)}).join('')}
 <p class="caption">${remembered} last rated Remembered · ${queue.length-remembered} marked for another try</p></div>
 <div class="box inset"><div class="row"><h2>Hands-on work</h2>${link('project',built+' projects finished')}</div>
 ${projects.map((p,i)=>bar('project/'+i,p.title,finished[i],p.stages.length)).join('')}
 ${bar('project/small','Small projects',Object.keys(miniProjects).filter(k=>state.mini.includes(k)).length,Object.keys(miniProjects).length)}
 ${bar('sim','Simulations finished',models,simulations.length)}
 <p class="caption">A simulation counts once you reach its final step.</p></div></div>
 <details class="backup"><summary>All learning paths · ${paths.length}</summary><p>Steps include completed and known topics. Shared topics count toward each relevant path.</p>
 <div class="pairs">${paths.map(p=>{const r=routePath(p,state);return bar('graph/route/'+p.id,p.title,r.covered,r.ids.length)}).join('')}</div></details>
 ${backup()}</section>`
 const form=main.querySelector('form')
 const edit=main.querySelector('[data-edit]')
 edit.onclick=()=>{form.hidden=false;form.elements.namedItem('name').focus()}
 main.querySelector('[data-cancel]').onclick=()=>{form.reset();form.hidden=true;edit.focus()}
 form.onsubmit=e=>{
  e.preventDefault()
  const data=new FormData(form)
  state.name=String(data.get('name')).trim()
  state.bio=String(data.get('bio')).trim()
  save();render();main.querySelector('[data-edit]').focus()
 }
}
