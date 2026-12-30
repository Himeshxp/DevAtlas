import {studio,controls,extraSearch} from './studio.js'
import {avatar,activity} from './ui.js'
import {profile,shelf} from './profile.js'
import {mergedTopics} from '../content/curriculum.js'
import {road} from './routeMap.js'
import {restore,routePath} from './planner.js'
import {paths,topics,progress,canonical} from './model.js'
import {icon as I,logo,art,colors} from './art.js'
import {paint} from './landscape.js'
import {graph} from './graph.js'
import {library as lessons} from './library.js'
import {article,escape as esc} from './reader.js'

const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog')
let state=restore({done:[],saved:[]})
try{state=restore(JSON.parse(localStorage.getItem('atlas:1')))}catch{}
let timer
function toast(msg){
 $('#toast').textContent=msg
 clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2200)
}
function save(){
 try{localStorage.setItem('atlas:1',JSON.stringify(state))}
 catch{toast('Browser storage unavailable. Changes are temporary.')}
}
let filter='All paths'
const route=()=>location.hash.slice(1).split('/')
const button=(name,label)=>`<button title="${label}" aria-label="${label}" data-action="${name}">${I(name)}</button>`
const topicLink=(id,path='',guided=false)=>`#topic/${id}/${path}${guided?'/guided':''}`
function header(page){
 if(['plan','practice','review','sim'].includes(page))page='study'
 if(page==='topic')page='dashboard'
 document.documentElement.dataset.theme=state.theme
 $('header').innerHTML=`<div class="wrap bar"><a href="#home" class="brand">${logo}DevAtlas</a>
 <nav>${[['home','compass','Explore'],['graph','graph','Graph'],['study','book','Study'],['project','folder','Projects'],['dashboard','library','Library']].map(([key,ic,label])=>`<a href="#${key}" class="${page===key?'active':''}">${I(ic)}${label}</a>`).join('')}</nav>
 <button class="finder" data-action="search" aria-label="Search topics">${I('search')}<span>Search topics...</span><kbd>Ctrl K</kbd></button>
 ${state.theme==='dark'?button('sun','Light theme'):button('moon','Dark theme')}<a class="profileLink" href="#profile" aria-label="Profile" title="Profile" ${page==="profile"?'aria-current="page"':""}>${avatar(state)}<span>Profile</span></a></div>`
}
function cards(){
 $('#cards').className=state.list?'rows':'cards'
 $('#cards').innerHTML=paths.filter(p=>filter==='All paths'||p.category===filter).map(p=>{
  const {covered:count,ids}=routePath(p,state)
  return `<a class="card" style="--accent:${colors[p.i]}" href="#graph/route/${p.id}">
  ${art(p.i)}<div class="cardText"><small><i></i>${p.level}</small><h3>${p.title}</h3><p>${p.description}</p></div>
  <footer>${I('layers',16)} ${count?count+' / ':''}${ids.length} steps · ${p.ids.length} articles${I('arrow',19)}</footer></a>`
 }).join('')
}
function home(){
 const last=state.last
 main.innerHTML=`<section class="hero"><canvas aria-hidden="true"></canvas><div class="wrap">
 <h1>Explore the <span>Java ecosystem</span></h1>
 <p>Follow structured learning paths, connect concepts in the knowledge graph, and track your progress.</p>
 <div class="actions"><a class="primary" href="#graph">${I('graph')} Explore graph ${I('arrow')}</a>
 ${last?`<a class="secondary" href="${last}">Resume learning</a>`:'<a class="secondary" href="#plan">Personalize path</a>'}</div>
 </div></section><section class="wrap catalog"><div class="row"><h2>Learning paths <b>${paths.length}</b></h2><div class="switch">${button('grid','Grid view')}${button('list','List view')}</div></div>
 <div class="tabs">${['All paths',...new Set(paths.map(p=>p.category))].map(t=>`<button class="${t===filter?'selected':''}" data-filter="${t}">${t}</button>`).join('')}</div>
 <div id="cards"></div></section>`
 paint($('canvas'));cards()
 $(state.list?'[data-action=list]':'[data-action=grid]').className='selected'
}
function outline(p,id,graphMode=false){
 const {count,percent}=progress(p,p.stages?[...state.known,...state.done]:state.done)
 return `<div class="outline"><div class="row"><strong>${p.title}</strong><small>${count}/${p.ids.length}</small></div><progress value="${percent}" max="100"></progress>
 ${p.ids.map((k,i)=>`<a class="${k===id?'current':''}" href="#${graphMode?'graph':'topic'}/${k}/${p.id}${graphMode?"/explore":p.stages?"/guided":""}">${state.done.includes(k)||p.stages&&state.known.includes(k)?I('check',15):`<small>${i+1}</small>`}${topics.get(k).name}</a>`).join('')}</div>`
}
function topic(id,p){
 const n=topics.get(id),lesson=lessons[id],done=state.done.includes(id),saved=state.saved.includes(id)
 const background=ids=>ids.map(k=>`<a class="link" href="${topicLink(k,p.id,p.stages&&p.ids.includes(k))}">${topics.get(k).name}</a>`).join(' · ')
 activity(state)
 state.recent=[id,...state.recent.filter(k=>k!==id)]
 state.last=topicLink(id,p.id,!!p.stages);save()
 const next=p.ids.slice(p.ids.indexOf(id)+1).find(k=>!p.stages||!state.skip.includes(k)&&!state.known.includes(k)&&!state.done.includes(k))
 main.innerHTML=`<div class="wrap reading"><aside>${outline(p,id)}</aside><article>
 <div class="row"><a class="link" href="#graph/${id}/${p.id}${p.stages?"/guided":"/explore"}">${I('back')} ${p.stages?"Back to path":"Knowledge graph"}</a>
 <button class="${saved?'filled':''}" data-action="bookmark">${I('bookmark')}${saved?'Saved':'Bookmark'}</button></div>
 <details class="mobileOutline"><summary>${p.title}</summary>${outline(p,id)}</details>
 <div class="chapterName">${esc(lesson.chapter.title)}</div><h1>${n.name}</h1>
 <div class="readMeta"><small>${I("clock",15)} ${lesson.minutes} min read</small><a class="link" href="#plan/${id}">How do I get here? →</a></div>
 <p class="background"><strong>Prerequisites</strong> · ${n.pre.length?background(n.pre):'None'}</p>
 ${n.recommended.length?`<p class="background"><strong>Suggested reading</strong> · ${background(n.recommended)}</p>`:''}
 ${article(lesson,p.id,p.stages?p:null)}
 ${p.id==='prep'?'<p><a class="link" href="#practice/Interview">Interview question bank</a></p>':''}
 <label class="notesLabel" for="personalNotes">Personal notes</label><textarea id="personalNotes" aria-label="Personal notes" placeholder="Write a note… Saved on this browser.">${esc(state.notes[id]||'')}</textarea>
 <div class="row actions"><button data-action="check" class="${done?'secondary':'primary'}">${I('check')}${done?'Completed · Undo':'Mark complete'}</button>
 <a class="link" href="${next?topicLink(next,p.id,!!p.stages):'#dashboard'}">${next?'Next topic' :'My library'}${I('arrow')}</a></div>
 <div class="references studyLinks"><a class="link" href="#practice">Practice library</a><a class="link" href="#project">Projects</a><a class="link" href="#review">Revision</a></div>
 </article></div>`
 $('textarea').oninput=e=>{state.notes[id]=e.target.value;save()}
}
function render(){
 let [page,id,pid,mode,part]=route()
 if(Object.hasOwn(mergedTopics,id)&&['topic','graph','plan'].includes(page)){
  if(page==='topic')part=part||mergedTopics[id][1]
  id=canonical(id)
 }
 if(studio(main,state,[page,id,pid],save,toast)){header(page);return}
 if(page==='profile'||page==='dashboard'){
  header(page)
  document.title=(page==='profile'?'Profile':'My library')+' · DevAtlas'
  if(page==='profile')profile(main,state,save,render)
  else shelf(main,state,id)
  return
 }
 const base=paths.find(x=>x.id===(pid||state.path))||paths[0]
 const guided=routePath(base,state)
 if(page==='graph'&&mode!=='explore'&&(!topics.has(id)||guided.ids.includes(id)||mode==='guided')){
  if(state.path!==base.id){state.path=base.id;save()}
  header('graph')
  document.title=base.title+' · DevAtlas'
  road(main,guided,id,state,save)
  return
 }
 if(!topics.has(id)){
  id=paths[0].ids[0]
  if(page==='topic')history.replaceState(null,'',topicLink(id,'start'))
 }
 const p=(mode==='guided'||mode==='explore'&&!base.ids.includes(id))&&guided.ids.includes(id)?guided:paths.find(x=>x.id===pid&&x.ids.includes(id))||paths.find(x=>x.ids.includes(id))
 header(page||'home')
 document.title=(['graph','topic'].includes(page)?topics.get(id).name:'Java learning paths')+' · DevAtlas'
 if(page==='graph')graph(main,id,p,state,outline)
 else if(page==='topic')topic(id,p)
 else home()
 const current=$('.current')
 if(current?.parentElement){
  const pane=current.closest('aside,.side')
  if(pane)pane.scrollTop=current.offsetTop-pane.clientHeight/2
 }
 if(page==='topic'){
  if(part&&/^[a-z0-9-]+$/.test(part)){
   const heading=$('#part-'+part)
   if(heading){
    $('article .contents a[href$="/'+part+'"]')?.setAttribute?.('aria-current','location')
    heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});return}
  }
  scrollTo(0,0)
 }
}
function search(){
 const items=[...extraSearch,['Explore learning paths','#home','Page'],['Knowledge graph','#graph','Page'],['My library','#dashboard','Page'],['Profile','#profile','Page'],['Bookmarks','#dashboard/saved','Page'],['Notes','#dashboard/notes','Page'],['Toggle theme','theme','Command'],
 ...paths.map(p=>[p.title,'#graph/route/'+p.id,'Path']),
 ...[...topics.values()].map(n=>[n.name,topicLink(n.id),'Article',lessons[n.id].search])]
 modal.innerHTML=`<div class="bar">${I('search')}<input aria-label="Search" placeholder="Find topics, paths or commands…"><button aria-label="Close">${I('x')}</button></div><section></section>`
 const input=$('dialog input'),results=$('dialog section')
 let selected
 function update(){
  selected=0
  const q=input.value.trim().toLowerCase()
  results.innerHTML=items.filter(([s,,,body=''])=>q.split(/\s+/).every(k=>s.toLowerCase().includes(k)||body.includes(k))).sort(([a],[b])=>Number(b.toLowerCase().includes(q))-Number(a.toLowerCase().includes(q))).map(([s,url,type],i)=>`<button data-url="${url}" class="${i?'':'selected'}">${I(type==="Article"?"book":type==="Path"?"graph":type==="Project"?"folder":"layers",16)}<span>${esc(s)}</span><small>${type}</small></button>`).join('')||'<p>No matching topics</p>'
  results.scrollTop=0
 }
 input.oninput=update
 input.onkeydown=e=>{
  const list=results.children
  if(!list[0]?.dataset.url)return
  if(e.key==='Enter')list[selected].click()
  if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();list[selected].className=''
   selected=(selected+list.length+(e.key==='ArrowDown'?1:-1))%list.length
   list[selected].className='selected';list[selected].scrollIntoView({block:'nearest'})
  }
 }
 modal.onclick=e=>{
  const b=(/** @type {Element} */ (e.target)).closest('button')
  if(!b&&e.target!==modal)return
  modal.close()
  if(b?.dataset.url==='theme')theme()
  else if(b?.dataset.url)location.hash=b.dataset.url
 }
 update();modal.showModal();input.focus()
}
function theme(){
 state.theme=state.theme==='light'?'dark':'light';save();header(route()[0]||'home')
}
document.addEventListener('click',e=>{
 const b=(/** @type {Element} */ (e.target)).closest('button')
 if(!b)return
 const {action,filter:f}=b.dataset
 if(f||action==='grid'||action==='list'){
  if(f)filter=f;else state.list=action==='list'
  save();home()
 }
 if(action==='search')search()
 if(action==='copy'){
  const text=b.parentElement.nextElementSibling.textContent
  if(navigator.clipboard)navigator.clipboard.writeText(text).then(()=>toast('Code copied'),()=>toast('Select the code to copy it manually.'))
  else toast('Select the code to copy it manually.')
 }
 if(['moon','sun'].includes(action))theme()
 if(['bookmark','check'].includes(action)){
  const id=canonical(route()[1]),key=action==='check'?'done':'saved'
  if(!topics.has(id))return
  const add=!state[key].includes(id)
  if(add&&key==='done')activity(state)
  state[key]=add?[id,...state[key]]:state[key].filter(k=>k!==id)
  save()
  b.className=key==='done'?(add?'secondary':'primary'):(add?'filled':'')
  b.innerHTML=I(action)+(key==='done'?(add?'Completed · Undo':'Mark complete'):(add?'Saved':'Bookmark'))
  if(key==='done'){
   if(add){for(const list of ['known','skip'])state[list]=state[list].filter(k=>k!==id);save()}
   const base=paths.find(x=>x.id===state.last.split('/')[2])
   const p=state.last.endsWith('/guided')?routePath(base,state):base
   document.querySelectorAll('.outline').forEach(el=>el.outerHTML=outline(p,id))
  }
 }
})
addEventListener('keydown',e=>{
 if(((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')||(e.key==='/'&&!(/** @type {Element} */ (e.target)).matches('input,textarea,select'))){
  e.preventDefault();if(!modal.open)search()
 }
})
addEventListener('hashchange',()=>{modal.close();render();if(route()[0]!=='topic')scrollTo(0,0)})
controls(state,save,render,toast)
render()
