import {coreGuide} from '../content/coreGuide.js'
import {dataGuide} from '../content/dataGuide.js'
import {algorithmGuide} from '../content/algorithmGuide.js'
import {springGuide} from '../content/springGuide.js'
import {systemsGuide} from '../content/systemsGuide.js'
import {opsGuide} from '../content/opsGuide.js'
import {caseGuide} from '../content/caseGuide.js'
import {interviewGuide} from '../content/interviewGuide.js'
export const guides=new Map()
for(const group of [coreGuide,dataGuide,algorithmGuide,springGuide,systemsGuide,opsGuide,caseGuide,interviewGuide]){
 for(const [id,guide] of Object.entries(group)){
  if(guides.has(id))throw Error('Duplicate guide: '+id)
  guides.set(id,guide)
 }
}