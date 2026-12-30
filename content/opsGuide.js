export const opsGuide={
  "retries-and-timeouts": {
    "body": "## Limiting how long a call can take\nA timeout bounds waiting for a particular operation. A slow dependency can otherwise keep callers waiting until they run out of available workers or connections. Limiting the wait lets the application recover resources, while a carefully chosen retry policy gives temporary failures a chance to clear without multiplying the work unnecessarily.\nA deadline bounds the overall attempt including retries. A timeout can occur after the remote side commits, so repeat a write only when its effect can be recognized or reconciled.\nRetry transient failures with a small attempt limit and randomized delays called jitter. A budget of 500 ms cannot accommodate three 200 ms attempts plus backoff. Several layers each making three attempts can multiply traffic during an outage.\n## Spend one deadline across multiple attempts\nA caller has 800 ms available for a quote. Reserve 100 ms for assembling the response. If the first request uses 300 ms and a randomized delay consumes 80 ms, the next attempt has at most 320 ms left.\nStarting another 700 ms timer would ignore the original caller's budget.\nUse a monotonic clock to calculate remaining time. Retry only failures that can plausibly recover, such as a brief loss of connectivity, and only when repeating the operation is safe.\nTreat a rejected input as terminal. Test the retry policy with a fake client that fails twice and a controlled clock. Assert the number of attempts and their individual timeouts.\nA sleep before the final attempt should never consume the entire remaining budget.",
    "refs": [
      [
        "Timeouts, retries, and backoff with jitter | AWS Builder Center",
        "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
      ],
      [
        "Guide to Resilience4j · Baeldung",
        "https://www.baeldung.com/resilience4j"
      ]
    ]
  },
  "circuit-breakers": {
    "body": "## Stopping calls to a failing dependency\nA circuit breaker observes recent call outcomes. When many calls to the same dependency are failing, repeatedly waiting for another failure can use up resources needed for healthy requests. The breaker temporarily stops most new attempts and later allows a limited number through to determine whether normal traffic can resume.\nIn the closed state calls proceed. If enough failures accumulate, the breaker opens and fails fast. After a delay a half-open state permits a few probes to test recovery.\nA timeout limits one slow call. A breaker limits repeated attempts across requests. Define a fallback that preserves meaning. Showing stock as unknown is safer than inventing availability when inventory cannot respond.\n=> Closed > Failure threshold > Open > Limited probes > Close if healthy\n## Observe when calls stop reaching a failing client\nA circuit breaker measures outcomes over a window and can refuse a new call immediately. With the resilience4j-circuitbreaker library, create a small count-based window so transitions are easy to see.\nUse io.github.resilience4j.circuitbreaker types.\n```java\nvar config = CircuitBreakerConfig.custom()\n    .slidingWindowSize(4).minimumNumberOfCalls(4)\n    .failureRateThreshold(50).build();\nvar breaker = CircuitBreaker.of(\"quotes\", config);\nfor (int i = 0; i < 4; i++) {\n    try {\n        if (i < 2) breaker.executeRunnable(() -> { throw new IllegalStateException(); });\n        else breaker.executeRunnable(() -> {});\n    } catch (IllegalStateException expected) { }\n}\nSystem.out.println(breaker.getState());\n```\nAfter two failures and two successes expect OPEN. The minimum count prevents an early decision after the first error. A new call during the open waiting period should fail with CallNotPermittedException without invoking the client.\nConfigure a recovery policy separately. This mechanism cannot interrupt an already blocked request.",
    "refs": [
      [
        "Guide to Resilience4j · Baeldung",
        "https://www.baeldung.com/resilience4j"
      ],
      [
        "Timeouts, retries, and backoff with jitter | AWS Builder Center",
        "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
      ]
    ]
  },
  "backpressure": {
    "body": "## Keeping production within downstream capacity\nBackpressure is feedback that slows or limits production when downstream processing cannot keep up. Without feedback, the difference between the arrival rate and the completion rate accumulates as waiting work. Communicating available capacity to the source gives it a chance to slow down before the backlog exhausts memory or makes requests too old to be useful.\nIf an order feed supplies 200 events per second to a worker handling 150, the waiting set grows by 50 per second.\nA queue with 500 free slots buys roughly ten seconds at that rate. Once full, the producer must wait, reject work or follow an explicit loss policy. Adding an unbounded queue only postpones the capacity decision.\n## Give a producer a bounded handoff\nBackpressure communicates that the next stage cannot accept unlimited work. A bounded queue gives a synchronous Java application a place to enforce this. Enter these lines in JShell.\n```java\nvar work = new java.util.concurrent.ArrayBlockingQueue<String>(2);\nSystem.out.println(work.offer(\"A\"));\nSystem.out.println(work.offer(\"B\"));\nSystem.out.println(work.offer(\"C\"));\nSystem.out.println(work.poll());\nSystem.out.println(work.offer(\"C\"));\n```\nThe first two offers succeed. The third returns false without storing C. Polling returns A and creates space, so the next offer succeeds. If a web service returns 202 before checking the result, it may acknowledge work it dropped.\nDefine an overload response or a bounded wait. In a reactive pipeline the equivalent design question is how much demand a subscriber signals upstream.\n## What should the caller observe?\n|Policy|Effect on producer|Suitable work|\n|Wait with a deadline|Slower submission|Internal pipeline with a bounded wait|\n|Reject explicitly|Caller must retry or reduce rate|Interactive work that is already overloaded|\n|Keep only the latest|Intermediate samples disappear|A display of current sensor readings|\nDropping intermediate updates can be safe for a live chart. Applying it to an order queue would lose purchases. Keep accepted orders durable and signal overload before accepting more work.",
    "refs": [
      [
        "Simple Ways to Create a Flux or Mono and Subscribe to It :: Reactor Core Reference Guide",
        "https://projectreactor.io/docs/core/release/reference/coreFeatures/simple-ways-to-create-a-flux-or-mono-and-subscribe-to-it.html"
      ],
      [
        "Java concurrency API",
        "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html"
      ]
    ]
  },
  "api-testing": {
    "body": "## Checking the contract clients rely on\nAn API test sends a request and checks the externally observable response and effects. It checks the promises a client depends on, regardless of how the service implements them internally. Start with a known state, perform one operation and check both the immediate reply and what a later request can observe about the change.\nA successful order creation should provide an identifier, correct response headers and a record the authorized caller can retrieve.\nTest a valid request, a malformed request, a missing resource and a call by the wrong customer. Verify rejected writes leave no record. Replaying the same operation key can reveal duplicate creation that a status-only assertion misses.\n## Verify an observable state change\nAssume a fresh catalog API accepts a title at `POST /books` and remembers the request key. Send `{\"title\":\"Atlas\"}` as JSON and the header `Idempotency-Key: contract-1`. Expect status 201, an assigned numeric ID and the same title.\nThen retrieve /books/{id} using the actual returned ID.\nRepeat the POST with the same header and title. Verify the ID did not change and count matching entries in GET /books on a fresh server. A single successful status cannot detect duplicate records.\nFinally reuse the key with a different title. Expect 409 and confirm the first book is still unchanged. These checks describe a contract independent of the implementation's internal maps or eventual database tables.\n## Covering the negative paths\n|Input|Expected observation|\n|Missing title|Validation error and no stored book|\n|Unknown numeric ID|404 with the agreed error format|\n|Reused key with a different title|409 and no change to the first book|\nRun these checks with isolated data. A previously used key can turn a creation test into a replay test without changing the request code. Confirm the original stored value as well as the response.",
    "refs": [
      [
        "Integration Testing in Spring · Baeldung",
        "https://www.baeldung.com/integration-testing-in-spring"
      ],
      [
        "HTTP semantics",
        "https://www.rfc-editor.org/rfc/rfc9110.html"
      ]
    ]
  },
  "spring-boot-test": {
    "body": "## Choosing how much Spring to start\nSpring Boot testing support can start a complete application context or only selected components. The amount of application infrastructure involved in a test determines what kinds of mistakes it can reveal and how long it takes to run. Choose the smallest setup that still includes the connection between components you need to verify.\nA slice test such as `@WebMvcTest` isolates web behavior. `@SpringBootTest` loads application configuration to exercise wiring across layers.\nThe default mock web environment does not open a listening port. Choose RANDOM_PORT to include a real HTTP server. A request handled by a server thread can commit outside a transaction started by the test thread, so provide explicit data cleanup.\n## Select a test that starts the correct infrastructure\nA test class under the application package can find the Boot configuration automatically. The following uses JUnit Jupiter and Boot 3's test starter to start an actual embedded server on an available port.\n```java\n@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)\nclass BooksHttpTest {\n    @Autowired TestRestTemplate client;\n\n    @Test void missingBook() {\n        var response = client.getForEntity(\"/books/999999\", String.class);\n        assertEquals(404, response.getStatusCode().value());\n    }\n}\n```\nUse org.springframework.boot.test.web.client.TestRestTemplate and the static JUnit assertion. Run it against a catalog with no record at that ID. The client resolves the relative URL against the test server.\nIf the read requires authentication, an unexpected 401 can indicate the request never reached the lookup. For a simple Java calculation use a plain test instead of starting this context.",
    "refs": [
      [
        "Testing in Spring Boot · Baeldung",
        "https://www.baeldung.com/spring-boot-testing"
      ],
      [
        "Testing Spring Boot Applications",
        "https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html"
      ]
    ]
  },
  "mockmvc": {
    "body": "## Testing MVC without a network listener\nMockMvc exercises Spring MVC request handling with mock servlet objects. It lets you observe how a web request reaches application code without starting a separate server. This makes it practical to check that valid requests reach the right method and that malformed input produces the response a client expects.\nIt checks routing, argument conversion, validation and response serialization inside the test process.\nUse a real HTTP test when server configuration or socket behavior is the risk.\nFor an endpoint accepting a numeric ID, a malformed ID should fail conversion before the service runs. A valid unknown ID reaches the lookup and should produce a missing-resource response.\nThose two failures reveal different defects.\n## Test the difference between malformed and missing IDs\nAssume a Boot 3 MVC controller maps GET /books/{id} to a long argument and returns 404 for unknown IDs. In a `@SpringBootTest` class with `@AutoConfigureMockMvc`, inject a MockMvc field called `client`. Use JUnit Jupiter's Test annotation and static imports for `MockMvcRequestBuilders.get` and `MockMvcResultMatchers.status`.\n```java\n@Test void distinguishBadIds() throws Exception {\n    client.perform(get(\"/books/abc\"))\n        .andExpect(status().isBadRequest());\n    client.perform(get(\"/books/999999\"))\n        .andExpect(status().isNotFound());\n}\n```\nThe first request fails while converting abc to long. The second reaches the service with a valid number and finds nothing. If the two outcomes unexpectedly become 500, inspect broad exception handlers before changing the repository.\nMockMvc checks dispatch behavior without occupying a TCP port.\n## Diagnosing an unexpected status\nA 401 or 403 can come from a security filter before the controller is selected. A 400 may come from type conversion or validation. A 404 can indicate either an absent handler or a successful lookup that found nothing. Inspect the selected handler and resolved exception in the MVC test result before choosing which layer to fix.",
    "refs": [
      [
        "MockMvc",
        "https://docs.spring.io/spring-framework/reference/testing/mockmvc.html"
      ],
      [
        "Integration Testing in Spring · Baeldung",
        "https://www.baeldung.com/integration-testing-in-spring"
      ]
    ]
  },
  "testcontainers": {
    "body": "## Running tests with disposable dependencies\nTestcontainers is a Java library for starting real dependencies in temporary containers. A test may depend on behavior that is difficult to reproduce with a simplified replacement. Starting the actual service in a controlled environment lets you exercise that behavior repeatedly with known data and a specific version of the dependency.\nA repository test can use PostgreSQL instead of an in-memory substitute and expose differences in SQL syntax, types and constraints.\nSelect a compatible image version, wait for readiness and give the application the container's mapped address. Startup order matters because a connection pool can initialize while the database is unavailable.\nReused containers still require data isolation between tests.\n## Connect a repository test to a disposable PostgreSQL database\nA containerized database lets a test use real PostgreSQL features such as ON CONFLICT. For Boot 3.5 use its managed Testcontainers 1.x dependencies for postgresql and junit-jupiter, spring-boot-testcontainers and the PostgreSQL JDBC driver.\nA running Docker-compatible engine is required.\n```java\n@Testcontainers\n@SpringBootTest\nclass DatabaseTest {\n    @Container\n    @ServiceConnection\n    static PostgreSQLContainer<?> db =\n        new PostgreSQLContainer<>(\"postgres:16-alpine\");\n\n    @Autowired JdbcTemplate jdbc;\n\n    @Test void checkDatabase() {\n        assertEquals(\"PostgreSQL\", jdbc.queryForObject(\n            \"select split_part(version(), ' ', 1)\", String.class));\n    }\n}\n```\nThe JUnit extension manages the container and @ServiceConnection supplies connection settings to Boot. The assertion checks the connected database family before more important repository tests.\nA static container is shared across test methods. Reset records deliberately or isolate them by ID. A container startup failure is separate from an SQL assertion failure.",
    "refs": [
      [
        "Testcontainers",
        "https://java.testcontainers.org/"
      ],
      [
        "Spring Boot testing",
        "https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html"
      ]
    ]
  },
  "performance-testing": {
    "body": "## Measuring behavior under a specified load\nA performance test measures an operation under a defined mix of inputs, concurrency and duration. Some problems only become visible when many operations compete for the same resources. Running a controlled workload lets you see how response times, completion rates and failures change as demand rises, so you can identify the point where the service stops meeting its goals.\nA load test checks expected traffic. A stress test increases demand to find the point where delay or failure grows rapidly.\nReport request rate, latency percentiles and errors together. Five users waiting for replies generate less traffic when the server slows. A fixed arrival rate exposes a different overload pattern.\nInclude warm-up and realistic data sizes in a repeatable comparison.\n## Set a pass condition before generating traffic\nA performance test should answer a specific question. For a local example, can the empty catalog respond to five virtual users for 20 seconds while keeping the 95th percentile below 250 ms?\nThis threshold is an example target. It is not a claim about the system.\nAssume a local catalog returns a JSON list for GET /books on port 8091. The load generator here is k6. Save this JavaScript as catalog.js and run **k6 run catalog.js**.\n```\nimport http from 'k6/http';\nexport const options = {\n  vus: 5, duration: '20s',\n  thresholds: { http_req_duration: ['p(95)<250'], http_req_failed: ['rate<0.01'] }\n};\nexport default function () {\n  http.get('http://127.0.0.1:8091/books');\n}\n```\nCheck both thresholds and request volume. Repeat with populated data. Keep the test local. Fixed virtual users wait for responses, so a slower server automatically reduces offered traffic.\nUse an arrival-rate model to study a fixed incoming rate.",
    "refs": [
      [
        "Thresholds | Grafana k6 documentation",
        "https://grafana.com/docs/k6/latest/using-k6/thresholds/"
      ],
      [
        "Prometheus metrics",
        "https://prometheus.io/docs/concepts/metric_types/"
      ]
    ]
  },
  "linux": {
    "body": "## Inspecting a running Java process\nLinux is an operating system kernel commonly used to host Java applications. The operating system controls resources that a Java process needs even when the application code never refers to them directly. Knowing how to inspect a running process helps you distinguish an application failure from a limit imposed by its environment.\nThe operating system assigns a process ID, schedules threads and enforces access to files and network ports.\nA service can fail before any Java request handler runs.\nFind the intended process and check its user, working directory and resource limits. A permission failure under a service account may be invisible in an interactive shell.\nCompare CPU use over time with memory and disk activity before blaming the JVM.\n## Find the process behind a service\nA process is a running instance of a program. Its working directory, environment and OS identity may differ from those of your interactive terminal. On a Linux machine running your own Java application, use these read-only commands.\n```\nps -C java -o pid,user,etime,rss,comm\nss -ltn\n```\nThe first command shows the process ID, user, elapsed time and resident memory in KiB. The second lists TCP listeners numerically. If the application reports a successful start but a local connection fails, check whether the expected port appears and which address it binds to.\nA listener on 127.0.0.1 is local to that network namespace. An RSS number includes more than live Java objects. Compare it with heap measurements before increasing JVM limits.",
    "refs": [
      [
        "ps(1) - Linux manual page",
        "https://man7.org/linux/man-pages/man1/ps.1.html"
      ],
      [
        "Docker Compose",
        "https://docs.docker.com/compose/"
      ]
    ]
  },
  "docker": {
    "body": "## Images, containers and persistent data\nDocker runs processes in containers built from images. A container gives a process a consistent view of the files and tools it needs while using the host operating system's kernel. Packaging those requirements in an image makes it easier to recreate a known environment for testing and to run the same build elsewhere.\nAn image packages files and startup configuration. A container adds a writable layer and runtime settings. Replacing the container discards changes made only in that layer.\nPublish the intended port and keep database data in a volume. From inside a container, localhost identifies its own network namespace. Use a service name to reach another Compose service.\nA running process may still be initializing.\n## Package a Java API without copying your entire workspace\nA Dockerfile describes the image. A container is a running instance. After packaging a Boot application with **mvn package**, copy its executable JAR to a fresh directory under the name app.jar.\nPut this Dockerfile beside it.\n```\nFROM eclipse-temurin:21-jre\nWORKDIR /app\nCOPY app.jar app.jar\nUSER 10001\nENTRYPOINT [\"java\",\"-jar\",\"app.jar\"]\n```\nBuild with **docker build -t atlas-api:local .**. For a service listening on container port 8080, run **docker run --rm -p 127.0.0.1:8090:8080 atlas-api:local**. Request the service on host port 8090.\nThe application must accept connections on the container interface. The repository catalog normally binds to loopback on 8091, so for that example supply --server.address=0.0.0.0 --server.port=8080 after the image name.\nKeep the host binding local.\n## Keeping data when a container changes\n=> Container writes file > Mounted volume holds bytes > Container replaced > New process mounts same volume\nFor a local database, inspect the mount target and the actual database data directory. Mounting the wrong folder can appear to work until the first replacement. Persistence through a replacement also leaves accidental deletion possible. Verify backup recovery independently.",
    "refs": [
      [
        "Docker Compose",
        "https://docs.docker.com/compose/"
      ],
      [
        "Spring Boot Tutorial - Bootstrap a Simple App · Baeldung",
        "https://www.baeldung.com/spring-boot-start"
      ]
    ]
  },
  "ci-cd": {
    "body": "## From a reviewed change to a release\nContinuous integration (CI) checks changes together in a repeatable build. Automating these checks gives a team early evidence that separately developed changes still work together. The results also guide the next release decision by showing which version passed the checks and whether the same artifact can move safely into another environment.\nContinuous delivery keeps a tested version ready for release. Continuous deployment also promotes qualifying changes automatically.\nBuild an artifact once and identify it by version or digest. Promote that artifact through checks so the deployed bytes match the tested ones. A rollback also needs a database schema the previous version can read.\n=> Commit > Build > Test > Package > Release decision\n## Build a release gate from repeatable commands\nContinuous integration turns the checks you trust locally into a repeatable decision for every change. In a Maven application, **mvn -B verify** runs through the verification phase.\nThe -B switch makes the command noninteractive. A failing check should produce a nonzero exit status that stops the job.\nSuppose a store adds an integration test that submits the same order twice. If that test detects a duplicate charge, the verification job should fail and keep the report. The package produced earlier in the build must stay out of the release channel. An automatic deployment is a separate decision. If a release fails, redeploy the last verified artifact instead of recompiling an older branch with potentially different dependencies.",
    "refs": [
      [
        "Building and testing Java with Maven - GitHub Docs",
        "https://docs.github.com/en/actions/tutorials/build-and-test-code/java-with-maven"
      ],
      [
        "Maven lifecycle",
        "https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html"
      ]
    ]
  },
  "container-orchestration": {
    "body": "## Keeping the desired workload running\nContainer orchestration coordinates workloads across machines. Once several copies of an application run on different machines, keeping the right number available by hand becomes difficult. An orchestrator tracks what is running and takes corrective action when a process fails, a machine disappears or the requested capacity changes.\nA controller compares the desired state, such as three ready catalog replicas, with observed state and requests changes to reduce the difference.\nIf a machine disappears, replacing its processes can restore capacity but cannot recover data stored only on that machine. Design startup checks, termination handling and persistent storage alongside replica counts.\n## Watch a controller reconcile desired state\nSuppose a Deployment declares three copies of an API. A worker node disappears. The controller sees fewer available copies and tries to schedule replacements. This takes time.\nA new process may run before it has initialized its connection pool, so routing must follow readiness as well as process state.\nOn a local practice cluster, compare **kubectl get deployments**, **kubectl get pods** and **kubectl get events**. Three desired replicas and two available replicas can mean a pending image pull, insufficient resources or failing probes.\nInspect the affected Pod with **kubectl describe pod NAME**. Increasing the requested count cannot fix an invalid image name. Stateful data must outlive replacement independently of the Pod.\n## An update with three replicas\nSuppose three instances each sustain 40 requests per second and normal demand is 90. Removing one before starting a replacement leaves capacity for only 80. Start a replacement, wait for readiness and drain the old instance before removing it. This needs enough spare resources to host an extra instance during the transition.",
    "refs": [
      [
        "Kubernetes Pod lifecycle",
        "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/"
      ],
      [
        "Service | Kubernetes",
        "https://kubernetes.io/docs/concepts/services-networking/service/"
      ]
    ]
  },
  "kubernetes": {
    "body": "## How a request reaches a Pod\nKubernetes schedules containers in units called Pods. Applications often need to keep serving requests while individual processes are being replaced. Kubernetes lets you describe the desired workload and how other services should reach it, then continually adjusts the running resources to bring them closer to that description.\nA Deployment manages revisions and replica counts for a workload. A Service provides a stable network destination for selected Pods even when their addresses change.\nLabels connect a Service selector to its Pods. Readiness determines whether an instance should receive normal traffic. Liveness indicates when restarting a container may help.\nA shared dependency outage is a poor reason to restart every replica.\n=> Client > Service > Ready endpoint > Pod > Application port\n## Separate readiness from liveness on Spring Boot\nWith the Actuator dependency installed, enable **management.endpoint.health.probes.enabled=true**. Verify that the application exposes readiness and liveness health groups on its normal server port.\nThen add this fragment inside the container specification of a local Deployment.\n```\nreadinessProbe:\n  httpGet: {path: /actuator/health/readiness, port: 8080}\n  periodSeconds: 5\nlivenessProbe:\n  httpGet: {path: /actuator/health/liveness, port: 8080}\n  periodSeconds: 10\n  failureThreshold: 3\n```\nWhen readiness fails, the Pod should stop receiving ordinary Service traffic. Repeated liveness failures can restart it. If initialization is slow, give startup a separate probe budget.\nA bad port, security redirect or missing endpoint can make a healthy process appear broken. Verify the actual status code from the same network boundary as the probe.",
    "refs": [
      [
        "Kubernetes Pod lifecycle",
        "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/"
      ],
      [
        "Spring Boot Actuator · Baeldung",
        "https://www.baeldung.com/spring-boot-actuators"
      ]
    ]
  },
  "nginx": {
    "body": "## Forwarding HTTP to a Java service\nNginx can act as a reverse proxy, accepting public requests and forwarding them to an upstream application. This gives clients one stable address even when the application runs on several ports or machines. The proxy can select a destination for each request, which makes it important to understand exactly which path and headers the application receives.\nA location rule matches a request path and `proxy_pass` chooses the destination.\nA path suffix on the upstream URL can change which prefix reaches Spring MVC. Compare the exact path at both ends. A 502 can indicate an invalid upstream response or connection failure.\nA 504 points to a wait that exceeded a gateway timeout.\n## Diagnose a reverse-proxy failure\nRun the local catalog on port 8091. In an Nginx instance on the same host, add this location inside a development server block listening on a different local port.\n```\nlocation /catalog/ {\n    proxy_pass http://127.0.0.1:8091/;\n    proxy_connect_timeout 2s;\n    proxy_read_timeout 5s;\n}\n```\nCheck the configuration with **nginx -t** before loading it. Compare a direct GET /books on the catalog with GET /catalog/books on the proxy. Both should return the same collection.\nIf the proxy receives 404 from the application, inspect path rewriting. If it reports a connection error, inspect the listener. The read timeout concerns gaps between upstream reads.\nIt is not a total end-to-end deadline.\n## Checking a path rewrite\nFor a prefix location `/api/` and request `/api/orders/7`, `proxy_pass http://orders;` normally preserves the path. With `proxy_pass http://orders/;`, the URI component replaces the matching prefix and the upstream receives `/orders/7`. This example assumes a simple prefix location with no additional rewrite rules. Match the result to the controller's actual mapping.",
    "refs": [
      [
        "Nginx proxy module",
        "https://nginx.org/en/docs/http/ngx_http_proxy_module.html"
      ],
      [
        "HTTP semantics",
        "https://www.rfc-editor.org/rfc/rfc9110.html"
      ]
    ]
  },
  "cloud-fundamentals": {
    "body": "## Choosing a failure boundary\nCloud platforms provide compute, networking and storage as configurable resources. Renting resources on demand allows a team to adjust capacity without buying and maintaining every machine itself. Using those resources well requires deciding where data lives, which failures the service must survive and which operational tasks still belong to the application team.\nA region covers a geographic area. Availability zones separate some infrastructure failures inside a region.\nA managed service still requires choices about access, backups and recovery.\nFor an order database, define how much committed data loss is tolerable and how long recovery may take. These are the recovery point and recovery time objectives. Compare designs by testing restoration as well as estimating steady-state usage.\n## Choose what must survive a zone failure\nConsider a private API running on two virtual machines with uploads stored on the first machine. A load balancer can send requests to the second machine after a failure, but it cannot recover those uploads.\nMove durable objects into storage with the required redundancy and keep an ownership record in the database.\nTwo measurements constrain the design. A recovery time objective describes how long restoration may take. A recovery point objective describes how much recent data loss is acceptable.\nWith only nightly backups, a one-hour recovery point cannot be guaranteed. Ask which dependencies share a zone, which identity can restore backups and how to verify restored data.\nA diagram containing two application servers answers none of those questions.",
    "refs": [
      [
        "Cloud design patterns",
        "https://learn.microsoft.com/en-us/azure/architecture/patterns/"
      ],
      [
        "Horizontal Pod Autoscaling | Kubernetes",
        "https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/"
      ]
    ]
  }
}
