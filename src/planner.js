import {mergedTopics} from '../content/curriculum.js'
import {routes,foundation,bridge} from '../content/routes.js'
import {paths,topics,canonical} from './model.js'

export const levels=['New to Java','Some experience','Experienced']
export const goals=['Build foundations','Ship a project','Prepare for interviews']
export function routePath(p,state){
 const level=Math.max(0,levels.indexOf(state.level))
 const steps=routes[p.id]
 const staged=['start','complete'].includes(p.id)
 const needsJava=!['db','design','distributed'].includes(p.id)
 const prep=staged||!needsJava?[]:[
  ...(level===0?foundation:[]),
  ...(level<2?(p.id==='oop'?[]:bridge):[])
 ]
 const groups=staged?steps.slice(level===0?0:level===1?2:p.id==='complete'?4:2):[...prep,...steps]
 const assumed=[...(level>0?foundation:[]),...(level>1?bridge:[])].flatMap(s=>s[1].split(' '))
 const explicit=groups.flatMap(s=>s[1].split(' '))
 const seen=new Set(assumed.filter(k=>!explicit.includes(k)))
 const stages=groups.map(([title,line])=>{
  const ids=[]
  function requireStep(k){
   if(seen.has(k))return
   seen.add(k)
   topics.get(k).pre.forEach(requireStep)
   ids.push(k)
  }
  line.split(' ').forEach(requireStep)
  return {title,ids}
 }).filter(s=>s.ids.length)
 const ids=stages.flatMap(s=>s.ids)
 const done=new Set([...state.known,...state.done])
 const next=ids.find(k=>!done.has(k)&&!state.skip.includes(k))
 return {...p,stages,ids,next,needsJava,level,covered:ids.filter(k=>done.has(k)).length}
}

export function plan(state,target=''){
 const path=paths.find(p=>p.id===state.path)||paths[0]
 const mastered=new Set([...state.done,...state.known])
 const skip=new Set(state.skip)
 const visited=new Set(),steps=[],gaps=[],why=new Map()
 function visit(id,parent=''){
  if(visited.has(id))return
  visited.add(id)
  const node=topics.get(id)
  if(target)for(const k of node.pre)visit(k,id)
  if(mastered.has(id))return
  if(skip.has(id)){gaps.push(id);return}
  steps.push(id)
  why.set(id,parent?'Needed for '+topics.get(parent).name:id===target?'Your destination':'Part of '+path.title)
 }
 if(target)visit(target)
 else{
  routePath(path,state).ids.forEach(k=>visit(k))
  if(state.goal===goals[2])routePath(paths.find(p=>p.id==='prep'),state).ids.forEach(k=>visit(k))
 }
 return {path,steps,why,gaps}
}
export function schedule(previous,remembered,now=Date.now()){
 const streak=remembered?Math.min((previous?.streak||0)+1,6):0
 return {streak,due:now+[0,1,3,7,14,30,60][streak]*86400000}
}
export function restore(data){
 if(!data||!Array.isArray(data.done)||!Array.isArray(data.saved))throw Error('Invalid progress file')
 const clean={theme:data.theme==='light'?'light':'dark',list:data.list===true,last:null,
 path:paths.find(p=>p.id===data.path)?.id||'start',
 level:levels.includes(data.level)?data.level:levels[0],goal:goals.includes(data.goal)?data.goal:goals[0],
 notes:{},reviews:{},stages:[],configured:data.configured===true,
 name:typeof data.name==='string'?data.name.trim().slice(0,48):'',
 bio:typeof data.bio==='string'?data.bio.trim().slice(0,160):'',
 days:[],recent:[],mini:[],models:[]}
 if(Array.isArray(data.days))clean.days=[...new Set(data.days.filter(d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d)))]
 for(const field of ['recent','mini','models']){
  if(Array.isArray(data[field]))clean[field]=[...new Set(data[field].filter(k=>typeof k==='string'&&topics.has(canonical(k))).map(canonical))]
 }
 for(const field of ['done','saved','known','skip']){
  if(!Array.isArray(data[field]??[]))throw Error('Invalid '+field)
  clean[field]=[...new Set((data[field]||[]).map(canonical).filter(id=>topics.has(id)))]
 }
 // Colliding old and current notes must both survive a backup round trip.
 for(const [old,value] of Object.entries(data.notes||{})){
  const id=canonical(old)
  if(!topics.has(id)||typeof value!=='string')continue
  if(clean.notes[id]&&value)clean.notes[id]+='\n\n'+value
  else if(!clean.notes[id])clean.notes[id]=value
 }
 for(const [id] of Object.values(mergedTopics)){
  if(clean.done.includes(id))clean.known=clean.known.filter(k=>k!==id)
  if(clean.done.includes(id)||clean.known.includes(id))clean.skip=clean.skip.filter(k=>k!==id)
 }
 for(const [id,r] of Object.entries(data.reviews||{})){
  if(/^[a-z0-9-]+$/.test(id)&&Number.isSafeInteger(r?.due)&&r.due>=0&&r.due<8640000000000000&&Number.isInteger(r.streak)&&r.streak>=0&&r.streak<=6)clean.reviews[id]={due:r.due,streak:r.streak}
 }
 if(Array.isArray(data.stages))clean.stages=[...new Set(data.stages.filter(k=>typeof k==='string'&&/^\d+-\d+$/.test(k)))]
 if(typeof data.last==='string'&&/^#topic\/[a-z0-9-]+\/[a-z]+(?:\/guided)?$/.test(data.last)&&topics.has(canonical(data.last.split('/')[1])))clean.last=data.last
 return clean
}
