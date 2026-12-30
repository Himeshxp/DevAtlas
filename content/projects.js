export const projects=[
  {
    "title": "Atlas Books",
    "description": "Grow a bookstore from one Spring Boot process to a durable catalog and an independent indexer. Use labs/catalog first, then labs/store. Docker is optional until stage three.",
    "stages": [
      {
        "topic": "spring-boot",
        "title": "Boot the bookstore",
        "why": "A changing collection of books needs one service shared across requests.",
        "how": "In labs/catalog open CatalogApp.java. Boot scans the package for the controller and singleton service. Inject the service through the constructor. Keep request-specific values in parameters.",
        "test": "Run mvn spring-boot:run in labs/catalog. Open http://127.0.0.1:8091/books and expect an empty array on a fresh start."
      },
      {
        "topic": "rest-apis",
        "title": "Publish a retry-safe contract",
        "why": "A lost response should not create two books when the client repeats a request.",
        "how": "POST /books requires Idempotency-Key. The same key and title return the same record. A changed title yields 409. List by ascending ID using after and limit.",
        "test": "Run mvn test in labs/catalog. The contract test submits twice, checks one event and rejects conflicting input. Stop the process and notice why memory alone is insufficient."
      },
      {
        "topic": "sql-basics",
        "title": "Move identity to PostgreSQL",
        "why": "Two application instances cannot share a synchronized block.",
        "how": "Switch to labs/store. In the first migration, the request key is unique. Insert with ON CONFLICT DO NOTHING inside one transaction and compare the stored title before acknowledging a retry.",
        "test": "Run docker compose up -d db in labs/store and check docker compose ps. The database should become healthy before the application starts."
      },
      {
        "topic": "jpa-and-hibernate",
        "title": "Map durable books",
        "why": "Handwritten SQL is useful for the insertion race. Reading a known book can use an entity instead.",
        "how": "BookRow maps the primary key and title. BookRepository loads the managed entity, and the response record exposes only the public ID and title. Keep the persistence context out of JSON.",
        "test": "After launching the durable checkpoint, run node smoke.mjs. A GET by ID must match the book created through POST."
      },
      {
        "topic": "flyway",
        "title": "Migrate before serving",
        "why": "A database restored from yesterday needs every missing structural change in order.",
        "how": "Place versioned SQL under src/main/resources/db/migration. Flyway creates the books and event tables. Set Hibernate ddl-auto to validate so mapping drift fails startup.",
        "test": "Run docker compose up -d --build then docker compose exec db psql -U atlas -c \"select version, success from flyway_schema_history\". Wait until the application starts."
      },
      {
        "topic": "spring-security",
        "title": "Restrict catalog writes",
        "why": "Readers can browse, but only the local editor should add books.",
        "how": "Enable Basic authentication for this loopback lab. Keep CSRF protection. The Node client retrieves a token and echoes its cookie and header when posting. Never reuse the demo credentials on a network.",
        "test": "Run node smoke.mjs after startup. A request without a CSRF token is rejected and a valid session can create a book."
      },
      {
        "topic": "redis",
        "title": "Cache repeated reads",
        "why": "Many readers may request the same immutable title. Only by-ID reads benefit from a simple shared cache.",
        "how": "Read a versioned Redis key. A miss goes to PostgreSQL and populates a short-lived value. If updates are added later, design invalidation before relying on this read path.",
        "test": "Run node smoke.mjs then docker compose exec cache redis-cli --scan in labs/store. A recently read book should have a key."
      },
      {
        "topic": "spring-boot-test",
        "title": "Test independent failure boundaries",
        "why": "Mock HTTP requests cannot establish database durability. A single end-to-end test also makes small failures hard to isolate.",
        "how": "Keep the fast MockMvc contract and concurrent key tests in labs/catalog. Use the separate Node client for the running database-backed implementation.",
        "test": "Run mvn test in labs/catalog and node smoke.mjs in labs/store after startup. Compare same-key retries and mismatched titles."
      },
      {
        "topic": "docker",
        "title": "Package a repeatable runtime",
        "why": "A local JDK and machine-specific service addresses make deployments diverge.",
        "how": "Use a multi-stage Dockerfile. Compose provides db, cache and broker DNS names on a private network. Only the application port is published to loopback.",
        "test": "Run docker compose config --quiet and docker compose up -d --build in labs/store. Inspect docker compose ps for unhealthy services."
      },
      {
        "topic": "kafka",
        "title": "Publish an independent feed",
        "why": "A search index should catch up without delaying book creation.",
        "how": "Use the book ID as a Kafka key. A separate consumer group projects created IDs into a searchable table. The single local broker illustrates replay without production replication guarantees.",
        "test": "After a write, run docker compose exec db psql -U atlas -c \"select * from search_books\". Expect eventual appearance of the new title."
      },
      {
        "topic": "transactional-outbox",
        "title": "Close the commit gap",
        "why": "A crash between database commit and Kafka send could lose an event.",
        "how": "Write the event row alongside the book. A scheduled relay publishes pending rows and marks them sent only after acknowledgement. Duplicate delivery remains possible, so the projection has a unique book ID.",
        "test": "Run docker compose stop broker and node smoke.mjs --write-only. Restart with docker compose start broker and check that pending rows drain after reconnection."
      },
      {
        "topic": "observability",
        "title": "Observe relay lag",
        "why": "A responsive HTTP process can hide a stalled projection.",
        "how": "Expose a gauge for unpublished rows through Actuator. Check it together with request latency. The projection may still lag after a successful publish.",
        "test": "Run node smoke.mjs --metrics. Compare the pending count before and after restoring the broker."
      },
      {
        "topic": "circuit-breakers",
        "title": "Bound cache failure",
        "why": "A slow cache can monopolize HTTP workers even if PostgreSQL is healthy.",
        "how": "Set short Redis timeouts. After a failure the reader bypasses the cache for ten seconds. This local cooldown is a simplified circuit breaker. A real deployment also needs a database concurrency budget.",
        "test": "Run docker compose stop cache, then node smoke.mjs --write-only. Reads should still succeed. Restore with docker compose start cache."
      },
      {
        "topic": "ci-cd",
        "title": "Automate the release gate",
        "why": "Package only changes that preserve the HTTP contract and survive retries.",
        "how": "The portable Node gate compiles the Java exercises, executes their checks and runs the catalog tests. Use it as a CI command before building the full container image.",
        "test": "From the repository root run node labs/check.mjs with JDK 21 or newer, Maven and Node 22 or newer. A failed check should return a nonzero status."
      },
      {
        "topic": "docker",
        "title": "Deploy a local revision",
        "why": "A release must preserve stored books through application replacement.",
        "how": "Use the local Compose stack as the deployment target. Rebuild the application while retaining the database volume. A destructive schema rollback would require a separate recovery plan.",
        "test": "Run docker compose up -d --build --no-deps app then node smoke.mjs after startup. The stable sample ID and title must remain readable."
      },
      {
        "topic": "modular-monoliths",
        "title": "Separate indexing when needed",
        "why": "A slow indexer may need an independent release schedule. One deployment is cheaper until the workload justifies splitting.",
        "how": "Set INDEX_ENABLED=false on the HTTP application and start the worker profile described in labs/store/README.md. Both modes use the same consumer group and idempotent projection.",
        "test": "Run docker compose --profile split up -d worker. Check the worker logs and run node smoke.mjs. A new book must reach the projection."
      }
    ]
  },
  {
    "title": "Task tracker",
    "description": "Build a local Java 21 task manager from domain rules to a replaceable file store. Start in labs/java.",
    "stages": [
      {
        "topic": "classes-and-objects",
        "title": "Model a task",
        "why": "A blank title and a negative ID should never enter the task list.",
        "how": "In labs/java inspect the Task record in Tracker.java. Its compact constructor validates incoming fields. Completing a task returns a new value.",
        "test": "Compile with javac --release 21 *.java then run java Tracker add 11 \"Learn collections\" in labs/java."
      },
      {
        "topic": "collections",
        "title": "Choose an index",
        "why": "A list scan makes duplicate IDs easy to miss.",
        "how": "Index stores tasks in insertion order using LinkedHashMap. putIfAbsent detects duplicates and replace refuses unknown records.",
        "test": "Repeat java Tracker add 11 Duplicate. The command should fail and java Tracker list should still show the original task."
      },
      {
        "topic": "generics",
        "title": "Separate key extraction",
        "why": "A task index and a book index share the same insertion policy.",
        "how": "Index<K,V> receives a Function<V,K>. Task::id supplies the key without tying the map to the task model.",
        "test": "Run java -ea Patterns to see a producer and consumer copy across compatible numeric types."
      },
      {
        "topic": "exceptions",
        "title": "Preserve failed input",
        "why": "Malformed rows must not turn into an empty task list.",
        "how": "TextStore wraps parsing errors with the failing line number. The command stops before replacing the file. Validation rejects record delimiters in titles.",
        "test": "Run java -ea TrackerTest. The malformed boolean case should report row 1."
      },
      {
        "topic": "file-i-o",
        "title": "Persist to a file",
        "why": "A task should remain visible after the JVM exits.",
        "how": "Write a temporary file beside tasks.tsv and request an atomic move. The implementation assumes one writer and a filesystem supporting atomic replacement.",
        "test": "Run java Tracker list in a second process after adding a task. Check the same ID and title."
      },
      {
        "topic": "streams",
        "title": "Build the pending view",
        "why": "A user wants unfinished tasks ordered by title with a predictable tie-breaker.",
        "how": "Open Starter.java and implement pending without changing the input list. Filter completed entries and compare title first, then numeric ID. The reference implementation is in Tracker.java.",
        "test": "Run javac --release 21 Starter.java followed by java -ea Starter. The starter deliberately fails until you implement the method."
      },
      {
        "topic": "unit-testing",
        "title": "Check behavior independently",
        "why": "File parsing and business rules fail for different reasons.",
        "how": "TrackerTest exercises the file adapter with an isolated temporary file and the application service through an in-memory implementation. Use assertions to describe what must survive a failed command.",
        "test": "Run java -ea TrackerTest. Look for the success message and verify that your real tasks.tsv was untouched."
      },
      {
        "topic": "clean-architecture",
        "title": "Keep the CLI replaceable",
        "why": "Changing presentation should not change how tasks are stored.",
        "how": "The command handler depends on the Store interface. A memory adapter supplies a quick alternative to the file adapter. The CLI selects the store at startup.",
        "test": "Run java Tracker finish 11 followed by java Tracker list. Completed entries disappear from pending results but remain in the file."
      }
    ]
  }
]
