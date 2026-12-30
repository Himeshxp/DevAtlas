export const caseGuide={
  "actuator": {
    "body": "## Inspecting a running Spring Boot service\nSpring Boot Actuator exposes operational information such as health and measurements through management endpoints. These signals help operators distinguish a process that has merely started from one that can actually serve useful requests. An application can report a small set of facts to automated checks while reserving more detailed diagnostic information for authorized operators.\nA health check can report whether the application is able to handle requests without exposing its business API.\nEnabling an endpoint, exposing it over HTTP and authorizing access are separate decisions. Restrict operational details to trusted callers. Distinguish a process that needs restarting from one that should temporarily receive no traffic.\n## Expose only the health information you need\nAdd spring-boot-starter-actuator to an existing Boot 3 web app. In application.properties set **management.endpoints.web.exposure.include=health** and **management.endpoint.health.show-details=never**.\nRestart and request GET /actuator/health on the application's port. A healthy application should report UP without revealing database connection details.\nFor a custom check, implement HealthIndicator and register the implementation as a bean. Return Health.up().build() when a required local resource is available and Health.down().build() when unavailable.\nDecide whether failure should remove this instance from traffic or merely report degraded operation. Do not treat a shared outage as evidence that every process should restart.\nCheck authorization in addition to the exposure list before adding any sensitive management endpoint.\n## Reading a health response\nA response like `{\"status\":\"UP\"}` tells the caller the aggregate health status at the time of that check. It does not establish that every checkout is succeeding. Track business failures and latency separately. For readiness, select only conditions that determine whether routing a request to this particular instance is useful.",
    "refs": [
      [
        "Spring Boot Actuator · Baeldung",
        "https://www.baeldung.com/spring-boot-actuators"
      ],
      [
        "Boot auto-configuration",
        "https://docs.spring.io/spring-boot/reference/using/auto-configuration.html"
      ]
    ]
  },
  "observability": {
    "body": "## Investigating behavior from emitted evidence\nObservability describes how well engineers can understand a running system from the information it emits. A service may appear healthy overall while one operation is failing for a small group of users. Connecting measurements of the wider system with evidence from individual requests helps you isolate where the behavior changed and test an explanation for it.\nMetrics summarize many operations. Logs record individual events.\nTraces connect related operations across a request.\nStart with a user-visible symptom such as slow order confirmation. Locate the affected period in a latency graph, inspect a slow trace and correlate relevant logs by an opaque request ID.\nAvoid customer identifiers as metric labels.\n## Turn “checkout is slow” into a measurable question\nRecord checkout duration from the incoming request to the response. Count every attempt and record its outcome. Keep responses rejected by input validation separate from unexpected failures.\nIf 40 of 2,000 valid requests failed, the observed error ratio is 2 percent. That value alone says nothing about whether the other 1,960 were fast.\nBreak the measurements down by route and application version, then pick one slow trace and one typical trace from the same time period. If only the new version spends time waiting for a connection, compare pool usage and recent changes to transaction boundaries.\nConfirm a fix by checking both failure ratio and latency under comparable demand. A reduction in latency caused by rejecting more work is not recovery.",
    "refs": [
      [
        "Prometheus metrics",
        "https://prometheus.io/docs/concepts/metric_types/"
      ],
      [
        "OpenTelemetry traces",
        "https://opentelemetry.io/docs/concepts/signals/traces/"
      ]
    ]
  },
  "logging": {
    "body": "## Recording an event that can be investigated\nApplication logging records events with enough context to explain what happened. A useful log tells a later reader which action took place and whether it succeeded, even when the original request has finished. Choosing consistent fields makes it possible to follow one operation across several components without manually searching unrelated messages.\nA structured entry might contain a timestamp, severity, operation name, outcome and correlation ID.\nConsistent field names allow filtering across services.\nRecord a failure at the boundary that can explain its impact. Repeating the same stack trace in every layer adds noise. Exclude credentials, tokens and customer payloads.\nParameterized logging can avoid formatting disabled messages.\n## Make one event useful during an incident\nA useful log entry tells you which operation ran, how it ended and where to look next. In a Spring Boot 3 service using SLF4J 2, create a logger with LoggerFactory.getLogger for that class.\nRecord the outcome at the point where the service knows how to interpret it.\n```java\nlog.atWarn()\n   .addKeyValue(\"operation\", \"reserve\")\n   .addKeyValue(\"sku\", sku)\n   .addKeyValue(\"requested\", quantity)\n   .addKeyValue(\"outcome\", \"insufficient_stock\")\n   .log(\"Reservation declined\");\n```\nChoose a backend layout that emits those key-value pairs. Submit a request exceeding available stock and inspect the actual output. If the message appears without the fields, check the logging configuration.\nDo not log the entire request object, credentials or private customer data. An ordinary customer rejection may deserve INFO if it requires no intervention.\n## Following one failed order\nA useful entry can be as small as `operation=reserve outcome=timeout elapsed_ms=800 trace_id=x71`. Search the same trace ID in the inventory service. A matching completion there suggests the response may have been lost. Before retrying, inspect the stored reservation using its operation key. Absence of a log entry alone cannot prove the operation never ran.",
    "refs": [
      [
        "Logging in Spring Boot · Baeldung",
        "https://www.baeldung.com/spring-boot-logging"
      ],
      [
        "OpenTelemetry traces",
        "https://opentelemetry.io/docs/concepts/signals/traces/"
      ]
    ]
  },
  "prometheus": {
    "body": "## Turning measurements into time series\nPrometheus collects numeric samples over time. Recording how a measurement changes lets you see patterns that a single reading would miss. Prometheus can retrieve measurements at regular intervals and answer questions about rates, trends and differences between groups of application instances. The same measurements can also drive alerts when a threshold is crossed.\nA metric name and label values identify a series. A counter accumulates events until reset, a gauge can rise or fall and a histogram counts observations in ranges.\nUse a rate over a time interval to compare counters across restarts. Label requests by route pattern instead of raw order IDs. Each distinct label combination creates another series, which can make storage and querying expensive.\n## Calculate failure rate from a counter\nAssume every HTTP response increments a counter named requests_total with route and status labels. Two instances handled 600 and 400 requests in five minutes. They recorded 12 and 18 server errors.\nThe combined failure ratio is 30 divided by 1,000, or 3 percent. Averaging the two instance percentages would give a different answer.\n```\nsum(rate(requests_total{status=~\"5..\"}[5m]))\n/\nsum(rate(requests_total[5m]))\n```\nApply rate to each series before aggregation so individual counter resets can be handled. The result is a fraction. Format it as a percentage exactly once in the dashboard.\nA missing error series and a measured zero are distinct. Check whether the target was scraped and whether the metric has been initialized before interpreting a blank panel.\n## Keeping numerator and denominator aligned\nFor an order endpoint, apply the same route and deployment filters to the error count and total count. If the denominator is zero, the error fraction has no mathematical value. Display a no-traffic state instead of reporting perfect availability. Use enough traffic and time to distinguish a single failure from a persistent regression.",
    "refs": [
      [
        "Prometheus metrics",
        "https://prometheus.io/docs/concepts/metric_types/"
      ],
      [
        "Dashboards | Grafana documentation",
        "https://grafana.com/docs/grafana/latest/dashboards/"
      ]
    ]
  },
  "grafana": {
    "body": "## Building a dashboard around a question\nGrafana queries data sources and displays results in panels. A useful dashboard makes related measurements easy to compare over the same period. By choosing a time range and narrowing the displayed data to a particular service or release, you can investigate whether several changes occurred together.\nA dashboard can put traffic, failure fraction and latency on the same time axis so a change in demand is visible alongside its effect on users.\nLabel units and time windows explicitly. A rising total error count can simply reflect higher traffic. Show the fraction of requests that failed and the absolute request rate.\nDistinguish a missing series from a measured zero.\n## Build a panel that reveals a regression\nConnect a Prometheus data source and start in Explore. Query **sum by (version) (rate(requests_total[5m]))** assuming that your application emits a version label. Confirm the results contain one line per active version before saving a dashboard panel.\nGive it a requests-per-second unit.\nAdd a second panel for a failure fraction grouped by the same version. Divide the per-version server error rate by the per-version request rate. Keep their time ranges aligned.\nDuring a small rollout the new version might serve only 5 percent of traffic. A large regression can be nearly invisible in the global average. Compare request volumes before interpreting a dramatic change from a version that handled only two requests.\n## Separating missing data from a healthy service\nIf an error panel falls to zero while the traffic panel also disappears, check whether the target is still being scraped. Inspect the raw series and label filters over the affected time range. A renamed route label can make a panel empty even when requests continue to fail. Avoid replacing every missing value with zero.",
    "refs": [
      [
        "Dashboards | Grafana documentation",
        "https://grafana.com/docs/grafana/latest/dashboards/"
      ],
      [
        "Prometheus metrics",
        "https://prometheus.io/docs/concepts/metric_types/"
      ]
    ]
  },
  "distributed-tracing": {
    "body": "## Following a request across services\nDistributed tracing records related work as spans. A single request can spend time in several processes, each of which sees only part of the work. Passing a shared identifier along with the request lets you reconstruct the sequence of calls and see which delay actually held up the response.\nA span describes one operation with a start, duration and context. Related spans share a trace identifier so a checkout call can be followed from the gateway to inventory and payment.\nPropagate context across HTTP and message boundaries. Parent duration includes time waiting for child calls. Parallel child spans overlap, so adding every duration overstates end-to-end delay.\nFind the work that actually determines completion time.\n## Find the slowest dependency without double-counting\nSuppose checkout takes 500 ms. A pricing call runs from 50 to 350 ms and inventory runs from 100 to 400 ms. Both requests start before the other finishes.\nEach lasts 300 ms. Adding both durations gives 600 ms because they overlap. The interval occupied by at least one is only 350 ms.\nDraw the dependencies. If checkout cannot continue until both calls complete, reducing pricing to 100 ms still leaves inventory finishing at 400 ms. Look for work before the first child, after the last child and on the path that actually delays the response.\nA gap may mean local computation, waiting or missing instrumentation. Use logs or profiling to distinguish them.",
    "refs": [
      [
        "OpenTelemetry traces",
        "https://opentelemetry.io/docs/concepts/signals/traces/"
      ],
      [
        "Timeouts, retries, and backoff with jitter | AWS Builder Center",
        "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
      ]
    ]
  },
  "opentelemetry": {
    "body": "## How telemetry leaves an application\nOpenTelemetry provides common APIs, software libraries and conventions for generating traces, metrics and logs. A common way of describing and transporting these signals lets libraries written by different teams contribute to the same investigation. Applications record what happened with consistent context, and the collection system decides where to send those observations for analysis.\nInstrumentation captures work. An exporter sends the resulting data to a collector or analysis system.\nA collector can batch, filter and route data. Use consistent service names and remove sensitive attributes before export. Sampling limits volume but can hide rare failures.\nConfirm whether a missing trace was never produced, dropped in transit or excluded by sampling.\n=> Instrumentation > SDK processing > Exporter > Collector > Analysis system\n## Create one useful span around a business operation\nA tracer creates spans. A scope makes a span current for nested instrumentation. In a Java application with an OpenTelemetry SDK or agent already configured, obtain a Tracer and wrap the reservation operation as follows.\n```java\nvar span = tracer.spanBuilder(\"inventory.reserve\").startSpan();\ntry (var scope = span.makeCurrent()) {\n    span.setAttribute(\"inventory.quantity\", quantity);\n    return inventory.reserve(quantity);\n} catch (RuntimeException ex) {\n    span.recordException(ex);\n    span.setStatus(io.opentelemetry.api.trace.StatusCode.ERROR);\n    throw ex;\n} finally {\n    span.end();\n}\n```\nSend a request that reaches the method. Expect the business span under the incoming request when context is propagated. Closing the scope restores the previous current span.\nEnding the span tells the SDK the operation finished. If the trace is missing, check sampling and exporter configuration before adding more spans. Keep the span name stable across customer IDs.",
    "refs": [
      [
        "OpenTelemetry traces",
        "https://opentelemetry.io/docs/concepts/signals/traces/"
      ],
      [
        "Spring Boot Actuator · Baeldung",
        "https://www.baeldung.com/spring-boot-actuators"
      ]
    ]
  },
  "production-debugging": {
    "body": "## Narrowing a live incident\nProduction debugging uses evidence from a running system to locate a failure while limiting additional disruption. A live problem can change as traffic shifts or machines recover, so the evidence that explains it may disappear quickly. Narrowing the affected requests and comparing them with successful ones helps you choose a safe way to restore service and verify the cause.\nFirst establish which customers, operations and time periods are affected.\nPreserve a timeline before changing the system.\nSeparate mitigation from diagnosis. Reducing incoming work may restore service while a blocked pool remains unexplained. Compare a failing instance with a healthy one and test one hypothesis at a time.\nValidate recovery with user-facing success and latency metrics.\n## Separate slow SQL from slow acquisition\nA service has ten database connections. Requests take 1,200 ms, but the SQL statements visible in the database average 20 ms. Record timestamps immediately before obtaining a connection, after acquisition and after returning it.\nIf a request waits 1,100 ms before executing anything, rewriting that query cannot recover most of the lost time.\nInspect requests holding connections the longest. A transaction that opens a connection and then waits for a payment provider can starve unrelated reads. Relocate the remote call only after defining how to preserve the business invariant if the remote step succeeds and the local write fails.\nCompare pool wait, transaction duration and request error rates before and after the change.\n## Checking the recovery\nAfter narrowing a slow request to connection acquisition, compare pending borrowers, active connections and transaction durations before and after a change. If average wait falls only because traffic also dropped, the change has not yet established recovery at the original load. Check the tail of the latency distribution and the error rate at comparable traffic.",
    "refs": [
      [
        "OpenTelemetry traces",
        "https://opentelemetry.io/docs/concepts/signals/traces/"
      ],
      [
        "Java Flight Recorder",
        "https://docs.oracle.com/en/java/javase/21/docs/specs/man/jfr.html"
      ]
    ]
  },
  "url-shortener-design": {
    "body": "## Designing a redirect lookup\nA URL shortener stores a mapping from a compact code to a destination. The code lets someone share a short, stable address while the service keeps track of the longer destination. Designing the lookup requires deciding how to allocate codes without collisions and how a change to a destination should affect links already in use.\nA creation request allocates an unused code. A later GET resolves it and sends a redirect. Reads often outnumber writes, so optimize lookup separately from allocation.\nEnforce uniqueness in storage and retry collisions. Use temporary redirects for editable destinations because clients can retain permanent redirects. Define how blocked or expired links stop working when a cached mapping still exists.\n=> GET short code > Check mapping > Verify active status > Return redirect\n## Make a concurrent custom alias safe\nTwo users both want /r/java. A check-then-insert implementation may tell both the alias is free. Make the database the authority for the public namespace.\n```sql\nCREATE TABLE short_link (\n    code text PRIMARY KEY,\n    destination text NOT NULL,\n    owner_id bigint NOT NULL\n);\nINSERT INTO short_link VALUES ('java','https://dev.java/',7)\nON CONFLICT (code) DO NOTHING RETURNING code;\n```\nRun the insert twice. The first call returns java and the second returns no row. For an explicitly requested alias, translate that conflict into 409. For an automatically generated code, choose another candidate and retry within a bound.\nNormalize aliases consistently before insertion and lookup if case should be ignored. A preexisting link must never silently change owner during conflict handling.",
    "refs": [
      [
        "HTTP semantics",
        "https://www.rfc-editor.org/rfc/rfc9110.html"
      ],
      [
        "PostgreSQL isolation",
        "https://www.postgresql.org/docs/current/transaction-iso.html"
      ]
    ]
  },
  "e-commerce-design": {
    "body": "## What checkout must guarantee\nAn e-commerce system serves product information, records orders, reserves inventory and collects payment. Each step has different requirements for speed and accuracy, and a failure midway can leave several parts of the purchase in different states. Tracing a purchase from browsing to confirmation helps you decide which changes must succeed together and which can finish later.\nA stale description may be tolerable while duplicate charges and oversold stock have direct consequences.\nGive these operations different consistency rules.\nAt checkout, verify current price and availability, store the purchased amounts and assign a stable order ID. A pending order allows payment uncertainty to be resolved without pretending the purchase succeeded or creating a new order.\n=> Cart > Validate price > Reserve stock > Confirm payment > Record outcome\n## Reserve stock without charging for an unavailable order\nAn order requests two books and one pen. Three books and zero pens are available. Create one transaction and process the requested SKUs in a stable order. Each conditional decrement must update exactly one row.\nWhen the pen update affects zero rows, roll back the entire transaction. The available book count should still be three.\nOn success write a reservation containing order ID, expiry and status HELD. Commit before calling a payment provider. A payment confirmation can transition HELD to CONFIRMED only while the hold is valid.\nAn expiry job releases stock only for a hold it has successfully changed from HELD to EXPIRED. Test a confirmation racing with expiry. A late payment may require a refund even though local stock accounting is correct.\n## Estimating storage and handling a sale\nAt 50 orders per second for one hour, checkout creates 180,000 orders. At an illustrative 2 KB each, that is about 360 MB of raw order data before indexes, replicas and events.\nPeak stock contention may still concentrate on a single product.\nA conditional stock update prevents two buyers claiming the last unit. Hold the reservation for a defined time, use one payment attempt ID per logical charge and store the order outcome before notifying the buyer.\nA backlog of emails should delay receipts while order retrieval remains available.",
    "refs": [
      [
        "Saga pattern",
        "https://microservices.io/patterns/data/saga.html"
      ],
      [
        "PostgreSQL isolation",
        "https://www.postgresql.org/docs/current/transaction-iso.html"
      ]
    ]
  },
  "notification-design": {
    "body": "## Tracking delivery without delaying checkout\nA notification system converts an event into a message for a recipient and delivery channel. The business action that triggers a message often finishes before an external provider can deliver it. Tracking each stage separately allows a service to retry a failed delivery and explain its status without repeating the original business action.\nIt must distinguish accepting a request, handing it to a provider and confirming delivery.\nProvider acceptance alone cannot establish that a customer read it.\nCheck preferences and current destination before sending. Give each event, recipient and channel combination a stable identity. A retry can otherwise duplicate every email after a worker restart.\nSeparate time-sensitive receipts from bulk campaign queues.\n## Distinguish an accepted job from a delivered message\nStart by storing a delivery row with event_id, recipient_id, channel, status and next_attempt_at. Use a unique constraint over the first three fields. Receiving the event twice should leave one email job while still permitting a separate SMS job for the same event.\nA worker claims the row, records an attempt and submits it with a stable provider request ID. A successful submission means ACCEPTED. Only a provider delivery receipt should move it to DELIVERED.\nStore each callback ID once and reject invalid state regressions. Replay callbacks in the order delivered, accepted, delivered. The final status should remain DELIVERED.\nA provider without reliable delivery reporting should leave the state as accepted or unknown rather than claiming the recipient saw the message.",
    "refs": [
      [
        "Transactional outbox",
        "https://microservices.io/patterns/data/transactional-outbox.html"
      ],
      [
        "RabbitMQ acknowledgements",
        "https://www.rabbitmq.com/docs/confirms"
      ]
    ]
  },
  "payment-design": {
    "body": "## Managing uncertain payment outcomes\nA payment system tracks attempts to collect a specific amount and currency for an order. An external provider may complete a charge before the application receives a reply, making the actual outcome difficult to infer from a single network call. Keeping a durable record of each attempt allows the application to reconcile uncertain results before trying again.\nAuthorization reserves spending capacity. Capture requests the actual charge.\nA refund returns money after a successful payment.\nPersist a separate attempt ID before contacting the provider. A timeout means the result is unknown. Look up the existing attempt before considering another charge. Match later callbacks against amount, currency and account as well as event identity.\n=> Create attempt > Authorize > Capture > Reconcile result > Update order\n## Follow an ambiguous capture to a final state\nAn order for INR 250.00 corresponds to 25,000 paise. Store that integer amount, currency, order ID and a stable payment-attempt identifier before sending the capture.\nA payment provider can complete the operation just as the connection times out. Mark the attempt unresolved and look up the provider's result rather than treating the timeout as a decline.\nUsing a fake provider, simulate a successful capture whose first response is discarded. Submit the same request under the original idempotency key within its supported lifetime.\nThe fake should return the original capture ID. A uniqueness constraint on provider and capture ID should prevent a second ledger posting. A changed amount represents a different business decision and must never reuse the earlier key.",
    "refs": [
      [
        "Stripe · Idempotent requests",
        "https://docs.stripe.com/api/idempotent_requests"
      ],
      [
        "Saga pattern",
        "https://microservices.io/patterns/data/saga.html"
      ]
    ]
  },
  "rate-limiting": {
    "body": "## Defining a request budget\nRate limiting restricts how often an operation may run for a particular identity. It prevents a burst of requests from one caller from consuming capacity needed by others. To enforce a limit, the service identifies which requests share a budget, measures how quickly they use it and decides when more work can be accepted.\nA public product search might allow 60 requests per customer per minute to protect shared capacity.\nA concurrency limit separately caps operations currently running.\nA fixed window resets a counter at boundaries and can allow two bursts close together. A token bucket refills gradually up to a maximum and permits bounded bursts. Return HTTP 429 for a caller over quota and communicate retry timing when known.\n## Implement a local request budget\nA token bucket holds permission for a short burst and refills over time. This Java example accepts a monotonic elapsed time in milliseconds starting at zero so you can reproduce the sequence without sleeping.\nOne instance represents one caller.\n```java\nclass Budget {\n    double tokens = 4;\n    long last;\n    synchronized boolean allow(long now) {\n        if (now < last) throw new IllegalArgumentException();\n        tokens = Math.min(4, tokens + (now - last) / 500.0);\n        last = now;\n        if (tokens < 1) return false;\n        tokens -= 1;\n        return true;\n    }\n}\n```\nCall allow(0) five times. The fifth call returns false. At 250 ms half a token has accumulated. At 500 ms a full token is available again. Keeping the fractional balance prevents frequent unsuccessful attempts from discarding partial refills.\nFor real use derive elapsed time from a monotonic clock inside the synchronized operation.",
    "refs": [
      [
        "INCR | Docs",
        "https://redis.io/docs/latest/commands/incr/"
      ],
      [
        "HTTP semantics",
        "https://www.rfc-editor.org/rfc/rfc9110.html"
      ]
    ]
  },
  "distributed-rate-limiter": {
    "body": "## Enforcing one quota across servers\nA distributed rate limiter coordinates decisions across application instances. A caller's requests may reach different machines, so a count kept by one process tells only part of the story. The instances must share a common view of the remaining allowance or divide it into portions that together respect the agreed limit.\nIf each of four replicas independently allows 100 requests per minute, a caller reaching all replicas may obtain 400.\nA shared budget keeps the count consistent across those routes.\nThe decision needs an atomic update and a defined window. A shared store adds a dependency to every request. Decide which operations may proceed with a local limit during an outage and which must fail closed.\n## Count a request on exactly one shared budget\nFor a fixed-window limit of 100 requests per minute, build a Redis key from the authenticated account, operation and UTC minute number. Every gateway handling that account increments the same key.\nAllow results 1 through 100 and reject larger values. The following Lua script runs as one Redis operation when invoked through a supported client.\n```\nlocal count = redis.call('INCR', KEYS[1])\nif count == 1 then\n    redis.call('EXPIRE', KEYS[1], 120)\nend\nreturn count\n```\nThe minute in the key defines the window. Expiry removes obsolete counters. Without atomic execution a process could crash between increment and expiry. Send 60 requests through each of two gateways in the same minute.\nIn the absence of eviction or failure, exactly 100 should pass. A fixed window still permits bursts near a boundary.",
    "refs": [
      [
        "INCR | Docs",
        "https://redis.io/docs/latest/commands/incr/"
      ],
      [
        "Redis eviction",
        "https://redis.io/docs/latest/develop/reference/eviction/"
      ]
    ]
  },
  "chat-design": {
    "body": "## Separating live delivery from message history\nA chat service stores messages for later retrieval and pushes recent messages to connected participants. A message can reach several devices at different times, and some of those devices may be disconnected when it is sent. The service needs a reliable way to identify messages, preserve their order within a conversation and resume delivery without duplicating what a participant already received.\nA socket can disappear at any time, so durable history and a reconnect position are important even for a live conversation.\nCheck membership before writing and reading. Use a conversation-local sequence for ordering and a client message ID for deduplication. An acknowledged write can be durable before another device is online.\nTrack delivered and read states separately.\n## Recover after a client misses the acknowledgement\nA sender posts a message with client ID m17. The server stores it as sequence 81, commits, and loses the acknowledgement when the connection drops. On reconnect the client resends m17.\nA uniqueness constraint on conversation, sender and client ID lets the server return sequence 81 again. Reusing m17 with different text should be rejected.\nFor the recipient, suppose the last processed sequence is 79. Subscribe and temporarily buffer live events, then fetch history after 79. If both sources contain 81, use the server ID to show it once.\nProcess 80 before 81 and persist the new cursor after applying the results. A per-conversation sequence must have a defined ordering policy so an earlier transaction cannot appear unnoticed after the cursor advances.",
    "refs": [
      [
        "Enable STOMP :: Spring Framework",
        "https://docs.spring.io/spring-framework/reference/web/websocket/stomp/enable.html"
      ],
      [
        "Transactional outbox",
        "https://microservices.io/patterns/data/transactional-outbox.html"
      ]
    ]
  },
  "job-scheduler-design": {
    "body": "## Who owns a scheduled run?\nA job scheduler turns a schedule into individual executions. A schedule says when work should begin, but a reliable system also needs to know which worker took responsibility and whether the work finished. Keeping a separate record of each occurrence lets the scheduler recover missed work and recognize attempts to run the same occurrence twice.\nThe schedule describes when work should happen. A run record identifies one occurrence and lets workers coordinate retries when the machine performing the work fails.\nA lease gives a worker temporary ownership. If it pauses beyond expiry, a replacement may start while the original still runs. Use an operation key or a monotonically increasing ownership token checked by storage before accepting a late result.\n## Prevent a stale worker from recording success\nA lease lets a worker own a job for a limited time. Suppose worker A holds token 12 but pauses. Its lease expires and worker B claims token 13. A resumes and tries to mark the job complete.\nMake the current token part of the write.\n```sql\nUPDATE job_run\nSET state = 'DONE'\nWHERE run_id = 71 AND state = 'RUNNING'\n  AND lease_token = 12 AND lease_until > now();\n```\nAfter B's claim this update affects zero rows. A must discard its result. Allocate tokens monotonically during the transactional claim. This protects the scheduler's own state.\nIf the job sends email, the provider cannot see that SQL condition. Pass a stable logical delivery ID for deduplication or make duplicate delivery an explicit risk.",
    "refs": [
      [
        "CronJob | Kubernetes",
        "https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/"
      ],
      [
        "PostgreSQL isolation",
        "https://www.postgresql.org/docs/current/transaction-iso.html"
      ]
    ]
  },
  "file-storage-design": {
    "body": "## Keeping metadata and file bytes consistent\nA file storage service manages large byte sequences alongside small metadata records describing ownership, name, status and location. Transferring the contents can take much longer than creating a record about them, and either step can fail independently. Tracking the upload as it progresses lets the service resume interrupted transfers and expose a file to readers only after its contents have been verified.\nDuring a photo upload, a user might lose the connection after the server has received only half the image. The gallery should keep that upload hidden until it is complete.\nKeep incomplete objects separate from readable files.\nFor large objects, upload independently retryable parts and verify the completed object before marking the record ready. Expire abandoned uploads. Authorize each download against the current owner and use opaque storage keys rather than trusting client filenames.\n=> Authorize upload > Transfer parts > Verify object > Mark ready > Allow download\n## Resume a large upload without exposing a partial file\nSuppose a 25 MiB object is split into 10, 10 and 5 MiB parts. The API creates an upload record in PENDING state. After two successful parts the network drops. On reconnect authenticate the owner, list the parts already stored and request permission only for the missing third part.\nFor a multipart implementation record each part number and the storage provider's completion metadata. Submit the ordered part list to finalize the object. Verify the expected size and supported checksum before marking it READY.\nA multipart ETag is not a universal full-file checksum. If finalization succeeds but the database update fails, a reconciliation worker can inspect the object and finish the transition.\nKeep incomplete uploads private and expire abandoned parts.",
    "refs": [
      [
        "Amazon S3 · Multipart uploads",
        "https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html"
      ],
      [
        "HTTP semantics",
        "https://www.rfc-editor.org/rfc/rfc9110.html"
      ]
    ]
  }
}
