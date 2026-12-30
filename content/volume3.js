export const volume3=[
  {
    "title": "Relational design and query plans",
    "refs": [
      "sql",
      "sqlplan",
      "mongo"
    ],
    "body": "A telemetry service receives repeated batches from thousands of devices. Decide which facts are unique, how reports interpret missing readings and which access patterns deserve an index.\n",
    "sections": [
      {
        "ids": [
          "relational-modeling",
          "keys-and-constraints",
          "normalization"
        ],
        "heading": "Decide what a row means",
        "body": "A device belongs to a zone. A reading belongs to one device at a sequence number. Two devices can both report sequence 7, so sequence alone cannot identify a reading. A composite primary key enforces the pair even when two requests race.\n```sql\nCREATE TABLE reading (\n    device_id bigint REFERENCES device(id),\n    seq bigint CHECK (seq >= 0),\n    measured_at timestamptz NOT NULL,\n    value numeric NOT NULL,\n    PRIMARY KEY (device_id, seq)\n);\n```\nThe primary key also makes its columns non-null. A foreign key prevents a reference to a missing device. In PostgreSQL an ordinary unique constraint can allow several nulls, so make nullability explicit. A generated surrogate ID alone would not reject duplicate device sequences.\nIf the zone name depends on the zone ID, repeating it in every reading makes renames inconsistent. Move zone facts to a zone table. Second normal form removes partial dependencies on a composite candidate key. Third normal form also addresses dependencies through other non-key attributes. If reports need the historical zone, model dated assignments or capture that fact at measurement time.\n"
      },
      {
        "ids": [
          "sql-basics",
          "joins",
          "aggregations",
          "window-functions"
        ],
        "heading": "One query can answer two different questions",
        "body": "WHERE filters rows before grouping. GROUP BY collapses rows and HAVING filters groups. A LEFT JOIN preserves unmatched devices, but moving the right-side date condition into WHERE can remove them. Count a non-null reading column because COUNT(*) would count the unmatched device row too.\n```sql\nSELECT d.id, count(r.seq) AS received\nFROM device d LEFT JOIN reading r\n  ON r.device_id = d.id AND r.measured_at >= ?\nGROUP BY d.id\nORDER BY d.id\n```\nA window function computes across related rows without collapsing the result. For each reading, lag(seq) over (partition by device_id order by seq) gives the preceding observed sequence. A jump from 7 to 10 suggests 8 and 9 are missing. It cannot tell whether 11 is late or never expected. A silent device needs a separate expectation such as a heartbeat or schedule.\n"
      },
      {
        "ids": [
          "indexes",
          "query-plans",
          "query-optimization"
        ],
        "heading": "Read the plan before adding another index",
        "body": "PostgreSQL B-trees maintain ordered entries. A lookup descends from the root to a leaf and may follow references to heap rows to check visibility and retrieve data. An index on (device_id, measured_at DESC) can seek to a device and scan its newest readings. The primary key ordered by sequence may not provide measurement order when clocks drift.\n```sql\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT seq, value FROM reading\nWHERE device_id = 8\nORDER BY measured_at DESC LIMIT 30\n```\nCompare estimated and actual row counts, loops, buffer hits and reads. Per-loop actual row counts can hide substantial repeated work. A large estimate error suggests stale statistics or correlated filters. A sequential scan can be cheaper when most rows qualify. An index consumes space and adds write work, so verify the plan against representative data. ANALYZE executes the statement, including changes made by a write.\n"
      },
      {
        "ids": [
          "document-databases",
          "mongodb",
          "key-value-stores"
        ],
        "heading": "When the read boundary is the data model",
        "body": "A key-value store locates a value by key. Secondary questions such as all devices with low battery require additional indexes or a different read model. A document database stores nested data and supports queries over fields. MongoDB can update a single document atomically. Embedding bounded settings with a device often fits that boundary.\nEmbedding every reading in a growing device array creates a hot, unbounded document. Separate measurements by device and time instead. Referencing shared facts avoids redundant copies but shifts work toward joins or extra reads. Choose based on update ownership, growth and the questions the application must answer.\n"
      }
    ]
  },
  {
    "title": "Transactions under contention",
    "refs": [
      "sql",
      "jdbc",
      "tx"
    ],
    "body": "A ticketing system may have one seat and two buyers. A transaction can commit every statement successfully and still violate the rule if no statement encodes the availability check.\n",
    "sections": [
      {
        "ids": [
          "transactions",
          "isolation-levels",
          "mvcc",
          "write-ahead-logging"
        ],
        "heading": "Snapshots and conflicting decisions",
        "body": "MVCC lets readers see a version consistent with their snapshot while another transaction creates a newer version. PostgreSQL Read Committed normally takes a fresh snapshot per statement. Two reads inside the same transaction can therefore return different committed values. PostgreSQL treats Read Uncommitted as Read Committed.\nRepeatable Read supplies a stable transaction snapshot after the first relevant statement. It can still allow write skew. Two doctors both see two people on duty and independently update different rows to go off duty. Neither overwrites the other's row, yet the combined outcome violates the minimum staffing rule.\nSerializable isolation can abort a transaction to prevent an outcome inconsistent with serial execution. Retry the whole decision from a fresh snapshot when appropriate. Keep irreversible external calls out of a retryable transaction. Long-running snapshots also delay reclamation of old versions.\n"
      },
      {
        "ids": [
          "database-locking",
          "optimistic-locking"
        ],
        "heading": "Encode the condition in the write",
        "body": "```sql\nUPDATE seat SET owner_id = ?, version = version + 1\nWHERE show_id = ? AND seat_no = ?\n  AND owner_id IS NULL AND version = ?\n```\nWith a unique show and seat pair, one affected row means success. Zero means a stale version, an occupied seat or a missing record. The version check is optimistic concurrency control. A client can reload and decide whether retrying still makes sense.\nSELECT FOR UPDATE locks selected existing rows until transaction completion. It can simplify a multi-step decision under high contention but makes other writers wait. It cannot lock a missing row in the same way. Use uniqueness for competing inserts. Take locks in a consistent order and keep remote calls outside the critical section.\n"
      },
      {
        "ids": [
          "jdbc",
          "connection-pooling"
        ],
        "heading": "What a borrowed connection owns",
        "body": "A JDBC Connection carries transaction and session state. With auto-commit enabled each completed statement normally commits independently. For a multi-step transfer, borrow one connection, disable auto-commit, check both affected counts, commit on success and roll back failures before returning the connection.\n```java\ntry (Connection c = dataSource.getConnection();\n     PreparedStatement q = c.prepareStatement(\n         \"select title from book where id = ?\")) {\n    q.setLong(1, id);\n    try (ResultSet r = q.executeQuery()) {\n        return r.next() ? Optional.of(r.getString(1)) : Optional.empty();\n    }\n}\n```\nPrepared statements bind values separately from SQL structure. Identifiers still need an allowlist. With a pool, close normally returns the logical connection. Watch acquisition time, time held and query time separately. Ten replicas configured for twenty connections can request two hundred database sessions. Enlarging every pool can increase contention on the same database.\n"
      }
    ]
  },
  {
    "title": "Hibernate from entity to SQL",
    "refs": [
      "orm",
      "tx",
      "flyway",
      "liquibase"
    ],
    "body": "Consider a page of orders with customer names and line items. A repository method hides much of the SQL, but the persistence context, transaction and fetch plan still determine performance and correctness.\n",
    "sections": [
      {
        "ids": [
          "jpa-and-hibernate",
          "persistence-context",
          "entity-lifecycle",
          "dirty-checking",
          "hibernate-fetch-plans"
        ],
        "heading": "When an ordinary assignment becomes an update",
        "body": "Jakarta Persistence defines a mapping and lifecycle API. Hibernate implements it. An EntityManager maintains a persistence context containing managed instances. Loading an entity twice by its primary key in the same context normally yields the same managed identity. This first-level cache does not mean every query avoids the database.\nA new instance becomes managed through persist. Detaching or closing the context leaves an ordinary Java object whose later changes are not tracked. merge copies state into a managed instance and returns it. Continue with that returned instance. remove schedules deletion of a managed entity.\n```java\n@Transactional\npublic void rename(long id, String title) {\n    Book book = entityManager.find(Book.class, id);\n    if (book == null) throw new BookMissing();\n    book.rename(title);\n}\n```\nHibernate can compare managed state with a snapshot or track changes through enhancement. At flush it synchronizes pending changes with SQL. Flush may occur before a query or during commit. A successful flush can still be rolled back. A detached book changed outside this boundary does not get this behavior.\n"
      },
      {
        "ids": [
          "entity-relationships",
          "n-1-queries"
        ],
        "heading": "The hidden query inside a loop",
        "body": "The side holding a foreign key typically owns a bidirectional many-to-one association. mappedBy names the owning property on the other side. Keep both Java references consistent. Cascading a persistence operation and deciding when associations load are independent choices.\nLoading 25 orders and reading each lazy customer can produce one order query plus 25 customer lookups when all are distinct. Repeated customers may hit the persistence context. Switching every association to eager loading can still cause secondary selects or large joins.\n```java\n@Query(\"select o from OrderEntity o join fetch o.customer where o.id in :ids\")\nList<OrderEntity> withCustomer(@Param(\"ids\") List<Long> ids);\n```\nFor a summary, a projection can select only the needed fields. Joining a collection multiplies rows, so paginating a collection fetch join can break page sizing or force in-memory pagination. Page root IDs first, load details for those IDs, and restore the requested ordering. Inspect generated SQL with realistic row counts.\n"
      },
      {
        "ids": [
          "spring-data-jpa",
          "repository-queries",
          "spring-transactions"
        ],
        "heading": "Where to put the transaction",
        "body": "Spring Data creates repository proxies from interfaces. Derived names express simple predicates. JPQL addresses entity properties, while native queries target tables and vendor SQL. A Page may issue a count query. A Slice can answer whether another page exists without computing a full total.\nA service operation that changes an order and reserves inventory needs a transaction spanning both repository calls. REQUIRED normally joins an existing transaction. An inner failure can mark it rollback-only even when caught outside. REQUIRES_NEW uses an independent physical transaction and may need another connection while the outer one is held.\nBy default Spring rolls back on unchecked exceptions and errors. Configure rollback rules when checked failures should abort the work. Proxy self-invocation can skip advice. Bulk JPQL updates bypass managed state, so clear or refresh affected objects before relying on them again.\n"
      },
      {
        "ids": [
          "schema-migrations",
          "flyway",
          "liquibase"
        ],
        "heading": "Evolve a live schema safely",
        "body": "An ORM maps Java values to a schema. A migration tool records the schema changes each environment has applied. Hibernate and Flyway can work together. Let migrations own DDL and use schema validation to detect mismatches.\nFlyway records versioned migrations such as V2__add_book_slug.sql in a history table and checks their checksums. Liquibase tracks changesets identified by author, ID and file path. Preserve applied changes and introduce a new migration for corrections.\nFor a rolling deployment, first add a nullable column. Deploy writers that populate it, backfill older rows in bounded batches, validate the data and then enforce the constraint. Remove the old column only when old application versions no longer depend on it. A code rollback alone cannot reconstruct discarded data.\n"
      }
    ]
  }
]
