import {guides} from './guides.js'
import {traces} from '../content/traces.js'
import {volume0} from '../content/volume0.js'
import {volume1} from '../content/volume1.js'
import {volume2} from '../content/volume2.js'
import {volume3} from '../content/volume3.js'
import {volume4} from '../content/volume4.js'
import {volume5} from '../content/volume5.js'
import {volume6} from '../content/volume6.js'
import {volume7} from '../content/volume7.js'
import {volume8} from '../content/volume8.js'
import {volume9} from '../content/volume9.js'
import {topics} from './model.js'
export const chapters=[...volume0,...volume1,...volume2,...volume3,...volume4,...volume5,...volume6,...volume7,...volume8,...volume9]
export const introductions=Object.create(null)
export const library=Object.create(null)
for(const chapter of chapters){
 for(const section of chapter.sections){
  for(const id of section.ids){
   if(library[id])throw Error('Repeated topic '+id)
   const guide=guides.get(id)
   if(!guide)throw Error('No worked guide for '+id)
   const trace=traces[id]
   const text=[guide.body,trace?.join(' ')].filter(Boolean).join('\n')
   const intro=guide.body.split('\n')[1]
   introductions[id]=intro
   const minutes=Math.max(1,Math.ceil(text.split(/\s+/).length/190))
   const search=[topics.get(id).name,chapter.title,text].join(' ').toLowerCase()
   library[id]={id,guide,chapter,section,intro,minutes,search}
  }
 }
}
