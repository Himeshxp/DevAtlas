export const volume4=[
  {
    "title": "Redis and the cost of stale data",
    "refs": [
      "redis",
      "persistence",
      "evict",
      "cache",
      "caffeine"
    ],
    "body": "A product page reads a title thousands of times between edits. A cache helps only if the application knows which copy is authoritative, how stale a result may be and what to do when that copy disappears.\n",
    "sections": [
      {
        "ids": [
          "redis",
          "ttl",
          "spring-redis-caching"
        ],
        "heading": "A key has a lifetime and a memory cost",
        "body": "Redis keeps working data in memory. A string can hold a serialized product, a hash can hold fields, a set records membership, a sorted set ranks members by score, and a stream retains entries for consumption. Pick the operation first. A leaderboard benefits from ordered scores while a product lookup needs only one key.\nRedis primarily serializes command execution on a shard. A single INCR is atomic, while a client GET followed by SET can interleave with another client. Pipelining reduces round trips without making a batch atomic. Large blocking commands and oversized values delay other clients on the same shard.\n**SET product:42 Atlas EX 60** installs a value with an expiry. TTL bounds its intended lifetime. Expiration can happen on access or during active cleanup. Under memory pressure, an eviction policy such as allkeys-lru can drop a key before its TTL. A noeviction policy can reject writes. Never make correctness depend on a cached key surviving its entire TTL.\n"
      },
      {
        "ids": [
          "caching-strategies",
          "caffeine",
          "distributed-caching"
        ],
        "heading": "Trace a cache miss through Spring",
        "body": "With cache-aside the application checks the cache, loads a miss from the database and stores a copy. A local Caffeine cache avoids network latency but each JVM has its own view. A shared Redis cache reduces duplicated entries and adds network failure modes. A two-level design must invalidate or expire both levels.\n```java\n@Bean\nRedisCacheConfiguration defaults() {\n    return RedisCacheConfiguration.defaultCacheConfig()\n        .entryTtl(Duration.ofMinutes(2))\n        .disableCachingNullValues();\n}\n\n@Cacheable(cacheNames = \"products\", key = \"#id\")\npublic ProductView get(long id) {\n    return repository.viewById(id).orElseThrow(ProductMissing::new);\n}\n```\nFor a Boot 3 application use the cache and data-redis starters, @EnableCaching, a Redis cache manager using the configuration and an explicit compatible value serializer. Call the public method through the Spring proxy. Include tenant, locale or permission scope in the key when they change the result. Prefer immutable response data to managed entities.\nConsider a read that fetches version 1. Another request commits version 2 and evicts the cache. The slow first reader then puts version 1 back. Eviction after commit avoids exposing a rolled-back write but cannot close this race by itself. Use bounded TTLs for tolerable staleness, version checks or coordinated invalidation for stronger requirements, and bypass caches for authoritative decisions.\nStagger expiries and coalesce concurrent misses for the same key. A Redis outage can otherwise send the full request rate to the database. Bound fallback concurrency, use short timeouts and monitor hit rate, eviction rate, error rate and origin latency together.\n"
      },
      {
        "ids": [
          "redis-persistence"
        ],
        "heading": "Restart and failover have different risks",
        "body": "RDB snapshots capture point-in-time state. Restoring a snapshot can lose later writes. AOF records write operations and its fsync policy trades durability against write cost. Rewriting the log compacts history. A snapshot or rewrite can require extra memory while data changes.\nReplication copies state to other instances, commonly asynchronously. A promoted replica can lack an acknowledged update. Replication also propagates mistakes and does not replace backups. For disposable cache data, plan how to refill safely. For authoritative state, specify the recovery point, restore procedure and acceptable failover behavior before choosing a deployment.\n"
      }
    ]
  },
  {
    "title": "Messaging and delivery semantics",
    "refs": [
      "kafka",
      "events",
      "rabbit"
    ],
    "body": "An order API wants to acknowledge a purchase before a slow email provider responds. A broker decouples their timing, but every boundary introduces a new question about who has durably accepted the work.\n",
    "sections": [
      {
        "ids": [
          "messaging",
          "rabbitmq",
          "delivery-semantics"
        ],
        "heading": "A publisher confirmation is not a delivery receipt",
        "body": "In RabbitMQ producers publish to exchanges. Bindings route messages to queues according to the exchange type and routing key. A direct exchange matches a key, a topic exchange matches patterns and fanout routes to all bound queues. Consumers of the same queue normally share work. Independent billing and email consumers need independently retained deliveries.\nA publisher confirm reports broker handling of the publish. Routing failures need separate handling, for example mandatory returns. A consumer acknowledgement tells the broker that processing is complete. Acknowledge before committing and a crash can lose work. Acknowledge after committing and a crash can cause redelivery.\nBound unacknowledged work with prefetch. Immediate requeue of permanently invalid input can create a hot loop. Separate transient failures from invalid messages, retain error context and make replay observable.\n"
      },
      {
        "ids": [
          "kafka",
          "partitions",
          "offsets",
          "consumer-groups",
          "kafka-replication"
        ],
        "heading": "What the offset actually records",
        "body": "Kafka stores a topic as partitioned append-only logs. A record has an offset within its partition. Retention or compaction controls how long data remains independently of one consumer reading it. A partition leader handles writes and replicas copy the log. With acks=all the required in-sync replicas must acknowledge, and min.insync.replicas determines when writes may be refused.\nA key such as order ID usually routes events for that order to the same partition under a stable partitioning strategy. Ordering is per partition. Adding partitions may change the future mapping. A consumer group assigns a partition to at most one active member at a time under ordinary group consumption. With three partitions and five group members, at most three consume partitions concurrently. A second group tracks its own position.\nAfter processing offset 17, the normal committed next position is 18. If processing 18 fails and another worker commits 20, the group can skip unfinished work. Track the contiguous completed prefix when processing asynchronously. A rebalance can transfer ownership while old work is still running, so durable deduplication remains valuable.\n```java\n@KafkaListener(topics = \"orders\", groupId = \"billing\")\npublic void receive(OrderPlaced event) {\n    billing.applyOnce(event.id(), event.orderId());\n}\n```\nSpring Kafka invokes the listener through a container. Configure deserialization, acknowledgement mode, retry policy and transaction boundaries explicitly. A broker transaction can coordinate produced Kafka records and consumed offsets. It does not automatically include an unrelated payment API or database.\n"
      },
      {
        "ids": [
          "dead-letter-queues",
          "event-driven-systems"
        ],
        "heading": "What to do when one event cannot be consumed",
        "body": "A transient network failure may deserve bounded retries with jitter. A schema mismatch usually needs a code or data fix. A dead-letter destination preserves the failed event, original topic and offset, error category and attempt count. Monitor its age and assign an owner. Redact sensitive fields before logging.\nMoving one failed item aside can allow a later event for the same order to run first. If order matters, pause that key or partition or enforce aggregate versions. Consumers should tolerate unknown optional fields and reject incompatible required changes explicitly. Replaying a repaired event should not repeat a completed charge.\n"
      }
    ]
  },
  {
    "title": "Reliable workflows across services",
    "refs": [
      "outbox",
      "saga",
      "arch"
    ],
    "body": "Writing to two systems creates two independent failure points. Start by identifying the durable state that survives a process crash and how the next worker will know what remains to be done.\n",
    "sections": [
      {
        "ids": [
          "idempotency",
          "transactional-outbox",
          "cdc"
        ],
        "heading": "Close the gap between a commit and a publish",
        "body": "A client sends an order and loses the response. Store its idempotency key scoped to the caller and operation, a request fingerprint and the outcome. A uniqueness constraint chooses one winner. Return the original outcome for an equivalent retry and reject reuse with different input. Set a retention window longer than the supported retry horizon.\nPublishing before database commit risks a message about a rolled-back order. Publishing after commit risks losing the message on a crash. Insert both the order and an outbox row in one local transaction.\n```sql\nBEGIN;\nINSERT INTO orders(id, status) VALUES (42, 'PLACED');\nINSERT INTO outbox(event_id, aggregate_id, kind)\nVALUES ('order-42-v1', 42, 'OrderPlaced');\nCOMMIT;\n```\nA relay polls pending rows or uses change data capture to read committed changes from the database log. If it crashes after publishing but before recording success, it can publish again. In the consumer, insert the event ID into a unique inbox table and update business state in the same transaction only for a new ID. Monitor relay lag, retained logs and oldest unpublished row.\n"
      },
      {
        "ids": [
          "cqrs",
          "event-sourcing"
        ],
        "heading": "Separate how you read from what you store",
        "body": "CQRS separates the write model that enforces rules from the query model that serves reads. Both can use one database. An asynchronous projection may lag, so return a write version and let a read indicate which version it represents.\nEvent sourcing makes a sequence of domain events the source of truth. Append an event with an expected stream version to detect concurrent edits. Rebuild a projection by replaying events in order. Snapshots shorten replay but require versioning too. Avoid repeating external side effects during rebuilds. A conventional database plus outbox retains current state as the authority and does not require event sourcing.\n"
      },
      {
        "ids": [
          "sagas",
          "distributed-transactions"
        ],
        "heading": "Compensation has business semantics",
        "body": "In a checkout saga, create a pending order, reserve stock, authorize payment and confirm. If authorization fails, release the reservation. If confirmation fails after capture, a refund may be necessary. A refund is a new action with its own failure modes. Persist each step and its correlation ID so another worker can resume.\nOrchestration places the transition logic in a coordinator. Choreography lets participants react to events, which reduces central control but can obscure the overall state. Two-phase commit instead asks participants to prepare and then follow a commit decision. Prepared participants can hold locks while waiting for recovery. Use it only when all participants support the protocol and the availability cost is acceptable.\n"
      }
    ]
  }
]
