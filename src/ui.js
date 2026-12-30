import {icon} from './art.js'
import {escape as esc} from './reader.js'
import {topics} from './model.js'
import {practice} from '../content/practice.js'
import {projects} from '../content/projects.js'

export const link=(url,text,style='link')=>`<a class="${style}" href="#${url}">${esc(text)}</a>`
export const read=(id,path='')=>link('topic/'+id+'/'+path,topics.get(id).name)
export const go=(url,text,style='primary')=>`<a class="${style}" href="#${url}">${esc(text)}${icon('arrow',16)}</a>`
export const badge=(name,color='purple')=>`<span class="badge ${color}">${icon(name,22)}</span>`
export const head=(title,sub='',action='')=>`<div class="pageHead"><div><h1>${esc(title)}</h1>${sub?`<p>${esc(sub)}</p>`:''}</div>${action}</div>`
export const meter=(value,total,label)=>`<progress aria-label="${esc(label)}" max="${total}" value="${value}"></progress>`
export const due=(state,c)=>state.reviews[c.id]?.due<=Date.now()
export const rated=(state,cards=practice)=>cards.filter(c=>state.reviews[c.id]).length
export const stagesDone=(state,i)=>projects[i].stages.filter((_,j)=>state.stages.includes(i+'-'+j)).length
export const avatar=state=>`<span class="avatar">${state.name?esc(Array.from(state.name)[0].toUpperCase()):icon('person',20)}</span>`
export function day(offset=0){
 const date=new Date()
 date.setDate(date.getDate()+offset)
 return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
}
export function activity(state){
 const today=day()
 if(!state.days.includes(today))state.days.push(today)
}
export const kinds=['Debug','Quiz','Decision','Interview']
export const deckMeta=[
 ['code','coral','Debugging','Spot the bug and explain the fix.'],
 ['quiz','purple','Quizzes','Check your Java fundamentals.'],
 ['choice','mint','Decisions','Weigh engineering trade-offs.'],
 ['chat','blue','Interviews','Practice explaining your reasoning.']
]
export function backup(){
 return `<details class="backup"><summary>Back up or restore progress</summary>
 <p>Save a private copy of your profile, activity and notes. The file is unencrypted. Import replaces local data after confirmation.</p>
 <div class="actions"><button class="secondary" data-study="export">Export JSON</button><label class="secondary">Import JSON<input id="backup" type="file" accept=".json,application/json"></label></div></details>`
}

// Pointer clicks do not consistently increment detail on touchscreens.
// Keep the target stable through selection and ignore pans, pinches and keyboard repeats.
export function opener(root,selector,url){
 let last=null
 const open=target=>{location.hash=url(target)}
 root.ondblclick=e=>{
  const target=e.target.closest(selector)
  if(target){e.preventDefault();open(target)}
 }
 return (e,target)=>{
  if(e.detail===0){last=null;return}
  const now=Date.now()
  if(last&&last.target===target&&now-last.time<430&&Math.hypot(last.x-e.clientX,last.y-e.clientY)<32){
   last=null;open(target)
  }else last={target,time:now,x:e.clientX,y:e.clientY}
 }
}
