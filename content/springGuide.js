export const springGuide={
  "dependency-injection": {
    "body": "## Supplying the objects a class needs\nDependency injection means a caller supplies the collaborators a class needs. This keeps a class focused on the work it performs and makes its requirements visible to anyone creating it. The surrounding application chooses how to construct the dependencies, so the same class can work with different implementations without rewriting its own logic.\nAn order service can receive a payment gateway in its constructor. The same service can then use a real gateway in production or a controlled fake in tests.\nConstructor parameters make required collaborators visible and allow final fields. A framework can assemble them, but ordinary Java constructors already implement the idea.\nA circular constructor dependency often signals responsibilities that should be separated.\n## Make a due-date reminder predictable\nA dependency is an object another class needs to do its job. Here a reminder needs today's date. Calling LocalDate.now() directly makes it hard to reproduce what happened on the due date.\nLet the caller supply a Clock instead.\nSave this as Reminder.java and run **java Reminder.java** with Java 21. It uses only java.time. No Spring installation is needed to understand injection.\n```java\nimport java.time.*;\n\nclass Reminder {\n    private final Clock clock;\n    Reminder(Clock clock) { this.clock = clock; }\n\n    boolean late(LocalDate due) {\n        return LocalDate.now(clock).isAfter(due);\n    }\n\n    public static void main(String[] args) {\n        Clock fixed = Clock.fixed(Instant.parse(\"2026-05-02T12:00:00Z\"), ZoneOffset.UTC);\n        var service = new Reminder(fixed);\n        System.out.println(service.late(LocalDate.of(2026, 5, 1)));\n        System.out.println(service.late(LocalDate.of(2026, 5, 2)));\n    }\n}\n```\nExpect true and then false. A book due today is still on time. The constructor call is the injection point. In production the same class can receive Clock.systemUTC().\nNo conditional logic inside late has to know which environment it is running in.",
    "refs": [
      [
        "Inversion of Control and Dependency Injection with Spring · Baeldung",
        "https://www.baeldung.com/inversion-control-and-dependency-injection-in-spring"
      ],
      [
        "Spring IoC",
        "https://docs.spring.io/spring-framework/reference/core/beans.html"
      ]
    ]
  },
  "spring-container": {
    "body": "## How Spring assembles objects\nThe Spring container reads configuration and creates application objects called beans. Most application objects need other objects before they can do useful work. Instead of having each caller assemble that network by hand, you describe the components and their requirements once and let Spring create and connect them in the appropriate order.\nIts `ApplicationContext` can locate definitions, resolve dependencies and manage lifecycle callbacks.\nThis lets one configured component serve several callers.\nA component scan discovers annotated classes, while a `@Bean` method declares how to construct a value explicitly. Spring matches constructor parameters by type. If two candidates fit, use a qualifier for a specific role or mark a preferred default.\n=> Read definitions > Resolve dependencies > Create objects > Initialize beans\n## Let Spring build a small application\nThe application needs a consistent source of time. Register a Clock through a factory method so that the application context can supply it by type.\nWith spring-context on the classpath, put this class in Config.java and run main from the IDE.\n```java\nimport java.time.Clock;\nimport org.springframework.context.annotation.*;\n\n@Configuration\npublic class Config {\n    @Bean Clock time() { return Clock.systemUTC(); }\n    @Bean String zone(Clock clock) { return clock.getZone().getId(); }\n\n    public static void main(String[] args) {\n        try (var app = new AnnotationConfigApplicationContext(Config.class)) {\n            System.out.println(app.getBean(\"zone\"));\n        }\n    }\n}\n```\nThe output is Z, the ID of the zero offset. Spring calls time and supplies its result to zone. Removing the time declaration makes startup fail because Spring has no recipe for a Clock.\nDeclaring two clocks instead makes the choice ambiguous unless you identify the intended one. Normal application classes should receive collaborators directly. Looking each one up in the container hides their requirements.\n## What does a failed injection mean?\n|Startup symptom|Likely cause|First check|\n|No bean of the requested type|Missing registration|Check the scan root or factory method|\n|Several matching candidates|The required role is ambiguous|Inspect qualifiers on the injection point|\n|Cycle during construction|Each constructor waits for the other object|Separate the shared operation from the two callers|",
    "refs": [
      [
        "Spring IoC",
        "https://docs.spring.io/spring-framework/reference/core/beans.html"
      ],
      [
        "Spring Dependency Injection Series · Baeldung",
        "https://www.baeldung.com/spring-dependency-injection"
      ]
    ]
  },
  "bean-scopes": {
    "body": "## How long a Spring bean lives\nA bean scope determines how the Spring container shares instances. The lifetime of an object determines which callers can see changes made to its fields. Choosing a scope means deciding whether the object should be shared, created for one particular interaction or replaced whenever a new instance is requested.\nA singleton has one instance per bean definition per container by default. Prototype scope produces a new instance when that bean is requested.\nWeb scopes can follow a request or session.\nA singleton checkout service should keep customer-specific data in method inputs or appropriately scoped objects. A prototype injected once into a singleton remains that same reference.\nUse a provider for repeated resolution or a scoped proxy for a shorter web lifetime.\n## Choose the lifetime of a shopping basket\nA scope answers a specific question. If two calls ask Spring for a basket, do they receive the same basket? In a servlet Spring Boot application with Spring Web, place this bean and controller under the application package.\n```java\n@Component\n@SessionScope\nclass Basket {\n    private final AtomicInteger count = new AtomicInteger();\n    public int add() { return count.incrementAndGet(); }\n}\n\n@RestController\nclass BasketController {\n    private final Basket basket;\n    BasketController(Basket basket) { this.basket = basket; }\n    @PostMapping(\"/basket/items\")\n    int add() { return basket.add(); }\n}\n```\nUse java.util.concurrent.atomic.AtomicInteger and Spring's web.context.annotation.SessionScope. Two POSTs with the same session cookie return 1 and 2. A new private browser session starts at 1.\nThe shared controller receives a proxy that looks up the basket for the current session on each call. Changing to request scope resets the counter on every request. This example models a single server.\nA restart can lose an in-memory session.",
    "refs": [
      [
        "Quick Guide to Spring Bean Scopes · Baeldung",
        "https://www.baeldung.com/spring-bean-scopes"
      ],
      [
        "Spring IoC",
        "https://docs.spring.io/spring-framework/reference/core/beans.html"
      ],
      [
        "Bean Scopes",
        "https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html"
      ]
    ]
  },
  "bean-lifecycle": {
    "body": "## From construction to cleanup\nThe Spring bean lifecycle describes how a managed object is created, initialized, made available and eventually destroyed. Some work needs to happen only after all required collaborators are available, while other work must happen when an object is no longer needed. The lifecycle gives these operations a predictable place to run so that individual callers do not have to manage them.\nFor example, a bean that manages a connection pool can validate its settings during startup and close the connections when Spring shuts down the application context.\nConstructor dependencies arrive during construction. Field and setter injection follow. Initialization callbacks such as `@PostConstruct` can use injected values. A post-processor may expose a proxy to callers.\nFor a prototype bean the client normally owns destruction.\n=> Instantiate > Inject > Initialize > Expose > Close context\n## Validate a resource before accepting requests\nA lifecycle hook is a method the container calls at a particular stage. A dictionary service should fail at startup if a required dictionary is missing. Otherwise the application can appear healthy until someone submits the first search.\nIn a Boot 3 project add a file named words.txt under src/main/resources. Import jakarta.annotation.PostConstruct, org.springframework.core.io.ClassPathResource, java.nio.charset.StandardCharsets and java.io.IOException.\n```java\n@Component\nclass Dictionary {\n    private String text;\n    @PostConstruct\n    void load() throws IOException {\n        var file = new ClassPathResource(\"words.txt\");\n        text = file.getContentAsString(StandardCharsets.UTF_8);\n        if (text.isBlank()) throw new IllegalStateException(\"Empty dictionary\");\n    }\n    String text() { return text; }\n}\n```\nThe callback runs after dependencies are supplied. A missing file causes bean creation to fail with an underlying I/O exception. An empty file triggers your explicit message.\nTest both so an operator can distinguish bad data from a packaging error. The resource does not need to exist as a regular file beside the executable JAR.",
    "refs": [
      [
        "Spring PostConstruct and PreDestroy Annotations · Baeldung",
        "https://www.baeldung.com/spring-postconstruct-predestroy"
      ],
      [
        "Spring IoC",
        "https://docs.spring.io/spring-framework/reference/core/beans.html"
      ]
    ]
  },
  "spring-boot": {
    "body": "## What Spring Boot adds to Spring\nSpring Boot starts a Spring application with defaults chosen from dependencies, configuration and beans supplied by the application. Many applications need the same basic infrastructure before their first business operation can run. Boot sets up that infrastructure where it can infer a useful default, while leaving the application free to provide its own settings or replace individual components.\nA starter groups related libraries.\nAuto-configuration provides infrastructure when its conditions match.\n`@SpringBootApplication` combines configuration, component scanning and auto-configuration. `SpringApplication.run` prepares the environment and refreshes an application context.\nIn a servlet web app the context can create an embedded server and register the MVC dispatcher.\n=> main > Read configuration > Create context > Register beans > Start web server\n## Run an endpoint and follow it back to main\nFor this example use a Maven project with Java 21, the Spring Boot 3.5 parent, spring-boot-starter-web and spring-boot-maven-plugin.\nIn a fresh project put the following file at src/main/java/dev/demo/App.java.\n```java\npackage dev.demo;\nimport org.springframework.boot.SpringApplication;\nimport org.springframework.boot.autoconfigure.SpringBootApplication;\nimport org.springframework.web.bind.annotation.*;\n\n@SpringBootApplication\n@RestController\npublic class App {\n    public static void main(String[] args) {\n        SpringApplication.run(App.class, args);\n    }\n\n    @GetMapping(\"/greeting\")\n    String greet(@RequestParam(defaultValue = \"reader\", name = \"name\") String name) {\n        return \"Hello, \" + name;\n    }\n}\n```\nFrom the directory containing pom.xml run **mvn spring-boot:run**. Open http://localhost:8080/greeting?name=Ada and expect Hello, Ada. Omitting the query parameter gives Hello, reader.\nSpringApplication creates the context and starts the embedded web server. The controller maps a GET request to greet. A connection refusal means no server answered on that port.\nA 404 means a server answered but did not find that route.\n## Why a default may be missing\nA dependency can make a class available without creating a usable bean. Conditions can test the classpath, a property and whether an application-defined bean already exists.\nFor example, a custom DataSource can make Boot back away from supplying its default.\nRun a local Boot application with `--debug` and inspect the condition evaluation report for the expected configuration. A negative match explains the missing requirement.\nA controller outside the scan root is a separate discovery issue. Check its package before changing database properties.",
    "refs": [
      [
        "Spring Boot Tutorial - Bootstrap a Simple App · Baeldung",
        "https://www.baeldung.com/spring-boot-start"
      ],
      [
        "Boot auto-configuration",
        "https://docs.spring.io/spring-boot/reference/using/auto-configuration.html"
      ],
      [
        "SpringApplication",
        "https://docs.spring.io/spring-boot/reference/features/spring-application.html"
      ]
    ]
  },
  "configuration-profiles": {
    "body": "## Selecting environment-specific settings\nA Spring profile names a group of configuration or beans that can be activated together. Development, testing and production often require the same business logic with different supporting services. Selecting a profile when the application starts lets you change those choices without rebuilding the program or scattering environment checks throughout its methods.\nA store may use a local mail recorder during development and a real notification client elsewhere while running the same application artifact.\nActivate a profile with `spring.profiles.active`. Use typed `@ConfigurationProperties` for related values and validate them at startup. Several sources can provide the same key, so inspect the winning source when behavior changes.\nKeep secret values out of committed profile files.\n## Run one build with two delivery policies\nA profile is a named selection of configuration. Suppose local development should print email previews and a staging deployment should enqueue messages. Start by making the difference observable without actually sending mail.\nIn a Boot 3 web application add **delivery.mode=preview** to src/main/resources/application.properties and **delivery.mode=queue** to application-staging.properties. Read the setting inside a controller.\n```java\n@RestController\nclass DeliverySettings {\n    private final String mode;\n    DeliverySettings(@Value(\"${delivery.mode}\") String mode) { this.mode = mode; }\n    @GetMapping(\"/delivery-mode\")\n    String mode() { return mode; }\n}\n```\nImport org.springframework.beans.factory.annotation.Value. Run the packaged application as **java -jar app.jar** using your actual JAR name. GET /delivery-mode returns preview.\nRestart with **--spring.profiles.active=staging** appended and expect queue. The profile-specific file overrides the common value. If neither value appears, check command-line properties and environment overrides before changing Java code.\nExpose only harmless values through diagnostics.",
    "refs": [
      [
        "Spring Profiles · Baeldung",
        "https://www.baeldung.com/spring-profiles"
      ],
      [
        "Boot auto-configuration",
        "https://docs.spring.io/spring-boot/reference/using/auto-configuration.html"
      ]
    ]
  },
  "spring-aop": {
    "body": "## How a Spring proxy adds behavior\nAspect-oriented programming (AOP) applies behavior such as timing or transaction management around selected method calls. Some responsibilities apply to many unrelated operations and are easy to implement inconsistently when copied into each method. An aspect defines where that behavior belongs and when it should run in relation to the original operation.\nA pointcut selects calls. Advice is the code that runs before, after or around them.\nA proxy intercepts the call on its way to the target.\nAround advice can call `proceed()` to continue. Skipping it skips the operation. Calling it twice can repeat a charge. A call from one method to another on the same target usually bypasses proxy advice.\nVerify behavior through the injected bean.\n=> Caller > Proxy advice > Target method > Advice completes > Caller\n## Measure a method even when it throws\nAn operation can finish by returning a value or by throwing an exception. Place the timing observation in a finally block so both paths produce evidence.\nAdd spring-boot-starter-aop to a Boot 3 project and put this component in a scanned package. The target must be a Spring-managed class named dev.demo.Catalog.\n```java\n@Aspect\n@Component\nclass Timing {\n    @Around(\"execution(public * dev.demo.Catalog.*(..))\")\n    public Object time(ProceedingJoinPoint call) throws Throwable {\n        long start = System.nanoTime();\n        try {\n            return call.proceed();\n        } finally {\n            long elapsed = System.nanoTime() - start;\n            System.out.println(call.getSignature().getName() + \" ns=\" + elapsed);\n        }\n    }\n}\n```\nUse org.aspectj.lang.ProceedingJoinPoint and org.aspectj.lang.annotation for the aspect annotations. Call a public Catalog method from a controller. You should see its name and elapsed nanoseconds.\nForce an exception and the duration still prints because finally executes. Omitting proceed would skip the target altogether. Calling proceed twice could repeat a database write.",
    "refs": [
      [
        "Introduction to Spring AOP · Baeldung",
        "https://www.baeldung.com/spring-aop"
      ],
      [
        "Spring IoC",
        "https://docs.spring.io/spring-framework/reference/core/beans.html"
      ]
    ]
  },
  "spring-mvc": {
    "body": "## From an HTTP request to a Java method\nSpring MVC is Spring's servlet-based web framework. It translates incoming HTTP requests into calls to application code and turns the results into responses a client can understand. Following this translation helps you decide where to interpret input, where to apply business rules and how to report a failure.\nIts DispatcherServlet receives a request, finds a handler by path and HTTP method, converts input and calls the controller.\nA response converter can turn the result into JSON.\n`@RestController` makes returned values response bodies by default. `@GetMapping` matches a GET request. `@PathVariable` reads part of the path and `@RequestParam` reads a query parameter.\nA `ResponseEntity` lets the method choose status and headers.\n=> GET /products/7 > DispatcherServlet > Controller > JSON converter > HTTP response\n## Returning a product or a missing response\nThis is a controller method for a Spring Boot 3 MVC application. `Product` is a response record and `catalog` is an injected service with `Optional<Product> find(long id)`.\nThe service can read a map or a database without changing this HTTP contract.\n```java\n@GetMapping(\"/products/{id}\")\nResponseEntity<Product> product(@PathVariable(\"id\") long id) {\n    return ResponseEntity.of(catalog.find(id));\n}\n```\nWith `record Product(long id, String name) {}`, a result of `new Product(7, \"Pen\")` gives HTTP 200 and a JSON object containing `id` and `name`. An empty Optional gives 404.\n## Which failures reach the service?\n`GET /products/abc` cannot be converted to a long. Default MVC handling reports 400 before calling the method. An unregistered path also produces 404, but no lookup runs.\nCheck handler mappings before diagnosing a missing database row.",
    "refs": [
      [
        "Spring MVC Tutorial · Baeldung",
        "https://www.baeldung.com/spring-mvc-tutorial"
      ],
      [
        "Spring MVC",
        "https://docs.spring.io/spring-framework/reference/web/webmvc.html"
      ],
      [
        "ResponseEntity",
        "https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/responseentity.html"
      ]
    ]
  },
  "webflux": {
    "body": "## When a request waits without blocking a thread\nSpring WebFlux is a reactive web framework. It lets a request describe what should happen when data becomes available, freeing the thread to work on other requests during the wait. This approach is particularly useful for long-lived connections and responses that arrive in several parts over time.\nIt can serve many connections using a small number of event-loop threads when the underlying operations support nonblocking input and output.\nA publisher signals values, completion or failure to a subscriber.\nA Reactor `Mono` emits at most one value and a `Flux` can emit many. Demand tells the producer how much a subscriber can accept. Blocking JDBC calls on an event loop can stall unrelated requests.\nA servlet application is often simpler for a mostly blocking stack.\n## Return a stream of events as they arrive\nA publisher produces values for a subscriber. Spring WebFlux subscribes to the publisher your controller returns and writes each result to the response. For a separate Java 21 Boot project use spring-boot-starter-webflux without the MVC starter.\nImport reactor.core.publisher.Flux and java.time.Duration.\n```java\n@RestController\nclass TickController {\n    @GetMapping(value = \"/ticks\", produces = \"text/event-stream\")\n    Flux<String> ticks() {\n        return Flux.interval(Duration.ofSeconds(1))\n            .take(3)\n            .map(n -> \"tick \" + n);\n    }\n}\n```\nRun **curl -N http://localhost:8080/ticks**. Expect events numbered 0, 1 and 2 about one second apart, then the response finishes. The return type describes multiple values. take limits the subscription so it does not run forever.\nThe media type allows each event to be delivered separately. A JSON array collected with collectList would wait for completion. Do not call Thread.sleep inside map to simulate a slow client because it can occupy the event loop.",
    "refs": [
      [
        "Guide to Spring WebFlux · Baeldung",
        "https://www.baeldung.com/spring-webflux"
      ],
      [
        "WebFlux",
        "https://docs.spring.io/spring-framework/reference/web/webflux.html"
      ]
    ]
  },
  "http-fundamentals": {
    "body": "## Anatomy of an HTTP exchange\nHTTP is a request and response protocol. It gives independently written clients and servers a common way to describe a requested action and communicate its outcome. Understanding what travels in each direction lets you diagnose whether a failure came from the connection, the request itself or the operation the server attempted.\nA client sends a method, a target, headers and sometimes a body. The server returns a status code, headers and an optional representation.\nFor example, `GET /products/7` asks for one product.\n`Accept` describes formats the client can read. `Content-Type` describes the body actually sent. A 200 carries a successful result, 404 reports no available resource at that address and 503 signals temporary unavailability.\nAn HTTP response can describe failure even when transport succeeded.\n=> Client request > Server routing > Handler > Status and body\n## Read a response without a browser\nSuppose an empty bookstore accepts `GET /books` and returns the following HTTP/1.1 response. The blank line separates the headers from the body.\n```\nHTTP/1.1 200 OK\nContent-Type: application/json\nContent-Length: 2\n\n[]\n```\nRead the first line for the status code. A 200 indicates the server processed the request successfully. Find Content-Type to determine how to interpret the bytes after the blank line.\nAn empty JSON array means the requested collection exists and currently has no members. It is different from a missing individual book.\nCompare GET /books/999 with GET /books/abc. The first identifier is a valid number but has no stored book. The second cannot be converted into the Java long expected by the handler.\nThe first reaches the service and returns 404. The second normally stops during argument binding with 400.",
    "refs": [
      [
        "HTTP semantics",
        "https://www.rfc-editor.org/rfc/rfc9110.html"
      ],
      [
        "REST with Spring Series · Baeldung",
        "https://www.baeldung.com/rest-with-spring-series"
      ]
    ]
  },
  "rest-apis": {
    "body": "## Designing a resource-oriented HTTP API\nREST is an architectural style in which clients interact with resources through representations and a uniform interface. This gives different clients a consistent way to identify something they want to read or change without depending on the server's internal classes. A client uses a resource address, selects an operation and interprets the returned status and data according to the agreed contract.\nA product is a resource. A JSON document with its name and price is one representation.\nThe address identifies the resource independently of the Java class.\nKeep the information needed to interpret each request in the request. HTTP methods communicate intent. Reading a product should have no purchase side effect. Creating an order changes state and needs an explicit retry policy.\n## Products and orders\n|Request|Meaning|Typical success|\n|`GET /products/7`|Read product 7|200 with a product representation|\n|`POST /orders`|Place a new order|201 with a Location header|\n|`GET /orders/42`|Read order 42 as its owner|200 with the current state|\n|`PUT /products/7`|Replace the product as an administrator|200 or 204 for an existing product|\n## Returning the address of a new order\nIn a Spring Boot 3 REST controller, `OrderRequest` carries a product ID and quantity. The injected `orders` service validates them, derives the customer from trusted identity and returns an `OrderView` with an `id()` accessor.\nUse Spring's `ResponseEntity` and `java.net.URI`.\n```java\n@PostMapping(\"/orders\")\nResponseEntity<OrderView> place(@RequestBody OrderRequest request) {\n    OrderView order = orders.place(request);\n    URI location = URI.create(\"/orders/\" + order.id());\n    return ResponseEntity.created(location).body(order);\n}\n```\nIf the new ID is 42, the response has status 201 and `Location: /orders/42`. The caller can retrieve that address with GET. A well-formed request for stock that has just sold out can return 409 with an explanation.\n## Timeouts and duplicate orders\nGET is safe to repeat. Repeating a POST can create another order. If a client may retry after losing the response, store a customer-scoped operation key with the order and return the recorded result for the same request.",
    "refs": [
      [
        "REST with Spring Series · Baeldung",
        "https://www.baeldung.com/rest-with-spring-series"
      ],
      [
        "HTTP semantics",
        "https://www.rfc-editor.org/rfc/rfc9110.html"
      ],
      [
        "ResponseEntity",
        "https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/responseentity.html"
      ]
    ]
  },
  "rest-project": {
    "body": "## From an endpoint to a service contract\nA REST project joins HTTP routing, validation, business rules and storage behind a testable contract. Treating these pieces as one operation helps you decide what clients can safely assume after each response. Work backward from that promise to identify the checks the server must perform and the changes that must be durable before it reports success.\nDefine the successful response and the behavior for invalid, repeated and conflicting requests before deciding how to organize classes.\nFor a catalog API, a client might time out after a book was created. Repeating that request should return the original identity when the client supplies the same operation key.\nA new purchase with identical contents still needs a different key.\n## Trace the retry-safe book creation flow\nAssume a local service accepts `POST /books` on port 8091, stores the supplied title and remembers the response under an Idempotency-Key header. The request contract is enough to understand this Java 21 JShell client. A working server for this example is available in Projects under Atlas Books.\n```java\nimport java.net.http.*;\nimport java.net.URI;\nvar client = HttpClient.newHttpClient();\nvar body = HttpRequest.BodyPublishers.ofString(\"{\\\"title\\\":\\\"Atlas\\\"}\");\nvar post = HttpRequest.newBuilder(URI.create(\"http://127.0.0.1:8091/books\"))\n    .header(\"Content-Type\",\"application/json\")\n    .header(\"Idempotency-Key\",\"atlas-42\").POST(body).build();\nSystem.out.println(client.send(post, HttpResponse.BodyHandlers.ofString()).body());\n```\nRun the final line twice. Compare the IDs, then inspect GET /books. The second response contains the same ID because the server remembered the first operation under that key.\nRebuild the request with the same key but a different title. A 409 prevents a retry from silently changing an existing book. For a new intent, create a new key.",
    "refs": [
      [
        "REST with Spring Series · Baeldung",
        "https://www.baeldung.com/rest-with-spring-series"
      ],
      [
        "HTTP semantics",
        "https://www.rfc-editor.org/rfc/rfc9110.html"
      ]
    ]
  },
  "request-validation": {
    "body": "## Rejecting invalid input at the API boundary\nRequest validation checks whether decoded input satisfies declared rules before business code uses it. This gives callers immediate feedback on mistakes the server can detect from the request alone. By applying the same checks wherever input enters the application, you keep later operations from having to interpret missing values or guess how to handle invalid combinations.\nAn order line needs a product ID and a positive quantity. The fact that the product is still available requires a separate stock decision.\nIn Spring MVC, `@Valid` on a request body triggers validation of the bound value. `@NotNull` requires a value and `@Positive` checks its sign when present. Use a nullable wrapper type when a missing number must be distinguished from zero.\n## Reject invalid requests before saving them\nA request object transfers fields from JSON into Java. Deserialization answers whether the JSON fits the Java types. Validation answers whether those values are acceptable.\nA negative page count is perfectly valid as an int but invalid for a printed book.\nAdd spring-boot-starter-validation alongside the web starter. Use jakarta.validation.Valid and jakarta.validation.constraints in Boot 3.\n```java\nrecord BookInput(@NotBlank String title, @NotNull @Positive Integer pages) {}\n\n@RestController\nclass Preview {\n    @PostMapping(\"/preview\")\n    BookInput preview(@Valid @RequestBody BookInput input) {\n        return input;\n    }\n}\n```\nSend a JSON title of Atlas and pages of 120. Expect a successful echo. Try pages of zero, a missing pages field and a whitespace-only title. Each should produce 400. Integer preserves a missing value as null. @Positive alone allows null, so the separate @NotNull closes that gap.\nThe @Valid annotation is what requests validation of the deserialized object.",
    "refs": [
      [
        "Validation in Spring Boot · Baeldung",
        "https://www.baeldung.com/spring-boot-bean-validation"
      ],
      [
        "Spring MVC",
        "https://docs.spring.io/spring-framework/reference/web/webmvc.html"
      ]
    ]
  },
  "exception-handling": {
    "body": "## Translating a failure into an HTTP response\nAPI exception handling turns Java failures into a predictable status and response body. A client needs enough information to decide whether to fix its input, retry later or stop the operation. Defining a consistent translation between application failures and public responses gives callers that information while keeping implementation details inside the service.\nA missing order may warrant 404, an invalid quantity 400 and an unexpected storage failure 500.\nA stable error code helps clients respond without parsing prose.\n`@ExceptionHandler` selects a handler by exception type. `@RestControllerAdvice` shares mappings across controllers. Preserve diagnostic detail in protected logs and return only information the caller needs.\nA catch-all handler can accidentally turn a client error into a server failure.\n## Give clients a stable failure code\nA caller may need to show a different action for an expired reservation and a missing one. Human-readable messages change, so return a separate machine-readable field.\nWith Spring MVC in Boot 3 define a domain exception and map it using org.springframework.http.ProblemDetail.\n```java\nclass ReservationExpired extends RuntimeException {}\n\n@RestControllerAdvice\nclass ReservationErrors {\n    @ExceptionHandler(ReservationExpired.class)\n    ProblemDetail expired() {\n        var problem = ProblemDetail.forStatus(409);\n        problem.setDetail(\"The hold expired. Reserve a seat again.\");\n        problem.setProperty(\"code\", \"HOLD_EXPIRED\");\n        return problem;\n    }\n}\n```\nThrow new ReservationExpired() when a client tries to confirm a hold that is no longer active. Check that the HTTP status is 409 and the body includes code HOLD_EXPIRED.\nA client can now offer to start over without parsing English. Keep this handler specific. An unexpected database failure needs server-side diagnostics and must not tell the user their hold expired.",
    "refs": [
      [
        "Error Handling for REST with Spring · Baeldung",
        "https://www.baeldung.com/exception-handling-for-rest-with-spring"
      ],
      [
        "Spring MVC",
        "https://docs.spring.io/spring-framework/reference/web/webmvc.html"
      ]
    ]
  },
  "openapi": {
    "body": "## Writing a contract clients can inspect\nOpenAPI describes HTTP operations in a machine-readable document. An explicit contract lets frontend and backend teams agree on the shape of a request and its possible outcomes before both sides are complete. Tools can read the same description to help developers explore an operation and check whether an implementation matches it.\nAn operation can specify path parameters, request media types, response codes and schemas. Tooling can use the description to generate clients or validate examples.\nA path parameter must match its placeholder and be required. A response schema describes the body separately from its HTTP status. Check actual responses against the contract.\nA generated document may miss errors produced by a filter before the controller runs.\n## Describe a lookup before generating a client\nFor a catalog lookup, document both a numeric book ID in the path and the representation returned when a match exists.\nSave this minimal contract as openapi.yaml.\n```\nopenapi: 3.0.3\ninfo: {title: Catalog, version: \"1\"}\npaths:\n  /books/{id}:\n    get:\n      parameters:\n        - name: id\n          in: path\n          required: true\n          schema: {type: integer, format: int64}\n      responses:\n        \"200\":\n          description: Found\n          content:\n            application/json:\n              schema:\n                type: object\n                required: [id, title]\n                properties:\n                  id: {type: integer, format: int64}\n                  title: {type: string}\n        \"404\": {description: Unknown book}\n```\nCompare a real response with the contract. A JSON object containing only title violates the 200 response even though the HTTP operation succeeded. A path parameter must match the placeholder name exactly.\nA documentation generator can infer types from Spring annotations but cannot infer every business outcome. Document the missing-book path explicitly.",
    "refs": [
      [
        "Documenting a Spring REST API Using OpenAPI 3.0 · Baeldung",
        "https://www.baeldung.com/spring-rest-openapi-documentation"
      ],
      [
        "HTTP semantics",
        "https://www.rfc-editor.org/rfc/rfc9110.html"
      ]
    ]
  },
  "pagination": {
    "body": "## Why an order history needs pages\nPagination divides a large ordered result into bounded batches. Most readers need only a small part of a collection at a time. The client asks for a limited number of results starting at a particular position, and the server returns that portion in a predictable order so the next request can continue where the last one ended.\nAn order history page can display the newest 20 purchases without loading years of records into the database client, Java heap and browser.\nSearch results, admin reports and activity feeds use the same technique.\nA request chooses a position, page size and sort order. For a zero-based page number the offset equals `page * size`. With 43 orders and size 20, page 2 skips 40 orders and returns three.\nA page beyond the end returns an empty list.\n## Following a request through Spring Boot\nFor `GET /orders?page=1&size=20`, the server should read the second batch for the signed-in customer. Validate the numbers before creating the request. A sensible policy for this example allows page numbers from zero and sizes from 1 through 100.\n=> Read page and size > Validate limits > Apply customer filter > Sort and fetch > Return content\nIn Spring Boot 3 with Spring Data JPA, assume an entity `Purchase` with Long fields `id` and `customerId` and a non-null timestamp `createdAt`. The following fragments use Spring Data's domain types and `JpaRepository`.\nThe repository method restricts the result to one customer.\n```java\ninterface Orders extends JpaRepository<Purchase, Long> {\n    Slice<Purchase> findByCustomerId(Long customerId, Pageable page);\n}\n```\nIn the service, `orders` is the injected repository. Get `customerId` from the authenticated account. The integer parameters `page` and `size` come from the request.\n```java\nif (page < 0 || size < 1 || size > 100) {\n    throw new IllegalArgumentException(\"Invalid page or size\");\n}\nvar sort = Sort.by(Sort.Direction.DESC, \"createdAt\", \"id\");\nvar request = PageRequest.of(page, size, sort);\nvar batch = orders.findByCustomerId(customerId, request);\nvar items = batch.getContent();\nboolean more = batch.hasNext();\n```\nMap invalid input to HTTP 400 at the web boundary. Return a response containing just the allowed order fields and `more`. With 43 matching orders, page 1 contains 20 items and `more` is true.\nThe last page has three and `more` is false.\n## Page, Slice or cursor?\n|Approach|What the client gets|Cost|\n|Page|Content and total pages|Can require a separate count query|\n|Slice|Content and a next-batch flag|Can fetch one extra row to test for more|\n|Cursor|A position for the next request|Requires a stable ordering and cursor validation|\nFor numbered navigation, change the repository return type to `Page<Purchase>` and use `getTotalPages()`. A Slice still uses an offset with this PageRequest. Omitting the count does not make a very deep offset cheap.\n## How the database finds the next batch\nOffset pagination may skip thousands of rows before returning the desired twenty. Keyset pagination uses the last returned sort values to resume. For PostgreSQL, assume an orders table with matching snake_case columns.\nThe parameters are the authenticated customer ID and the last timestamp and ID from the previous batch.\n```sql\nSELECT id, created_at\nFROM orders\nWHERE customer_id = ?\n  AND (created_at, id) < (?, ?)\nORDER BY created_at DESC, id DESC\nLIMIT 21;\n```\nOmit the tuple condition for the first request. Return at most 20 rows. If row 21 exists, build the next cursor from row 20 so row 21 remains eligible. An index on `(customer_id, created_at DESC, id DESC)` supports this access pattern.\n## Duplicate and missing orders\nSeveral orders can share a timestamp. The unique ID breaks ties. An insert at the top between offset requests can shift an order onto two pages. A cursor avoids that particular shift but cannot freeze updates to the sort key.\nUse an immutable order and a consistent snapshot when an exact export is required.",
    "refs": [
      [
        "Pagination and Sorting using Spring Data JPA · Baeldung",
        "https://www.baeldung.com/spring-data-jpa-pagination-sorting"
      ],
      [
        "PostgreSQL query plans",
        "https://www.postgresql.org/docs/current/using-explain.html"
      ],
      [
        "Defining Query Methods",
        "https://docs.spring.io/spring-data/commons/reference/repositories/query-methods-details.html"
      ],
      [
        "PageRequest (Spring Data Core 4.1.0 API)",
        "https://docs.spring.io/spring-data/commons/docs/current/api/org/springframework/data/domain/PageRequest.html"
      ],
      [
        "PostgreSQL · LIMIT and OFFSET",
        "https://www.postgresql.org/docs/current/queries-limit.html"
      ]
    ]
  },
  "filtering": {
    "body": "## Expressing which records qualify\nFiltering narrows a result to rows that satisfy selected conditions. It lets a caller describe the records that matter without transferring an entire collection and discarding most of it locally. The server translates the chosen conditions into a query, combining them according to whether all or only some must be satisfied.\nA catalog search might ask for available products costing no more than 500 cents. Apply these conditions before sorting and pagination so each page represents the requested subset.\nCombine independent restrictions with AND and alternative values with OR. Define whether a missing parameter means no restriction and how an empty string differs. Bind values as parameters and restrict sortable fields to a documented list.\n## Combine optional filters without concatenating SQL\nA catalog may accept a minimum price, a category, both or neither. With Spring Data JPA, extend JpaSpecificationExecutor<Product> on the repository. A Specification is a function that constructs a database predicate.\nThe example assumes an entity with integer priceCents and String category fields.\n```java\nstatic Specification<Product> matching(Integer min, String category) {\n    return (root, query, cb) -> {\n        var terms = new java.util.ArrayList<jakarta.persistence.criteria.Predicate>();\n        if (min != null)\n            terms.add(cb.ge(root.get(\"priceCents\"), min));\n        if (category != null)\n            terms.add(cb.equal(root.get(\"category\"), category));\n        return cb.and(terms.toArray(jakarta.persistence.criteria.Predicate[]::new));\n    };\n}\n```\nCall repository.findAll(matching(500, \"books\"), pageable). A book priced at 500 qualifies. A game priced at 900 does not. With no terms the conjunction is true. Keep an account or tenant restriction mandatory even when all user filters are absent.\nOtherwise an empty search could disclose every tenant's products.",
    "refs": [
      [
        "REST Query Language with Spring Data JPA Specifications · Baeldung",
        "https://www.baeldung.com/rest-api-search-language-spring-data-specifications"
      ],
      [
        "Pagination and Sorting using Spring Data JPA · Baeldung",
        "https://www.baeldung.com/spring-data-jpa-pagination-sorting"
      ]
    ]
  },
  "graphql": {
    "body": "## How a query selects response fields\nGraphQL is a typed language for requesting data from an API. Different screens often need different subsets of the same information. The server describes what can be requested, and each client names the fields it needs so related data can be returned together in a predictable structure.\nA schema defines available fields and types. A client submits a selection of fields and the server resolves them into a response with the requested shape.\nA resolver obtains the value of a field. Resolving a customer independently for every order can cause many database calls. Batch related lookups, bound collection sizes and apply authorization at the data boundary even when a field is reached through several queries.\n## Resolve a field from a schema\nIn a Spring Boot project add the GraphQL and web starters. A schema names the fields clients may request. In src/main/resources/graphql/schema.graphqls put these two definitions.\n```\ntype Query { book(id: ID!): Book }\ntype Book { id: ID!, title: String! }\n```\nThe exclamation mark makes id mandatory. Query.book itself is nullable so an unknown ID can produce null. Map that field to a Java method using Spring GraphQL's @QueryMapping and @Argument.\n```java\n@Controller\nclass BookQuery {\n    record Book(String id, String title) {}\n    @QueryMapping\n    Book book(@Argument(\"id\") String id) {\n        return \"42\".equals(id) ? new Book(id, \"Atlas\") : null;\n    }\n}\n```\nPOST a JSON object to /graphql with query set to **{ book(id: 42) { title } }**. The returned data.book contains title but no id because the client never selected it.\nOmitting the required argument fails schema validation before the method executes.",
    "refs": [
      [
        "Annotated Controllers",
        "https://docs.spring.io/spring-graphql/reference/controllers.html"
      ],
      [
        "GraphQL",
        "https://graphql.org/learn/"
      ]
    ]
  },
  "grpc": {
    "body": "## Calling a remote operation with a typed contract\ngRPC is a remote procedure call framework. It lets two applications agree on the operations they offer and the messages those operations accept and return. Tools generate much of the communication code from that agreement, letting developers work with typed values while still handling delays and failures across the network.\nA service definition describes operations and message types. Generated client code encodes arguments and sends a request to a server implementation, often using Protocol Buffers over HTTP/2.\nA unary operation returns one response for one request. Streaming operations allow a sequence in either direction. Reserve removed field numbers so older messages remain interpretable.\nSet a deadline because even a local-looking method call can wait on a network.\n## Define and implement a unary method\nA unary RPC accepts one message and returns one message. Protocol Buffers assigns numeric tags to fields. Those numbers identify fields on the wire so renaming a Java property is different from reusing a tag.\nIn a Java build configured with protoc and the grpc-java plugin, place this definition in src/main/proto/catalog.proto.\n```\nsyntax = \"proto3\";\noption java_multiple_files = true;\npackage demo;\nservice Catalog { rpc Lookup(BookId) returns (Title); }\nmessage BookId { int64 id = 1; }\nmessage Title { string text = 1; }\n```\nAfter generation extend CatalogGrpc.CatalogImplBase. Override lookup(BookId request, StreamObserver<Title> reply). For ID 42 call reply.onNext(Title.newBuilder().setText(\"Atlas\").build()) followed by reply.onCompleted().\nOtherwise call reply.onError(Status.NOT_FOUND.asRuntimeException()) and return.\nRegister the implementation with the server. A blocking stub should receive Atlas for 42 and a NOT_FOUND status for another ID. Give the stub a deadline so an absent server cannot leave a caller waiting indefinitely.",
    "refs": [
      [
        "Basics tutorial | Java | gRPC",
        "https://grpc.io/docs/languages/java/basics/"
      ],
      [
        "gRPC concepts",
        "https://grpc.io/docs/what-is-grpc/core-concepts/"
      ]
    ]
  },
  "websockets": {
    "body": "## A connection that carries messages both ways\nWebSocket keeps a connection open so either endpoint can send messages after the initial handshake. It is useful when the server learns something new at an unpredictable time and the client needs to react immediately. Both sides can send several messages over the same connection, avoiding a separate request for every update.\nA delivery tracker can receive status updates as they happen without repeatedly asking whether an order changed.\nWebSocket defines transport frames. A protocol such as STOMP adds destinations, sends and subscriptions. Check authorization on subscriptions as well as sends. After reconnecting, fetch missed state because a new socket alone does not restore earlier deliveries.\n=> Handshake > Subscribe > Publish update > Deliver to subscribers\n## Trace a STOMP subscription end to end\nSTOMP is a messaging protocol that can run over WebSocket. A destination is an address for a message. In a Boot project with spring-boot-starter-websocket, configure a handshake endpoint and separate prefixes for controller traffic and subscriptions.\n```java\n@Configuration\n@EnableWebSocketMessageBroker\nclass Messaging implements WebSocketMessageBrokerConfigurer {\n    public void registerStompEndpoints(StompEndpointRegistry endpoints) {\n        endpoints.addEndpoint(\"/chat\");\n    }\n    public void configureMessageBroker(MessageBrokerRegistry broker) {\n        broker.setApplicationDestinationPrefixes(\"/app\");\n        broker.enableSimpleBroker(\"/topic\");\n    }\n}\n```\nAdd a @Controller method with @MessageMapping(\"/echo\") and @SendTo(\"/topic/replies\") that returns its String argument. Connect a STOMP client to ws://localhost:8080/chat, subscribe to /topic/replies, then send a plain text body to /app/echo.\nThe reply arrives on the subscription. Connecting without subscribing yields no reply there. This local demonstration broadcasts to every subscriber. Private messages require authenticated destination checks.",
    "refs": [
      [
        "Intro to WebSockets with Spring · Baeldung",
        "https://www.baeldung.com/websockets-spring"
      ],
      [
        "Enable STOMP :: Spring Framework",
        "https://docs.spring.io/spring-framework/reference/web/websocket/stomp/enable.html"
      ]
    ]
  },
  "webhooks": {
    "body": "## Receiving an event over HTTP\nA webhook is an HTTP callback sent when a provider observes an event. This lets a receiving application learn about changes without repeatedly asking another system for its current state. The receiver provides an address for notifications and processes incoming messages as they arrive, even when the original interaction has already ended.\nA payment service can notify an order endpoint about a completed charge even after the buyer closes the page.\nThe receiving service needs a stable event identity.\nVerify the provider's signature over the expected raw bytes before processing, enforce the provider's freshness rules and persist the event before acknowledging it. A timeout can trigger a duplicate delivery.\nNever assume arrival order matches the order of business events.\n## Accept an event twice without sending two emails\nAssume a trusted provider sends a delivery ID with each signed request. Verify the original request bytes with that provider's documented verifier before trusting the ID or parsing the payload.\nCreate a durable inbox in PostgreSQL. The pair of provider and delivery ID is the identity because two providers can choose the same ID.\n```sql\nCREATE TABLE inbox (\n  provider text NOT NULL,\n  delivery_id text NOT NULL,\n  payload jsonb NOT NULL,\n  received_at timestamptz NOT NULL DEFAULT now(),\n  PRIMARY KEY (provider, delivery_id)\n);\n```\nUse INSERT with ON CONFLICT DO NOTHING and commit before acknowledging. A retry of a committed delivery should also receive a success status. Send the identical event twice and check that only one row exists.\nA worker still needs its own idempotency policy because it could crash after sending mail and before recording completion.",
    "refs": [
      [
        "Best practices for using webhooks - GitHub Docs",
        "https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks"
      ],
      [
        "Transactional outbox",
        "https://microservices.io/patterns/data/transactional-outbox.html"
      ]
    ]
  },
  "spring-security": {
    "body": "## How Spring protects a web request\nSpring Security integrates authentication and authorization with a web application. Authentication establishes who the caller is. Authorization checks what that identity may do. Applying these checks consistently matters because a request can reach the application through several entry points. Spring can establish a caller's identity early in the request and make it available wherever a later decision depends on that identity.\nA customer can read their orders while an administrator may inspect inventory across the shop.\nIn a servlet app, a filter chain runs before the MVC controller. The first matching security chain processes the request. Authentication can populate a security context.\nAn authorization rule then checks the request against the available authorities.\n=> HTTP request > Security filters > Identify caller > Check permission > Controller\n## Public products and restricted administration\nFor a Spring Boot 3 servlet application using Spring Security 6, this bean belongs in a configuration class. It assumes a configured account store and HTTP Basic authentication over HTTPS.\nRole names below use the default `ROLE_` prefix.\n```java\n@Bean\nSecurityFilterChain shop(HttpSecurity http) throws Exception {\n    return http.authorizeHttpRequests(auth -> auth\n        .requestMatchers(HttpMethod.GET, \"/products/**\").permitAll()\n        .requestMatchers(\"/admin/**\").hasRole(\"ADMIN\")\n        .requestMatchers(\"/orders/**\").hasAnyRole(\"CUSTOMER\", \"ADMIN\")\n        .anyRequest().denyAll())\n        .httpBasic(Customizer.withDefaults())\n        .build();\n}\n```\nRules are tested in order. `permitAll` lets anyone read product pages. `hasRole(\"ADMIN\")` checks for `ROLE_ADMIN`. The last rule denies requests that did not match. A product POST needs a separate rule if it should be allowed.\n## Reading the result\n|GET request|Identity|Expected outcome with mapped handlers|\n|`/products/7`|Anonymous|Controller can run|\n|`/admin/stock`|Anonymous API client|401 asks for authentication|\n|`/admin/stock`|Customer only|403 denies access|\n|`/admin/stock`|Administrator|Controller can run|\n## Where route rules stop\nPassing the orders rule lets a customer reach the handler. The service must still constrain each lookup to the authenticated account. Check two customers requesting the same ID.\nKeep CSRF protection for browser requests that automatically send credentials. A denied write may be missing its CSRF token even when its role is correct.",
    "refs": [
      [
        "Authorize HttpServletRequests :: Spring Security",
        "https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html"
      ],
      [
        "Servlet Authentication Architecture :: Spring Security",
        "https://docs.spring.io/spring-security/reference/servlet/authentication/architecture.html"
      ],
      [
        "Architecture",
        "https://docs.spring.io/spring-security/reference/servlet/architecture.html"
      ]
    ]
  },
  "authentication": {
    "body": "## How a request gets an identity\nAuthentication checks evidence such as a password or a trusted access token and establishes the caller's identity. An application needs a reliable way to distinguish a verified identity from an unsupported claim made by a client. Once the evidence has been checked, later parts of the request can use the resulting identity without asking the caller to prove it again.\nIn Spring Security, an Authentication object represents the principal and the authorities granted to it.\nA security filter extracts credentials. An authentication provider checks them and a successful result can be placed in the security context. Read the current principal from that context.\nA customer ID supplied by the browser is an input, never proof of identity.\n## Read identity from the request Spring authenticated\nWith a secured Spring MVC route in a Boot 3 application, declare Authentication as a handler parameter. The framework supplies the current authenticated principal.\n```java\n@RestController\nclass AccountController {\n    @GetMapping(\"/me\")\n    java.util.Map<String,String> me(\n            org.springframework.security.core.Authentication caller) {\n        return java.util.Map.of(\"name\", caller.getName());\n    }\n}\n```\nKeep /me behind an authenticated route rule in a Boot 3 app. Sign in as Ada and request /me?name=Lin. The answer should still identify Ada. The query parameter is ordinary user input and never participates in this decision.\nDo not serialize the whole authentication object because the principal or its details may contain private account information.\n## Session or bearer token?\n|Mode|What a request presents|Where identity comes from|\n|Session|A cookie with an opaque ID|A server-side security context|\n|Bearer token|An Authorization header|Trusted token validation or introspection|\nA valid identity still needs permission for the requested operation. If the account name changes, use a stable identifier for ownership checks. Treat logout and token revocation separately because removing a local session does not invalidate every token already issued.",
    "refs": [
      [
        "Servlet Authentication Architecture :: Spring Security",
        "https://docs.spring.io/spring-security/reference/servlet/authentication/architecture.html"
      ],
      [
        "Authentication Persistence and Session Management :: Spring Security",
        "https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html"
      ]
    ]
  },
  "authorization": {
    "body": "## Which orders may this customer read?\nAuthorization decides whether a principal may perform an action on a particular resource. Knowing who made a request is only the starting point. The application must also consider the requested operation and the relationship between the caller and the data, especially when people with the same role have different permissions over individual records.\nA role can allow all administrators to see a report. A customer reading order 42 also needs a relationship to that specific order.\nEnforce permissions server-side for every relevant operation. Start with a narrow rule, check the requested resource and reject unmatched cases. A hidden button leaves a direct HTTP request possible.\nTest with two customers who have identical roles but own different orders.\n## Enforcing ownership during lookup\nA signed-in customer requests `GET /orders/42`. Assume an orders table with an ID, customer ID and total in cents. Bind the requested ID first and the authenticated customer's internal ID second using a prepared statement.\n```sql\nSELECT id, total_cents\nFROM orders\nWHERE id = ? AND customer_id = ?\n```\nIf order 42 belongs to customer 8, customer 8 gets the row and customer 9 gets no row. Both an absent order and another customer's order can return 404 to avoid revealing existence.\n## Administrator access\nUse a separate administrative operation guarded by an authority such as `ROLE_ADMIN` and audit what it reads. Never allow a query parameter to grant that authority. Apply the same ownership rule to invoices, cancellations and bulk exports.",
    "refs": [
      [
        "Authorize HttpServletRequests :: Spring Security",
        "https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html"
      ],
      [
        "Spring JWT resource server",
        "https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html"
      ]
    ]
  },
  "cookies-and-sessions": {
    "body": "## How a server recognizes a returning browser\nA cookie is a name and value stored by a browser under rules set by the server. Since each HTTP request can arrive independently, an application needs a way to connect a later visit with information established during an earlier one. The browser can return a small identifier that lets the server locate the right state without sending all of that state back and forth.\nA server-side session holds application state associated with an identifier. A session cookie can carry that opaque identifier between independent HTTP requests.\nThe browser sends matching cookies automatically. Secure restricts transmission to secure connections, HttpOnly prevents ordinary script access and SameSite limits some cross-site uses.\nRotate the session ID after login and invalidate it at logout. Avoid placing raw session IDs in logs.\n=> Login > Create session > Set cookie > Next request sends cookie > Load session\n## Watch state survive a second HTTP request\nA session associates temporary server-side state with a client identifier. To see the boundary, add this method to a servlet @RestController with Spring Web and import jakarta.servlet.http.HttpSession.\n```java\n@GetMapping(\"/visit\")\nString visit(HttpSession session) {\n    var first = session.getAttribute(\"firstVisit\");\n    if (first == null) {\n        first = java.time.Instant.now().toString();\n        session.setAttribute(\"firstVisit\", first);\n    }\n    return first.toString();\n}\n```\nRequest /visit twice with the same browser. The first response usually includes a Set-Cookie header containing a session identifier. The second request sends that identifier back.\nBoth responses should display the first timestamp. A new private session normally displays a different timestamp. The cookie does not contain firstVisit in this configuration.\nIf a load balancer sends a later request to a different server, that server needs access to the same session state.",
    "refs": [
      [
        "Authentication Persistence and Session Management :: Spring Security",
        "https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html"
      ],
      [
        "Spring CSRF protection",
        "https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html"
      ]
    ]
  },
  "csrf": {
    "body": "## Why a browser can send an unintended request\nCross-site request forgery (CSRF) tricks a browser into sending a state-changing request with credentials it attaches automatically. A server that checks only for a valid login can mistake automatic browser behavior for an intentional action by the user. Understanding which credentials travel with a request helps you decide when a state-changing operation needs an additional check that another site cannot easily satisfy.\nA customer signed into a store could visit another site that submits a form targeting the store.\nA CSRF token requires evidence the legitimate application supplied in addition to automatically attached credentials. Spring Security checks it for protected unsafe methods.\nKeep reads free of side effects. A cross-origin reading restriction alone cannot stop an unwanted form submission.\n## Understand why a logged-in POST can get 403\nA browser can attach a session cookie to a request even when the user did not initiate the action in your application. A CSRF token lets the server require an additional value that a different site cannot normally obtain.\nFor a same-origin JavaScript client in a Spring Security servlet app, expose the framework token to the authenticated page.\n```java\n@GetMapping(\"/csrf\")\norg.springframework.security.web.csrf.CsrfToken token(\n        org.springframework.security.web.csrf.CsrfToken token) {\n    return token;\n}\n```\nPlace the method in a @RestController. The client fetches /csrf in its existing session, reads the headerName and token fields, and sends that header with its next state-changing request.\nCompare a POST with just the cookie against one with both values. The former should be rejected under normal CSRF protection. Obtain a fresh token after authentication changes.\nKeep the token out of URLs and logs.",
    "refs": [
      [
        "Spring CSRF protection",
        "https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html"
      ],
      [
        "Authentication Persistence and Session Management :: Spring Security",
        "https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html"
      ]
    ]
  },
  "cors": {
    "body": "## Who may read a cross-origin response?\nCross-origin resource sharing (CORS) lets a server tell browsers which other origins may read its responses. An origin consists of scheme, host and port. Browsers normally restrict scripts from reading data supplied by a different origin. A service can grant a specific exception by returning response headers that describe which callers and request types it permits, leaving the browser to enforce that policy.\nA frontend and an API on different ports are different origins.\nFor some requests a browser first sends an OPTIONS preflight naming the proposed method and headers. Configure CORS before authentication rejects that credential-free request.\nUse explicit trusted origins for credentialed access. Non-browser clients still need normal authorization.\n## Permit one frontend to read a session-backed API\nA frontend at http://localhost:5500 and API at http://localhost:8080 are different origins. In a Spring MVC project add this configuration using org.springframework.web.servlet.config.annotation types.\n```java\n@Configuration\nclass Frontend implements WebMvcConfigurer {\n    public void addCorsMappings(CorsRegistry registry) {\n        registry.addMapping(\"/api/**\")\n            .allowedOrigins(\"http://localhost:5500\")\n            .allowedMethods(\"GET\", \"POST\")\n            .allowCredentials(true);\n    }\n}\n```\nIf Spring Security is active, integrate its CORS support with http.cors(Customizer.withDefaults()). A browser client must also request credentials. Inspect the OPTIONS response for the exact allowed origin when a preflight occurs.\nA page loaded from 127.0.0.1 instead of localhost has a different origin. Never solve that discrepancy by reflecting every incoming origin. Authorization and CSRF rules continue to apply.\n## Reading the browser's preflight\nA request with a custom header can cause the browser to send `OPTIONS /api/orders` first. Inspect the Origin, Access-Control-Request-Method and Access-Control-Request-Headers values. The response must allow the requested origin, method and headers for the browser to continue.\nIf a simple request was already sent, the browser may still block the script from reading its response. Check server logs before repeating a write simply because the browser shows a CORS error.",
    "refs": [
      [
        "Spring Security and CORS",
        "https://docs.spring.io/spring-security/reference/servlet/integrations/cors.html"
      ],
      [
        "Authorize HttpServletRequests :: Spring Security",
        "https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html"
      ]
    ]
  },
  "jwt": {
    "body": "## What a signed token proves\nA JSON Web Token (JWT) carries claims such as a subject, issuer, audience and expiration. A service can use these claims to make decisions about a request without retrieving the same identity details from the issuer on every call. Before trusting them, the service needs to establish who issued the token, who should accept it and whether it is still valid.\nA commonly used signed JWT has an encoded header, payload and signature. Its payload is readable by whoever holds it.\nA resource server must establish trust in the issuer and signing keys, restrict accepted algorithms, check the signature, time limits and audience, then enforce permissions.\nDecoding alone establishes none of those guarantees. Keep bearer tokens out of logs.\n## Decide whether an access token belongs to your API\nA token can be validly signed and still be intended for a different service. Configure a Boot 3.5 application using spring-boot-starter-oauth2-resource-server and JWT resource-server support.\nThese application.properties values are examples. Replace them with the issuer and audience registered for the real API.\n```\nspring.security.oauth2.resourceserver.jwt.issuer-uri=https://issuer.example.org\nspring.security.oauth2.resourceserver.jwt.audiences=catalog-api\n```\nThe issuer identifies the trusted authorization server. The audience names the intended recipient. A resource server uses trusted verification keys and checks token claims before accepting the request.\nA token intended only for billing-api should fail authentication even if the same provider issued it. A valid catalog token without a required write scope should pass authentication but fail write authorization.\nDo not store sensitive data in a signed JWT on the assumption its contents are secret.\n## Requiring a scope on a write\nIn a Spring Security 6 servlet API using the OAuth2 resource server starter, this fragment belongs in a SecurityFilterChain bean with a supplied HttpSecurity named `http`.\nIt assumes the issuer and audience properties shown in this article.\n```java\nreturn http.authorizeHttpRequests(auth -> auth\n        .requestMatchers(HttpMethod.POST, \"/orders\")\n        .hasAuthority(\"SCOPE_orders.write\")\n        .anyRequest().authenticated())\n    .oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()))\n    .build();\n```\nWith default scope mapping, a token carrying `orders.write` supplies the indicated authority. Other filters, including CSRF protection when enabled, can still reject a write.\nA scope never establishes ownership of a particular order.",
    "refs": [
      [
        "Spring JWT resource server",
        "https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html"
      ],
      [
        "Servlet Authentication Architecture :: Spring Security",
        "https://docs.spring.io/spring-security/reference/servlet/authentication/architecture.html"
      ]
    ]
  },
  "oauth-2-0": {
    "body": "## Delegating access to a resource\nOAuth 2.0 lets a client obtain limited access to an API through an authorization server. This separates the decision to grant access from the application that ultimately uses it. A resource owner can allow a limited set of operations, and the client receives a credential it can present to the service responsible for enforcing those limits.\nA customer can authorize a reporting app to read orders without giving it the store password.\nA scope describes an allowed category of access.\nIn an authorization code flow with PKCE, the client sends a challenge and later presents its matching verifier when exchanging the returned code. Use a registered redirect URI and protect the browser interaction against forgery.\nThe API validates the access token and checks permissions.\n=> Authorize request > Return code > Exchange with verifier > Access token > API call\n## Separate a browser login from API access\nImagine a reading app that imports a user's bookmarks from another service. The reader consents to a scope such as bookmarks.read at the provider. The reading app should receive permission to fetch those bookmarks without handling the reader's provider password.\nFor a Spring Boot client use spring-boot-starter-oauth2-client. Configure a provider registration with its issuer, registered client ID and approved redirect address.\nKeep client secrets outside source. Enable oauth2Login for a login flow and use the framework's authorized client to obtain an access token for the protected API.\nIn an authorization code flow the browser first returns with a short-lived code. The client exchanges it at the token endpoint. The API call uses the resulting access token.\nInspect the application behavior when access is denied. It should leave existing bookmarks intact and explain why the import could not run. Never log the code or tokens while diagnosing the redirect.",
    "refs": [
      [
        "Spring Security and OpenID Connect · Baeldung",
        "https://www.baeldung.com/spring-security-openid-connect"
      ],
      [
        "Spring JWT resource server",
        "https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html"
      ]
    ]
  },
  "openid-connect": {
    "body": "## Signing in through an identity provider\nOpenID Connect adds an identity layer to OAuth 2.0. An application that delegates sign-in needs a trustworthy answer to which person completed the login and whether that answer was meant for this application. The protocol defines how the provider communicates that result and how the application can verify it before creating a local session.\nA client requests the `openid` scope and receives an ID token describing an authentication event. An access token has a different purpose and is presented to an API.\nUse a maintained client library to validate the ID token's issuer, signature, intended client, lifetime and nonce when used. Store the issuer and subject together as the external identity.\nAn email address may change or later identify someone else.\n## Map a login to a durable local account\nSuppose two providers issue the subject 42. Combining the issuer with the subject keeps those accounts separate even when a display name or contact address changes.\nAfter configuring Spring Security's OAuth client with the openid scope, a controller can receive a verified OidcUser.\n```java\n@GetMapping(\"/identity\")\nString identity(@AuthenticationPrincipal OidcUser user) {\n    return user.getIssuer().toString() + \" / \" + user.getSubject();\n}\n```\nUse this endpoint only as a private diagnostic on an authenticated OIDC login route. In the application, store issuer and subject as separate columns with a unique constraint on the pair.\nIf a user's display name changes, lookup still reaches the same account. If two providers issue the same subject string, the issuer keeps them separate. Keep ID token validation inside the framework.",
    "refs": [
      [
        "OpenID Connect Core",
        "https://openid.net/specs/openid-connect-core-1_0.html"
      ],
      [
        "Spring Security and OpenID Connect · Baeldung",
        "https://www.baeldung.com/spring-security-openid-connect"
      ]
    ]
  },
  "spring-boot-auto-configuration": {
    "body": "## Where a default bean comes from\nSpring Boot auto-configuration registers infrastructure when conditions in a configuration class match the application. Many integrations need similar setup, but their requirements depend on which libraries and settings an application already supplies. Evaluating these conditions at startup lets Spring fill gaps while giving explicit application choices priority where a default is designed to be replaced.\nA library can offer a default clock for timestamps while allowing a store to choose its own.\nThis behavior depends on bean definitions available during configuration.\n=> Discover candidate classes > Check classpath and settings > Check bean definitions > Register matching defaults\nA starter brings in dependencies. An auto-configuration imports definitions. A component scan discovers ordinary application components. Adding a dependency can make a condition true without adding any application component to the scan.\n## A default that backs off\nThis Spring Boot 3 library fragment uses `java.time.Clock`, `@Bean`, `@AutoConfiguration` and `@ConditionalOnMissingBean`. In a library, register its fully qualified class name in `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`.\n```java\n@AutoConfiguration\npublic class ShopTimeConfiguration {\n    @Bean\n    @ConditionalOnMissingBean(Clock.class)\n    Clock shopClock() { return Clock.systemUTC(); }\n}\n```\nWith no Clock supplied, a service can inject the UTC clock. If the application declares its own Clock bean, the condition fails and this default is skipped. The class should be discovered as auto-configuration, outside the application's normal component scan.\n## Diagnosing unexpected matches\nStart a local Boot application with `--debug` and inspect the conditions report. A missing candidate suggests a discovery issue. A negative match points to a condition such as an absent library or an existing bean.\nTwo user-defined clocks can still produce an ambiguous injection. Choose a qualifier when both have a purpose.",
    "refs": [
      [
        "Auto-configuration",
        "https://docs.spring.io/spring-boot/reference/using/auto-configuration.html"
      ],
      [
        "Creating Your Own Auto-configuration",
        "https://docs.spring.io/spring-boot/reference/features/developing-auto-configuration.html"
      ]
    ]
  },
  "security-filter-chains": {
    "body": "## How a security chain is selected\nA security filter chain is an ordered set of checks that a web request passes through before it reaches a controller. Different parts of one application may accept different credentials or enforce different access rules. Selecting the right chain first lets Spring apply the checks intended for that part of the application and stop a rejected request before it can perform any business action.\nIn Spring Security's servlet integration, FilterChainProxy selects the first SecurityFilterChain whose matcher accepts a request. Only that chain's filters run. Inside the chain, authorization rules use their own matchers.\nConfusing these two decisions can leave a route unprotected.\n=> Servlet request > FilterChainProxy > First matching chain > Authentication > Authorization > MVC\n## Restricting administration without a gap\nThese Spring Security 6 beans belong in one security configuration. Assume HTTP Basic over HTTPS, an account store and a role named ADMIN. The administrative chain has priority.\nA second chain handles all remaining requests.\n```java\n@Bean\n@Order(1)\nSecurityFilterChain admin(HttpSecurity http) throws Exception {\n    return http.securityMatcher(\"/admin/**\")\n        .authorizeHttpRequests(a -> a.anyRequest().hasRole(\"ADMIN\"))\n        .httpBasic(Customizer.withDefaults()).build();\n}\n\n@Bean\nSecurityFilterChain fallback(HttpSecurity http) throws Exception {\n    return http.authorizeHttpRequests(a -> a\n        .requestMatchers(HttpMethod.GET, \"/products/**\").permitAll()\n        .anyRequest().denyAll()).build();\n}\n```\nA customer trying GET /admin/stock matches the first chain and is denied. Spring does not proceed to the fallback after denial. An anonymous GET /products/7 uses the second chain.\nGET /internal is rejected there even if a controller exists.\n## Verifying the coverage\nCheck anonymous, authenticated customer and administrator requests against each path. A broad chain ordered first can hide a more specific one. With no matching chain, FilterChainProxy supplies no web protection for that request.\nKeep a catch-all chain and test new routes.",
    "refs": [
      [
        "Architecture",
        "https://docs.spring.io/spring-security/reference/servlet/architecture.html"
      ],
      [
        "Authorize HttpServletRequests",
        "https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html"
      ]
    ]
  }
}
