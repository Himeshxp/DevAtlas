import {mergedTopics,articleNames,chains,tracks,alternatives,related,recommendedTargets,requiredPairs} from '../content/curriculum.js'
export const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-')
export const topics=new Map()
export const paths=[]
export function canonical(id){
 return Object.hasOwn(mergedTopics,id)?mergedTopics[id][0]:id
}
for(const chain of chains){
 let last
 for(const name of chain.split('|')){
  const id=slug(name)
  if(!topics.has(id)) topics.set(id,{id,name,pre:[],next:[],recommended:[],suggested:[],related:[],alternative:[]})
  const node=topics.get(id)
  if(node.name!==name)throw Error('Duplicate slug '+id)
  if(last){
   const optional=recommendedTargets.includes(id)&&!requiredPairs.includes(last.id+'|'+id)
   const targets=optional?last.suggested:last.next
   if(!targets.includes(id)){
    targets.push(id)
    node[optional?'recommended':'pre'].push(last.id)
   }
  }
  last=node
 }
}
for(const [key,pairs] of Object.entries({alternative:alternatives,related})){
 for(const pair of pairs){
  const [a,b]=pair.split('|').map(slug)
  topics.get(a)[key].push(b)
  topics.get(b)[key].push(a)
 }
}
for(const [id,name] of Object.entries(articleNames))topics.get(id).name=name
const entries=new Map(tracks.map(t=>[t[0],t[5]]))
function expand(id,stack=[]){
 if(stack.includes(id)||!entries.has(id))throw Error('Bad path '+id)
 return entries.get(id).split('|').flatMap(s=>s.startsWith('@')?expand(s.slice(1),[...stack,id]):slug(s))
}
tracks.forEach(([id,title,level,category,description],i)=>{
 paths.push({id,title,level,category,description,i,ids:[...new Set(expand(id))]})
})
export function ancestors(id,set=new Set()){
 for(const p of topics.get(id).pre)if(!set.has(p)){set.add(p);ancestors(p,set)}
 return set
}
export function progress(path,done){
 const count=path.ids.filter(id=>done.includes(id)).length
 return {count,percent:Math.round(100*count/path.ids.length),next:path.ids.find(id=>!done.includes(id))}
}
// Place the focus at rank zero. A shared descendant gets a single position.
export function layout(root,expanded=[],mode='all',allowed=null){
 const ranks=new Map([[root,0]]),edges=[]
 for(const id of [root,...expanded]){
  if(!ranks.has(id))continue
  const node=topics.get(id)
  for(const key of ['pre','next','recommended','suggested','alternative','related']){
   if(mode==='pre'&&key!=='pre')continue
   if(mode==='next'&&key!=='next'&&key!=='suggested')continue
   for(const other of node[key]){
    if(allowed&&!allowed.includes(other))continue
    if(!ranks.has(other)){
     if(ranks.size>=22)continue
     let rank=ranks.get(id)+(key==='pre'||key==='recommended'?-1:1)
     if(key==='alternative'||key==='related')rank=ranks.get(id)
     ranks.set(other,rank)
    }
    const [a,b]=key==='pre'||key==='recommended'?[other,id]:[id,other]
    if(!edges.some(e=>e.a===a&&e.b===b||e.a===b&&e.b===a))edges.push({a,b,key})
   }
  }
 }
 const positions=new Map()
 for(const rank of new Set(ranks.values())){
  const column=[...ranks.keys()].filter(k=>ranks.get(k)===rank)
  column.forEach((k,i)=>positions.set(k,{x:rank*290,y:(i-(column.length-1)/2)*102}))
 }
 return {positions,edges}
}
