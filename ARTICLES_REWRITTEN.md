# DevAtlas article rewrite checklist

Updated 30 December 2026. **86 of 272 distinct articles rewritten. 186 remain.** This file tracks editorial work, independent of any learner's progress.

## Start here on the next account

Read AGENTS.md, README.md, ARCHITECTURE.md, AUTHORING.md, STATUS.md, CONTRIBUTING.md and DEPLOYMENT.md. Open the current article in content/*Guide.js by its exact ID. Read the finished Race Conditions article for technical depth, Exceptions for conversational teaching and Sets for a compact example. Edit the actual guide body. Updating this checklist alone does not update the app.

The first six completed paths are Java from Scratch, Object-Oriented Java, Advanced Java & JVM, Java Concurrency, Desktop Development and Interview Preparation. The latest five are Streams, Collectors, Optional, Regular Expressions and Date and Time. Other paths reuse some of those articles. Each ID appears once below, grouped under the first path that uses it. A checked item means the teaching rewrite is complete. Unchecked articles already exist and still need the rewrite.

For a small next batch, try hashmap-internals, unit-testing, junit, test-doubles, mockito. Check the boxes first to avoid repeating work. Respect the user's usage budget. Do only the requested batch and leave the rest available for review.

## Required article format in order

1. **Technical definition first.** Begin with a descriptive level-two heading, then define the exact term in the first sentence. Name the Java type, API, actors or underlying mechanism. Say what it guarantees and why that matters. No opening story, rhetorical question or analogy.
2. **Explain the mechanism.** Describe the steps in plain language as an experienced developer teaching one learner. Identify what state changes, who changes it and what can break. Define unfamiliar technical terms when introduced. Explain why before moving on.
3. **Work through one concrete problem.** Use a small input and follow it through the mechanism. An example illustrates the concept and never substitutes for the technical definition. Keep the explanation independent of other articles.
4. **Show code or a worked trace.** Prefer a small runnable Java 21 example with filename and command. Label fragments and required context. Use SQL or a worked system scenario when appropriate. Show the exact expected output, or all relevant possible outcomes for concurrent code. Explain which line produced each important result.
5. **Change one assumption.** Show a mistake or edge case, predict what changes, explain why and give the correction and its limits. End when the technical question is answered. Short topics stay short. Complex topics get enough detail to explain internals, failure modes and tradeoffs.

For example, define a race condition as a correctness bug that depends on the relative execution order of threads or processes. Explain shared state, interleaving and the missing atomic operation. Then trace two threads reading stock 1 and both writing 0. Explain why two sales succeeded, why a visibility guarantee alone cannot fix it and what must be protected together.

Write original, conversational prose. Use primary sources to verify facts. Avoid copied documentation phrasing, generic filler, repeated analogies, standalone interview-question sections outside Interview Preparation and related-topic lists. Preserve useful existing material. No mandatory word count.

## Before checking a box

- Preserve topic IDs, all existing heading targets, references, prerequisites, progress keys and backup compatibility. The reader generates the linked table of contents. Follow AUTHORING.md for supported Markdown. Keep examples in articles and runnable labs in labs.
- Review the rendered first paragraph, code, expected results and edge case. Compare the edited guide module with its previous version to ensure unrelated articles are unchanged.
- Preserve the previous standalone build. Run `node lint.js`, `npm run typecheck` with TypeScript available, `node build.js`, `node verify.js` and `node stats.js`. Test the examples independently. Record successful commands and any unverified behavior in STATUS.md. Do not deploy or upload learner data.
- Mark only completed IDs, refresh the totals and next-batch suggestion, and keep one entry per active ID. The source of truth for membership is paths in src/model.js and the active guide bodies in src/library.js. Verify the union of checked and unchecked IDs matches the active library exactly.

## Progress by learning path

Shared articles count in every path here. The checklist below counts each ID once.

| Path | Rewritten | Remaining |
| --- | ---: | ---: |
| Java from Scratch | 11 | 0 |
| Complete Java | 68 | 16 |
| Spring Boot & Backend | 1 | 57 |
| Object-Oriented Java | 13 | 0 |
| Advanced Java & JVM | 14 | 0 |
| Java Concurrency | 17 | 0 |
| DSA with Java | 3 | 26 |
| Desktop Development | 12 | 0 |
| Database Engineering | 0 | 37 |
| Distributed Systems | 0 | 27 |
| System Design | 2 | 29 |
| Interview Preparation | 7 | 0 |

## Master checklist

### Java from Scratch

- [x] Your first Java program (`your-first-java-program`)
- [x] Variables and types (`variables-and-types`)
- [x] Java Operators (`operators`)
- [x] Conditional Statements and Loops in Java (`control-flow`)
- [x] Methods (`methods`)
- [x] Arrays (`arrays`)
- [x] Strings (`strings`)
- [x] Debugging (`debugging`)
- [x] Classes and objects (`classes-and-objects`)
- [x] Exceptions (`exceptions`)
- [x] File I/O (`file-i-o`)

### Complete Java

- [x] Access Modifiers (`access-modifiers`)
- [x] Encapsulation (`encapsulation`)
- [x] Inheritance (`inheritance`)
- [x] Polymorphism (`polymorphism`)
- [x] Interfaces (`interfaces`)
- [x] Abstract classes (`abstract-classes`)
- [x] Composition (`composition`)
- [x] Enums (`enums`)
- [x] Records (`records`)
- [x] Sealed classes (`sealed-classes`)
- [x] Design patterns (`design-patterns`)
- [x] SOLID principles (`solid-principles`)
- [x] Packages (`packages`)
- [ ] Git (`git`)
- [ ] Clean code (`clean-code`)
- [ ] Maven (`maven`)
- [ ] Gradle (`gradle`)
- [x] Generics (`generics`)
- [x] Collections (`collections`)
- [x] Lists (`lists`)
- [x] Sets (`sets`)
- [x] Maps (`maps`)
- [x] Equality and hashing (`equality-and-hashing`)
- [ ] HashMap internals (`hashmap-internals`)
- [x] Comparators (`comparators`)
- [x] Lambdas (`lambdas`)
- [x] Functional interfaces (`functional-interfaces`)
- [x] Streams (`streams`)
- [x] Collectors (`collectors`)
- [x] Optional (`optional`)
- [x] Regular expressions (`regular-expressions`)
- [x] Date and time (`date-and-time`)
- [ ] Unit testing (`unit-testing`)
- [ ] JUnit (`junit`)
- [ ] Test doubles (`test-doubles`)
- [ ] Mockito (`mockito`)
- [ ] Integration testing (`integration-testing`)
- [ ] NIO (`nio`)
- [ ] Sockets (`sockets`)
- [ ] HTTP client (`http-client`)
- [ ] Serialization (`serialization`)
- [ ] CLI applications (`cli-applications`)
- [x] Java modules (`java-modules`)
- [ ] JAR packaging (`jar-packaging`)
- [x] Bytecode (`bytecode`)
- [x] JVM internals (`jvm-internals`)
- [x] Class loading (`class-loading`)
- [x] Stack and heap (`stack-and-heap`)
- [x] Garbage collection (`garbage-collection`)
- [x] JIT compilation (`jit-compilation`)
- [x] Reflection (`reflection`)
- [x] Annotations (`annotations`)
- [x] Dynamic proxies (`dynamic-proxies`)
- [x] Threads (`threads`)
- [x] Java Memory Model (`java-memory-model`)
- [x] GC tuning (`gc-tuning`)
- [x] JVM profiling (`jvm-profiling`)
- [x] Performance tuning (`performance-tuning`)
- [x] Race conditions (`race-conditions`)
- [x] Synchronization (`synchronization`)
- [x] Locks (`locks`)
- [x] Deadlocks (`deadlocks`)
- [x] Safe publication (`safe-publication`)
- [x] Volatile fields (`volatile-fields`)
- [x] Atomic operations (`atomic-operations`)
- [x] Concurrent collections (`concurrent-collections`)
- [x] Blocking queues (`blocking-queues`)
- [x] Executors (`executors`)
- [x] Futures (`futures`)
- [x] CompletableFuture (`completablefuture`)
- [x] Asynchronous pipelines (`asynchronous-pipelines`)
- [x] Parallel streams (`parallel-streams`)
- [x] Virtual threads (`virtual-threads`)

### Spring Boot & Backend

- [ ] HTTP fundamentals (`http-fundamentals`)
- [ ] REST APIs (`rest-apis`)
- [ ] Dependency injection (`dependency-injection`)
- [ ] Spring container (`spring-container`)
- [ ] Bean scopes (`bean-scopes`)
- [ ] Bean lifecycle (`bean-lifecycle`)
- [ ] Spring AOP (`spring-aop`)
- [ ] Spring Boot (`spring-boot`)
- [ ] Spring Boot auto-configuration (`spring-boot-auto-configuration`)
- [ ] Configuration profiles (`configuration-profiles`)
- [ ] Spring MVC (`spring-mvc`)
- [ ] WebFlux (`webflux`)
- [ ] OpenAPI (`openapi`)
- [ ] Filtering (`filtering`)
- [ ] GraphQL (`graphql`)
- [ ] gRPC (`grpc`)
- [ ] WebSockets (`websockets`)
- [ ] Webhooks (`webhooks`)
- [ ] Request validation (`request-validation`)
- [ ] Exception handling (`exception-handling`)
- [ ] JDBC (`jdbc`)
- [ ] JPA and Hibernate (`jpa-and-hibernate`)
- [ ] Spring Data JPA (`spring-data-jpa`)
- [ ] Repository queries (`repository-queries`)
- [ ] Pagination in Spring Boot (`pagination`)
- [ ] Spring transactions (`spring-transactions`)
- [ ] Cookies and sessions (`cookies-and-sessions`)
- [ ] Spring Security (`spring-security`)
- [ ] Security filter chains (`security-filter-chains`)
- [ ] Authentication (`authentication`)
- [ ] Authorization (`authorization`)
- [ ] OAuth 2.0 (`oauth-2-0`)
- [ ] JWT (`jwt`)
- [ ] OpenID Connect (`openid-connect`)
- [ ] CORS (`cors`)
- [ ] CSRF (`csrf`)
- [ ] API testing (`api-testing`)
- [ ] Spring Boot Test (`spring-boot-test`)
- [ ] MockMvc (`mockmvc`)
- [ ] Testcontainers (`testcontainers`)
- [ ] Performance testing (`performance-testing`)
- [ ] REST project (`rest-project`)
- [ ] Spring Redis caching (`spring-redis-caching`)
- [ ] Actuator (`actuator`)
- [ ] Linux (`linux`)
- [ ] Docker (`docker`)
- [ ] CI/CD (`ci-cd`)
- [ ] Nginx (`nginx`)
- [ ] Cloud fundamentals (`cloud-fundamentals`)
- [ ] Observability (`observability`)
- [ ] Logging (`logging`)
- [ ] Prometheus (`prometheus`)
- [ ] Grafana (`grafana`)
- [ ] OpenTelemetry (`opentelemetry`)
- [ ] Production debugging (`production-debugging`)

### DSA with Java

- [ ] Big O notation (`big-o-notation`)
- [ ] Linear search (`linear-search`)
- [ ] Binary search (`binary-search`)
- [ ] Two pointers (`two-pointers`)
- [ ] Sliding window (`sliding-window`)
- [ ] Sorting basics (`sorting-basics`)
- [ ] Recursion (`recursion`)
- [ ] Merge sort (`merge-sort`)
- [ ] Quick sort (`quick-sort`)
- [ ] Partition strategies (`partition-strategies`)
- [ ] Linked lists (`linked-lists`)
- [ ] Stacks (`stacks`)
- [ ] Queues (`queues`)
- [ ] Binary trees (`binary-trees`)
- [ ] Binary search trees (`binary-search-trees`)
- [ ] Balanced trees (`balanced-trees`)
- [ ] Heaps (`heaps`)
- [ ] Priority queues (`priority-queues`)
- [ ] Graphs (`graphs`)
- [ ] Depth-first search (`depth-first-search`)
- [ ] Breadth-first search (`breadth-first-search`)
- [ ] Topological sorting (`topological-sorting`)
- [ ] Shortest paths (`shortest-paths`)
- [ ] Greedy algorithms (`greedy-algorithms`)
- [ ] Backtracking (`backtracking`)
- [ ] Dynamic programming (`dynamic-programming`)

### Desktop Development

- [x] Event handling (`event-handling`)
- [x] Swing (`swing`)
- [x] Swing layouts (`swing-layouts`)
- [x] JavaFX, scenes and stages (`javafx`)
- [x] FXML (`fxml`)
- [x] Property binding (`property-binding`)
- [x] Desktop styling (`desktop-styling`)
- [x] UI thread safety (`ui-thread-safety`)
- [x] Local persistence (`local-persistence`)
- [x] Desktop architecture (`desktop-architecture`)
- [x] jlink and jpackage (`jlink-and-jpackage`)

### Database Engineering

- [ ] Relational modeling (`relational-modeling`)
- [ ] Keys and constraints (`keys-and-constraints`)
- [ ] Normalization (`normalization`)
- [ ] SQL basics (`sql-basics`)
- [ ] Joins (`joins`)
- [ ] Aggregations (`aggregations`)
- [ ] Window functions (`window-functions`)
- [ ] Transactions (`transactions`)
- [ ] Isolation levels (`isolation-levels`)
- [ ] Database locking (`database-locking`)
- [ ] Optimistic locking (`optimistic-locking`)
- [ ] Indexes (`indexes`)
- [ ] Query plans (`query-plans`)
- [ ] Query optimization (`query-optimization`)
- [ ] Schema migrations (`schema-migrations`)
- [ ] Flyway (`flyway`)
- [ ] Liquibase (`liquibase`)
- [ ] MVCC (`mvcc`)
- [ ] Write-ahead logging (`write-ahead-logging`)
- [ ] Connection pooling (`connection-pooling`)
- [ ] Persistence context (`persistence-context`)
- [ ] Entity lifecycle (`entity-lifecycle`)
- [ ] Dirty checking (`dirty-checking`)
- [ ] Entity relationships (`entity-relationships`)
- [ ] Hibernate fetch plans (`hibernate-fetch-plans`)
- [ ] N+1 queries (`n-1-queries`)
- [ ] Document databases (`document-databases`)
- [ ] MongoDB (`mongodb`)
- [ ] Key-value stores (`key-value-stores`)
- [ ] Redis (`redis`)
- [ ] Redis TTL and eviction (`ttl`)
- [ ] Redis persistence (`redis-persistence`)
- [ ] Caching strategies (`caching-strategies`)
- [ ] Caffeine (`caffeine`)
- [ ] Distributed caching (`distributed-caching`)

### Distributed Systems

- [ ] Service boundaries (`service-boundaries`)
- [ ] Microservices (`microservices`)
- [ ] Service discovery (`service-discovery`)
- [ ] API gateways (`api-gateways`)
- [ ] Messaging (`messaging`)
- [ ] Delivery semantics (`delivery-semantics`)
- [ ] Kafka (`kafka`)
- [ ] Kafka partitions (`partitions`)
- [ ] Kafka offsets (`offsets`)
- [ ] Kafka consumer groups (`consumer-groups`)
- [ ] Kafka replication (`kafka-replication`)
- [ ] RabbitMQ (`rabbitmq`)
- [ ] Dead-letter queues (`dead-letter-queues`)
- [ ] Event-driven systems (`event-driven-systems`)
- [ ] Idempotency (`idempotency`)
- [ ] Retries and timeouts (`retries-and-timeouts`)
- [ ] Circuit breakers (`circuit-breakers`)
- [ ] Backpressure (`backpressure`)
- [ ] Transactional outbox (`transactional-outbox`)
- [ ] CDC (`cdc`)
- [ ] CQRS (`cqrs`)
- [ ] Event sourcing (`event-sourcing`)
- [ ] Distributed transactions (`distributed-transactions`)
- [ ] Sagas (`sagas`)
- [ ] Distributed tracing (`distributed-tracing`)
- [ ] Container orchestration (`container-orchestration`)
- [ ] Kubernetes (`kubernetes`)

### System Design

- [ ] Clean architecture (`clean-architecture`)
- [ ] Modular monoliths (`modular-monoliths`)
- [ ] Domain-driven design (`domain-driven-design`)
- [ ] Load balancing (`load-balancing`)
- [ ] Horizontal scaling (`horizontal-scaling`)
- [ ] Replication (`replication`)
- [ ] Consistency models (`consistency-models`)
- [ ] CAP theorem (`cap-theorem`)
- [ ] Partitioning (`partitioning`)
- [ ] Consistent hashing (`consistent-hashing`)
- [ ] Rate limiting (`rate-limiting`)
- [ ] URL shortener design (`url-shortener-design`)
- [ ] Hexagonal architecture (`hexagonal-architecture`)
- [ ] Low-level design (`low-level-design`)
- [ ] High-level design (`high-level-design`)
- [ ] Architecture decisions (`architecture-decisions`)
- [ ] Capacity planning (`capacity-planning`)
- [ ] PACELC (`pacelc`)
- [ ] Consensus (`consensus`)
- [ ] Raft (`raft`)
- [ ] E-commerce design (`e-commerce-design`)
- [ ] Notification design (`notification-design`)
- [ ] Payment design (`payment-design`)
- [ ] Distributed rate limiter (`distributed-rate-limiter`)
- [ ] Chat design (`chat-design`)
- [ ] Job scheduler design (`job-scheduler-design`)
- [ ] File storage design (`file-storage-design`)

### Interview Preparation

- [x] Java interview drills (`java-interview-drills`)
- [x] Coding interview drills (`coding-interview-drills`)
- [x] Concurrency interview drills (`concurrency-interview-drills`)
- [x] SQL interview drills (`sql-interview-drills`)
- [x] Backend interview drills (`backend-interview-drills`)
- [x] System design interview (`system-design-interview`)
- [x] Project walkthrough (`project-walkthrough`)
