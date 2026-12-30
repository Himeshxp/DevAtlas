// Scenarios generate deterministic snapshots. No network access or real infrastructure.
function model(title,ids,question,control,options,trace){
 return {title,ids:ids.split(' '),question,control,options,trace}
}
function frame(label,note,cells){
 return {label,note,cells:Object.entries(cells)}
}
const table=(items,prefix)=>Object.fromEntries(items.map((v,i)=>[prefix+i,Array.isArray(v)?v.join(' · ')||'Empty':v]))
export const simulations=[
 model('References and aliases','stack-and-heap variables-and-types classes-and-objects','What does b see after writing through a?','Assignment',['b = a','b = a.clone()'],copy=>[
  frame('Allocate a','An array variable holds a reference.',{a:'→ #1',b:'Unset','#1':'[3]'}),
  frame('Assign b',copy?'Cloning creates a separate one-element array.':'Both variables contain a reference to the same array.',{a:'→ #1',b:copy?'→ #2':'→ #1','#1':'[3]',...(copy?{'#2':'[3]'}:{})}),
  frame('Write a[0] = 9',copy?'The copy still holds its original value.':'The write is visible through both aliases.',{'a[0]':9,'b[0]':copy?3:9,Arrays:copy?2:1}),
  frame('Reassign a to null','Changing a local variable does not change b.',{a:'null',b:copy?'→ #2':'→ #1','b[0]':copy?3:9})
 ]),
 model('Tracing garbage collection','garbage-collection gc-tuning','Can a cycle survive when the local variable disappears?','Extra root',['None','Static cache'],cache=>[
  frame('Create a cycle','A and B point to one another. A local reaches A.',{Local:'→ A',Cache:cache?'→ B':'Empty',A:'→ B',B:'→ A'}),
  frame('Return from the method','The local reference leaves scope. Strong references inside the cycle remain.',{Local:'Gone',Cache:cache?'→ B':'Empty',A:'→ B',B:'→ A'}),
  frame('Trace from roots',cache?'The cache reaches B, which reaches A.':'The cycle is unreachable. Collection timing is unspecified.',{A:cache?'Live':'Eligible',B:cache?'Live':'Eligible','Reclaimable objects':cache?0:2})
 ]),
 model('HashMap bucket growth','maps hashmap-internals equality-and-hashing','When do colliding integer keys move apart?','Load factor',['0.75','1.0'],high=>{
  let size=4,keys=[]
  const result=[]
  for(const key of [1,5,2,9,3]){
   keys.push(key)
   const before=size
   if(keys.length>size*(high?1:.75))size*=2
   const buckets=Array.from({length:size},()=>[])
   for(const k of keys)buckets[k&(size-1)].push(k)
   result.push(frame('Insert '+key,(size!==before?'The threshold was exceeded. Double capacity and redistribute. ':'')+'For these small integers, '+key+' & '+(size-1)+' selects bucket '+(key&(size-1))+'.',
     {Capacity:size,Entries:keys.length,...table(buckets,'Bucket ')}))
  }
  return result
 }),
 model('Thread scheduling','threads race-conditions synchronization atomic-operations','Why can two increments leave the value at one?','Schedule',['Interleaved','Serialized'],serial=>{
  let counter=0
  const local={A:null,B:null}
  return (serial?'AABB':'ABAB').split('').map(t=>{
   const read=local[t]===null
   if(read)local[t]=counter
   else counter=local[t]+1
   return frame(t+(read?' reads':' writes'),read?'Copy the shared value into a local variable.':'Write the saved value plus one. '+(t==='B'&&!serial?'The second write loses one increment.':''),{Shared:counter,'A read':local.A??'—','B read':local.B??'—'})
  })
 }),
 model('Deadlock and lock ordering','deadlocks locks','Can both workers acquire two exclusive locks?','Acquisition',['Opposite order','Shared order'],safe=>[
  frame('A acquires X','A needs Y next.',{X:'A',Y:'Free'}),
  frame('B requests '+(safe?'X':'Y'),safe?'B must wait before holding any locks.':'B now holds the lock that A needs.',{X:'A',Y:safe?'Free':'B',B:safe?'Waiting for X':'Holds Y'}),
  frame('A requests Y',safe?'A can finish its critical section.':'A is blocked until B releases Y.',{X:'A',Y:safe?'A':'B',A:safe?'Running':'Waiting for Y'}),
  frame(safe?'B acquires both':'B requests X',safe?'A released both locks. The shared order prevented a cycle.':'A waits for B and B waits for A. Neither can release its lock.',{X:safe?'B':'A',Y:'B',Progress:safe?'B runs':'Deadlock'})
 ]),
 model('Fixed thread pool','executors blocking-queues backpressure','Five jobs arrive together. Each takes one tick and the waiting queue holds two.','Workers',['1','2','3'],i=>{
  const workers=i+1,accepted=Math.min(5,workers+2),out=[]
  for(let done=0;done<accepted;done+=workers){
   const running=Math.min(workers,accepted-done)
   out.push(frame('Tick '+(out.length+1),'Waiting jobs start when workers become available. Overflow is rejected.',{Running:running,Queued:accepted-done-running,Done:done,Rejected:5-accepted}))
  }
  return [...out,frame('Pool drained','Only accepted jobs complete.',{Running:0,Queued:0,Done:accepted,Rejected:5-accepted})]
 }),
 model('Spring constructor injection','dependency-injection spring-container bean-scopes','Which Clock will Spring inject into Loans?','Clock beans',['None','UTC only','UTC and fixed','UTC primary and fixed'],i=>{
  const ok=i===1||i===3
  return [
   frame('Read bean definitions','Loans requires a Clock. The constructor has no qualifier or matching bean name.',{Loans:'Needs Clock',Candidates:['None','UTC','UTC · fixed','UTC ★ · fixed'][i]}),
   frame('Resolve dependency',ok?'One candidate wins.':i?'Two beans match without a preferred candidate.':'No Clock bean satisfies the dependency.',{Selected:ok?'UTC':'None',Result:ok?'Resolved':i?'Ambiguous':'Missing'}),
   frame('Create singleton',ok?'The container passes UTC to the constructor.':'Startup cannot complete for this eager singleton.',{Loans:ok?'Created':'Failed',Context:ok?'Ready':'Failed'})
  ]
 }),
 model('Hibernate dirty checking','jpa-and-hibernate entity-lifecycle dirty-checking persistence-context','Will a change to a loaded book reach the database?','After loading',['Stay managed','Detach'],detach=>[
  frame('Find book 42','Begin a transaction and load a managed book.',{State:'Managed',Java:'Atlas',Database:'Atlas'}),
  frame('Rename book',detach?'Detach first, then edit the ordinary Java object.':'An assignment changes managed memory before SQL synchronization.',{State:detach?'Detached':'Managed',Java:'Atlas 2',Database:'Atlas'}),
  frame('Flush and commit',detach?'The detached change was not tracked.':'Dirty checking detects a changed title and schedules an update.',{SQL:detach?'No update':'UPDATE',Java:'Atlas 2',Database:detach?'Atlas':'Atlas 2'})
 ]),
 model('Index lookup','indexes query-plans binary-search','Find key 14 among 16 sorted unique keys numbered 1 to 16.','Access path',['Sequential scan','Binary search'],binary=>{
  let lo=1,hi=16
  const result=[]
  while(lo<=hi){
   const probe=binary?Math.floor((lo+hi)/2):lo
   result.push(frame('Inspect key '+probe,probe===14?'Found. This counts comparisons in memory, not B-tree page reads.':binary?'Use ordering to discard one side.':'Advance to the next record.',{Range:lo+' – '+hi,Probe:probe,Comparisons:result.length+1}))
   if(probe===14)break
   if(probe<14)lo=probe+1
   else hi=probe-1
  }
  return result
 }),
 model('PostgreSQL snapshots','transactions isolation-levels mvcc','A reads the same row twice while B commits a change.','Isolation',['Read committed','Repeatable read'],stable=>[
  frame('A reads','A starts a transaction and reads version 1.',{'A sees':10,Committed:10}),
  frame('B updates','B writes 20 in a separate open transaction.',{'B sees':20,Committed:10}),
  frame('B commits','New snapshots can see version 2.',{Committed:20,'First A read':10}),
  frame('A reads again',stable?'A retains the snapshot established by the first read.':'The new statement gets a fresh snapshot.',{'First A read':10,'Second A read':stable?10:20,Committed:20})
 ]),
 model('Cache hits and eviction','redis ttl caching-strategies caffeine','Compare the effect of capacity on a cache with exact least-recently-used eviction. Redis uses approximations.','Capacity',['2 keys','3 keys'],i=>{
  const order=[]
  let hits=0
  return [...'ABACAB'].map((key,n)=>{
   const p=order.indexOf(key)
   if(p>=0){hits++;order.splice(p,1)}
   order.push(key)
   const removed=order.length>i+2?order.shift():null
   return frame('Read '+key+' · '+(p>=0?'Hit':'Miss'),(removed?'Evict '+removed+'. ':'')+'Keys run from least to most recently used.',{Keys:order.join(' → '),Hits:hits,Misses:n+1-hits})
  })
 }),
 model('Kafka partition assignment','kafka partitions offsets consumer-groups','Four partitions share one group. What changes when more consumers join?','Group size',['2 consumers','3 consumers','5 consumers'],i=>{
  const consumers=[2,3,5][i],offsets=[0,0,0,0]
  const assignments=Array.from({length:consumers},()=>[])
  offsets.forEach((_,p)=>assignments[p%consumers].push('P'+p))
  return [frame('Assign partitions','Illustrative round-robin assignment. Empty consumers have no partitions.',table(assignments,'Consumer ')),...[2,1,2,0,3].map(p=>{
   const offset=offsets[p]++
   return frame('P'+p+' · offset '+offset,'Consumer '+(p%consumers)+' processed and committed this record. Each value is the next offset for this group.',table(offsets,'P'))
  })]
 }),
 model('Queue retries','rabbitmq messaging dead-letter-queues delivery-semantics','A consumer fails twice before recovery. How many deliveries reach it?','Attempt limit',['1','2','3'],i=>{
  const out=[]
  for(let a=1;a<=i+1;a++){
   const ok=a===3,retry=!ok&&a<i+1
   out.push(frame('Attempt '+a,ok?'Handler recovered and acknowledged the message.':retry?'Retry after a bounded delay.':'Route to a configured dead-letter queue after exhausting attempts.',{Pending:retry?1:0,Processed:ok?1:0,'Dead letters':ok||retry?0:1}))
  }
  return out
 }),
 model('Load balancing','load-balancing horizontal-scaling','One job costs six time units and five cost one each. Both servers process one job at a time.','Policy',['Round robin','Least queued work'],least=>{
  const load=[0,0]
  return [6,1,1,1,1,1].map((cost,j)=>{
   const to=least?Number(load[1]<load[0]):j%2
   load[to]+=cost
   return frame('Job '+(j+1)+' → '+(to?'B':'A'),'All jobs arrive together. This model assumes known durations. Job cost is '+cost+'.',{A:load[0],B:load[1],'Finish time':Math.max(...load)})
  })
 }),
 model('Consistent hashing','partitioning consistent-hashing','Add server D to a ring where A, B and C occupy positions 20, 50 and 80.','New position',['30','60','95'],i=>{
  const pos=[30,60,95][i]
  /** @type {[number,string][]} */
  const ring=[[20,'A'],[50,'B'],[80,'C']]
  const keys=[3,23,29,52,60,75,85,99]
  const owners=()=>keys.map(k=>[k,(ring.find(([p])=>p>=k)||ring[0])[1]])
  const before=owners()
  ring.push([pos,'D']);ring.sort((a,b)=>a[0]-b[0])
  const after=owners()
  return [frame('Initial owners','Each key maps clockwise to the first server at or above its position, wrapping at 100.',Object.fromEntries(before)),
   frame('Insert D at '+pos,'Only keys in the newly claimed interval move. This model omits virtual nodes and replicas.',Object.fromEntries(after.map(([k,v],i)=>[k,before[i][1]===v?v:before[i][1]+' → '+v])))]
 }),
 model('Token bucket','rate-limiting distributed-rate-limiter','A bucket starts full with four tokens. Each accepted request consumes one token.','Refill per second',['1 token','2 tokens','4 tokens'],i=>{
  let tokens=4
  return [3,4,1,5,2].map((requests,t)=>{
   const available=Math.min(4,tokens+(t?2**i:0)),accepted=Math.min(available,requests)
   tokens=available-accepted
   return frame('Second '+t+' · '+requests+' requests','Refill to capacity, then charge one token for each accepted request.',{Available:available,Accepted:accepted,Rejected:requests-accepted,Left:tokens})
  })
 }),
 model('Circuit breaker','circuit-breakers retries-and-timeouts','Three consecutive failures open the circuit for two request intervals.','Recovery',['Healthy probe','Failed probe'],failed=>{
  let state='Closed',errors=0,skip=0
  return Array.from({length:7},(_,n)=>{
   let note
   if(skip){skip--;note='Fail fast without calling the dependency.'}
   else if(state==='Open'){
    note='Half-open probe '+(failed?'failed. Reopen the circuit.':'succeeded. Resume calls.')
    if(failed) skip=2
    else{state='Closed';errors=0}
   }else if(n<3){
    errors++;note='The dependency failed.'
    if(errors===3){state='Open';skip=2}
   }else note='The dependency responded successfully.'
   return frame('Request '+(n+1),note,{State:state,'Failures toward threshold':errors,'Remaining skips':skip})
  })
 }),
 model('Replica lag','replication consistency-models','A client writes version 2 and immediately reads from a follower.','Propagation delay',['0 ticks','1 tick','3 ticks'],i=>{
  const lag=[0,1,3][i]
  return Array.from({length:4},(_,t)=>frame('Tick '+t,t<lag?'Leader acknowledged. The follower has not applied the write.':'The follower has applied the write. This timeline assumes no further failures.',{Leader:'v2',Follower:t<lag?'v1':'v2',Read:t<lag?'Stale':'Current'}))
 })
]
