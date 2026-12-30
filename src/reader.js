import {furtherReading} from '../content/curriculum.js'
import {icon} from './art.js'
import {topics,paths,slug} from './model.js'
import {traces} from '../content/traces.js'
export const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function code(s){
 return s.split(/(\/\/[^\n]*|"(?:\\.|[^"\\])*"|\b(?:class|public|private|static|void|final|int|long|return|if|else|for|while|new|true|false|synchronized|record|interface|implements|throw|SELECT|UPDATE|SET|WHERE|AND|BEGIN|COMMIT|FROM)\b|\b\d+\b)/g).map((t,i)=>i%2?`<span class="${t.startsWith('/')?'comment':t.startsWith('"')?'string':'keyword'}">${escape(t)}</span>`:escape(t)).join('')
}
// Inline markup is applied only to escaped text. URLs come from curated references.
function inline(s){
 return escape(s).replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
}
function comparison(rows){
 const cells=rows.map(line=>line.slice(1,-1).split('|'))
 const row=(values,tag)=>'<tr>'+values.map(value=>`<${tag}${tag==='th'?' scope="col"':''}>${inline(value)}</${tag}>`).join('')+'</tr>'
 return `<div class="comparison" role="region" aria-label="${escape(cells[0].join(', '))}" tabindex="0"><table>
 <thead>${row(cells[0],'th')}</thead><tbody>${cells.slice(1).map(r=>row(r,'td')).join('')}</tbody></table></div>`
}
function markdown(s){
 return s.split(/\x60\x60\x60(?:java|sql)?\n([\s\S]*?)\n\x60\x60\x60/g).map((block,i)=>{
  if(i%2)return '<div class="snippet"><div class="row"><span>Code</span><button data-action="copy">'+icon('copy',15)+'Copy</button></div><pre><code>'+code(block)+'</code></pre></div>'
  const lines=block.trim().split(/\n+/).filter(Boolean)
  let html=''
  for(let j=0;j<lines.length;j++){
   const line=lines[j]
   if(line.startsWith('|')){
    const start=j
    while(lines[j+1]?.startsWith('|'))j++
    html+=comparison(lines.slice(start,j+1))
   }else if(line.startsWith('=> ')){
    html+='<ol class="flow" aria-label="Sequence">'+line.slice(3).split(' > ').map(t=>'<li>'+inline(t)+'</li>').join('')+'</ol>'
   }else html+='<p>'+inline(line)+'</p>'
  }
  return html
 }).join('')
}

// Favor direct graph neighbors, then nearby readings in the same section and chapter.
export function explore(entry){
 const {id,section,chapter}=entry,n=topics.get(id)
 const curated=furtherReading[id]?.split(' ')||[]
 const choices=new Set([...curated,...n.next,...n.related,...n.alternative,...n.suggested,...n.recommended,...n.pre,...section.ids])
 const siblings=chapter.sections.flatMap(s=>s.ids)
 const near=list=>[...list].sort((a,b)=>Math.abs(list.indexOf(a)-list.indexOf(id))-Math.abs(list.indexOf(b)-list.indexOf(id)))
 for(const k of near(siblings))choices.add(k)
 if(choices.size<6)for(const k of near(paths.find(p=>p.ids.includes(id)).ids))choices.add(k)
 choices.delete(id)
 return [...choices].slice(0,5)
}
export function article(entry,path,guided=null){
 const {guide,id}=entry
 const trace=traces[id]
 const parts=guide.body.split(/^## /m).slice(1).map(block=>{
  const [title,...lines]=block.split('\n')
  return [title,markdown(lines.join('\n'))]
 })
 if(trace)parts.push([trace[0],markdown(trace[1])])
 const refs=guide.refs.map(([name,url])=>`<a class="link" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(name)} ↗</a>`)
 parts.push(['Read more',`<div class="references">${refs.join('')}</div>`])
 const links=explore(entry).map(k=>{
  const inRoute=guided&&guided.ids.includes(k)
  const dest=inRoute||paths.some(p=>p.id===path&&p.ids.includes(k))?path:paths.find(p=>p.ids.includes(k)).id
  return `<a class="link" href="#topic/${k}/${dest}${inRoute?'/guided':''}">${escape(topics.get(k).name)}</a>`
 })
 parts.push(['Explore further',`<div class="further">${links.join('')}</div>`])
 const url=`#topic/${id}/${path}/${guided?'guided':'read'}/`
 return `<div class="contentsHost"><div class="contents" role="navigation" aria-label="Table of contents"><strong>On this page</strong>
 <ol>${parts.map(([title])=>`<li><a href="${url}${slug(title)}">${escape(title)}</a></li>`).join('')}</ol></div></div>
 ${parts.map(([title,body])=>`<h2 id="part-${slug(title)}" tabindex="-1">${escape(title)}</h2>${body}`).join('')}`
}
