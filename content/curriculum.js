// Each line declares a chain of prerequisites. Reuse names to join branches.
// Old URLs and progress keys resolve to the combined topic and its original subsection.
export const mergedTopics={
 'eviction':['ttl','memory-limits-and-policies'],
 'scenes-and-stages':['javafx','window-identity-and-navigation']
}
export const articleNames={
 'operators':'Java Operators',
 'control-flow':'Conditional Statements and Loops in Java',
 'javafx':'JavaFX, scenes and stages',
 'ttl':'Redis TTL and eviction',
 'partitions':'Kafka partitions', 'offsets':'Kafka offsets', 'consumer-groups':'Kafka consumer groups',
 'jpa-and-hibernate':'JPA and Hibernate', 'java-memory-model':'Java Memory Model',
 'pagination':'Pagination in Spring Boot', 'access-modifiers':'Access Modifiers'
}
// These starting points take priority over the order in which graph edges were declared.
export const furtherReading={
 'your-first-java-program':'variables-and-types operators control-flow methods debugging',
 'collections':'lists sets maps equality-and-hashing streams',
 'http-fundamentals':'rest-apis http-client cookies-and-sessions cors spring-mvc',
 'rest-apis':'spring-mvc request-validation exception-handling pagination openapi',
 'redis':'ttl caching-strategies spring-redis-caching redis-persistence distributed-caching',
 'spring-boot':'spring-boot-auto-configuration spring-container configuration-profiles spring-mvc spring-boot-test',
 'spring-security':'security-filter-chains authentication authorization csrf jwt',
 'kafka':'partitions offsets consumer-groups kafka-replication delivery-semantics',
 'transactions':'isolation-levels mvcc database-locking spring-transactions write-ahead-logging',
 'jpa-and-hibernate':'entity-relationships persistence-context dirty-checking hibernate-fetch-plans spring-data-jpa',
 'pagination':'filtering repository-queries indexes query-plans rest-apis',
 'distributed-transactions':'sagas idempotency transactional-outbox microservices consistency-models'
}
export const chains=[
 'Classes and objects|Access modifiers','Bytecode|JVM internals','Java memory model|Safe publication',
 'Spring Boot|Spring Boot auto-configuration','Spring Security|Security filter chains',
 'JPA and Hibernate|Hibernate fetch plans','Transactions|Write-ahead logging',
 'Redis|Spring Redis caching','Spring Boot|Spring Redis caching','Kafka|Kafka replication',
 'High-level design|Architecture decisions','High-level design|Capacity planning',
'Maps|HashMap internals','Collections|Comparators','File I/O|Serialization','Sockets|HTTP client','Git','Methods|Clean code','Test doubles|Mockito','Methods|CLI applications','Linux',
'Spring container|Bean lifecycle','Spring container|Spring AOP','Spring Boot|WebFlux','REST APIs|OpenAPI','REST APIs|Filtering','HTTP fundamentals|GraphQL','HTTP fundamentals|gRPC','HTTP fundamentals|WebSockets','HTTP fundamentals|Webhooks',
'Cookies and sessions|CSRF','HTTP fundamentals|CORS','Authentication|JWT','OAuth 2.0|OpenID Connect',
'Transactions|MVCC','JPA and Hibernate|Persistence context|Entity lifecycle|Dirty checking','Schema migrations|Flyway','Schema migrations|Liquibase',
'Redis|TTL','Caching strategies|Caffeine','Caching strategies|Distributed caching','Redis|Redis persistence',
'Messaging|Delivery semantics','Kafka|Partitions|Offsets|Consumer groups','Messaging|Dead-letter queues','Transactions|CDC','Event-driven systems|CQRS','Event-driven systems|Event sourcing','Transactions|Distributed transactions',
'Clean architecture|Hexagonal architecture','Composition|Low-level design','Service boundaries|High-level design','CAP theorem|PACELC','Replication|Consensus|Raft','Messaging|Backpressure',
'Spring Boot|Spring Boot Test','Spring MVC|MockMvc','Integration testing|Testcontainers','API testing|Performance testing','Docker|CI/CD','Container orchestration|Kubernetes','HTTP fundamentals|Nginx','Linux|Cloud fundamentals','Spring Boot|Logging','Observability|Prometheus|Grafana','Observability|OpenTelemetry','Observability|Production debugging',
'High-level design|E-commerce design','High-level design|Notification design','High-level design|Payment design','Rate limiting|Distributed rate limiter','WebSockets|Chat design','High-level design|Job scheduler design','High-level design|File storage design',

'Your first Java program|Variables and types|Operators|Control flow|Methods|Arrays|Strings|Regular expressions',
'Methods|Debugging|Unit testing|Test doubles|Integration testing',
'Methods|Classes and objects|Encapsulation|Composition|Design patterns|SOLID principles|Clean architecture',
'Classes and objects|Inheritance|Polymorphism|Interfaces|Abstract classes',
'Interfaces|Composition','Classes and objects|Records|Sealed classes','Classes and objects|Enums',
'Classes and objects|Exceptions|File I/O|NIO|Sockets',
'Classes and objects|Packages|Maven|JUnit|Integration testing','Packages|Gradle','Packages|Java modules|jlink and jpackage',
'Interfaces|Generics|Collections|Lists|Sets|Maps|Equality and hashing',
'Interfaces|Lambdas|Functional interfaces|Streams|Collectors|Parallel streams',
'Collections|Streams','Generics|Optional','Strings|Date and time','Maven|JAR packaging|Docker|Container orchestration',
'Your first Java program|Bytecode|Class loading|JIT compilation|JVM profiling|Performance tuning',
'Classes and objects|Stack and heap|Garbage collection|GC tuning|Performance tuning',
'Class loading|Reflection|Annotations|Dynamic proxies','Stack and heap|Java memory model|Volatile fields|Atomic operations',
'Interfaces|Threads|Race conditions|Synchronization|Locks|Deadlocks',
'Threads|Executors|Futures|CompletableFuture|Asynchronous pipelines',
'Threads|Virtual threads','Synchronization|Concurrent collections|Blocking queues','Atomic operations|Concurrent collections','Executors|Parallel streams',
'Arrays|Big O notation|Linear search|Binary search|Two pointers|Sliding window',
'Methods|Recursion|Merge sort|Quick sort|Partition strategies','Recursion|Backtracking|Dynamic programming',
'Lists|Linked lists|Stacks|Queues|Breadth-first search|Shortest paths',
'Recursion|Binary trees|Binary search trees|Balanced trees','Binary trees|Heaps|Priority queues|Shortest paths',
'Maps|Graphs|Depth-first search|Topological sorting','Graphs|Breadth-first search','Arrays|Sorting basics|Merge sort','Big O notation|Greedy algorithms',
'Interfaces|Event handling|Swing|Swing layouts','Event handling|JavaFX|FXML|Property binding|Desktop architecture',
'Threads|UI thread safety|Desktop architecture','File I/O|Local persistence|Desktop architecture','JavaFX|Desktop styling',
'Interfaces|Dependency injection|Spring container|Bean scopes|Spring Boot|Configuration profiles|Actuator|Observability',
'Annotations|Spring container','Maven|Spring Boot','HTTP fundamentals|REST APIs|Spring MVC|Request validation|Exception handling|API testing',
'Spring Boot|Spring MVC','Spring MVC|Spring Security|Authentication|Authorization|OAuth 2.0','HTTP fundamentals|Cookies and sessions|Authentication',
'Spring Boot|Spring Data JPA|Repository queries|Pagination|REST project','Exception handling|REST project','Integration testing|REST project',
'Relational modeling|Keys and constraints|SQL basics|Joins|Aggregations|Window functions',
'SQL basics|Transactions|Isolation levels|Database locking|Optimistic locking',
'SQL basics|Indexes|Query plans|Query optimization','Keys and constraints|Normalization|Schema migrations',
'SQL basics|JDBC|Connection pooling','Exceptions|JDBC|JPA and Hibernate|Entity relationships|N+1 queries',
'JPA and Hibernate|Spring Data JPA','Transactions|Spring transactions|Transactional outbox',
'Relational modeling|Document databases|MongoDB','Relational modeling|Key-value stores|Redis|Caching strategies',
'REST APIs|Service boundaries|Microservices|Service discovery|API gateways',
'Service boundaries|Messaging|Kafka|Event-driven systems|Sagas','Messaging|RabbitMQ','Messaging|Idempotency|Retries and timeouts|Circuit breakers',
'Idempotency|Transactional outbox|Sagas','Microservices|Distributed tracing','Observability|Distributed tracing',
'HTTP fundamentals|Load balancing|Horizontal scaling|Partitioning|Consistent hashing',
'Transactions|Replication|Consistency models|CAP theorem','Replication|Partitioning',
'Clean architecture|Modular monoliths|Domain-driven design|Service boundaries','REST APIs|Rate limiting|URL shortener design','Caching strategies|URL shortener design','Load balancing|URL shortener design',
'Collections|Java interview drills','Polymorphism|Java interview drills','Joins|SQL interview drills','Synchronization|Concurrency interview drills',
'Binary search|Coding interview drills','REST APIs|Backend interview drills|Project walkthrough','URL shortener design|System design interview'
]
export const alternatives=['Flyway|Liquibase','Maven|Gradle','Swing|JavaFX','Kafka|RabbitMQ','Microservices|Modular monoliths','Synchronization|Atomic operations']
export const related=[
 'JVM internals|Class loading','JVM internals|JIT compilation','JVM internals|Stack and heap',
 'Access modifiers|Encapsulation','Safe publication|Volatile fields','Safe publication|Synchronization',
 'Spring Boot auto-configuration|Bean lifecycle','Security filter chains|Authorization',
 'Hibernate fetch plans|N+1 queries','Hibernate fetch plans|Entity relationships','Write-ahead logging|Replication',
 'Spring Redis caching|Caching strategies','Spring Redis caching|TTL','Kafka replication|Replication',
 'Architecture decisions|Modular monoliths','Capacity planning|Horizontal scaling','Capacity planning|Performance testing',
 'Pagination|Indexes','Pagination|Filtering','Pagination|Spring Data JPA','Redis|Distributed caching',
 'Kafka|Transactional outbox','Git|Packages','Linux|Docker','JPA and Hibernate|Flyway','Transactional outbox|CDC','RabbitMQ|Dead-letter queues','Spring MVC|WebFlux','Git|CI/CD','SQL basics|Flyway','Kafka|Backpressure','Distributed tracing|OpenTelemetry','Rate limiting|Redis','JWT|Spring Security','CLI applications|Local persistence','Streams|Optional','JPA and Hibernate|Transactions','Maps|Redis','Spring Boot|Docker','Recursion|Stack and heap','Virtual threads|Executors','JVM profiling|Observability','Unit testing|JUnit','REST project|Project walkthrough']
export const tracks=[
['start','Java from Scratch','Beginner','Core Java','Learn syntax, control flow and the building blocks of Java.','Your first Java program|Variables and types|Operators|Control flow|Methods|Arrays|Strings|Debugging|Classes and objects|Exceptions|File I/O'],
['complete','Complete Java','All levels','Core Java','Go from your first program to production-ready Java apps.','@start|@oop|Packages|Git|Clean code|Maven|Gradle|Generics|Collections|Lists|Sets|Maps|Equality and hashing|HashMap internals|Comparators|Lambdas|Functional interfaces|Streams|Collectors|Optional|Regular expressions|Date and time|Unit testing|JUnit|Test doubles|Mockito|Integration testing|NIO|Sockets|HTTP client|Serialization|CLI applications|Java modules|JAR packaging|@jvm|@threads'],
['backend','Spring Boot & Backend','Intermediate','Backend','Build REST APIs and services with Spring Boot.','HTTP fundamentals|REST APIs|Maven|Annotations|Dependency injection|Spring container|Bean scopes|Bean lifecycle|Spring AOP|Spring Boot|Spring Boot auto-configuration|Configuration profiles|Spring MVC|WebFlux|OpenAPI|Filtering|GraphQL|gRPC|WebSockets|Webhooks|Request validation|Exception handling|JDBC|JPA and Hibernate|Spring Data JPA|Repository queries|Pagination|Spring transactions|Cookies and sessions|Spring Security|Security filter chains|Authentication|Authorization|OAuth 2.0|JWT|OpenID Connect|CORS|CSRF|API testing|Integration testing|Spring Boot Test|MockMvc|Testcontainers|Performance testing|REST project|Spring Redis caching|Actuator|Linux|Docker|CI/CD|Nginx|Cloud fundamentals|Observability|Logging|Prometheus|Grafana|OpenTelemetry|Production debugging'],
['oop','Object-Oriented Java','Beginner','Core Java','Model real problems with classes, interfaces and composition.','Classes and objects|Access modifiers|Encapsulation|Inheritance|Polymorphism|Interfaces|Abstract classes|Composition|Enums|Records|Sealed classes|Design patterns|SOLID principles'],
['jvm','Advanced Java & JVM','Advanced','Core Java','Explore bytecode, memory, garbage collection and tuning.','Bytecode|JVM internals|Class loading|Stack and heap|Garbage collection|JIT compilation|Reflection|Annotations|Dynamic proxies|Threads|Java memory model|GC tuning|JVM profiling|Performance tuning'],
['threads','Java Concurrency','Advanced','Core Java','Write safe parallel code with threads, locks and futures.','Threads|Race conditions|Synchronization|Locks|Deadlocks|Java memory model|Safe publication|Volatile fields|Atomic operations|Concurrent collections|Blocking queues|Executors|Futures|CompletableFuture|Asynchronous pipelines|Parallel streams|Virtual threads'],
['dsa','DSA with Java','Intermediate','Specializations','Practice data structures and algorithms in Java.','Arrays|Big O notation|Linear search|Binary search|Two pointers|Sliding window|Sorting basics|Recursion|Merge sort|Quick sort|Partition strategies|Lists|Linked lists|Stacks|Queues|Binary trees|Binary search trees|Balanced trees|Heaps|Priority queues|Maps|Graphs|Depth-first search|Breadth-first search|Topological sorting|Shortest paths|Greedy algorithms|Backtracking|Dynamic programming'],
['desktop','Desktop Development','Intermediate','Specializations','Build and package desktop apps with Swing and JavaFX.','Event handling|Swing|Swing layouts|JavaFX|FXML|Property binding|Desktop styling|UI thread safety|Local persistence|Desktop architecture|Java modules|jlink and jpackage'],
['db','Database Engineering','Intermediate','Backend','Design schemas, tune queries and connect data to Java.','Relational modeling|Keys and constraints|Normalization|SQL basics|Joins|Aggregations|Window functions|Transactions|Isolation levels|Database locking|Optimistic locking|Indexes|Query plans|Query optimization|Schema migrations|Flyway|Liquibase|MVCC|Write-ahead logging|JDBC|Connection pooling|JPA and Hibernate|Persistence context|Entity lifecycle|Dirty checking|Entity relationships|Hibernate fetch plans|N+1 queries|Document databases|MongoDB|Key-value stores|Redis|TTL|Redis persistence|Caching strategies|Caffeine|Distributed caching'],
['distributed','Distributed Systems','Advanced','Backend','Connect microservices with reliable messaging and tracing.','Service boundaries|Microservices|Service discovery|API gateways|Messaging|Delivery semantics|Kafka|Partitions|Offsets|Consumer groups|Kafka replication|RabbitMQ|Dead-letter queues|Event-driven systems|Idempotency|Retries and timeouts|Circuit breakers|Backpressure|Transactional outbox|CDC|CQRS|Event sourcing|Distributed transactions|Sagas|Distributed tracing|Container orchestration|Kubernetes'],
['design','System Design','Advanced','Backend','Design software architectures that scale under load.','Design patterns|SOLID principles|Clean architecture|Modular monoliths|Domain-driven design|Service boundaries|Load balancing|Horizontal scaling|Replication|Consistency models|CAP theorem|Partitioning|Consistent hashing|Caching strategies|Rate limiting|URL shortener design|Hexagonal architecture|Low-level design|High-level design|Architecture decisions|Capacity planning|PACELC|Consensus|Raft|E-commerce design|Notification design|Payment design|Distributed rate limiter|Chat design|Job scheduler design|File storage design'],
['prep','Interview Preparation','All levels','Interview prep','Rehearse Java, SQL, coding and backend interviews.','Java interview drills|Coding interview drills|Concurrency interview drills|SQL interview drills|Backend interview drills|System design interview|Project walkthrough']
]

// These transitions provide context or a useful reading order, not a hard dependency.
// The values identify the target of an existing chain edge.
export const recommendedTargets=[
 'sets','maps','strings','abstract-classes','interfaces','sealed-classes','generics',
 'unit-testing','integration-testing','junit','jar-packaging','sockets','http-client',
 'linear-search','binary-search','two-pointers','quick-sort','dynamic-programming',
 'stacks','queues','graphs','binary-trees','property-binding','desktop-architecture',
 'annotations','threads','performance-tuning','parallel-streams','spring-boot',
 'authentication','spring-security','pagination','exception-handling','api-testing',
 'jpa-and-hibernate','schema-migrations','document-databases','key-value-stores',
 'caching-strategies','aggregations','idempotency','event-driven-systems','messaging',
 'service-boundaries','modular-monoliths','domain-driven-design','api-gateways',
 'replication','partitioning','distributed-tracing','transactional-outbox','sagas',
 'docker','ci-cd','logging','observability','grafana','cloud-fundamentals','backpressure',
 'url-shortener-design','project-walkthrough','system-design-interview'
]
chains.push('Variables and types|Strings','Collections|Sets','Collections|Maps','Classes and objects|Interfaces',
 'Classes and objects|Abstract classes','Classes and objects|Generics','Arrays|Binary search',
 'Sorting basics|Quick sort','Recursion|Dynamic programming','Spring container|Spring Boot',
 'SQL basics|Schema migrations','SQL basics|Aggregations','Transactions|Transactional outbox',
 'Messaging|Event-driven systems','HTTP fundamentals|Pagination','Streams|Parallel streams')
export const requiredPairs=[
 'variables-and-types|strings','collections|sets','collections|maps','classes-and-objects|interfaces','classes-and-objects|abstract-classes',
 'classes-and-objects|generics','arrays|binary-search','sorting-basics|quick-sort','recursion|dynamic-programming',
 'spring-container|spring-boot','sql-basics|schema-migrations','sql-basics|aggregations',
 'transactions|transactional-outbox','messaging|event-driven-systems','http-fundamentals|pagination',
 'streams|parallel-streams','observability|distributed-tracing'
]

// Concrete dependencies used by target planning. Keep framework-neutral concepts independent.
const essentials=[
 'Threads|Java memory model','Classes and objects|Threads','Classes and objects|Annotations','Classes and objects|Sealed classes',
 'Classes and objects|JPA and Hibernate','Relational modeling|JPA and Hibernate','Methods|Unit testing',
 'Unit testing|JUnit','Unit testing|Integration testing','Packages|JAR packaging',
 'Exceptions|Sockets','HTTP fundamentals|HTTP client','Arrays|Linear search','Arrays|Two pointers',
 'Collections|Stacks','Collections|Queues','Collections|Graphs','Classes and objects|Binary trees',
 'JavaFX|Property binding','Event handling|Desktop architecture','JVM profiling|Performance tuning',
 'HTTP fundamentals|API testing','HTTP fundamentals|API gateways','Spring container|Spring Security',
 'HTTP fundamentals|Spring Security','Spring MVC|Exception handling','Transactions|Sagas',
 'Messaging|Sagas','Messaging|Transactional outbox','Observability|Grafana','REST APIs|URL shortener design',
 'Kafka|Consumer groups','Authorization|OpenID Connect',
 'Relational modeling|Partitioning','Idempotency|Payment design','Git|CI/CD'
]
for(const edge of essentials){
 chains.push(edge)
 const [source,destination]=edge.toLowerCase().split('|').map(s=>s.replace(/[^a-z0-9]+/g,'-'))
 if(recommendedTargets.includes(destination))requiredPairs.push(source+'|'+destination)
}
