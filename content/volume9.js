export const volume9=[
  {
    "title": "Explaining engineering decisions in interviews",
    "refs": [
      "java",
      "maps",
      "memory",
      "sql",
      "http",
      "arch"
    ],
    "body": "A strong explanation names the guarantee, shows how the implementation provides it and gives a case where it stops working. The following examples use the same concepts as the Java and backend chapters.\n",
    "sections": [
      {
        "ids": [
          "java-interview-drills"
        ],
        "heading": "Why can a map contain a key that lookup cannot find?",
        "body": "Suppose a Student object hashes its email. After insertion, the application edits that email in place. Iterating still reveals the stored object, but a new lookup computes a different hash and can search a different bucket. Even looking up the same reference can fail.\nI would key the map by an immutable student ID and keep the email in the value. Equal keys must produce equal hash codes, but collisions between unequal keys are legal. Switching to a concurrent map would solve a different problem. It would not make mutable key identity stable.\n"
      },
      {
        "ids": [
          "coding-interview-drills"
        ],
        "heading": "How do you justify a two-pointer solution?",
        "body": "For a sorted pair-sum problem I need to show why each discarded index is safe to remove. When the smallest and largest remaining values sum below the target, the smallest cannot work with any remaining partner. The symmetric argument removes the largest when the sum is too big.\nBoth pointers move inward at most n positions in total. The scan is linear and uses constant extra space. If the input is unsorted I must account for sorting and preserve original indices if they are part of the result. I would use a wider type for the sum if int overflow is possible.\n"
      },
      {
        "ids": [
          "concurrency-interview-drills"
        ],
        "heading": "Why can a volatile counter lose increments?",
        "body": "Both threads can read 10 before either writes. Each then stores 11. Visibility is compatible with that execution because the read, calculation and write were never one atomic operation. An AtomicInteger increment works for one independent value.\nIf I need to update both a balance and a transaction count consistently, two atomic fields can expose a mixed snapshot. I would coordinate the invariant with one lock or replace one immutable state object. If several application instances share the balance, a monitor in one JVM is insufficient.\n"
      },
      {
        "ids": [
          "sql-interview-drills"
        ],
        "heading": "What happens when duplicate batches arrive together?",
        "body": "A preliminary SELECT can tell both callers the same key is absent. I would let a unique constraint on device ID and sequence arbitrate competing inserts. PostgreSQL ON CONFLICT DO NOTHING can make equivalent retries harmless. The returned affected count shows which rows were newly inserted.\nThis policy also ignores a later payload that differs under the same key. If corrections are legal, I need a version or a separate correction workflow. A unique key defines identity. It does not define which business value should win.\n"
      },
      {
        "ids": [
          "backend-interview-drills"
        ],
        "heading": "Can a chat service guarantee exactly one delivery?",
        "body": "A server can persist a message and lose the acknowledgement. The client retries using the same message ID. A unique constraint scoped to the conversation and sender ensures one stored message. Delivery to a live socket may still occur more than once.\nI would let clients deduplicate by server ID and recover missed messages from durable history. A WebSocket connection proves transport availability at one moment. It does not establish that the user saw the message. Read receipts are a separate domain event.\n"
      },
      {
        "ids": [
          "project-walkthrough"
        ],
        "heading": "Explain a choice through one request",
        "body": "A useful walkthrough follows input through validation, authorization, state change and response. For a telemetry API the interesting choice might be accepting good readings while retaining invalid ones for inspection. Explain which writes belong to one transaction and what happens if the process fails between chunks.\nSeparate implemented behavior from proposed improvements. A constraint in a migration is concrete evidence. A claimed throughput improvement needs a measured workload, hardware context and comparison. Explaining an unresolved failure accurately is more useful than asserting a system scales without supporting evidence.\n"
      },
      {
        "ids": [
          "system-design-interview"
        ],
        "heading": "When would you introduce a broker?",
        "body": "A synchronous order request should usually wait for the decision that makes the order valid. A receipt email can tolerate delay. Persisting an outbox entry with the order allows the API to respond without waiting for email delivery.\nA broker adds buffering and independent consumers, but also duplicate handling, operational cost and replay policy. For low volume a database-backed worker may suffice. I would revisit that decision when queue age, independent delivery requirements or retention needs justify the added system.\n"
      }
    ]
  }
]
