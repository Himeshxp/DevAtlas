export const volume5=[
  {
    "title": "Choosing service boundaries",
    "refs": [
      "arch",
      "spring"
    ],
    "body": "Start with the business decision that must remain correct. The best deployment unit may change as traffic grows, but the rule that a reservation can only be redeemed once remains the same.\n",
    "sections": [
      {
        "ids": [
          "clean-architecture",
          "hexagonal-architecture",
          "low-level-design",
          "architecture-decisions"
        ],
        "heading": "Which way does a dependency point?",
        "body": "In low-level design, identify state, allowed transitions and collaborators. A Reservation owns its expiry and redemption rules. A Redeem service loads the reservation, checks the caller and persists the transition. A database adapter checks the expected version so two workers cannot both redeem a stale copy.\nClean architecture directs source dependencies toward application policy. Hexagonal architecture calls the application interfaces ports and the integrations adapters. An HTTP controller and CLI can invoke the same incoming port. A file store and JDBC implementation can satisfy the same outgoing contract. Put a boundary where behavior or dependencies really vary. Mirroring every class with an interface adds navigation without automatically improving isolation.\n"
      },
      {
        "ids": [
          "modular-monoliths",
          "domain-driven-design",
          "service-boundaries"
        ],
        "heading": "A model has a boundary",
        "body": "A product in a catalog has images and descriptions. In fulfillment it has dimensions and storage locations. Domain-driven design gives each bounded context its own language instead of forcing every field into one universal Product. An aggregate groups state whose invariants must be maintained together. A value object such as Money carries its currency alongside its amount.\nIn a modular monolith, inventory and ordering can own separate packages, tables and public interfaces in one deployment. Prevent arbitrary writes into another module's tables. A shared process makes refactoring and local transactions simpler. Extract a service when independent release, scaling, ownership or failure isolation provides a measurable benefit.\n"
      },
      {
        "ids": [
          "microservices",
          "service-discovery",
          "api-gateways"
        ],
        "heading": "What crossing a process boundary costs",
        "body": "A local method either returns or throws in the current process. A remote request can time out after the server committed. Define deadlines, retries, ownership and idempotency before splitting a workflow. A chain of synchronous calls couples the availability and latency of every participant.\nService discovery maps a logical service name to changing healthy instances through mechanisms such as DNS or a registry. A gateway can terminate TLS, route traffic, enforce coarse policies and attach correlation IDs. Domain services must still authorize access to their own data. Avoid a gateway that contains every team's business decisions.\n"
      }
    ]
  },
  {
    "title": "Distribution, consistency and resilience",
    "refs": [
      "raft",
      "arch"
    ],
    "body": "One machine can serialize a decision in memory. A replicated system must decide which nodes can make progress when messages are lost, delayed or reordered.\n",
    "sections": [
      {
        "ids": [
          "load-balancing",
          "horizontal-scaling",
          "high-level-design",
          "capacity-planning"
        ],
        "heading": "Sketch one request before drawing replicas",
        "body": "High-level design establishes clients, request rates, data ownership, latency budgets and failure boundaries. A load balancer distributes traffic among healthy replicas. Round robin assumes broadly similar work. Least-connections can help when request durations differ, but connection counts can mislead with multiplexed traffic.\nHorizontal scaling adds workers. Shared session state must be externalized, replicated or deliberately routed. A hot database row can serialize all workers regardless of replica count. Estimate average in-flight work as arrival rate times mean time in the system under stable conditions. At an illustrative 100 requests per second and 0.2 seconds each, expect about 20 in flight on average. Bursts and tail behavior need separate headroom.\n"
      },
      {
        "ids": [
          "replication",
          "consistency-models",
          "cap-theorem",
          "pacelc"
        ],
        "heading": "What a successful write guarantees",
        "body": "Replication stores copies of the same data. With asynchronous followers a write can return before a replica sees it. A user may save a profile and immediately read an old value. Read your writes can be implemented by routing that user to the leader or waiting for a replica to reach a returned position. This is weaker than global linearizability.\nLinearizability makes operations appear at a single point between invocation and response, respecting real-time order. Eventual consistency permits divergence but expects convergence when updates stop and communication recovers. State the conflict-resolution rule rather than assuming timestamps always reflect real order.\nCAP asks what happens during a network partition. If isolated replicas must answer every request, they cannot always provide a single linearizable history for conflicting writes. A majority-based system can preserve safety by refusing operations on the minority. PACELC adds a separate question for healthy operation. Waiting for distant replicas can strengthen guarantees at the cost of latency.\n"
      },
      {
        "ids": [
          "partitioning",
          "consistent-hashing"
        ],
        "heading": "Divide ownership without losing a hot key",
        "body": "Sharding distributes different records. Range partitions make ordered scans convenient but a monotonically increasing key can concentrate writes. Hash partitioning spreads unrelated keys, while queries without the partition key may fan out. Choose a key that keeps frequent joins and transactions local.\nConsistent hashing places keys and ownership points on a ring. Assign each key to the next owner clockwise. Adding a node moves portions of the ring instead of remapping every key as a changed modulo would. Virtual nodes improve distribution. A single viral key is still a single hot key and may require replication, splitting or request coalescing.\n"
      },
      {
        "ids": [
          "consensus",
          "raft"
        ],
        "heading": "How a replicated log agrees",
        "body": "Raft divides time into terms. A follower that stops receiving heartbeats can start an election. Each server votes at most once per term and checks the candidate's log freshness. A majority elects a leader. In a five-node group, three votes are required. Two disjoint groups cannot both have majorities.\nThe leader appends a command and sends followers the preceding log index and term so they can check the shared prefix. Conflicting uncommitted suffixes can be repaired. A leader advances commit by majority replication of an entry from its current term, which also commits preceding entries. State machines apply committed entries in order.\nDuring isolation an old leader may still believe it leads. Linearizable reads require confirming authority or another valid protocol. A quorum prevents incompatible committed histories but does not prevent a client from submitting the same command twice after a timeout.\n"
      },
      {
        "ids": [
          "retries-and-timeouts",
          "circuit-breakers",
          "backpressure"
        ],
        "heading": "Bound the work a failure can create",
        "body": "Set an end-to-end deadline and pass the remaining budget downstream. Retry transient failures only when repeating the operation is safe. Three layers attempting each call three times can generate 27 attempts for one original request. Choose one retry owner, cap attempts and randomize delays.\nA closed circuit permits calls. Repeated failures open it and reject new work. A half-open state admits limited probes to assess recovery. Separate worker or connection budgets isolate dependencies. Backpressure tells producers to slow down through bounded queues, demand signals or explicit overload responses. A growing queue can hide overload while increasing waiting time.\n"
      }
    ]
  },
  {
    "title": "From a build to a healthy deployment",
    "refs": [
      "docker",
      "k8s",
      "nginx",
      "junit",
      "mvcTest",
      "tc"
    ],
    "body": "The release unit should be the same artifact that passed verification. Keep environment-specific settings separate and decide how to stop a rollout before a failure reaches every replica.\n",
    "sections": [
      {
        "ids": [
          "api-testing",
          "spring-boot-test",
          "mockmvc",
          "testcontainers",
          "performance-testing"
        ],
        "heading": "Choose the boundary that can fail",
        "body": "A plain JUnit test can establish a domain invariant. @WebMvcTest focuses on MVC components, while @SpringBootTest loads an application context. MockMvc sends a request through Spring MVC without opening a real port. It can verify request conversion, controller advice and status mappings. A random-port test additionally exercises a running server.\n```java\nclient.perform(get(\"/books/999\"))\n    .andExpect(status().isNotFound());\n```\nA PostgreSQL Testcontainers instance can exercise real migrations and SQL dialect behavior in an isolated environment. Supply its connection details before context initialization and control fixtures explicitly. A test transaction on the client thread does not automatically roll back work committed by a server thread.\nFor load tests define the arrival model, representative data, warm-up and success criteria. Compare throughput, p50, p95, p99, failures and saturation together. Closed-loop clients that wait for each response can reduce offered load during a slowdown, hiding the cost of queued requests.\n"
      },
      {
        "ids": [
          "linux",
          "docker",
          "ci-cd"
        ],
        "heading": "A process inside a container",
        "body": "Linux processes have user permissions, open file descriptors, signals and resource limits. A service can fail because its port is occupied, a directory is read-only or its memory limit is exceeded. Compare process memory with JVM heap usage before increasing heap settings. Check exit status and logs before restarting repeatedly.\nAn image packages read-only filesystem layers and process configuration. A container adds a writable layer and isolation. Store durable database data outside that layer. In Compose a service can reach another by its service name on their network. localhost inside the app container refers to that container.\nA CI pipeline verifies a clean checkout, runs unit and integration checks and builds a versioned artifact. Promote the same image digest through environments. Run compatible schema migrations before relying on new columns. A deployment rollback needs a schema the old version can still read.\n"
      },
      {
        "ids": [
          "container-orchestration",
          "kubernetes",
          "nginx",
          "cloud-fundamentals"
        ],
        "heading": "Route traffic only when ready",
        "body": "A Kubernetes Deployment reconciles a desired set of Pods. A Service gives them stable discovery. A startup probe allows slow initialization. Readiness controls traffic eligibility, and repeated liveness failures can restart a container. Making liveness depend on a shared database can restart healthy workers during the same outage.\nAn Nginx reverse proxy can terminate TLS and forward requests to upstream services. Align upstream timeouts with application deadlines and explicitly handle upgrades for WebSockets. Trust forwarded identity or address headers only from configured proxies.\nA cloud architecture separates network access, identity, compute and storage. Distribute replicas across failure zones when availability requires it. Managed databases still require capacity limits, access control, backups and verified restores. During termination stop accepting new work and drain in-flight requests within the grace period.\n"
      }
    ]
  },
  {
    "title": "Following a slow request",
    "refs": [
      "metrics",
      "traces",
      "boot"
    ],
    "body": "A user sees a slow checkout. A latency metric reveals when the slowdown began, a trace identifies the slow dependency and a structured log explains the error returned by that dependency.\n",
    "sections": [
      {
        "ids": [
          "actuator",
          "observability",
          "logging"
        ],
        "heading": "Collect signals with a question in mind",
        "body": "Spring Boot Actuator provides management endpoints such as health and metrics when configured. Expose only necessary endpoints and restrict access. A healthy process can still return incorrect results, so monitor business outcomes such as completed checkouts alongside CPU and memory.\nUse structured logs with service, version, operation, outcome, duration and a correlation identifier. Keep credentials and raw sensitive payloads out of events. Log an exception where the failure is handled with meaningful context. Logging it at every layer can turn one failure into many misleading alerts.\n"
      },
      {
        "ids": [
          "prometheus",
          "grafana"
        ],
        "heading": "Read a distribution instead of one average",
        "body": "Prometheus counters increase except for resets. Use rate over a suitable window for requests per second. Gauges can move both ways and suit queue depth. A classic histogram counts observations in cumulative buckets. Choose buckets around an actual service objective and retain the le label when aggregating buckets for histogram_quantile.\nA Grafana panel can compare request rate, error ratio and latency with deployment markers. Use route templates as labels. A separate time series for every user ID makes storage grow with user count. Put high-cardinality context in restricted logs or traces. Alert on sustained user impact and include a diagnostic link.\n"
      },
      {
        "ids": [
          "distributed-tracing",
          "opentelemetry",
          "production-debugging"
        ],
        "heading": "Where did the time go?",
        "body": "OpenTelemetry instrumentation creates spans for work such as an HTTP request or SQL call. Propagate trace context through headers and message metadata. A trace groups spans by trace ID. A collector can batch and export telemetry. Sampling reduces cost and may omit rare failures.\nIf the request lasts 900 ms and the database span lasts 40 ms, check whether connection acquisition occurred outside the DB span. Compare pool wait time and active connections. Parallel spans overlap, so summing them can exceed total duration. Follow the critical path, compare healthy and failing versions, mitigate impact and confirm recovery using the original symptom.\n"
      }
    ]
  }
]
