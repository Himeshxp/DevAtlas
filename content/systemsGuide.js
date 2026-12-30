export const systemsGuide={
  "clean-architecture": {
    "body": "## Keeping business decisions independent\nClean architecture organizes code so business rules can run without knowing the web framework or database. Integrations change on a different schedule from the decisions the application makes. By keeping those decisions in code that can be called without starting the surrounding infrastructure, a team can test the rules directly and reuse them from several entry points.\nA use case coordinates one application action. An outer adapter translates an HTTP request or database row into terms that action understands.\nSource dependencies point toward the business policy. If cancellation needs storage, define the needed operation beside the use case and implement it in a database adapter.\nAdditional boundaries earn their cost when policies must remain stable across several entry points.\n## Move the cancellation rule out of a controller\nA customer may cancel an order until packing begins. If the rule only lives in an HTTP controller, an administrator importing cancellations from a file might bypass it.\nGive both entry points the same domain operation.\n```java\nenum Status { PAID, PACKING, CANCELLED }\nrecord Order(long id, Status status) {\n    Order cancel() {\n        if (status == Status.CANCELLED) return this;\n        if (status != Status.PAID) throw new IllegalStateException(\"Packing started\");\n        return new Order(id, Status.CANCELLED);\n    }\n}\n```\nThe method accepts no HTTP request and imports no database types. Calling cancel twice on the returned order leaves it cancelled. A service still has to load the record, call cancel and save conditionally against its original version.\nOtherwise a packer can change the order after it was read. The controller decides how to represent a rejected cancellation to the user.",
    "refs": [
      [
        "Hexagonal Architecture, DDD, and Spring · Baeldung",
        "https://www.baeldung.com/hexagonal-architecture-ddd-spring"
      ],
      [
        "Cloud design patterns",
        "https://learn.microsoft.com/en-us/azure/architecture/patterns/"
      ]
    ]
  },
  "hexagonal-architecture": {
    "body": "## Ports, adapters and application code\nHexagonal architecture expresses interactions through ports, which describe operations on the application boundary. The application specifies what it needs to receive or accomplish, leaving the details of particular technologies to separate components. This makes it possible to replace the way data enters or leaves the application while preserving the decisions at its center.\nAn adapter connects a particular technology to a port.\nA web controller can drive checkout, and a database adapter can store its result.\nAn inbound port describes what the application offers. An outbound port describes what it needs. A test can call checkout directly and provide an in-memory inventory implementation.\nUse separate contract tests for constraints a fake cannot reproduce.\n=> HTTP adapter > Checkout port > Use case > Stock port > Database adapter\n## Replace a database with an in-memory adapter\nTo calculate postage the application needs a package weight.\nIt does not need to know how weights are stored.\n```java\ninterface Weights { int grams(long parcelId); }\nrecord Postage(Weights weights) {\n    int cents(long parcelId) {\n        return weights.grams(parcelId) <= 500 ? 80 : 140;\n    }\n}\n```\nIn JShell create **new Postage(id -> 501).cents(7)**. The answer is 140. With 500 grams it is 80. A JDBC adapter can implement grams using a query and return the same units.\nDecide how the port reports an unknown parcel. Returning zero accidentally grants the cheapest tariff. A clear exception or explicit missing result gives the calling service a decision to make.",
    "refs": [
      [
        "Hexagonal Architecture, DDD, and Spring · Baeldung",
        "https://www.baeldung.com/hexagonal-architecture-ddd-spring"
      ],
      [
        "Fundamentals :: Spring Modulith",
        "https://docs.spring.io/spring-modulith/reference/fundamentals.html"
      ]
    ]
  },
  "low-level-design": {
    "body": "## Defining an operation precisely\nLow-level design specifies how classes, methods and data structures collaborate to enforce a rule. It turns a broad feature into operations that developers can implement and test independently. Following one operation through its inputs, state changes and possible failures helps expose unclear responsibilities before several callers come to depend on the design.\nStart with the inputs, valid state changes, return values and failure behavior of one operation.\nA useful design makes invalid states hard to create.\nFor a reservation, decide how to identify a repeat attempt and who owns the stock count. Write down what must remain true when two callers act at once. A class diagram alone cannot show whether checking and updating quantity happen atomically.\n## Design an inventory reservation operation\nStart with the invariant. Available stock must never fall below zero. Give one class responsibility for checking and changing that number. Avoid exposing separate public check and subtract methods.\n```java\nclass Stock {\n    private int available;\n    Stock(int n) {\n        if (n < 0) throw new IllegalArgumentException();\n        available = n;\n    }\n    synchronized boolean reserve(int n) {\n        if (n <= 0) throw new IllegalArgumentException();\n        if (n > available) return false;\n        available -= n;\n        return true;\n    }\n}\n```\nFor initial stock 3, requesting 2 succeeds and a second request for 2 fails. A subsequent request for 1 should succeed, demonstrating the failed reservation changed nothing.\nSynchronization protects callers sharing this object. When two servers hold separate copies, move the invariant into a conditional database write.",
    "refs": [
      [
        "Bounded Context",
        "https://martinfowler.com/bliki/BoundedContext.html"
      ],
      [
        "Hexagonal Architecture, DDD, and Spring · Baeldung",
        "https://www.baeldung.com/hexagonal-architecture-ddd-spring"
      ]
    ]
  },
  "modular-monoliths": {
    "body": "## Independent modules in one deployment\nA modular monolith is one deployable application divided into business modules with explicit interfaces. A single deployment keeps communication and release management relatively simple as a codebase grows. Giving each module a small public interface still allows teams to change internal data structures without forcing unrelated parts of the application to change at the same time.\nOrders can call inventory in memory, while inventory owns reservation rules and table access.\nA single process simplifies operations and local transactions.\nA package name alone cannot enforce a boundary. Expose a small public API, restrict other types and check dependencies during the build. If every module reads every table, changing one schema still demands coordination across the whole application.\n## Draw a boundary that the build can check\nKeep the main application in dev.shop. Put inventory's public StockService in dev.shop.inventory and its repository in dev.shop.inventory.internal. Place the order handler in dev.shop.orders.\nGive it a StockService constructor parameter. It should request a reservation without issuing an inventory update directly.\nWith Spring Modulith's test starter and JUnit, add a test under the application's root package.\n```java\n@Test\nvoid boundaries() {\n    org.springframework.modulith.core.ApplicationModules\n        .of(ShopApplication.class).verify();\n}\n```\nUnder the default package arrangement, a dependency from orders to an internal inventory type should fail verification. Move the interaction behind the public service and rerun.\nThis detects structural violations before release. It cannot detect a hand-written SQL string targeting another module's table, so review database ownership too.",
    "refs": [
      [
        "Fundamentals :: Spring Modulith",
        "https://docs.spring.io/spring-modulith/reference/fundamentals.html"
      ],
      [
        "Bounded Context",
        "https://martinfowler.com/bliki/BoundedContext.html"
      ]
    ]
  },
  "domain-driven-design": {
    "body": "## Where a business term has one meaning\nDomain-driven design models software around the decisions and vocabulary of a business. A shared vocabulary helps developers and domain experts agree on what each operation means and which rules it must preserve. When a word has different meanings in different parts of the business, defining those boundaries explicitly prevents one model from carrying conflicting assumptions.\nA bounded context is an area where a particular model and its terms apply consistently.\nA customer means different things to billing and delivery.\nAn aggregate groups state that must satisfy a rule together. An order can own order lines and enforce a total. It can refer to a customer by ID without owning the customer's profile.\nTranslate across context boundaries instead of sharing one large mutable model.\n## Give the same word two precise meanings\nA catalog needs an up-to-date book title and price. A receipt needs the title and price agreed at purchase. Referencing a live Product from a receipt makes old invoices change after a sale.\nDefine a separate model for the sale.\n```java\nrecord Offer(String sku, String title, int currentCents) {}\nrecord PurchasedItem(String sku, String description, int paidCents) {\n    static PurchasedItem buy(Offer o) {\n        return new PurchasedItem(o.sku(), o.title(), o.currentCents());\n    }\n}\n```\nBuy an offer priced at 900 cents, then replace the offer with one at 750. The receipt still reads 900. The small translation method establishes when the price becomes historical.\nA real checkout also records currency and discounts. Ask which team owns each rule and when the fact is allowed to change.",
    "refs": [
      [
        "Bounded Context",
        "https://martinfowler.com/bliki/BoundedContext.html"
      ],
      [
        "Hexagonal Architecture, DDD, and Spring · Baeldung",
        "https://www.baeldung.com/hexagonal-architecture-ddd-spring"
      ]
    ]
  },
  "service-boundaries": {
    "body": "## Who owns the decision and the data?\nA service boundary identifies which component owns a business capability and which operations other components may request. Drawing that line determines which decisions can be completed locally and which require communication with another component. Look for information that must stay consistent during a change and give one owner enough control to enforce the relevant rules.\nInventory should decide whether stock is available because it can observe and update stock in one transaction.\nTrace one order through the proposed boundary. If every small change requires coordinated releases or many synchronous calls, the split may be too fine. Group data that must change together and publish outcomes other modules can use independently.\n## Find the owner of a stock decision\nAn orders service that first reads quantity and later sends a decrement leaves a race between calls. Change the contract to **reserve(sku, quantity, reservationId)**.\nInventory owns the availability check and reservation in a single transaction. Orders receives either a reservation reference or a rejection.\nWhen a response is lost, reuse the reservation ID. Inventory should return the earlier result for identical input and reject a different quantity under that ID. Test two callers competing for the last unit and then replay the successful request.\nThere should be one reservation. If the business instead requires atomic changes across dozens of products and both teams always release together, keeping these operations in one deployment may simplify the design.",
    "refs": [
      [
        "Bounded Context",
        "https://martinfowler.com/bliki/BoundedContext.html"
      ],
      [
        "Saga pattern",
        "https://microservices.io/patterns/data/saga.html"
      ]
    ]
  },
  "microservices": {
    "body": "## Coordinating separately deployed services\nMicroservices divide an application into independently deployable services that communicate over a network. This can help teams release changes on different schedules and allocate resources where demand is highest. It also means a single user action may depend on several processes, so the design must account for delayed replies, unavailable dependencies and work that has only partly finished.\nA store might use orders to track intent, inventory to reserve products and payments to manage charges.\nEach service owns its decisions and persistent state.\nIf a reservation succeeds and payment times out, the order cannot safely assume failure. Persist a pending state and reconcile the payment using a stable attempt ID. Independent deployment demands compatible contracts, monitoring and recovery for partial failures.\n=> Order pending > Reserve inventory > Authorize payment > Confirm order\n## Extract one capability and test what breaks\nMove receipt generation out of checkout. The order service commits an OrderConfirmed event alongside the order. A receipt service consumes it, generates a document and stores its location under a unique order ID.\nExpose GET /receipts/{orderId} to authorized buyers. A missing receipt for a confirmed order may still be pending.\nStop the receipt worker while placing an order. The buyer should still receive an order ID. Restart the worker and replay the event twice. Expect one document reference.\nThis isolates a slow optional capability. In return you now need durable delivery, schema compatibility and monitoring of the oldest pending receipt. If checkout must synchronously wait for the receipt anyway, extraction may add latency without isolating failure.\n## Finding the right deployment boundary\n|Decision|One modular application|Independent services|\n|Stock and order changes|Can share a local transaction|Need a reservation contract|\n|Scaling|Replicate the whole process|Scale inventory separately|\n|Failure analysis|One process and its dependencies|Correlate requests and delayed messages|\nMeasure deployment contention, load and failure isolation before splitting a module. A service boundary is useful when teams can change what happens behind it without coordinating every deployment.",
    "refs": [
      [
        "Transactional outbox",
        "https://microservices.io/patterns/data/transactional-outbox.html"
      ],
      [
        "Timeouts, retries, and backoff with jitter | AWS Builder Center",
        "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
      ]
    ]
  },
  "service-discovery": {
    "body": "## Finding a running service instance\nService discovery maps a stable service name to the addresses of its available instances. A caller needs to find a working destination even as individual processes start, stop or move. A discovery mechanism keeps track of the available addresses so that other components can keep using the same name as capacity changes.\nSuppose checkout calls a service named inventory. When a deployment replaces two inventory instances, discovery can supply their new addresses without requiring a change to checkout's configuration.\nClient-side discovery lets a caller select a target from a registry. Server-side discovery sends traffic through a stable intermediary. Both can use stale information during a deployment.\nBound connection time and stop routing to instances before terminating them.\n## Reach a changing set of workers by one name\nSuppose two Kubernetes Pods each serve the catalog on port 8080 and have the label app=catalog. A Pod address is a temporary location. Give callers a stable Service name instead.\nApply this manifest in the same namespace as those Pods.\n```\napiVersion: v1\nkind: Service\nmetadata:\n  name: catalog\nspec:\n  selector:\n    app: catalog\n  ports:\n    - port: 80\n      targetPort: 8080\n```\nA client inside that namespace can request http://catalog/books. Port 80 is the service-facing port. The selected backend listens on 8080. Check the EndpointSlices associated with the Service if DNS resolves but calls fail.\nA misspelled selector can produce an empty set of destinations even though the name itself remains valid.\n## Tracking an instance during shutdown\n=> Stop accepting new work > Remove endpoint from routing > Drain active requests > Terminate process\nSome callers may hold connections opened before the endpoint disappeared from discovery. Give in-flight requests a bounded drain period. Compare the advertised endpoints with observed connections when requests fail only during rollouts.",
    "refs": [
      [
        "Service | Kubernetes",
        "https://kubernetes.io/docs/concepts/services-networking/service/"
      ],
      [
        "Kubernetes Pod lifecycle",
        "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/"
      ]
    ]
  },
  "api-gateways": {
    "body": "## One public entry point for several services\nAn API gateway receives client requests and routes them to backend services. A single public address lets clients use several services without having to know where each one runs. The gateway examines a request, applies any shared policies and forwards it to the service responsible for completing the operation.\nIt can apply common concerns such as authentication, request limits and tracing. A public order URL can stay stable when a service moves.\nDefine which headers the gateway may forward and how services authenticate the gateway. Keep ownership checks with the service that knows the resource. A gateway that accumulates business workflows can become a release bottleneck for every backend team.\n=> Client > Gateway policy > Route selection > Order service\n## Translate a public path into an internal route\nA gateway can hide the names of individual backends. Suppose the browser requests /api/catalog/books but the catalog application only exposes /books. In an Nginx server block where catalog resolves to the backend, configure a prefix route.\n```\nlocation /api/catalog/ {\n    proxy_pass http://catalog:8080/;\n    proxy_set_header X-Request-ID $request_id;\n}\n```\nThe URI slash after the upstream port replaces the matching location prefix with /. Without a URI component the original path normally travels upstream. Compare the upstream access log with the requested public URL when debugging a 404.\nGenerate the request ID at a trusted boundary instead of trusting a caller-supplied identity. The backend must still check that the authenticated caller can read each requested object.",
    "refs": [
      [
        "Nginx proxy module",
        "https://nginx.org/en/docs/http/ngx_http_proxy_module.html"
      ],
      [
        "Timeouts, retries, and backoff with jitter | AWS Builder Center",
        "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
      ]
    ]
  },
  "load-balancing": {
    "body": "## Distributing requests across replicas\nLoad balancing chooses a backend instance for incoming work. A service can accept more work when requests are spread across available instances, but different requests can consume very different amounts of time. Choosing how to distribute traffic requires a useful measure of load and a way to recognize instances that cannot currently serve requests.\nThe goal is to use capacity while avoiding unavailable instances. A connection-level balancer selects a connection destination.\nAn HTTP balancer can make choices for individual requests.\nRound robin rotates through instances. Least connections prefers fewer active connections. Both can misjudge work when one connection carries many requests or a few operations dominate CPU.\nCheck per-instance latency and queue depth as well as request counts.\n## Compare connection counts with actual work\nServer A has a 10-second report in progress. Server B is idle. Round robin may still assign the next request to A. A least-connections policy instead favors a backend with fewer active connections, which can help when durations differ.\nIn an Nginx HTTP configuration create an upstream group, then reference that name in a server's proxy_pass directive.\n```\nupstream reports {\n    least_conn;\n    server reports1:8080;\n    server reports2:8080;\n}\n```\nSend a slow request followed by several quick ones and log the upstream address and response time. Count completed work and compare tail latency. If one connection carries many streams, connection count alone can be misleading.\nA balanced request count can also conceal a slow replica. Investigate resource saturation before assuming the algorithm is at fault.",
    "refs": [
      [
        "Nginx proxy module",
        "https://nginx.org/en/docs/http/ngx_http_proxy_module.html"
      ],
      [
        "Service | Kubernetes",
        "https://kubernetes.io/docs/concepts/services-networking/service/"
      ]
    ]
  },
  "horizontal-scaling": {
    "body": "## Adding workers and finding the next limit\nHorizontal scaling increases capacity by adding instances. This is useful when a single machine can no longer process incoming work fast enough or the service needs to continue during maintenance. To gain capacity from additional instances, work must be divisible and shared dependencies must be able to handle the extra demand.\nVertical scaling gives an existing instance more resources. Adding order workers helps only when work can be divided and the database or payment provider can support the increased demand.\nFor 120 jobs per second and a measured 20 jobs per worker per second, six workers give no spare capacity. Add room for bursts and failures. More workers may raise database contention, so compare completion rate and backlog age after each change.\n## Estimate workers for a backlog\nA queue receives 60 jobs per second. A worker finishes 15 per second under representative conditions. Four workers cover arrivals on average but leave no spare capacity to drain an existing backlog.\nWith six workers the nominal service rate is 90, leaving 30 jobs per second for recovery. A backlog of 900 then needs about 30 seconds after those workers become ready.\nCalculate this again with a database that accepts at most 70 jobs per second. The effective recovery rate drops to 10 and recovery takes about 90 seconds. Measure queue age, processing rate and database contention together.\nThese are illustrative rates, not a throughput guarantee. Scaling on CPU alone misses workers waiting on database connections.",
    "refs": [
      [
        "Horizontal Pod Autoscaling | Kubernetes",
        "https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/"
      ],
      [
        "Cloud design patterns",
        "https://learn.microsoft.com/en-us/azure/architecture/patterns/"
      ]
    ]
  },
  "high-level-design": {
    "body": "## Turning requirements into component boundaries\nHigh-level design describes the major components of a system, what each owns and how requests and data move among them. It lets you check whether a proposed design can meet its main requirements before committing to individual classes and tools. Following a request across the components reveals where state must be stored, where a delay can accumulate and which failures a user will notice.\nStart with the user-visible operation and a measurable requirement such as durable order creation within a latency budget.\nEstimate requests per second and retained data. Sketch the simplest storage and request path that meets them. For each new cache, queue or replica, identify the bottleneck it addresses and the failure behavior it introduces.\n=> Client > API > Application rule > Durable storage > Response\n## Turn a requirement into a first architecture\nDesign a reading-list service. A user saves a link, lists their newest saves and deletes an entry. A save must survive a process restart. A second user must not see it.\nThose two constraints already imply persistent storage and an authenticated owner check.\nStart with an HTTP application and one relational table storing owner_id, link_id, url and created_at. Index owner_id, created_at and link_id in listing order. POST /links returns the new ID after commit.\nGET /links reads only the authenticated owner's rows. Test a process restart and a cross-account lookup before adding a cache. Only introduce replicas or a queue after identifying a read bottleneck or work that can finish later.",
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
  },
  "replication": {
    "body": "## Which copy has the latest write?\nReplication stores copies of the same logical data on different machines. It can keep data available when one machine fails and provide more places to serve reads. To understand the guarantee a caller receives, follow when each copy receives a change and when the system tells the writer that the operation succeeded.\nA leader accepts updates and followers apply its changes. Copies can serve reads or take over after a failure, depending on how they are maintained.\nSynchronous acknowledgment can wait for a replica at the cost of added latency. Asynchronous replication reduces that wait but permits a lagging reader to miss a recent purchase.\nDistinguish receipt of a log record from durable storage and application of that record.\n## Follow one write through a replica outage\nA leader accepts writes. A follower receives the changes and applies them later. Suppose both have processed log entry 40. The leader commits entry 41 and responds before the follower receives it.\nA read routed to that follower can still return the previous value.\nExpose two distinct measurements. The first is how far the follower is behind in the log. The second is how old its latest applied data is. A large gap in entries might represent milliseconds of busy traffic.\nFor a user who must see a just-saved change, read on the leader or wait for the replica to pass a known position within a deadline. If the leader fails before replication, an asynchronous acknowledgement alone cannot ensure entry 41 survives.",
    "refs": [
      [
        "Eventually Consistent - Revisited | All Things Distributed",
        "https://www.allthingsdistributed.com/2008/12/eventually_consistent.html"
      ],
      [
        "Consistency Models",
        "https://jepsen.io/consistency/models"
      ]
    ]
  },
  "consistency-models": {
    "body": "## What a reader is allowed to observe\nA consistency model describes which observations are legal when reads and writes overlap across clients. When copies are updated at different times, two successful reads can return different values. A consistency model helps you decide which differences the application can tolerate and what coordination is required before a reader can safely rely on a recent write.\nLinearizability requires each operation to appear to take effect at one point during its execution while respecting real-time order.\nRead-your-writes guarantees that a client can see its own completed writes. Eventual consistency allows temporary disagreement but expects convergence when updates stop and communication recovers.\nA stale product description may be acceptable where a stale stock decision is dangerous.\n## Describe the promise using two readers\nAlice changes her display name and receives success. Alice refreshes her profile. Bob opens her profile from another region. If Alice must see the new name but Bob may briefly see the old one, the requirement is read-your-writes for Alice.\nIf every read beginning after the acknowledged change must see that change or a later one, the single-register requirement is linearizability.\nCapture operation start and finish times as well as the returned version in a diagnostic trace. A read overlapping the write can legitimately observe the earlier version under linearizability.\nA later non-overlapping read returning the old version is a different observation. This distinction matters when reproducing a seemingly inconsistent UI.\n## Testing two different promises\n|Time|Observation|\n|1|A writes price 95 and receives success|\n|2|B reads price 90 from another replica|\n|3|A reads price 95|\nAssume no intervening writes. B's read rules out linearizability because it started after the successful write ended. A's read is consistent with read-your-writes. This short history cannot prove eventual convergence because the replicas might continue to disagree.",
    "refs": [
      [
        "Consistency Models",
        "https://jepsen.io/consistency/models"
      ],
      [
        "Eventually Consistent - Revisited | All Things Distributed",
        "https://www.allthingsdistributed.com/2008/12/eventually_consistent.html"
      ]
    ]
  },
  "cap-theorem": {
    "body": "## Choosing behavior during a network split\nThe CAP theorem concerns a system whose nodes can lose communication. When separated machines receive requests for the same data, each must decide whether it can answer without knowing what the other has done. The theorem helps you identify operations for which continuing to answer could violate a promise the application makes about the latest value.\nDuring a partition, it cannot guarantee both linearizable operations and a successful response to every valid request at every non-failing node.\nSuppose two isolated replicas each see one last ticket. Allowing either side to sell it independently can confirm two sales. A majority protocol may reject writes on the isolated side to preserve safety.\nThis trade-off concerns a network split, not the usual latency of a healthy read.\n## Reason through a split network\nA reservation register begins empty on both sides of a broken network. Region A writes seat 7 and acknowledges. A client then reads from isolated region B. B cannot distinguish the completed write from a world where A never received it.\nReturning the old state can violate linearizability. Waiting until A reconnects or rejecting the operation sacrifices the formal availability guarantee. A majority-based design can keep serving the majority while preventing the isolated minority from accepting incompatible decisions.\nCAP does not say that every ordinary request needs to pick two letters. It constrains the guarantees attainable when messages cannot cross a partition.\n## Applying a rule per operation\nDuring a link failure, a store can continue showing cached product photos from both regions while pausing reservations in the region that cannot contact the stock authority. The decisions differ because the consequences of stale data differ.\nPreallocating five units to each region lets both sell within a local allowance without overselling ten units. Once one region exhausts its allowance it must refuse sales or reconnect, even if the other region has stock. The availability promise has changed.",
    "refs": [
      [
        "Consistency Models",
        "https://jepsen.io/consistency/models"
      ],
      [
        "Eventually Consistent - Revisited | All Things Distributed",
        "https://www.allthingsdistributed.com/2008/12/eventually_consistent.html"
      ]
    ]
  },
  "pacelc": {
    "body": "## The cost of coordination on a healthy network\nPACELC extends the discussion of network partitions to ordinary operation. Even when machines can exchange messages, waiting for them to agree takes time that the caller can observe. This framework helps you evaluate both the behavior during a communication failure and the response time you are willing to accept when everything is working normally.\nDuring a partition consider availability and consistency. Else, when communication works, consider how coordination affects latency and consistency.\nWaiting for a distant replica adds at least communication time. Reading a nearby replica may be quicker but return older data. Specify the operation, consistency promise and geographic placement before assigning a trade-off to a whole database.\n## Budget for healthy operation as well as outages\nA store is considering a second region. Its design review must specify how long an order confirmation can wait during ordinary use and which operations can continue during disconnection.\nImagine two regions with an illustrative 80 ms round trip. If every write must be confirmed remotely before returning, a 40 ms response target is already incompatible with that synchronous path.\nLocal acknowledgement avoids the round trip but leaves a period when remote reads may lag. A product description might permit that delay. Reserving the last item may require a single authority.\nRecord both the normal read policy and the partition policy per operation rather than assigning one label to the entire application.\n## A measurable comparison\n|Operation|While regions communicate|When they cannot communicate|\n|Show product image|Use the nearest copy|Serve the last available copy|\n|Reserve the final item|Coordinate with the stock owner|Reject or defer if the owner cannot be reached|\nTest the first row against a maximum acceptable age and the second against a no-overselling rule. Compare latency distributions before and during a simulated link failure. A single average can hide slow cross-region requests.",
    "refs": [
      [
        "Consistency Models",
        "https://jepsen.io/consistency/models"
      ],
      [
        "Eventually Consistent - Revisited | All Things Distributed",
        "https://www.allthingsdistributed.com/2008/12/eventually_consistent.html"
      ]
    ]
  },
  "partitioning": {
    "body": "## Dividing data by a routing rule\nPartitioning divides a logical data set into smaller pieces. A large collection can become difficult to store, search or maintain as one unit. A routing rule assigns each record to a smaller group so the database can sometimes direct a query or maintenance operation to only the relevant part.\nA range partition might contain all December orders. A hash partition might contain orders for a subset of customer IDs.\nReplication can separately maintain copies of each piece.\nA partition key should fit common queries and distribute load. A date range helps discard old data, but the current month can receive every new write. Queries lacking the routing key may need to examine many partitions.\n## Design a time boundary without losing midnight\nPartitioning splits a logical table into physical subsets. With PostgreSQL range partitions, the lower endpoint is inclusive and the upper endpoint exclusive. Use adjacent boundaries so every timestamp belongs to at most one partition.\n```sql\nCREATE TABLE events (day date NOT NULL, body text)\nPARTITION BY RANGE (day);\nCREATE TABLE jan PARTITION OF events\nFOR VALUES FROM ('2026-01-01') TO ('2026-02-01');\nCREATE TABLE feb PARTITION OF events\nFOR VALUES FROM ('2026-02-01') TO ('2026-03-01');\nINSERT INTO events VALUES ('2026-02-01','first');\nSELECT tableoid::regclass, body FROM events;\n```\nExpect feb and first. A March insert fails unless a matching or default partition exists. Run EXPLAIN on a February-only query to check pruning. These partitions still belong to one PostgreSQL database.\nDistributing them across independent servers requires additional routing and operational work.",
    "refs": [
      [
        "PostgreSQL · Table Partitioning",
        "https://www.postgresql.org/docs/current/ddl-partitioning.html"
      ],
      [
        "PostgreSQL query plans",
        "https://www.postgresql.org/docs/current/using-explain.html"
      ]
    ]
  },
  "consistent-hashing": {
    "body": "## Moving fewer keys when membership changes\nConsistent hashing assigns keys and servers positions in a shared hash space. If the number of servers changes, moving every stored item can overwhelm the system and make cached data hard to find. Assigning ownership by position lets most keys keep their current owner while a smaller set moves to accommodate the change.\nIn the ring model a key belongs to the first server clockwise from its position. Changing membership moves only the ranges whose owner changes.\nIf servers sit at 10, 50 and 90, key 37 belongs to 50. Adding server 40 moves 37 there while key 48 stays at 50. Several virtual positions per server can smooth uneven ranges.\nA single extremely popular key still needs separate handling.\n## Implement clockwise lookup in Java\nA ring maps each server to a position and each key to the first position at or after its own. For a small demonstration, use fixed integer positions so the movement is visible.\nEnter these Java 21 statements in JShell.\n```java\nvar ring = new java.util.TreeMap<Integer,String>();\nring.put(20,\"A\");\nring.put(50,\"B\");\nring.put(80,\"C\");\nString owner(int key) {\n    var entry = ring.ceilingEntry(key);\n    return (entry == null ? ring.firstEntry() : entry).getValue();\n}\nSystem.out.println(owner(25) + owner(90));\nring.put(30,\"D\");\nSystem.out.println(owner(25) + owner(90));\n```\nThe first result is BA and the second DA. Key 90 wraps to the smallest server position both times. Only keys in (20,30] move to D. A production ring also needs stable key mapping, handling for empty membership and a plan for transferring existing values.",
    "refs": [
      [
        "HashMap API",
        "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/HashMap.html"
      ],
      [
        "Cloud design patterns",
        "https://learn.microsoft.com/en-us/azure/architecture/patterns/"
      ]
    ]
  },
  "consensus": {
    "body": "## Agreeing on a durable decision\nConsensus lets participating nodes agree on a value despite failures under stated assumptions. Several machines may hear different proposals or lose contact before learning which one succeeded. A consensus protocol gives them rules for recording a decision that later participants must respect, so recovery cannot silently replace an outcome that was already agreed upon.\nSafety prevents conflicting decisions. Liveness means the system eventually makes progress when enough nodes can communicate and timing conditions permit it.\nIn a five-node majority protocol any two groups of three overlap. This helps preserve previous decisions only when voting and log rules constrain what the overlapping nodes may accept.\nA bare vote count cannot establish safety by itself.\n## Why two votes may or may not be enough\nConsensus allows nodes to agree on decisions despite some failures. In a fixed three-member group, every majority of two overlaps every other majority. With four members, two disjoint pairs could each believe they won.\nThe minimum strict majority is floor(n/2) + 1, which gives three for four members.\nA four-node cluster can therefore lose one member and still form a majority, just like a three-node cluster. Five members can lose two. Intersection is a necessary ingredient, not a complete protocol.\nA participant in the overlap must preserve the relevant voting and log information across restarts. Otherwise it could contradict its previous decision after losing memory.\n## Progress after a split\nIn a five-member group split into three and two, the group of three can elect a suitable leader if communication stabilizes. Two isolated voters cannot form a majority. When the link heals, uncommitted entries on the minority side may be replaced.\nA client that timed out before learning the result should retry with the same command identifier. Consensus can preserve the agreed log while a duplicated business operation still appears as two distinct commands.",
    "refs": [
      [
        "Raft paper",
        "https://raft.github.io/raft.pdf"
      ],
      [
        "Consistency Models",
        "https://jepsen.io/consistency/models"
      ]
    ]
  },
  "raft": {
    "body": "## Terms, leaders and replicated logs\nRaft is a consensus algorithm for maintaining an ordered log across servers. Each participant keeps a sequence of commands, and the group needs to agree on which commands are safe to apply and in what order. Raft assigns responsibility for proposing changes to one leader and defines how another can take over without losing committed decisions.\nA term is a numbered election period. A candidate needs a majority in a term and must satisfy log freshness rules.\nA leader proposes new entries and replicates them to followers.\nFollowers check the preceding index and term before accepting a suffix. A leader can advance commitment by majority replication of an entry from its current term. Earlier entries are committed with it.\nNodes apply committed entries in order.\n=> Client command > Leader appends > Replicate to majority > Commit > Apply\n## Repair a conflicting log prefix\nSuppose an elected leader has entries (index 1, term 1), (2, term 2) and (3, term 2). A follower has (1, term 1) and an uncommitted (2, term 1). The leader first attempts to append entry 3 using index 2 and term 2 as the preceding position.\nThe follower rejects the request because its term at index 2 differs. The leader backs up to the shared entry at index 1. Once it sends entries 2 and 3 with that matching predecessor, the follower removes the conflicting suffix and appends the leader's entries.\nReceiving an entry and applying it are distinct. The follower applies committed entries in order as it learns the commit position.",
    "refs": [
      [
        "Raft paper",
        "https://raft.github.io/raft.pdf"
      ],
      [
        "Consistency Models",
        "https://jepsen.io/consistency/models"
      ]
    ]
  },
  "architecture-decisions": {
    "body": "## Choosing where to put a boundary\nA software architecture decision selects how components communicate, own data and change over time. These choices often affect several teams and can be expensive to reverse once data and callers depend on them. Recording the requirement, the options considered and the reason for choosing one helps a later team recognize when the original assumptions have changed.\nIt should follow a constraint that can be tested. For an order system, the requirement might be that a receipt outage must never prevent an order from being accepted.\n## Compare three designs for the same failure\nAssume receipt generation occasionally takes 20 seconds and an order request has a two-second deadline. An in-process call on the request thread violates the deadline.\nA durable pending job written with the order allows the response to return after the database commit.\n|Design|If receipt generation is unavailable|Operational cost|\n|Synchronous call|Order response waits or fails|One request path|\n|Database job in a modular application|Orders complete and pending jobs grow|Worker, retries and backlog monitoring|\n|Separate receipt service|A durable broker or outbox retains work|Cross-service delivery and versioned contracts|\n## Recording the decision\nFor a small team that deploys one application, choose the local job first. An order and its pending job share a transaction. The worker uses the order ID to avoid duplicate documents after a restart.\nTrack the oldest pending job and test recovery after a simulated worker outage.\nRevisit the boundary if receipt rendering competes with checkout for memory, needs independent releases or has a distinct security boundary. A separate service can isolate capacity only when checkout no longer waits for it synchronously.",
    "refs": [
      [
        "Microservices",
        "https://martinfowler.com/articles/microservices.html"
      ],
      [
        "Fundamentals",
        "https://docs.spring.io/spring-modulith/reference/fundamentals.html"
      ]
    ]
  },
  "capacity-planning": {
    "body": "## Estimating capacity for an order service\nCapacity planning estimates how much work a system can handle while meeting response time and failure goals. This helps a team decide when to add resources and which part of the system needs them most. Convert the expected demand into work at each component, then compare it with measured throughput while allowing room for bursts and partial failures.\nStart with the busiest interval that matters. A daily average hides a flash sale.\n## Work through a peak hour\nAssume 360,000 orders arrive uniformly during one hour. That is 100 orders per second. Each order creates three inventory operations, so inventory receives 300 calls per second before retries.\nAt 2 KB per order, the raw order records add about 720 MB in that hour using decimal units.\n|Quantity|Calculation|Estimate|\n|Average concurrent order requests at steady state|100 per second × 0.2 seconds mean time|20|\n|Inventory requests per second|100 × 3|300|\n|Worker capacity at saturation|10 workers × 15 jobs per second|150 jobs per second|\nThe first calculation uses Little's law for a stable system with matching boundaries and long-run averages. A p99 latency cannot replace the mean in this formula.\n## What happens during a burst?\nIf 200 jobs per second arrive for 30 seconds and workers complete 150 per second, the queue grows by 1,500 jobs. Once arrivals return to 100 per second the spare capacity is 50 per second.\nIt takes another 30 seconds to drain, assuming stable service rates.\nMeasure the same mix of operations with a worker unavailable. Include retries, hot products, index space and replicas in the next estimate. Scaling workers alone cannot repair a bottleneck on a single locked inventory row.",
    "refs": [
      [
        "Google SRE: Load Balancing with Client Side Throttling",
        "https://sre.google/sre-book/handling-overload/"
      ],
      [
        "Horizontal Pod Autoscaling | Kubernetes",
        "https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/"
      ]
    ]
  }
}
