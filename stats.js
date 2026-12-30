import {guides} from './src/guides.js'
import {topics,paths} from './src/model.js'
import {chapters,library} from './src/library.js'
import {miniProjects} from './content/miniProjects.js'
import {mergedTopics} from './content/curriculum.js'
import {practice} from './content/practice.js'
import {projects} from './content/projects.js'
import {simulations} from './content/simdata.js'
import {sources} from './content/sources.js'
import {traces} from './content/traces.js'
console.log(JSON.stringify({
 nodes:topics.size,articles:Object.keys(library).length,chapters:chapters.length,
 sections:chapters.flatMap(c=>c.sections).length,legacyAliases:Object.keys(mergedTopics).length,
 traces:Object.keys(traces).length,chapterReferences:Object.keys(sources).length,workedGuides:guides.size,guideURLs:new Set([...guides.values()].flatMap(g=>g.refs.map(r=>r[1]))).size,guideWords:[...guides.values()].map(g=>g.body).join(" ").split(/\s+/).length,
 paths:Object.fromEntries(paths.map(p=>[p.title,p.ids.length])),
 projects:Object.fromEntries(projects.map(p=>[p.title,p.stages.length])),
 simulations:simulations.length,cards:practice.length,
 kinds:Object.fromEntries(Object.entries(Object.groupBy(practice,c=>c.kind)).map(([k,v])=>[k,v.length])),
 miniProjects:Object.keys(miniProjects).length,
 flows:[...guides.values()].reduce((n,g)=>n+(g.body.match(/^=> /gm)||[]).length,0),
 comparisons:[...guides.values()].reduce((n,g)=>n+g.body.split('\n').filter((l,i,a)=>l.startsWith('|')&&!a[i-1]?.startsWith('|')).length,0)
},null,2))
