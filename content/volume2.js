export const volume2=[
  {
    "title": "From Spring startup to a running service",
    "refs": [
      "spring",
      "boot",
      "mvc",
      "flow"
    ],
    "body": "A library service needs a clock to determine which loans are overdue. That small dependency explains why Spring manages objects, how Boot selects defaults and what happens when a request finally arrives.\n",
    "sections": [
      {
        "ids": [
          "dependency-injection",
          "spring-container"
        ],
        "heading": "Who builds the object graph?",
        "body": "If a service calls Instant.now() directly, an overdue calculation depends on the wall clock. Passing a Clock into the constructor lets the same service use UTC in production and a fixed instant in another environment. Dependency injection is this transfer of responsibility to the caller. It works even without a framework.\n```java\n@Configuration\nclass TimeConfig {\n    @Bean Clock clock() { return Clock.systemUTC(); }\n}\n\n@Service\nclass Loans {\n    private final Clock clock;\n    Loans(Clock clock) { this.clock = clock; }\n    boolean overdue(Instant due) {\n        return clock.instant().isAfter(due);\n    }\n}\n```\nSpring's ApplicationContext reads bean definitions, resolves constructor dependencies and creates managed instances. A @Bean method is useful for a class you do not own. A stereotype such as @Service makes your own class eligible for component scanning. When two beans implement the same interface, use a qualifier to express which role the consumer needs. A constructor cycle is often a sign that two services need a third collaborator.\n"
      },
      {
        "ids": [
          "bean-scopes",
          "bean-lifecycle"
        ],
        "heading": "Why a singleton can leak user state",
        "body": "The default scope gives one shared instance per bean definition per container. A request-specific user ID in a singleton field can be overwritten before another request finishes. Keep request data in method parameters or a deliberately scoped object. Injecting a prototype into a singleton resolves that dependency once during construction. Use ObjectProvider when you actually need a fresh instance on each call.\nSpring instantiates the bean, supplies dependencies and runs initialization callbacks such as @PostConstruct. Post-processors can return a wrapper around the target. Shutdown callbacks such as @PreDestroy can release managed resources. Spring does not automatically manage the full destruction lifecycle of a prototype after handing it to the caller.\n"
      },
      {
        "ids": [
          "spring-boot",
          "configuration-profiles",
          "spring-boot-auto-configuration"
        ],
        "heading": "How Boot chooses defaults",
        "body": "@SpringBootApplication combines configuration, component scanning and auto-configuration. The package containing the application class normally defines the scan root. A controller outside it may never be registered, even though its code compiles.\nA starter groups dependencies. Auto-configuration inspects the resulting classpath, configuration properties and existing beans. A condition such as @ConditionalOnMissingBean lets an application override a default. Start with the condition evaluation report when a default surprises you. Adding another annotation before checking why a condition failed can create a second bean instead.\nUse @ConfigurationProperties for related settings, with typed durations and validation. Profiles select groups of configuration. Supply secrets through a deployment-specific secret source. Confirm which profile and property source won when the same build behaves differently in two environments.\n"
      },
      {
        "ids": [
          "spring-aop"
        ],
        "heading": "Where an annotation takes effect",
        "body": "Spring AOP commonly uses an interface proxy or subclass proxy. A caller invokes the wrapper, which runs advice around the target method. This permits timing, transactions and caching without repeating the same boundary code in every method.\nIf importAll calls this.saveOne inside the same object, the call typically bypasses the proxy. A transactional annotation on saveOne may therefore never create the expected transaction. Put the transaction around the actual unit of work or delegate through a separate injected service. A subclass proxy cannot override a final method.\n"
      },
      {
        "ids": [
          "spring-mvc",
          "webflux"
        ],
        "heading": "Choosing an execution model",
        "body": "In MVC the DispatcherServlet selects a handler, resolves arguments, invokes the controller and chooses a response converter. Blocking JDBC fits a conventional servlet request model. Asynchronous MVC can release the initial request thread while supported work completes.\nWebFlux supports nonblocking request processing and demand-aware Reactive Streams. A Mono emits zero or one value and a Flux can emit many. On an event loop, a slow blocking call can delay unrelated requests. Returning Mono.just(repository.findAll()) still executes that repository call immediately. Use compatible clients or isolate unavoidable blocking work on a bounded scheduler. Choose based on the whole dependency chain.\n"
      }
    ]
  },
  {
    "title": "HTTP contracts and service interfaces",
    "refs": [
      "http",
      "mvc",
      "graphql",
      "grpc"
    ],
    "body": "A book catalog needs a stable contract even when a client retries, requests a changing page of data or disconnects in the middle of a response. Follow each choice from client behavior to the database.\n",
    "sections": [
      {
        "ids": [
          "http-fundamentals",
          "rest-apis",
          "rest-project"
        ],
        "heading": "A contract for creating and reading books",
        "body": "HTTP requests express a method, target, headers and sometimes a body. For a resource-oriented catalog, POST /books accepts a title and returns 201 with a Location pointing to the created resource. GET /books/42 returns a representation or 404. A conditional GET with a matching If-None-Match can receive 304 without the full response.\nGET is safe in its intended semantics. PUT to replace a resource is idempotent because repeating the same request should have the same intended effect. DELETE can be idempotent even if a repeat receives 404. A POST that allocates a fresh ID needs an explicit retry strategy.\nTo prevent two editors silently overwriting each other, issue a strong ETag derived from a representation version. Require If-Match when editing. Check the version in the update itself and return 412 on a failed precondition. Checking first and updating later without protection leaves a race.\n"
      },
      {
        "ids": [
          "request-validation",
          "exception-handling",
          "openapi"
        ],
        "heading": "Where invalid data should stop",
        "body": "Separate the request DTO from the persistence entity. With Bean Validation configured, @Valid on the request body applies constraints before the controller proceeds. A title length is a local check. Only a database constraint reliably arbitrates simultaneous claims on a unique ISBN.\n```java\nrecord NewBook(@NotBlank @Size(max = 160) String title) {}\n\n@RestControllerAdvice\nclass Errors {\n    @ExceptionHandler(BookMissing.class)\n    ProblemDetail missing() {\n        return ProblemDetail.forStatusAndDetail(\n            HttpStatus.NOT_FOUND, \"Book not found\");\n    }\n}\n```\nUse 400 for malformed input and 409 for an appropriate state conflict. A storage outage is a server failure. Return a stable error code and a correlation ID without raw exceptions. An OpenAPI description records schemas, authentication, status codes and alternatives. Adding a required request field breaks older callers even if generated server code compiles.\n"
      },
      {
        "ids": [
          "pagination",
          "filtering"
        ],
        "heading": "Why page two sometimes repeats page one",
        "body": "OFFSET counts rows to skip in the current result. If a new order appears at the front, a row from the previous page can reappear. Large offsets also force the engine to traverse entries it will discard. With keyset pagination the next request carries the final sort key from the previous page.\n```sql\nSELECT id, created_at FROM orders\nWHERE customer_id = ? AND (created_at, id) < (?, ?)\nORDER BY created_at DESC, id DESC LIMIT 20\n```\nUse non-null columns and the unique ID as a tie-breaker. An index on customer_id, created_at DESC, id DESC supports this access pattern. Preserve the filter context, recheck tenant access, bind values and allowlist sortable columns. A cursor does not freeze mutable results. A consistent export may require a snapshot.\n"
      },
      {
        "ids": [
          "graphql",
          "grpc"
        ],
        "heading": "Client-selected fields or typed operations",
        "body": "GraphQL defines a schema and lets a client select a response shape. Resolvers load individual fields. Resolving an author separately for each of 100 books can create 101 queries. Batch loads per request and enforce field authorization and complexity limits. A single endpoint can represent radically different workloads.\ngRPC commonly uses Protocol Buffers and generated stubs. A unary method carries one request and one response. Streaming supports repeated messages in either direction. Propagate deadlines and cancellation to avoid wasted downstream work. Reserve removed field numbers to keep new readers from interpreting old payloads incorrectly. Browser clients may require a compatible gateway.\n"
      },
      {
        "ids": [
          "websockets",
          "webhooks"
        ],
        "heading": "Push data across two different boundaries",
        "body": "A WebSocket connection carries frames in both directions. Under STOMP, connecting establishes the protocol session and subscribing requests messages for a destination. Authorize subscriptions as well as sends. Bound outbound buffers and resume from a persisted sequence after a disconnect. An open connection alone gives no history guarantee.\nA webhook is an HTTP callback. Verify the provider's signature over the expected original bytes using its supported library. Deduplicate event IDs, durably record accepted work before acknowledging and process slow tasks asynchronously. Events may arrive out of order, so use versions or reconcile with the sender.\n"
      }
    ]
  },
  {
    "title": "Sessions, tokens and browser boundaries",
    "refs": [
      "security",
      "csrf",
      "cors",
      "oidc"
    ],
    "body": "A member opens a private conversation. Establishing identity answers who is calling. A separate decision must establish that the caller belongs to this conversation, including on reconnects and background requests.\n",
    "sections": [
      {
        "ids": [
          "spring-security",
          "authentication",
          "authorization",
          "security-filter-chains"
        ],
        "heading": "The filter chain and the object check",
        "body": "In servlet applications Spring Security selects a matching SecurityFilterChain. Authentication filters can read credentials and populate a SecurityContext. Authorization rules decide whether the authenticated principal can perform an operation. A typical API returns 401 for absent or invalid credentials and 403 for a valid principal lacking permission.\n```java\n@Bean\nSecurityFilterChain api(HttpSecurity http) throws Exception {\n    return http.authorizeHttpRequests(a -> a\n        .requestMatchers(\"/public/**\").permitAll()\n        .requestMatchers(\"/admin/**\").hasRole(\"ADMIN\")\n        .anyRequest().authenticated())\n        .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))\n        .build();\n}\n```\nThis fragment assumes a configured JWT resource server and authority mapping. Default scope authorities typically begin with SCOPE_. A role check expects an appropriate ROLE_ authority. Matchers are evaluated in order. A route-level check still cannot establish ownership of conversation 42. Query by both conversation ID and authenticated member ID before returning messages.\n"
      },
      {
        "ids": [
          "cookies-and-sessions",
          "csrf",
          "cors"
        ],
        "heading": "What a browser sends automatically",
        "body": "A session cookie usually holds an opaque identifier. The server loads the associated state and can revoke it centrally. Multiple replicas need shared state or an explicit routing policy. Rotate the session ID after authentication and expire sessions deliberately. Secure limits transport to HTTPS and HttpOnly blocks direct script reads. Neither prevents the browser sending an eligible cookie.\nCSRF concerns unwanted actions made with automatically attached credentials. A JWT in a cookie can have this exposure too. Use framework CSRF protection for cookie-authenticated writes, keep safe methods free of state changes and choose an appropriate SameSite setting. A CSRF token must be supplied in a way a cross-site form cannot simply reproduce.\nCORS controls browser access to cross-origin responses. A preflight asks whether an origin, method and headers are allowed. Process it before authentication rejects a request without credentials. Allow explicit trusted origins for credentialed requests. A non-browser client is not constrained by CORS, so server authorization remains essential.\n"
      },
      {
        "ids": [
          "jwt",
          "oauth-2-0",
          "openid-connect"
        ],
        "heading": "Follow the token to its intended recipient",
        "body": "OAuth 2.0 delegates access to a resource. In an authorization code flow with PKCE, a client creates a verifier, sends its challenge during authorization, and presents the verifier when exchanging the returned code. Use the platform's OAuth client, exact redirect registrations and request correlation. OpenID Connect adds identity information for the relying client through an ID token. The API expects an access token intended for that API.\nA signed JWT carries claims the receiver can verify. The payload is normally readable. Configure a trusted issuer and its keys, accepted algorithms, expected audience and time checks through the framework. Decoding JSON is insufficient. In Spring Boot a resource server can use spring.security.oauth2.resourceserver.jwt.issuer-uri and configure audience validation for the API.\nA token can remain valid after a user's permissions change. Short lifetimes reduce the window at the cost of more frequent renewal. Central checks or opaque token introspection offer different revocation and availability trade-offs. Keep credentials out of logs, reject tokens meant for another service and plan for signing-key rotation.\n"
      }
    ]
  }
]
