export const practice=[
  {
    "id": "stale-binary",
    "topic": "your-first-java-program",
    "kind": "Debug",
    "question": "You edited Hello.java but launching the class still prints its old greeting. Why?",
    "hint": "Which file does the second command load?",
    "answer": "java Hello loads Hello.class. Recompile with javac Hello.java and confirm compilation succeeded. A failed compile can leave yesterday’s class file intact.",
    "code": "javac Hello.java\n# Edit the greeting in Hello.java\njava Hello"
  },
  {
    "id": "widen-late",
    "topic": "variables-and-types",
    "kind": "Quiz",
    "question": "What is the stored value, and how can you preserve the fraction?",
    "hint": "Determine the division’s type before assigning its result.",
    "answer": "The value is 2.0. Integer division first produces 2. Cast one operand before division or use 5.0 / 2 to get 2.5.",
    "code": "double mean = 5 / 2;"
  },
  {
    "id": "overflow",
    "topic": "operators",
    "kind": "Debug",
    "question": "Why is the result negative even though the variable is a long?",
    "hint": "Which type performs the multiplication?",
    "answer": "The two int operands overflow before widening to long. Use 50_000L * 50_000 to compute 2,500,000,000 with long arithmetic.",
    "code": "long pixels = 50_000 * 50_000;"
  },
  {
    "id": "empty-loop",
    "topic": "control-flow",
    "kind": "Debug",
    "question": "Why does processing stop making progress when the first value is zero?",
    "hint": "Trace i across a continue.",
    "answer": "The continue skips i++. A for loop with i++ in the update expression advances even on continue. A for-each loop is simpler if the index is unnecessary.",
    "code": "int i = 0;\nwhile (i < a.length) {\n    if (a[i] == 0) continue;\n    sum += a[i++];\n}"
  },
  {
    "id": "array-rebind",
    "topic": "methods",
    "kind": "Quiz",
    "question": "If the caller passes new int[]{1}, what is the first element of its array afterward?",
    "hint": "Separate mutation from assigning the parameter.",
    "answer": "It is 9. The method receives a copy of the reference. The first write changes the shared array. Reassigning the local parameter cannot change what the caller holds.",
    "code": "static void change(int[] a) {\n    a[0] = 9;\n    a = new int[]{7};\n}"
  },
  {
    "id": "clone-depth",
    "topic": "arrays",
    "kind": "Debug",
    "question": "Why did editing the copy change the original matrix?",
    "hint": "Which array objects did clone create?",
    "answer": "Only the outer array was copied. Its entries refer to the original rows. Clone each non-null row too when independent primitive rows are required.",
    "code": "int[][] a = {{1, 2}};\nint[][] b = a.clone();\nb[0][0] = 8;"
  },
  {
    "id": "text-match",
    "topic": "strings",
    "kind": "Quiz",
    "question": "Which comparison succeeds and why?",
    "hint": "Separate object identity from text equality.",
    "answer": "The first comparison is false because new creates a different object. The second is true because String.equals compares text.",
    "code": "String a = \"go\";\nString b = new String(\"go\");\nSystem.out.println(a == b);\nSystem.out.println(a.equals(b));"
  },
  {
    "id": "resource-close",
    "topic": "file-i-o",
    "kind": "Debug",
    "question": "Why might a process importing thousands of small files run out of descriptors?",
    "hint": "Who owns the stream returned by Files.lines?",
    "answer": "A terminal operation consumes the stream without guaranteeing resource closure. Use try (var lines = Files.lines(path)) { return lines.count(); } so failures also close the file.",
    "code": "return Files.lines(path).count();"
  },
  {
    "id": "alias-seat",
    "topic": "classes-and-objects",
    "kind": "Quiz",
    "question": "After the second assignment, how many distinct Seat instances are reachable through these variables?",
    "hint": "Count allocations rather than declarations.",
    "answer": "One. Both variables hold references to the same instance. A reservation through either variable changes what the other one observes.",
    "code": "Seat a = new Seat();\nSeat b = a;"
  },
  {
    "id": "delivery",
    "topic": "composition",
    "kind": "Decision",
    "question": "A checkout supports paper, email and combined receipts. Should delivery be a checkout subclass or a collaborator?",
    "hint": "Can the delivery choice vary independently of pricing?",
    "answer": "Inject a Receipt collaborator and compose several senders when needed. Pricing stays in checkout. Define how to report partial delivery so retrying one failed channel does not repeat every successful send."
  },
  {
    "id": "polymorph",
    "topic": "polymorphism",
    "kind": "Interview",
    "question": "Why can the runtime select a different override while the compiler chooses the overload?",
    "hint": "Separate the method signature from the receiver implementation.",
    "answer": "The compiler resolves the applicable signature using declared types. For an overridable instance method, dispatch then uses the receiver’s actual class to find the implementation of that signature."
  },
  {
    "id": "record-list",
    "topic": "records",
    "kind": "Debug",
    "question": "A record’s tags change after construction. How can its final field permit that?",
    "hint": "What part of the value is final?",
    "answer": "The reference is final but the referenced list may be mutable. In a compact constructor use tags = List.copyOf(tags). This creates an unmodifiable snapshot of membership. Mutable elements would still need protection.",
    "code": "record Post(List<String> tags) {}"
  },
  {
    "id": "safe-wildcard",
    "topic": "generics",
    "kind": "Interview",
    "question": "Why can generic transfer code read an Integer source and write into a Number destination?",
    "hint": "Identify which parameter produces values and which accepts them.",
    "answer": "Use a shared T, with List<? extends T> for the source and Collection<? super T> for the destination. Reading produces values compatible with T and the destination accepts T. The source might contain a narrower type, so it is unsafe to append arbitrary T values to it."
  },
  {
    "id": "list-remove",
    "topic": "lists",
    "kind": "Debug",
    "question": "Why does this leave [1, 3] when the intention was to remove the value 1?",
    "hint": "Which overload takes a primitive int?",
    "answer": "remove(1) selects the index overload and deletes the second entry. remove(Integer.valueOf(1)) selects removal by value.",
    "code": "var xs = new ArrayList<>(List.of(1, 2, 3));\nxs.remove(1);"
  },
  {
    "id": "same-price",
    "topic": "comparators",
    "kind": "Debug",
    "question": "A TreeSet ordered by price loses one of two products priced at 99. What happened?",
    "hint": "What does comparison result zero mean to a sorted set?",
    "answer": "TreeSet uses comparator equivalence to decide whether an element is already present. Add a stable product ID tie-breaker if both must survive. Use a sorted list when repeated equivalent elements matter."
  },
  {
    "id": "hash-bucket",
    "topic": "hashmap-internals",
    "kind": "Quiz",
    "question": "Two spread hashes are 3 and 19. Which buckets do they use at capacities 16 and 32 in a power-of-two table?",
    "hint": "Apply hash & (capacity - 1).",
    "answer": "Both choose bucket 3 at capacity 16. At capacity 32 they choose 3 and 19. The extra bit distinguishes them. Matching a bucket alone never establishes key equality."
  },
  {
    "id": "unstable-key",
    "topic": "java-interview-drills",
    "kind": "Interview",
    "question": "A map entry appears in iteration but lookup by the same key object fails. Explain a likely cause.",
    "hint": "What might have changed after insertion?",
    "answer": "The key may have changed a field used for hashing. Lookup can search a different bucket from the one used at insertion. I would use an immutable ID as the key and store editable properties in the value."
  },
  {
    "id": "lazy-load",
    "topic": "optional",
    "kind": "Debug",
    "question": "Why is loadFromDisk called when the cache contains a result?",
    "hint": "When are Java method arguments evaluated?",
    "answer": "orElse receives an already evaluated argument. Use cached.orElseGet(this::loadFromDisk) for a compatible instance method so work happens only when empty.",
    "code": "return cached.orElse(loadFromDisk());"
  },
  {
    "id": "reuse-stream",
    "topic": "streams",
    "kind": "Debug",
    "question": "Why can the second result fail after count succeeds?",
    "hint": "How many terminal traversals can one stream support?",
    "answer": "A stream is single-use. Create a new stream for each traversal, or collect a reusable snapshot if obtaining the source again would be expensive.",
    "code": "var s = names.stream();\nlong n = s.count();\nvar first = s.findFirst();"
  },
  {
    "id": "module-boundary",
    "topic": "java-modules",
    "kind": "Decision",
    "question": "A serializer needs reflective access to private DTO fields. Should you export the whole module?",
    "hint": "Ordinary type access and deep reflection have different rules.",
    "answer": "Open only the DTO package to the serializer module with a qualified opens directive. Export a package separately when other modules need ordinary public API access. Verify the real serializer module name."
  },
  {
    "id": "loader-id",
    "topic": "class-loading",
    "kind": "Interview",
    "question": "How can a cast fail when both classes have the same fully qualified name?",
    "hint": "A plugin and its host may load their own API copies.",
    "answer": "The JVM includes the defining class loader in runtime type identity. I would inspect both loaders and let a common parent define the shared interface so the plugin and host use the same type."
  },
  {
    "id": "reachable-cycle",
    "topic": "garbage-collection",
    "kind": "Quiz",
    "question": "Two objects reference each other after the last outside reference disappears. Can a tracing collector reclaim them?",
    "hint": "Start tracing from GC roots.",
    "answer": "Yes, provided no root still reaches them. A cycle alone does not keep them live. Eligibility for collection does not guarantee immediate reclamation."
  },
  {
    "id": "profile-first",
    "topic": "jvm-profiling",
    "kind": "Decision",
    "question": "An API gets slower while CPU stays low. Start with compiler tuning or a wait-time investigation?",
    "hint": "A blocked worker consumes little CPU.",
    "answer": "Inspect thread states, lock waits, connection acquisition and external call durations first. Compare healthy and slow traces. Optimizing machine code helps little if requests mostly wait for a scarce resource."
  },
  {
    "id": "native-memory",
    "topic": "stack-and-heap",
    "kind": "Interview",
    "question": "A container terminates a Java service while heap usage looks safe. What else would you inspect?",
    "hint": "The process contains more than Java objects.",
    "answer": "Check the container termination reason, process resident memory, thread stacks, direct buffers, native allocations and metaspace. I would compare these with the container limit before increasing the heap."
  },
  {
    "id": "lost-count",
    "topic": "concurrency-interview-drills",
    "kind": "Interview",
    "question": "Can two threads increment a volatile count from 5 and finish at 6?",
    "hint": "Split one increment into three actions.",
    "answer": "Yes. Both can read 5, calculate 6 and write 6. Volatile gives visibility but leaves those steps separable. For one independent value use AtomicInteger.incrementAndGet. Protect a multi-field invariant as a unit."
  },
  {
    "id": "publish",
    "topic": "java-memory-model",
    "kind": "Quiz",
    "question": "With one writer and no later mutations, which value must a reader see for amount after reading true from ready?",
    "hint": "Look for a publication edge.",
    "answer": "It must observe 42. The payload write precedes the volatile write, and a reader observing that publication can see the earlier write. Publishing ready before amount would break the argument.",
    "code": "int amount;\nvolatile boolean ready;\nvoid publish() { amount = 42; ready = true; }"
  },
  {
    "id": "lock-order",
    "topic": "deadlocks",
    "kind": "Debug",
    "question": "Two transfers hang. One locks account A then B and the other locks B then A. How can you eliminate this cycle?",
    "hint": "Choose a stable ordering both callers can derive.",
    "answer": "Acquire locks in ascending immutable account ID order regardless of transfer direction. Handle a transfer to the same account explicitly and release acquired locks on every exit path."
  },
  {
    "id": "pool-budget",
    "topic": "executors",
    "kind": "Decision",
    "question": "A fixed pool handles 100 tasks per second and receives 150 per second. What should happen when its queue fills?",
    "hint": "Estimate how fast queued work grows.",
    "answer": "The backlog grows by about 50 tasks per second at sustained rates. Bound the queue and choose rejection, backpressure or degraded service. More queue space only postpones overload."
  },
  {
    "id": "nested-stage",
    "topic": "completablefuture",
    "kind": "Debug",
    "question": "Why does this produce a future containing another future?",
    "hint": "fetchOrders already returns a CompletableFuture.",
    "answer": "thenApply wraps the returned stage as a value. Use user.thenCompose(this::fetchOrders) to flatten the async dependency and propagate its completion.",
    "code": "var result = user.thenApply(this::fetchOrders);"
  },
  {
    "id": "virtual-limit",
    "topic": "virtual-threads",
    "kind": "Decision",
    "question": "A service uses virtual threads and a database pool of 20 connections. Should it start 10,000 simultaneous queries?",
    "hint": "Which component limits database concurrency?",
    "answer": "Only the pool’s available connections can serve queries at once. Limit admission, give callers a deadline and watch acquisition wait time. Cheap waiting threads do not increase database capacity."
  },
  {
    "id": "lower-bound",
    "topic": "binary-search",
    "kind": "Quiz",
    "question": "What does lower bound return for 4 and 9 in [2, 4, 4, 7] using zero-based indices?",
    "hint": "Find the earliest position with a value at least the target.",
    "answer": "The results are 1 and 4. The latter is the insertion position after the final item, so check the length before indexing."
  },
  {
    "id": "negative-window",
    "topic": "sliding-window",
    "kind": "Debug",
    "question": "A longest-window algorithm shrinks whenever the sum exceeds 4. Why does it fail on [5, -2]?",
    "hint": "Can an invalid prefix become valid later?",
    "answer": "It discards 5 immediately, missing the valid length-two window of sum 3. Removing the left endpoint permanently assumes future additions cannot lower the sum. Reconsider the algorithm when negative inputs are allowed."
  },
  {
    "id": "greedy-coins",
    "topic": "dynamic-programming",
    "kind": "Quiz",
    "question": "For unlimited coins 1, 3 and 4, how many coins are needed for 6? Why does largest-first fail?",
    "hint": "Compare a pair of equal coins with the greedy remainder.",
    "answer": "Two coins of 3 suffice. Taking 4 first forces two additional 1s. For each amount compute the minimum reachable smaller amount’s count plus one over all allowed final coins."
  },
  {
    "id": "route-cost",
    "topic": "shortest-paths",
    "kind": "Decision",
    "question": "A direct route costs 12. Two connecting routes cost 3 each. Which graph search minimizes total cost with nonnegative fares?",
    "hint": "Which algorithm treats every edge as one step?",
    "answer": "Use Dijkstra with a priority queue of tentative distances. The two-edge trip costs 6. Breadth-first search would optimize the number of edges and could prefer the costly direct route."
  },
  {
    "id": "frontier",
    "topic": "breadth-first-search",
    "kind": "Debug",
    "question": "Why does a traversal of a diamond-shaped graph enqueue the bottom vertex twice?",
    "hint": "Both parents discover it before it leaves the queue.",
    "answer": "Mark each vertex discovered when enqueuing it. On equal-cost edges the first discovery already supplies a minimum hop count, so another parent should not schedule it again."
  },
  {
    "id": "heap-order",
    "topic": "priority-queues",
    "kind": "Quiz",
    "question": "Will iterating a Java PriorityQueue print elements in sorted order?",
    "hint": "Which item does the heap invariant identify?",
    "answer": "No. The invariant identifies the head. Repeatedly polling a copy retrieves items in priority order while preserving the original queue."
  },
  {
    "id": "pair-proof",
    "topic": "coding-interview-drills",
    "kind": "Interview",
    "question": "How would you prove the two-pointer pair-sum method works for sorted input?",
    "hint": "When the sum is too small, consider the best partner available for the left value.",
    "answer": "The rightmost value is the largest available partner. If that sum is too small, the left value cannot participate in a solution. The reverse argument handles an excessive sum. Each step removes a candidate, so the scan is linear after sorting."
  },
  {
    "id": "ui-lag",
    "topic": "ui-thread-safety",
    "kind": "Debug",
    "question": "A Swing window stops repainting until a file import ends. Where should the work run?",
    "hint": "Which thread processes both clicks and paints?",
    "answer": "Read and parse in SwingWorker.doInBackground. Apply the finished snapshot in done on the event dispatch thread. Reading a pending result synchronously in the listener would block the interface again.",
    "code": "button.addActionListener(e -> importLargeFile());"
  },
  {
    "id": "binding",
    "topic": "property-binding",
    "kind": "Quiz",
    "question": "Does this JavaFX binding reject a title containing three spaces?",
    "hint": "Empty and blank are different predicates.",
    "answer": "No. The string has three characters. Bind to a predicate that checks blank input and enforce the same rule when handling the command.",
    "code": "add.disableProperty().bind(title.textProperty().isEmpty());"
  },
  {
    "id": "late-save",
    "topic": "desktop-architecture",
    "kind": "Decision",
    "question": "Document A finishes saving after the user switches to B. Should the controller clear the dirty indicator?",
    "hint": "A successful completion belongs to a specific version.",
    "answer": "Keep the document ID and revision with the save request. Clear the indicator only for the matching document and revision. A newer edit or another document must retain its own unsaved state."
  },
  {
    "id": "ambiguous-bean",
    "topic": "spring-container",
    "kind": "Debug",
    "question": "Spring reports two candidates for one PaymentGateway constructor parameter. What should change?",
    "hint": "Is one a global default or is the role specific to this injection point?",
    "answer": "Use a qualifier at the injection point and matching bean for a specific role. Mark a bean primary only if it is genuinely the general default. Check which profiles activated both implementations."
  },
  {
    "id": "singleton-state",
    "topic": "bean-scopes",
    "kind": "Debug",
    "question": "Two simultaneous requests sometimes read each other’s account IDs. Identify the shared state.",
    "hint": "A Spring service is usually a singleton.",
    "answer": "The field belongs to the shared service. Keep the authenticated ID in a local variable or pass it explicitly to collaborators. Synchronizing this setter alone would still leave a gap before the subsequent read.",
    "code": "@Service\nclass Report {\n    private long currentAccount;\n    String render(long id) {\n        currentAccount = id;\n        return load(currentAccount);\n    }\n}"
  },
  {
    "id": "proxy-call",
    "topic": "spring-aop",
    "kind": "Interview",
    "question": "Why might a transactional method work from a controller but fail to start a transaction from another method on the same service?",
    "hint": "Trace the call through the proxy.",
    "answer": "In proxy-based transaction management a direct call on this skips the proxy. I would place the boundary on the externally invoked unit of work or move the smaller operation into another injected service. An outer transaction may already exist, so I would inspect that too."
  },
  {
    "id": "blocking-api",
    "topic": "webflux",
    "kind": "Decision",
    "question": "The application depends on blocking JDBC. Will wrapping a query in Mono.just make database access nonblocking?",
    "hint": "When is the argument evaluated?",
    "answer": "No. The query runs before Mono.just receives its value. MVC can be a straightforward choice for blocking work. A reactive service needs compatible clients or deliberate isolation of blocking calls on a bounded scheduler."
  },
  {
    "id": "missing-id",
    "topic": "spring-mvc",
    "kind": "Quiz",
    "question": "For a required long path parameter, what normally distinguishes /books/abc from /books/900 when 900 is absent?",
    "hint": "Only one request has a valid numeric ID.",
    "answer": "The first normally fails conversion with 400 before the handler runs. The second reaches the lookup, and the application should map the missing resource to 404."
  },
  {
    "id": "conditional-update",
    "topic": "http-fundamentals",
    "kind": "Decision",
    "question": "Two editors load the same book version. How can the API prevent the second save from overwriting the first?",
    "hint": "Carry an expected version from read to write.",
    "answer": "Return a strong ETag, require If-Match and check the corresponding version atomically during the update. If the resource changed, return 412 so the second editor can reload or merge."
  },
  {
    "id": "scope-query",
    "topic": "authorization",
    "kind": "Interview",
    "question": "An authenticated user supplies a conversation ID. Is the identity check sufficient to return its messages?",
    "hint": "Who owns the object identified by that path parameter?",
    "answer": "I would check active membership using the authenticated principal and the requested conversation ID before exposing history. The same object-level check belongs on subscriptions and sends. A valid login alone grants no access to another conversation."
  },
  {
    "id": "cookie-token",
    "topic": "csrf",
    "kind": "Quiz",
    "question": "Does putting a JWT in a cookie automatically remove the need to consider CSRF?",
    "hint": "How does the browser attach eligible cookies?",
    "answer": "No. Eligible cookies can accompany a cross-site request automatically. Use the framework’s CSRF protection for cookie-authenticated writes and deliberate cookie settings. Token format alone does not establish request intent."
  },
  {
    "id": "aggregate-null",
    "topic": "joins",
    "kind": "Debug",
    "question": "Why does a device without readings report a count of 1?",
    "hint": "A left join preserves the unmatched device row.",
    "answer": "COUNT(*) counts the null-extended row. Count a non-null reading column such as COUNT(r.seq) instead. Keep conditions on optional readings in the join condition if unmatched devices must remain.",
    "code": "SELECT d.id, count(*)\nFROM device d LEFT JOIN reading r\nON d.id = r.device_id GROUP BY d.id"
  },
  {
    "id": "duplicate-ingest",
    "topic": "sql-interview-drills",
    "kind": "Interview",
    "question": "Two requests simultaneously insert the same device and sequence. How would you keep one reading?",
    "hint": "A preliminary existence lookup can race.",
    "answer": "Enforce a unique pair in PostgreSQL and use ON CONFLICT DO NOTHING for equivalent retries. If the payload differs under the same key, define an explicit correction or conflict policy so a silent skip does not conceal inconsistent data."
  },
  {
    "id": "index-choice",
    "topic": "indexes",
    "kind": "Decision",
    "question": "Which index supports the latest 20 readings for one device, ordered by measured_at and a unique sequence descending?",
    "hint": "Lead with the equality condition, then match the ordering.",
    "answer": "A B-tree on (device_id, measured_at DESC, seq DESC) can seek to the device and read the desired order. Confirm with a representative query plan and account for additional write cost."
  },
  {
    "id": "zero-updates",
    "topic": "transactions",
    "kind": "Debug",
    "question": "A transfer commits and credits the recipient despite insufficient funds. Why did the database allow it?",
    "hint": "A statement can succeed without changing any rows.",
    "answer": "The conditional debit affects zero rows without throwing. Check that each update changes exactly one expected row, aborting and rolling back otherwise. A transaction faithfully commits a flawed decision too.",
    "code": "UPDATE account SET balance = balance - 20\nWHERE id = 1 AND balance >= 20;\nUPDATE account SET balance = balance + 20 WHERE id = 2;"
  },
  {
    "id": "isolation-view",
    "topic": "isolation-levels",
    "kind": "Quiz",
    "question": "Under PostgreSQL Read Committed, can two plain SELECTs in one transaction see different values for the same row?",
    "hint": "When is each snapshot established?",
    "answer": "Yes. Each statement normally gets its own snapshot. A committed update between the statements can appear in the second read. Repeatable Read instead maintains a stable transaction snapshot for such reads."
  },
  {
    "id": "entity-flush",
    "topic": "dirty-checking",
    "kind": "Interview",
    "question": "Why can Hibernate update a row without calling repository.save after a setter?",
    "hint": "Was the entity managed inside an active writable transaction?",
    "answer": "Hibernate tracks changes to managed entities and can synchronize them with SQL on flush. Commit may trigger a flush, but a flush alone does not guarantee a commit. Detached changes need a separate persistence decision."
  },
  {
    "id": "many-queries",
    "topic": "n-1-queries",
    "kind": "Debug",
    "question": "A page of 30 orders triggers 31 selects while displaying customers. What would you inspect and change?",
    "hint": "Look for repeated SQL with a different customer ID.",
    "answer": "Lazy association access can issue one customer lookup for each distinct order customer. Inspect SQL counts and use a suitable DTO projection or join fetch for that to-one relation. Avoid globally fetching every association."
  },
  {
    "id": "schema-owner",
    "topic": "flyway",
    "kind": "Decision",
    "question": "Should a team remove Hibernate when introducing Flyway?",
    "hint": "Separate the mapping problem from schema history.",
    "answer": "Use Flyway to apply versioned schema changes and Hibernate to map entities to the resulting tables. Configure validation rather than competing automatic schema updates. Verify upgrades with existing rows as well as fresh databases."
  },
  {
    "id": "cache-gap",
    "topic": "caching-strategies",
    "kind": "Debug",
    "question": "A cache still returns version 1 just after a successful version 2 update and eviction. Give one plausible timeline.",
    "hint": "What if a miss started before the write?",
    "answer": "A reader fetched version 1 during a miss. The writer committed version 2 and evicted the key. The slower reader then cached version 1. Use bounded TTLs when staleness is tolerable or coordinated version checks for stronger freshness."
  },
  {
    "id": "ttl-policy",
    "topic": "ttl",
    "kind": "Quiz",
    "question": "A key has a ten-minute TTL. Is it guaranteed to remain readable for the full ten minutes?",
    "hint": "Consider memory pressure and explicit removal.",
    "answer": "No. It may be evicted earlier, explicitly deleted or lost during a failure. A cache miss must have a defined recovery path even for recently written keys."
  },
  {
    "id": "cache-location",
    "topic": "distributed-caching",
    "kind": "Decision",
    "question": "Should an immutable country-code lookup table used by one service require a remote cache?",
    "hint": "What would a network hop buy you?",
    "answer": "A small, rarely changed table usually fits a local immutable snapshot. Refresh or version it when data changes. Use shared storage when coordinated freshness or a larger working set outweighs network latency and additional failure modes."
  },
  {
    "id": "group-size",
    "topic": "consumer-groups",
    "kind": "Quiz",
    "question": "A Kafka topic has four partitions and six consumers in one ordinary group subscribed only to it. How many can read assigned partitions concurrently?",
    "hint": "A partition has one group owner at a time.",
    "answer": "At most four consumers can own partitions actively, leaving at least two idle. A separate consumer group would track its own positions independently."
  },
  {
    "id": "offset-gap",
    "topic": "offsets",
    "kind": "Debug",
    "question": "Offset 18 failed while 19 completed. Why is committing position 20 dangerous?",
    "hint": "Which offset will a replacement consumer request?",
    "answer": "It can resume at 20 and skip the failed work. Commit only through the contiguous completed prefix, leaving 18 as the next position until handled. Repeated successful work may need deduplication."
  },
  {
    "id": "relay-crash",
    "topic": "transactional-outbox",
    "kind": "Interview",
    "question": "Can a transactional outbox publish an event twice?",
    "hint": "Place a crash between the broker acknowledgement and updating the outbox row.",
    "answer": "Yes. The relay can publish and crash before marking success, then publish again after recovery. The outbox couples the local write and publication intent. I would deduplicate by event ID in the same consumer transaction as the business change."
  },
  {
    "id": "delivery-mode",
    "topic": "rabbitmq",
    "kind": "Decision",
    "question": "Billing and analytics both require each order event, while billing workers should share the load. How should queues be arranged?",
    "hint": "Separate independent subscriptions from competing workers.",
    "answer": "Bind a billing queue and an analytics queue to the exchange with appropriate routing keys. Have billing workers consume from the same billing queue. Independent queues retain deliveries separately and permit different retry policies."
  },
  {
    "id": "quorum",
    "topic": "raft",
    "kind": "Quiz",
    "question": "A five-voter Raft cluster splits into groups of three and two. Which can elect a leader under normal stable membership?",
    "hint": "Count the votes required for a majority.",
    "answer": "Three votes are required. Only the larger group can elect a leader if an eligible candidate receives those votes. The smaller group cannot commit new entries on its own."
  },
  {
    "id": "failure-budget",
    "topic": "retries-and-timeouts",
    "kind": "Quiz",
    "question": "Three nested service layers each allow three total attempts. What is the worst-case number of calls to the final dependency for one request?",
    "hint": "Each upstream attempt can repeat the full downstream sequence.",
    "answer": "Up to 27 if all layers exhaust their attempts and deadlines permit it. Prefer one retry owner, a shared deadline and bounded delays for safe, transient failures."
  },
  {
    "id": "chat-replay",
    "topic": "backend-interview-drills",
    "kind": "Interview",
    "question": "A chat server persisted a message but its acknowledgement never reached the sender. How can retry avoid a duplicate?",
    "hint": "Preserve a client-generated identity across attempts.",
    "answer": "I would reuse a client message ID, enforce uniqueness within the conversation and sender, and return the previously assigned server sequence on retry. Recipients can deduplicate deliveries by server ID and replay from a saved cursor."
  },
  {
    "id": "design-order",
    "topic": "system-design-interview",
    "kind": "Interview",
    "question": "An order API waits on an unreliable receipt provider. Which work should move off the synchronous path?",
    "hint": "Which result must be true before confirming the purchase?",
    "answer": "Keep the required purchase decision synchronous. Commit the order and a durable receipt request together, then let a worker send the receipt with retries and deduplication. Expose delivery state separately and monitor the age of pending work."
  },
  {
    "id": "trace-wait",
    "topic": "production-debugging",
    "kind": "Interview",
    "question": "A trace lasts 900 ms but its only SQL span lasts 40 ms. How would you account for the difference?",
    "hint": "The SQL span may start after a database connection is acquired.",
    "answer": "Check the span boundaries, connection-pool wait, request queues, locks, downstream calls and serialization. Compare a healthy request with the slow trace. I would avoid attributing all remaining time to the database without evidence."
  },
  {
    "id": "probe-risk",
    "topic": "kubernetes",
    "kind": "Decision",
    "question": "Should every replica restart whenever the shared database becomes unavailable?",
    "hint": "Will a restart repair a shared dependency?",
    "answer": "Usually no. Tie liveness to local conditions a restart can repair. Reflect inability to serve in readiness when appropriate, and choose degraded behavior for operations that can continue. Repeated restarts can amplify a shared outage."
  },
  {
    "id": "release-rollback",
    "topic": "ci-cd",
    "kind": "Decision",
    "question": "A new application version starts reading a renamed column. How can you keep rollback possible?",
    "hint": "Old and new processes can run at once.",
    "answer": "Add the new column first, deploy compatible writers, backfill and verify, then switch reads. Retire the old column only after the rollback window closes and older writers are gone."
  },
  {
    "topic": "your-first-java-program",
    "id": "lesson-your-first-java-program",
    "kind": "Quiz",
    "question": "Which command compiles the source explicitly?",
    "hint": "Compare “java Hello” and “javac Hello.java” and “java Hello.class”.",
    "answer": "javac Hello.java. The compiler javac produces the class file."
  },
  {
    "topic": "variables-and-types",
    "id": "lesson-variables-and-types",
    "kind": "Quiz",
    "question": "Which expression preserves the fraction?",
    "hint": "Compare “(double) (17 / 5)” and “17 / 5.0”.",
    "answer": "17 / 5.0. A floating-point operand changes the division itself."
  },
  {
    "topic": "classes-and-objects",
    "id": "lesson-classes-and-objects",
    "kind": "Quiz",
    "question": "A Seat has an instance flag named booked. What changes if booked becomes static?",
    "hint": "Compare “All Seat instances share one flag” and “Each seat gets a copy”.",
    "answer": "All Seat instances share one flag. A static field belongs to the loaded class."
  },
  {
    "topic": "race-conditions",
    "id": "lesson-race-conditions",
    "kind": "Quiz",
    "question": "Two workers increment a shared int. Which change protects the entire increment?",
    "hint": "Compare “Make value volatile” and “Synchronize on the same instance”.",
    "answer": "Synchronize on the same instance. All writers must coordinate across the entire read-modify-write."
  },
  {
    "topic": "spring-mvc",
    "id": "lesson-spring-mvc",
    "kind": "Quiz",
    "question": "The id is valid but no book exists. Which status fits?",
    "hint": "Compare “400” and “404” and “500”.",
    "answer": "404. The request is well formed and the resource is missing."
  },
  {
    "topic": "transactions",
    "id": "lesson-transactions",
    "kind": "Quiz",
    "question": "In a transfer, the debit succeeds but the recipient update affects zero rows. What should happen?",
    "hint": "Compare “Commit” and “Roll back”.",
    "answer": "Roll back. Both account changes must be present for a valid transfer."
  }
]
