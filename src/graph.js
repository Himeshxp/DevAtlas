import {opener} from './ui.js'
import {layout,paths,topics,ancestors} from './model.js'
import {icon as I} from './art.js'
export function graph(main,id,p,state,outline){
 const n=topics.get(id)
 main.innerHTML=`<section class="workspace">
 <div class="side"><select aria-label="Learning path">${paths.map(a=>`<option value="${a.id}" ${a.id===p.id?'selected':''}>${a.title}</option>`).join('')}</select>
 ${outline(p,id,true)}</div><section class="map">
 <div class="tools"><a class="secondary" href="#graph/${id}/${p.id}/guided">Route</a><button class="toggle secondary">${I('list')} Path</button>
 <select aria-label="Filter graph"><option value="all">All connections</option><option value="pre">Prerequisites</option><option value="next">Next steps</option><option value="path">This path only</option></select>
 <button class="secondary highlight" aria-pressed="false" title="Highlight prerequisites">${I('layers')}<span>Prerequisites</span></button></div>
 <div class="viewport"><div class="world"></div></div>
 <div class="zoom">${['minus','plus','fit'].map((k,i)=>`<button aria-label="${['Zoom out','Zoom in','Fit graph'][i]}">${I(k)}</button>`).join('')}</div>
 <div class="info" aria-live="polite"></div>
 </section></section>`
 const get=s=>main.querySelector(s),view=get('.viewport'),world=get('.world')
 get('.side select').onchange=e=>{
  const a=paths.find(k=>k.id===e.target.value)
  location.hash='#graph/'+a.ids[0]+'/'+a.id+'/explore'
 }
 get('.toggle').onclick=()=>get('.side').classList.toggle('open')
 let expanded=[],mode='all',scale=1,x=0,y=0,bounds,lit=false
 const pre=ancestors(id)
 const slots=new Map()
 let selected=id
 function preview(k){
  selected=k
  world.querySelectorAll('[data-node]').forEach(el=>el.classList.toggle('chosen',el.dataset.node===k))
  get('.info').innerHTML=`<div><small id="hint">Double-tap to read · Arrows show order · Dashes show related topics or alternatives</small>
  <strong>${topics.get(k).name}</strong>${k===id?'<a class="link" href="#plan/'+id+'">How do I get here?</a>':'<a class="link" href="#graph/'+k+'/'+p.id+'/explore">Focus here</a>'}</div>
  <a class="primary" href="#topic/${k}/${p.id}">Open topic ${I("arrow",16)}</a>`
 }
 function transform(){
  world.style.transform=`translate(${x}px,${y}px) scale(${scale})`
 }
 function fit(full=false){
  const {left,right,top,bottom}=bounds
  const small=view.clientWidth<600
  scale=Math.max(full===true ? .08 : small ? 1 : .72,Math.min(1.12,(view.clientWidth-24)/(right-left+204),(view.clientHeight-20)/(bottom-top+82)))
  x=(view.clientWidth-scale*(left+right))/2;y=(view.clientHeight-scale*(top+bottom))/2
  if(small&&!full&&(bottom-top+90)*scale>view.clientHeight){
   const point=slots.get(selected)
   if(point)y=Math.max(view.clientHeight-scale*(bottom+45),Math.min(scale*(45-top),view.clientHeight/2-scale*point.y))
  }
  transform()
 }
 function draw(reset=false){
  if(reset)slots.clear()
  const {positions,edges}=layout(id,expanded,mode,mode==='path'?p.ids:null)
  const vertical=view.clientWidth<600
  if(vertical){
   const ordered=[...positions.entries()].sort((a,b)=>a[1].x-b[1].x||a[1].y-b[1].y)
   ordered.forEach(([,pos],i)=>{pos.x=0;pos.y=i*99})
  }
  // Allocate once per focus and filter. Collapse keeps the slot for reopening.
  for(const [k,pos] of positions){
   if(!slots.has(k)){
    while([...slots.values()].some(a=>a.x===pos.x&&Math.abs(a.y-pos.y)<96))pos.y+=vertical?99:102
    slots.set(k,pos)
   }
   positions.set(k,slots.get(k))
  }
  const coords=[...positions.values()],xx=coords.map(a=>a.x),yy=coords.map(a=>a.y)
  bounds={left:Math.min(...xx),right:Math.max(...xx),top:Math.min(...yy),bottom:Math.max(...yy)}
  if(vertical)bounds.right+=75
  const lines=edges.map(({a,b,key},i)=>{
   const u=positions.get(a),v=positions.get(b),dir=Math.sign(v.x-u.x)
   const side=key==='alternative'||key==='related'
   const mx=(u.x+v.x)/2
   const d=vertical&&Math.abs(u.y-v.y)===99?`M0 ${u.y+35*Math.sign(v.y-u.y)} L0 ${v.y-37*Math.sign(v.y-u.y)}`:dir?`M${u.x+dir*98} ${u.y} C${mx} ${u.y} ${mx} ${v.y} ${v.x-dir*102} ${v.y}`:
    `M${u.x+95} ${u.y-13}q${60+Math.abs(v.y-u.y)*.12} ${(v.y-u.y)/2} 0 ${v.y-u.y}`
   return `<path d="${d}" fill="none" stroke="${lit&&pre.has(a)?'#f3a757':'#8979cc'}" stroke-width="2" ${side?'stroke-dasharray="5 5"':'marker-end="url(#head)"'}/>`
  }).join('')
  world.innerHTML=`<svg width="1" height="1" style="position:absolute;overflow:visible"><defs><marker id="head" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path fill="#9784de" d="M0 0 6 3 0 6z"/></marker></defs>${lines}</svg>`+
  [...positions].map(([k,{x,y}])=>{
   const node=topics.get(k),root=k===id,open=expanded.includes(k)
   const label=root?'Focus':pre.has(k)?'Prerequisite':n.recommended.includes(k)?'Recommended':n.suggested.includes(k)?'Suggested next':n.alternative.includes(k)?'Alternative':n.related.includes(k)?'Related':ancestors(k).has(id)?'Next step':'Connected'
   return `<div data-node="${k}" class="node ${root?'focus':''} ${lit&&pre.has(k)?'lit':''}" style="left:${x-98}px;top:${y-35}px">
   <a data-preview="${k}" href="#graph/${k}/${p.id}/explore"><small>${state.done.includes(k)?"Done · ":""}${label}</small>${node.name}</a>
   ${root?'':`<button data-expand="${k}" aria-label="${open?'Collapse':'Expand'} ${node.name}">${I(open?'minus':'plus',16)}</button>`}</div>`
  }).join('')
  preview(positions.has(selected)?selected:id)
  if(positions.size===1)get('#hint').textContent='No links in this filter'
  if(positions.size>=22)get('#hint').textContent='View limit reached. Choose a new focus.'
  if(reset)fit()
 }
 get('.tools select').onchange=e=>{mode=e.target.value;expanded=[];draw(true)}
 get('.highlight').onclick=e=>{lit=!lit;e.currentTarget.setAttribute('aria-pressed',lit);draw()}
 let dragged=false
 const open=opener(world,'[data-preview]',a=>'#topic/'+a.dataset.preview+'/'+p.id)
 world.onclick=e=>{
  if(dragged&&e.detail){e.preventDefault();return}
  const target=e.target.closest('[data-preview]')
  if(target){
   e.preventDefault()
   if(e.detail===0){location.hash='#topic/'+target.dataset.preview+'/'+p.id;return}
   preview(target.dataset.preview);open(e,target);return
  }
  const k=e.target.closest('button')?.dataset.expand
  if(!k)return
  const before=world.querySelectorAll('.node').length
  const opening=!expanded.includes(k)
  expanded=opening?[...expanded,k]:expanded.filter(a=>a!==k)
  draw()
  if(opening){
   const added=world.querySelectorAll('.node').length-before
   get('#hint').textContent=added?added+' new topics. Pan or use Fit graph to see all.':'No more neighbors in this view'
  }
 }
 function zoom(f,a=view.clientWidth/2,b=view.clientHeight/2){
  const s=Math.min(2.5,Math.max(.15,scale*f))
  x=a+(x-a)*s/scale;y=b+(y-b)*s/scale;scale=s;transform()
 }
 get('.zoom').children[0].onclick=()=>zoom(.8)
 get('.zoom').children[1].onclick=()=>zoom(1.25)
 get('.zoom').children[2].onclick=()=>fit(true)
 view.onwheel=e=>{
  e.preventDefault();const r=view.getBoundingClientRect()
  zoom(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)
 }
 const pointers=new Map()
 view.onpointerdown=e=>{dragged=false;pointers.set(e.pointerId,[e.clientX,e.clientY])}
 view.onpointermove=e=>{
  const old=pointers.get(e.pointerId)
  if(!old)return
  const dx=e.clientX-old[0],dy=e.clientY-old[1]
  if(!dragged&&Math.hypot(dx,dy)<4)return
  dragged=true;view.setPointerCapture(e.pointerId)
  const other=[...pointers].find(([i])=>i!==e.pointerId)?.[1]
  if(other)zoom(Math.hypot(e.clientX-other[0],e.clientY-other[1])/Math.max(1,Math.hypot(old[0]-other[0],old[1]-other[1])))
  else{x+=dx;y+=dy;transform()}
  pointers.set(e.pointerId,[e.clientX,e.clientY])
 }
 view.onpointerup=view.onpointercancel=e=>pointers.delete(e.pointerId)
 draw(true)
 let width=view.clientWidth
 const observer=new ResizeObserver(()=>{
  if(!view.isConnected)return observer.disconnect()
  if((width<600)!==(view.clientWidth<600))draw(true)
  width=view.clientWidth
 })
 observer.observe(view)
}
