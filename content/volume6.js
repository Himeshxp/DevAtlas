export const volume6=[
  {
    "title": "System design casebook",
    "refs": [
      "arch",
      "http",
      "outbox",
      "saga"
    ],
    "body": "Each design starts with the operation that must remain correct under concurrent requests. The data model and failure policy follow from that decision. All capacity figures below are illustrative.\n",
    "sections": [
      {
        "ids": [
          "url-shortener-design"
        ],
        "heading": "Short links that can be edited",
        "body": "POST /links accepts a destination and returns a short code. GET /r/{code} resolves it. Store code as a unique key with owner, destination, expiry and version. Limit allowed schemes to the intended web protocols. Generate an opaque random code and retry a uniqueness collision. Sequential IDs encoded in base 62 are compact but reveal nearby identifiers.\nAn editable link should use a temporary redirect with deliberate cache controls. A permanent redirect cached by a browser can bypass later edits. Cache hot lookups by code and expire them no later than the link itself. Remove or version cached entries after a destination change. A disabled abusive link may need a stricter revocation path than an ordinary edit.\nRecord clicks asynchronously so an analytics failure cannot block redirects. Partition by code for lookup, but a viral link still concentrates traffic. Replicate hot entries at the edge and aggregate analytics before writing a single counter.\n"
      },
      {
        "ids": [
          "e-commerce-design"
        ],
        "heading": "Sell the last unit exactly once",
        "body": "POST /orders takes a cart version and idempotency key. Persist order lines with their purchase prices so later catalog edits cannot change a receipt. Keep inventory by SKU and warehouse, and reservations by order line with expiry and state.\n```sql\nUPDATE inventory SET available = available - ?\nWHERE sku = ? AND available >= ?\n```\nBind the same validated positive quantity twice and require one affected row. For multiple items in one database, update in stable SKU order and roll back the order if any item fails. Across services, use a reservation saga. A payment success arriving after reservation expiry must trigger a new availability decision or compensation.\nCache the product catalog separately from authoritative writes. A flash sale can serialize on a single stock row. A queue absorbs bursts but does not add inventory. Partitioning quotas among regions increases parallelism at the cost of capacity temporarily stranded in another region.\n"
      },
      {
        "ids": [
          "notification-design"
        ],
        "heading": "Deliver without spamming the recipient",
        "body": "POST /notifications accepts a business event ID, recipient and template version. Persist the request and return 202 with a status URL. Give each recipient and channel combination a unique delivery ID. Workers resolve preferences and quiet hours, render the template and record attempts and provider IDs.\nSeparate transactional and bulk queues so a newsletter cannot delay account notices. Rate-limit each provider. A timeout after provider acceptance creates an uncertain outcome. Reuse the provider's idempotency key where supported or reconcile status before retrying. Track accepted, delivered and failed as distinct states. Deduplicate signed callbacks and handle late arrivals.\nPartition work by recipient when order matters. Monitor age of the oldest pending delivery per priority. A low queue count can hide one permanently blocked message.\n"
      },
      {
        "ids": [
          "payment-design"
        ],
        "heading": "A timeout is an unknown outcome",
        "body": "POST /payments includes an order ID, amount in defined minor units, currency and idempotency key. Record the intent before contacting a provider. Store attempts separately with unique provider references. Return a stable payment ID for GET /payments/{id}. Keep raw card data outside the application by using a suitable provider integration.\nDistinguish authorization, capture, settlement and refund. After a timeout, keep the attempt pending until an authenticated callback or status lookup resolves it. A fresh payment attempt could charge twice. Apply callbacks conditionally so a late authorization cannot reverse an already captured payment.\nUse immutable balanced ledger entries and record corrections as compensating entries. Reconcile internal transactions against provider reports. Partition historical reporting independently of the transactional ledger. Financial consistency takes priority over displaying an immediate success during a provider outage.\n"
      },
      {
        "ids": [
          "rate-limiting",
          "distributed-rate-limiter"
        ],
        "heading": "Allow bursts without multiplying the quota",
        "body": "A gateway checks a principal and route against a policy before forwarding. A fixed one-minute counter can allow nearly two windows of requests around the boundary. A token bucket stores tokens and last update time. Refill by elapsed seconds times rate, cap at capacity and deduct a token only when one is available.\nWith capacity 10 and refill 2 per second, an empty bucket has 6 tokens after 3 idle seconds. On a shared store, reading, refilling, charging and setting an expiry must be one atomic operation for that key. Use a consistent clock and do not let state expire earlier than a full refill would permit.\nReturn 429 with a suitable Retry-After when the policy rejects a request. Local buckets avoid a network hop but independent replicas multiply allowance. Allocate regional quotas when bounded error is acceptable. Decide explicitly whether an unavailable limiter blocks costly operations or permits degraded read traffic.\n"
      },
      {
        "ids": [
          "chat-design"
        ],
        "heading": "Order messages and recover missed deliveries",
        "body": "POST /conversations/{id}/messages or a WebSocket send carries a client-generated message ID. Verify membership before persistence. Enforce uniqueness on conversation, sender and client ID. Assign an ordered sequence per conversation and acknowledge after durable commit. A retry returns the original sequence.\nPublish committed messages to connection gateways through an outbox. A recipient can reconnect to any gateway and request GET /messages?after=lastSeen. Deduplicate live and replayed messages by server ID. Subscribing before replay and buffering concurrent events closes the gap between fetching history and joining live delivery.\nPartition by conversation for order locality. A very large room creates a hot partition and expensive fanout. Separate sequence assignment from fanout workers. Presence and typing indicators may expire without replay. Message retention and read receipts require durable state.\n"
      },
      {
        "ids": [
          "job-scheduler-design"
        ],
        "heading": "Recover work after a worker disappears",
        "body": "POST /jobs stores schedule, time zone, next run time and a handler reference. A scheduler creates a unique run for each job and scheduled instant. Workers claim due rows in short transactions using a lock strategy such as FOR UPDATE SKIP LOCKED, record a lease and release the transaction before running slow work.\nA crashed worker stops renewing. Another worker can reclaim an expired lease. The original worker might resume, so attach a monotonically increasing fencing token and require the resource to reject older tokens. External calls also need idempotency because a lease cannot undo a completed side effect.\nIndex by status and due time. Partition queues by tenant or workload class. Define whether missed intervals are skipped, combined or replayed, and how ambiguous local times behave during clock changes.\n"
      },
      {
        "ids": [
          "file-storage-design"
        ],
        "heading": "Upload large objects without proxying every byte",
        "body": "POST /uploads verifies quota and records an upload ID, owner, expected length and object key. Issue short-lived upload permissions scoped to that key. Clients send parts directly to private object storage and call POST /uploads/{id}/complete. Verify ownership, expected parts, size and supported integrity metadata before marking a version ready.\nKeep metadata and access rules in a database. GET /files/{id} checks the caller and can issue a short-lived download URL. Use opaque versioned keys and avoid letting user-provided filenames determine storage paths. A previously issued URL may remain valid until expiry, so choose its lifetime deliberately.\nObject writes and metadata commits can fail independently. Reconcile unfinished uploads, remove abandoned parts after a grace period and quarantine new content until required checks finish. A CDN reduces repeated downloads but must respect authorization and invalidation policies.\n"
      }
    ]
  }
]
