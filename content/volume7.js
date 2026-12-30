export const volume7=[
  {
    "title": "Files, errors and network input",
    "refs": [
      "java",
      "io"
    ],
    "body": "A successful read does not guarantee valid text, a valid record or a completed business operation. A reliable importer checks each boundary separately.\n",
    "sections": [
      {
        "ids": [
          "exceptions"
        ],
        "heading": "Where a failure belongs",
        "body": "A checked exception such as IOException must be caught or declared. RuntimeException and its subclasses are unchecked. An invalid method argument often indicates a caller bug. An unavailable file may require another path or a message to the user.\nCatch a specific exception when you can recover or add context. Preserve the cause with new IOException(\"Malformed row \" + line, cause). Avoid returning from finally because it can hide an earlier failure. Try-with-resources closes resources in reverse order. If both the body and close fail, the body exception remains primary and closing failures are available through getSuppressed().\n"
      },
      {
        "ids": [
          "file-i-o",
          "nio"
        ],
        "heading": "Bound memory and manage ownership",
        "body": "An InputStream reads bytes. A Reader decodes bytes into characters. Buffering reduces calls into the underlying source. Modern Path and Files APIs support ordinary blocking operations too. The NIO name alone does not promise asynchronous execution.\n```java\nstatic long nonEmpty(Path path) throws IOException {\n    try (var lines = Files.lines(path, StandardCharsets.UTF_8)) {\n        return lines.filter(s -> !s.isBlank()).count();\n    }\n}\n```\nFiles.readAllLines materializes every line. Files.lines keeps the file open during traversal and needs closing. When replacing a file, write a temporary file in the destination directory, close it and request an atomic move where supported. Atomic visibility and durability after power loss are separate guarantees.\nWith a FileChannel, a ByteBuffer's position advances as bytes arrive. flip prepares it for reading by setting the limit to the old position and moving position to zero. A partial write leaves bytes remaining. A selector multiplexes ready channels. Readiness means progress may be possible, not that a whole application message has arrived.\n"
      },
      {
        "ids": [
          "serialization"
        ],
        "heading": "Preserve meaning across versions",
        "body": "Serialization turns values into bytes or text for later reconstruction. Java object streams track object identity and cycles but couple stored data to class definitions. A serialVersionUID participates in compatibility checks and cannot repair an incompatible shape. Avoid native object deserialization for untrusted input.\nFor a durable format specify field names, units, character encoding and a schema version. Decide how to read older records with missing fields. A delimited export must escape delimiters and newlines or reject them explicitly. Validate lengths before allocating buffers.\n"
      },
      {
        "ids": [
          "sockets",
          "http-client"
        ],
        "heading": "A TCP stream has no record boundaries",
        "body": "One write may arrive in several reads and one read may include multiple writes. Frame records with a bounded length prefix or a delimiter. Distinguish a normal end of stream from a truncated record. Apply deadlines so a silent peer cannot retain a worker forever.\nJava 11 introduced the standard java.net.http client. Reuse a client to allow connection reuse. This example assumes a trusted URI and a small response.\n```java\nvar client = HttpClient.newBuilder()\n    .connectTimeout(Duration.ofSeconds(3)).build();\nvar request = HttpRequest.newBuilder(uri)\n    .timeout(Duration.ofSeconds(8)).GET().build();\nvar response = client.send(request, HttpResponse.BodyHandlers.ofString());\nif (response.statusCode() != 200)\n    throw new IOException(\"Status \" + response.statusCode());\n```\nA completed HTTP exchange can carry a failure status. Distinguish transport exceptions from responses. For a large download use a streaming handler and close the body. A timed-out write may still have succeeded remotely.\n"
      }
    ]
  },
  {
    "title": "Inside the JVM",
    "refs": [
      "jvm",
      "jfr",
      "java"
    ],
    "body": "A JVM must honor the class-file format and execution semantics. HotSpot's memory layout, collectors and optimizers are implementation choices. Keeping those levels separate prevents a profiler observation from becoming a false language rule.\n",
    "sections": [
      {
        "ids": [
          "bytecode",
          "class-loading",
          "jvm-internals"
        ],
        "heading": "From source to an executable method",
        "body": "javac emits a class file with metadata, a constant pool and bytecode for methods. Inspect a compiled class with **javap -c -p Tracker**. An int addition may load two local slots onto a frame's operand stack, execute iadd and return the result. This stack is part of the JVM execution model.\nLoading obtains a class definition. Linking verifies constraints, prepares static storage and resolves symbolic references, sometimes lazily. Initialization executes static initializers and assignments on an active use that requires it. Reading an inlined compile-time constant need not initialize its declaring class.\nA class identity includes its binary name and defining loader. Separate plugins can load classes with identical names that are incompatible. Moving shared interfaces into a common parent loader can fix the boundary. References from long-lived threads to plugin objects can also prevent unloading.\n"
      },
      {
        "ids": [
          "stack-and-heap"
        ],
        "heading": "Follow references through a call",
        "body": "Each thread has a JVM stack of frames. Calling a method introduces local variables, an operand stack and information needed for return or exceptional completion. A local reference can point to a heap object shared by many frames. Returning removes the frame. The object can remain reachable through a collection or another thread.\nThe JVM defines a shared heap for objects and arrays and a method area for class-level structures. HotSpot uses native metaspace for much class metadata. Process memory also includes stacks, compiled code and direct buffers. Giving the entire container budget to the heap leaves too little room for these costs.\nDeep recursion can exhaust stack space. A growing map retained by a static field can exhaust heap space even after every request ends. The optimizer may eliminate allocations whose effects cannot be observed, so source-level declarations alone do not establish physical placement.\n"
      },
      {
        "ids": [
          "garbage-collection",
          "gc-tuning"
        ],
        "heading": "Trace what is keeping memory alive",
        "body": "A tracing collector starts at roots such as live thread references and follows reachable objects. A cycle disconnected from all roots can be reclaimed. A stale entry in a reachable cache remains live. A tiny key can retain a large object graph. The retained size of an object in a heap dump can explain more than its shallow size.\nGenerational collection exploits the tendency for many allocations to die young. G1 divides the heap into regions, tracks cross-region references, marks live objects and evacuates selected regions. Copying survivors takes time and needs free destination space. Some work overlaps application execution but pauses still occur.\nCompare allocation rate, post-collection occupancy, pause distribution and CPU. A stable live set with frequent young collections suggests allocation pressure. Rising occupancy after comparable collections suggests retention or growing demand. A pause target is a goal. Changing collector flags cannot repair an unbounded map.\n"
      },
      {
        "ids": [
          "jit-compilation",
          "jvm-profiling",
          "performance-tuning"
        ],
        "heading": "Why the first calls can mislead",
        "body": "HotSpot can interpret code while collecting profiles and compile hot paths at different optimization levels. A call site that mostly sees one receiver type may be inlined behind a guard. Changing assumptions can cause deoptimization. Warm-up changes the machine code that a timing loop measures.\nRecord a local workload with **java -XX:StartFlightRecording=filename=run.jfr,dumponexit=true Tracker list** and inspect events using **jfr summary run.jfr**. A very short run may yield few samples. Correlate CPU samples with allocation, lock waits and collection events. A request waiting on disk can be slow while consuming little CPU.\nFor microbenchmarks vary inputs, consume results and separate warm-up from measurement. The optimizer can fold constant expressions or remove unused work. For end-to-end latency, first identify how much time the candidate method actually contributes.\n"
      },
      {
        "ids": [
          "reflection",
          "annotations",
          "dynamic-proxies"
        ],
        "heading": "Metadata needs an interpreter",
        "body": "A runtime-retained annotation can be read through reflection. Its effect comes from code interpreting it. A framework might inspect constructors once, choose a factory and cache the plan. Module boundaries still restrict access.\nA JDK dynamic proxy implements interfaces and routes calls through an InvocationHandler. The handler can record latency around a forwarded method. Calls the target makes directly to itself bypass the wrapper. This is why interception can change without any change to the annotated method body.\n"
      }
    ]
  },
  {
    "title": "Concurrency from visibility to scheduling",
    "refs": [
      "memory",
      "concurrent",
      "threads"
    ],
    "body": "A counter, a work queue and several remote calls need different coordination. First name the shared invariant. Then choose how work should be scheduled.\n",
    "sections": [
      {
        "ids": [
          "threads",
          "race-conditions",
          "synchronization"
        ],
        "heading": "One shared action or several independent actions",
        "body": "Calling run is a normal call on the current thread. Calling start schedules a new thread. A successful join waits for termination. A race condition means the outcome depends on timing. A data race specifically involves conflicting accesses without the required happens-before ordering.\nA synchronized instance method locks its receiver. A static synchronized method locks the Class object. They do not automatically exclude each other. Protect the entire check and update with one consistent locking policy. Readers that need a coherent snapshot must participate in that policy too.\n"
      },
      {
        "ids": [
          "java-memory-model",
          "volatile-fields",
          "atomic-operations",
          "safe-publication"
        ],
        "heading": "How a write becomes visible",
        "body": "Program order, release and later acquisition of the same monitor, and volatile writes followed by reads of that variable establish happens-before edges. These compose transitively. Thread start publishes earlier work to the started thread. A successful join publishes the terminated thread's actions to the joining thread.\n```java\nclass Signal {\n    int payload;\n    volatile boolean ready;\n    void publish() { payload = 42; ready = true; }\n    int read() { return ready ? payload : -1; }\n}\n```\nFor one publication with no later changes, a reader that sees true also sees 42. Moving the payload assignment after the flag destroys that argument. Volatile visibility cannot combine a read, addition and write into one atomic action.\nAtomicInteger.compareAndSet updates one value only if it still matches an expectation. Under contention a retry loop can run its calculation repeatedly, so avoid side effects in that calculation. Two individually atomic field updates can still expose an inconsistent pair. Use a lock or atomically replace one immutable aggregate.\n"
      },
      {
        "ids": [
          "locks",
          "deadlocks"
        ],
        "heading": "Make waiting safe",
        "body": "ReentrantLock supports timed and interruptible acquisition. Release the lock in finally after acquisition succeeds. A Condition wait releases the associated lock and reacquires it before returning. Check the predicate in a loop because another consumer may act first or a wake-up may be spurious.\nA transfer locking A then B can deadlock with one locking B then A. Establish one order by immutable account ID. A timeout limits waiting but still requires cleanup of acquired locks. In a thread dump follow the owned monitor and requested monitor of each blocked participant.\n"
      },
      {
        "ids": [
          "executors",
          "futures",
          "completablefuture",
          "asynchronous-pipelines"
        ],
        "heading": "Represent dependent work explicitly",
        "body": "An executor decouples submitting work from choosing the worker. A fixed thread count can still leave an unbounded queue. Under overload tasks consume memory and expire before service. Bound admission, choose a rejection policy and propagate deadlines.\nFuture.get waits for completion and wraps task failures in ExecutionException. CompletableFuture lets independent work overlap and dependent work join at a defined point.\n```java\nvar price = CompletableFuture.supplyAsync(this::loadPrice, pool);\nvar stock = CompletableFuture.supplyAsync(this::loadStock, pool);\nvar quote = price.thenCombine(stock, Quote::new)\n    .orTimeout(2, TimeUnit.SECONDS);\n```\nthenApply transforms a value. thenCompose flattens a returned stage. A non-async continuation can run on the completing thread. An async stage without an explicit executor normally uses the common pool. A future timeout does not guarantee the underlying I/O stopped. Set a client deadline too.\n"
      },
      {
        "ids": [
          "concurrent-collections",
          "blocking-queues"
        ],
        "heading": "Choose the atomic operation",
        "body": "ConcurrentHashMap allows concurrent access, but separate containsKey and put calls still race. Use putIfAbsent or computeIfAbsent for a per-key decision. Keep mapping functions short. A concurrent map does not protect a mutable ArrayList stored inside it.\n```java\nvar counts = new ConcurrentHashMap<String, LongAdder>();\ncounts.computeIfAbsent(\"read\", k -> new LongAdder()).increment();\n```\nLongAdder spreads contentious updates. Its sum is not an atomic snapshot during writes. A bounded BlockingQueue instead transfers items between stages. put waits when full, while timed offer allows fallback. Define how consumers stop if the producer fails.\n"
      },
      {
        "ids": [
          "virtual-threads"
        ],
        "heading": "Waiting at lower scheduling cost",
        "body": "Virtual threads became permanent in Java 21. The runtime schedules them over carrier platform threads. Many blocking operations can unmount a virtual thread, freeing the carrier. CPU-heavy work still needs processor time. Thread-per-task can improve throughput for waiting-heavy workloads without expanding database capacity.\n```java\ntry (var pool = Executors.newVirtualThreadPerTaskExecutor()) {\n    Future<String> result = pool.submit(() -> \"ready\");\n    System.out.println(result.get());\n}\n```\nUse a semaphore or connection pool to protect scarce resources. On JDK 21, blocking inside synchronized can pin a carrier. This is version-sensitive, so profile the actual runtime before changing code. A large ThreadLocal cache designed for ten workers can become costly with thousands of virtual threads.\n"
      }
    ]
  }
]
