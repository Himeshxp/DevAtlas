// A learning sequence is an editorial choice, separate from the full dependency graph.
export const foundation=[
 ['Write your first program','your-first-java-program variables-and-types operators control-flow methods'],
 ['Work with data','arrays strings debugging']
]
export const bridge=[
 ['Model a Java application','classes-and-objects encapsulation interfaces exceptions'],
 ['Use Java libraries','packages generics collections lists maps']
]
export const routes={
 start:[...foundation,['Create objects and save data','classes-and-objects exceptions file-i-o']],
 complete:[...foundation,...bridge,
 ['Design types','access-modifiers inheritance polymorphism composition enums records'],
 ['Choose collections','sets equality-and-hashing hashmap-internals comparators'],
 ['Transform data','lambdas functional-interfaces streams collectors optional'],
 ['Build a command-line app','date-and-time file-i-o nio cli-applications'],
 ['Package and test','git maven unit-testing junit jar-packaging'],
 ['Understand the runtime','bytecode stack-and-heap garbage-collection'],
 ['Run concurrent tasks','threads race-conditions synchronization executors futures virtual-threads']],
 backend:[
 ['Start a Spring Boot app','maven annotations dependency-injection spring-container spring-boot spring-boot-auto-configuration'],
 ['Build an MVC endpoint','http-fundamentals rest-apis spring-mvc request-validation exception-handling'],
 ['Store records in SQL','relational-modeling keys-and-constraints sql-basics transactions'],
 ['Connect the database','jpa-and-hibernate spring-data-jpa repository-queries pagination spring-transactions'],
 ['Secure the API','authentication authorization spring-security security-filter-chains cookies-and-sessions csrf'],
 ['Test and ship','unit-testing api-testing spring-boot-test mockmvc integration-testing rest-project']],
 oop:[['Define a class','classes-and-objects access-modifiers encapsulation'],['Share behavior','inheritance polymorphism interfaces abstract-classes'],['Design a model','composition enums records'],['Refine the design','design-patterns solid-principles']],
 jvm:[['Run bytecode','bytecode jvm-internals class-loading jit-compilation'],['Trace memory','stack-and-heap garbage-collection gc-tuning'],['Inspect a program','reflection annotations dynamic-proxies'],['Find slow code','jvm-profiling performance-tuning']],
 threads:[['Share memory safely','stack-and-heap threads race-conditions synchronization'],['Coordinate access','java-memory-model safe-publication volatile-fields atomic-operations locks deadlocks'],['Manage work','concurrent-collections blocking-queues executors futures'],['Compose tasks','completablefuture asynchronous-pipelines virtual-threads']],
 dsa:[['Reason about cost','arrays big-o-notation linear-search binary-search'],['Scan sequences','two-pointers sliding-window sorting-basics'],['Divide a problem','recursion merge-sort quick-sort'],['Store tasks','linked-lists stacks queues'],['Explore trees','binary-trees binary-search-trees heaps priority-queues'],['Explore graphs','graphs breadth-first-search depth-first-search shortest-paths'],['Choose a strategy','backtracking greedy-algorithms dynamic-programming']],
 desktop:[['Build a window','event-handling javafx'],['Connect the controls','fxml property-binding desktop-styling'],['Keep the app responsive','threads ui-thread-safety file-i-o local-persistence'],['Package the app','desktop-architecture java-modules jlink-and-jpackage']],
 db:[['Design tables','relational-modeling keys-and-constraints normalization'],['Write queries','sql-basics joins aggregations window-functions'],['Protect writes','transactions isolation-levels mvcc write-ahead-logging database-locking optimistic-locking'],['Speed up reads','indexes query-plans query-optimization'],['Manage changes','schema-migrations flyway'],['Read a cache','key-value-stores redis ttl caching-strategies redis-persistence']],
 distributed:[['Connect services','http-fundamentals rest-apis service-boundaries microservices'],['Deliver events','messaging delivery-semantics kafka partitions offsets consumer-groups kafka-replication'],['Handle failures','idempotency retries-and-timeouts circuit-breakers dead-letter-queues'],['Coordinate writes','relational-modeling sql-basics transactions transactional-outbox event-driven-systems distributed-transactions sagas'],['Trace requests','observability distributed-tracing']],
 design:[['Start with requirements','http-fundamentals rest-apis service-boundaries high-level-design architecture-decisions capacity-planning'],['Handle traffic','load-balancing horizontal-scaling caching-strategies rate-limiting'],['Distribute data','relational-modeling replication consistency-models partitioning'],['Design services','url-shortener-design notification-design e-commerce-design idempotency payment-design']],
 prep:[['Explain Java','java-interview-drills coding-interview-drills concurrency-interview-drills'],['Explain your backend','sql-interview-drills backend-interview-drills'],['Talk through decisions','system-design-interview project-walkthrough']]
}
export const starts=['New to Java','Know the basics','Comfortable with Java']

