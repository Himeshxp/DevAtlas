import {projects} from '../content/projects.js'
import {miniProjects} from '../content/miniProjects.js'
import {topics} from './model.js'
import {icon} from './art.js'
import {escape as esc} from './reader.js'
import {head,link,read,go,badge,meter,stagesDone} from './ui.js'

function illustration(i){
 const books=['#9061e9','#ee735e','#ffb352'].map((color,j)=>`<g transform="translate(${[9,4,12][j]},${40-14*j})">
 <path fill="${color}" d="M4 0h40v3h-3v8h3v3H3v-2H1V2h3z"/>
 <path fill="#ffebcd" d="M12 3h29v8H12z"/><path fill="#cea58b" d="M16 6h25v1H16zM27 9h14v1H27z"/>
 <path fill="#301540" opacity=".38" d="M3 9h8v5H3zM8 0h2v14H8z"/>
 <path fill="#fff" opacity=".54" d="M3 2h4v2H3z"/></g>`).join('')
 const terminal=`<path fill="#409b97" d="M4 11h56v38H4zM23 49h18v5H23zM16 54h32v3H16z"/>
 <path fill="#88ecd0" d="M4 8h56v38H4z"/><path fill="#14263b" d="M7 16h50v27H7z"/>
 <path stroke="#62dcb7" stroke-width="2" fill="none" d="m12 22 3 3 5-6m-8 12 3 3 5-6M25 24h22m-22 9h14"/>
 <path fill="#286872" d="M8 11h2v2H8zm4 0h2v2h-2zm4 0h2v2h-2z"/></g>`
 return `<svg class="projectArt" viewBox="0 0 64 64" shape-rendering="crispEdges" aria-hidden="true">
 <path fill="currentColor" d="M2 3h2v6H2zM0 5h6v2H0zM57 51h2v6h-2zm-2 2h6v2h-6zM45 2h2v2h-2zM6 57h2v2H6z"/>
 ${i?'<g>'+terminal:books}</svg>`
}
function tile(state,i){
 const p=projects[i],done=stagesDone(state,i),total=p.stages.length
 return `<a class="projectCard box ${i?'mint':'coral'}" href="#project/${i}">
 <div class="cover">${illustration(i)}<span class="eyebrow">${i?'Core Java':'Spring Boot'}</span><h2>${p.title}</h2>
 <small>${i?'Java 21 · CLI · File storage':'REST API · PostgreSQL · Docker'}</small></div>
 <div class="buildDesc"><p>${esc(p.description)}</p><div class="row"><small>${done} of ${total} stages</small><strong>${done===total?'Review project':done?'Continue':'Start project'} ${icon('arrow',16)}</strong></div>${meter(done,total,p.title)}</div></a>`
}
function small(state,id){
 const [task,solution]=miniProjects[id],done=state.mini.includes(id)
 return `<a class="link" href="#project/small">${icon('back')} Small projects</a>
 <div class="box inset workCard"><span class="eyebrow">Small project</span><h1>${topics.get(id).name}</h1>
 <h3>Your task</h3><p>${esc(task)}</p><details><summary>Show solution</summary><p>${esc(solution)}</p></details>
 <div class="row">${read(id)}<button class="${done?'secondary':'primary'}" data-study="mini" data-id="${id}">${done?'Undo completion':'Mark complete'}${icon('check')}</button></div></div>`
}
export function builds(state,a,b){
 if(a==='small'&&Object.hasOwn(miniProjects,b))return small(state,b)
 const i=/^[01]$/.test(a)?Number(a):-1,p=projects[i]
 if(!p){
  const only=a==='small'
  return `${only?`<a class="link" href="#project">${icon('back')} All projects</a>${head('Small projects','Pick a task to solve in your editor. Reveal the solution when ready.')}`:
  `${head('Projects','Build a complete application in stages or practice one concept at a time.')}
  <div class="sectionTitle"><h2>Guided projects</h2><small>Run locally in your IDE</small></div>
  <div class="pairs">${tile(state,1)}${tile(state,0)}</div>
  <div class="sectionTitle"><h2>Small projects</h2>${link('project/small','View all 6')}</div>`}
  <div class="grid3">${Object.entries(miniProjects).map(([id,[task]],j)=>`<a class="box tile" href="#project/small/${id}">
  <div class="row">${badge(['chat','layers','code','choice','graph','repeat'][j],['coral','blue','purple','gold','mint','blue'][j])}
  ${state.mini.includes(id)?'<small class="success">Completed</small>':icon('arrow',17)}</div>
  <h3>${topics.get(id).name}</h3><p>${esc(task)}</p></a>`).join('')}</div>`
 }
 const done=stagesDone(state,i),total=p.stages.length
 const first=p.stages.findIndex((_,j)=>!state.stages.includes(i+'-'+j))
 const index=/^\d+$/.test(b)&&p.stages[Number(b)]?Number(b):Math.max(0,first)
 const stage=p.stages[index],key=i+'-'+index,complete=state.stages.includes(key)
 return `<a class="link" href="#project">${icon('back')} All projects</a>
 ${head(p.title,p.description)}
 <div class="columns builds">
 <div class="box rail"><div class="railHead"><div class="row"><strong>Stages</strong><small>${done} / ${total} complete</small></div>${meter(done,total,p.title)}</div>
 <div class="railScroll">${p.stages.map((s,j)=>`<a href="#project/${i}/${j}" ${index===j?'aria-current="step"':''}>
 <b>${state.stages.includes(i+'-'+j)?icon('check',15):j+1}</b>${esc(s.title)}</a>`).join('')}</div></div>
 <section class="box inset workCard"><span class="eyebrow">Stage ${index+1} of ${total}${complete?' · Complete':''}</span>
 <h2>${esc(stage.title)}</h2><p>${esc(stage.why)}</p>
 <h3>${icon('code')} Implementation</h3><p>${esc(stage.how)}</p>
 <div class="verify"><h3>${icon('check')} Verify</h3><p>${esc(stage.test)}</p></div>
 <small>Related article</small>${read(stage.topic)}
 <div class="row"><button class="${complete?'secondary':'primary'}" data-study="stage" data-id="${key}">${icon('check')}${complete?'Undo completion':'Complete stage'}</button>
 ${index+1<total?go('project/'+i+'/'+(index+1),'Next stage','link'):go(first<0?'project':'project/'+i+'/'+first,first<0?'All projects':'First unfinished','link')}</div>
 </section></div>`
}
