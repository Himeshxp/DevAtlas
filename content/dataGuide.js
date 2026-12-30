export const dataGuide={
  "relational-modeling": {
    "body": "## Entities, rows and relationships\nRelational modeling expresses facts as rows in tables. A key identifies one row and a foreign key links it to a row elsewhere. This gives each fact a clear home while letting you combine related information for different questions. Understanding the relationships helps you decide which values belong together and where the database should prevent conflicting records.\nStart by deciding what one row represents.\nA customer can place many orders, so a customer identifier belongs on each order.\nWhen each side can have several matches, create a linking table. An order line links a product to an order and records facts about that purchase, including quantity and price at checkout.\nA later change to the catalog price must leave the receipt intact.\n## Let one student enroll in several courses\nA student can take many courses and a course can have many students. This is a many-to-many relationship. A column named course_ids on the student row makes questions like “who joined Java last month?” awkward because each value contains a second collection.\nInstead, give the act of joining its own table. Run this in an empty PostgreSQL session.\n```sql\nCREATE TEMP TABLE student(id int PRIMARY KEY);\nCREATE TEMP TABLE course(id int PRIMARY KEY);\nCREATE TEMP TABLE enrollment(\n  student_id int REFERENCES student,\n  course_id int REFERENCES course,\n  joined_on date NOT NULL,\n  PRIMARY KEY (student_id, course_id)\n);\nINSERT INTO student VALUES (1);\nINSERT INTO course VALUES (8), (9);\nINSERT INTO enrollment VALUES\n  (1, 8, CURRENT_DATE), (1, 9, CURRENT_DATE);\nSELECT count(*) FROM enrollment WHERE student_id = 1;\n```\nThe result is 2. The date belongs on the relationship because the same student may join different courses on different days. If retaking a course is valid, include an offering or term in the identity.\nChanging that single rule changes which duplicates should be rejected.",
    "refs": [
      [
        "Constraints and primary keys · PostgreSQL",
        "https://www.postgresql.org/docs/current/ddl-constraints.html"
      ]
    ]
  },
  "keys-and-constraints": {
    "body": "## Rules the database enforces\nA constraint rejects data that violates a declared rule. A primary key gives each row a unique, non-null identity. A foreign key requires a matching referenced value when present. Keeping important rules in the database means every writer must satisfy them, even when several programs share the same tables. You choose a constraint by asking which combinations of missing, repeated or unrelated values would make the data invalid.\nA unique constraint can protect a second identifier such as an order reference.\nTwo requests can both pass an application check for a missing record. A database uniqueness constraint arbitrates the competing inserts. Use `NOT NULL` alongside `CHECK (quantity > 0)` because an unknown check result can pass.\n## Make duplicate likes impossible\nA constraint is a rule enforced by the database for every writer, including scripts and other applications. A primary key identifies one row. A composite key uses several columns together.\nIn this PostgreSQL example the pair of reader and article identifies a like.\n```sql\nCREATE TEMP TABLE likes(\n  reader_id bigint,\n  article_id bigint,\n  stars int NOT NULL CHECK (stars BETWEEN 1 AND 5),\n  PRIMARY KEY (reader_id, article_id)\n);\nINSERT INTO likes VALUES (7,12,5);\nINSERT INTO likes VALUES (7,12,3)\nON CONFLICT (reader_id, article_id)\nDO UPDATE SET stars = EXCLUDED.stars;\nSELECT * FROM likes;\n```\nThe one result is (7,12,3). EXCLUDED represents the proposed row that collided with an existing key. To preserve the first rating instead, use DO NOTHING. The difference is product behavior.\nA retry and a deliberate rating change may need different endpoints. Keep NOT NULL because a CHECK expression evaluating to unknown can otherwise let a missing value through.",
    "refs": [
      [
        "Constraints and primary keys · PostgreSQL",
        "https://www.postgresql.org/docs/current/ddl-constraints.html"
      ]
    ]
  },
  "normalization": {
    "body": "## Where each fact belongs\nNormalization separates facts according to what determines them. The goal is to make a change to one fact require one reliable update. To decide whether to split a table, ask which values are determined by the identity of the row and which describe a separate thing that could change independently.\nIf a customer ID determines the current contact email, repeating it on every order makes an email update touch many rows and risks inconsistent answers.\nFirst normal form removes repeating groups. Second addresses attributes that depend on only part of a candidate key. Third addresses transitive dependencies of non-key facts through other non-key attributes.\nA delivery address captured at purchase is a historical fact and can legitimately differ from today's address.\n## Remove a repeated fact without rewriting history\nConsider a spreadsheet with order_id, item_id, item_name, quantity and sold_price. Assume one line per item per order. item_name depends only on item_id, while quantity depends on the pair.\nStoring the current name in every line means a rename must update many rows. Move the current name into an item table and join by ID.\n```sql\nWITH item(id,name,current_price) AS (\n  VALUES (8,'Java Handbook',600)\n), line(order_id,item_id,quantity,sold_price) AS (\n  VALUES (41,8,2,450)\n)\nSELECT i.name, l.quantity * l.sold_price AS charged\nFROM line l JOIN item i ON i.id = l.item_id;\n```\nPostgreSQL returns Java Handbook and 900. The current price would produce 1200, an incorrect receipt. The sale price records a fact about this particular purchase. Preserve the displayed name too if the invoice must reproduce the original text.\nIdentical-looking values may have different owners and lifetimes.",
    "refs": [
      [
        "Constraints and primary keys · PostgreSQL",
        "https://www.postgresql.org/docs/current/ddl-constraints.html"
      ]
    ]
  },
  "sql-basics": {
    "body": "## Reading and changing rows\nStructured Query Language (SQL) describes operations on tables. You describe the data you want to read or change and the conditions it must meet. The database works out how to reach the matching rows, so the same statement can handle a small test table or a much larger collection of records.\n`SELECT` reads data, `INSERT` adds rows, `UPDATE` changes matching rows and `DELETE` removes them. A statement describes the result and the database chooses how to obtain it.\nFor a product list, `SELECT name FROM product WHERE cents < 500 ORDER BY name` filters before returning names. Without an explicit order, the apparent sequence can change.\nTest a write's condition with a read first and check the affected row count.\n## Build a small results page\nIn this PostgreSQL example, `VALUES` supplies rows and `WITH` gives them a temporary name for the duration of the statement. No permanent tables are needed.\n```sql\nWITH book(id,title,cents) AS (\n  VALUES (1,'Streams',500), (2,'JVM',300),\n         (3,'Java',300), (4,'SQL',NULL)\n)\nSELECT id, title, cents / 100.0 AS price\nFROM book\nWHERE cents <= 400\nORDER BY cents, id\nLIMIT 2;\n```\nThe result is JVM followed by Java, each at 3.00 in major currency units. WHERE keeps the rows priced at or below 400 cents. An unknown price cannot pass that comparison.\nORDER BY uses the ID to break price ties. LIMIT takes only the first two sorted results. Without a deterministic order the first page is not a stable contract. Change the predicate to cents IS NULL to list the unpriced book.",
    "refs": [
      [
        "Querying a table · PostgreSQL",
        "https://www.postgresql.org/docs/current/tutorial-select.html"
      ]
    ]
  },
  "joins": {
    "body": "## Matching rows across tables\nA join combines rows that satisfy a condition. Related facts are often stored separately so they can be updated independently. A join brings those facts together for a particular question, and the kind of join you choose determines what happens to rows with no matching partner. One row can contribute to several results when several partners match.\nA customer table might hold names while an orders table contains customer IDs. An inner join returns matching pairs. A left join also keeps unmatched customers with nulls in the order columns.\nOne customer with three orders produces three rows. Use `COUNT(o.id)` to count matches. A filter such as `WHERE o.status = 'PAID'` discards unmatched rows. Put the condition in `ON` if customers with zero paid orders must remain.\n## Keep students who have no marks yet\nA teacher needs one entry for every student, including those with no score. The student table belongs on the left because its rows must survive when there is no match.\n```sql\nWITH student(id,name) AS (VALUES (1,'Asha'),(2,'Dev')),\nmark(student_id,exam,score) AS (\n  VALUES (1,'mid',71),(1,'final',82),(2,'mid',65)\n)\nSELECT s.name, m.score\nFROM student s LEFT JOIN mark m\n  ON s.id=m.student_id AND m.exam='final'\nORDER BY s.id;\n```\nThe output is Asha with 82 and Dev with NULL. Putting m.exam='final' in WHERE instead removes Dev because the filter runs on the joined result. Keeping it inside ON defines what counts as a match.\nIf two final attempts are allowed, Asha can appear twice. Decide whether the page should show both attempts, the latest one or the best score before choosing an aggregation.",
    "refs": [
      [
        "Joining tables · PostgreSQL",
        "https://www.postgresql.org/docs/current/tutorial-join.html"
      ]
    ]
  },
  "aggregations": {
    "body": "## One result for each group\nAn aggregate reduces many input rows to a value. This makes it possible to answer questions about a collection of records without sending every record to the application. Decide what one result should represent, then choose which rows contribute to that result and how their values should be combined.\n`SUM` adds amounts and `AVG` computes their mean. `GROUP BY customer_id` creates a separate calculation for each customer instead of one total for the store.\n`WHERE` filters individual rows before grouping. `HAVING` filters the resulting groups. A customer qualifies for a loyalty offer when `HAVING SUM(cents) >= 50000` after selecting paid orders.\nJoining order lines first can accidentally count each order several times.\n## Distinguish missing marks from zeros\nAn aggregate consumes multiple rows and produces a summary. GROUP BY partitions the input into sets that share the selected keys. In this PostgreSQL report, only sections with at least two published scores qualify.\n```sql\nWITH exam(section,score) AS (\n  VALUES ('A',80),('A',0),('A',NULL),('B',95)\n)\nSELECT section, count(*) AS enrolled,\n       count(score) AS marked, avg(score) AS mean\nFROM exam\nGROUP BY section\nHAVING count(score) >= 2;\n```\nSection A has three enrolled, two marked and a mean of 40. Zero is a real score, while NULL is unknown. AVG ignores NULL. Replacing it with zero before averaging would lower the result to about 26.67.\nSection B fails HAVING despite its high mark. To count enrolled students correctly, retain the unmarked row until grouping. A WHERE score IS NOT NULL condition would silently reduce the enrollment count too.",
    "refs": [
      [
        "Aggregate functions · PostgreSQL",
        "https://www.postgresql.org/docs/current/tutorial-agg.html"
      ]
    ]
  },
  "window-functions": {
    "body": "## Calculations that keep individual rows\nA window function uses related rows to calculate a result for each input row. It is useful when you need both a value and its position or contribution within a larger group. You define which rows belong together and what order to consider them in, so each calculation has the right context.\nAn order report can display both the individual sale and the customer's cumulative spending.\nA grouped aggregate would collapse those sales into one row per customer.\nInside `OVER`, a partition selects related rows, ordering defines their sequence and a frame selects the subset used for the current result. Include a unique tie-breaker and an explicit `ROWS` frame when equal timestamps must advance the total separately.\n## Put a running balance next to every transfer\nAn ordinary sum collapses the rows it summarizes. A window function preserves each row while letting a calculation inspect other rows. The OVER clause defines which rows participate.\nHere each wallet starts at zero.\n```sql\nWITH movement(wallet,seq,delta) AS (\n  VALUES ('A',1,100),('A',2,-30),('B',1,50),('A',3,10)\n)\nSELECT wallet, seq, delta,\n  sum(delta) OVER (\n    PARTITION BY wallet ORDER BY seq\n    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n  ) AS balance\nFROM movement ORDER BY wallet, seq;\n```\nWallet A shows 100, 70 and 80. Wallet B starts independently at 50. PARTITION BY resets the calculation per wallet. The frame starts at its first movement and ends at the current row.\nThe final ORDER BY controls display order. If you want only recent transactions while retaining the full balance, compute the window in a subquery and apply the date filter outside it.",
    "refs": [
      [
        "Window functions · PostgreSQL",
        "https://www.postgresql.org/docs/current/tutorial-window.html"
      ]
    ]
  },
  "indexes": {
    "body": "## An ordered route to matching rows\nA database index is an auxiliary structure that helps locate rows without scanning an entire table. The database maintains an additional way to find records by selected columns as the table changes. Understanding the order of those columns helps you choose an index that can narrow a search early and sometimes avoid a separate sorting step.\nA PostgreSQL B-tree keeps keys ordered. A search descends through separator keys to a leaf, then scans neighboring entries for a range.\nFor `WHERE customer_id = 8 ORDER BY created_at DESC, id DESC LIMIT 20`, an index on `(customer_id, created_at DESC, id DESC)` can provide both filtering and order. Every extra index consumes storage and adds work to relevant writes.\n=> Search key > Root page > Child page > Leaf entries > Matching rows\n## Match a member activity feed to its index\nA composite B-tree sorts by the first column and uses the next column to order ties. For a member feed, arrange one member's activities together, newest first.\n```sql\nCREATE TEMP TABLE activity AS\nSELECT n AS id, n % 500 AS member\nFROM generate_series(1,50000) AS n;\nCREATE INDEX activity_feed ON activity(member,id DESC);\nANALYZE activity;\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT id FROM activity\nWHERE member=7 ORDER BY id DESC LIMIT 3;\n```\nRemove EXPLAIN and its options to see 49507, 49007 and 48507. Entries for member 7 sit together and arrive in the required order. The engine may stop after three visible results.\nCompare the plan for a global ORDER BY id DESC. The member-first order does not provide one globally sorted sequence. Verify actual plans before paying for another index.",
    "refs": [
      [
        "Multicolumn indexes · PostgreSQL",
        "https://www.postgresql.org/docs/current/indexes-multicolumn.html"
      ],
      [
        "Using EXPLAIN · PostgreSQL",
        "https://www.postgresql.org/docs/current/using-explain.html"
      ],
      [
        "PostgreSQL · B-Tree Indexes",
        "https://www.postgresql.org/docs/current/btree.html"
      ],
      [
        "PostgreSQL · Index-Only Scans and Covering Indexes",
        "https://www.postgresql.org/docs/current/indexes-index-only-scans.html"
      ]
    ]
  },
  "query-plans": {
    "body": "## How a database chooses an execution strategy\nA query plan is a tree of operations such as scans, joins and sorts. The same statement can be answered by several different sequences of operations, each with a different cost. Reading the plan lets you trace how many rows pass through each step and locate the point where unnecessary work begins.\nPostgreSQL estimates row counts using table statistics and compares candidate plans by estimated cost.\nA sequential scan can win when most rows are needed.\n`EXPLAIN` shows estimates. `EXPLAIN (ANALYZE, BUFFERS)` executes the statement and adds measured rows, time and buffer activity. Start where estimated and actual rows first diverge.\nMultiply per-loop row counts by loops when judging repeated work. Use disposable data for writes.\n## Diagnose a slow page from the inside out\nIn a test table with 100 distinct quiz numbers, each equality lookup should select roughly one percent of the rows. Compare that prediction with the estimate and the actual count in PostgreSQL.\n```sql\nCREATE TEMP TABLE attempt AS\nSELECT n AS id, n % 100 AS quiz\nFROM generate_series(1,10000) AS n;\nANALYZE attempt;\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT count(*) FROM attempt WHERE quiz=4;\n```\nThe aggregate emits one row even though its input contains 100 matches. A sequential scan should reject 9900 rows. Read the scan first. If estimates are very different from the actual count, investigate stale statistics or skew.\nA node reporting 20 rows over 50 loops produced about 1000 rows in total. Do not add every node's time, because parent timings include child work.",
    "refs": [
      [
        "Using EXPLAIN · PostgreSQL",
        "https://www.postgresql.org/docs/current/using-explain.html"
      ]
    ]
  },
  "query-optimization": {
    "body": "## Reducing work without changing results\nQuery optimization aims to return the required rows with less scanning, sorting or repeated lookup. A statement can return only a few values while making the database examine millions of candidates. Start by finding where the extra work occurs, then choose a change that lets the database eliminate irrelevant rows earlier.\nCapture the slow statement, its parameter values and a representative execution plan before changing the query or schema.\nCompare result sets, including duplicate and null behavior, before comparing timings. An index on a column can support a range directly. Applying a function to that column may require an expression index or a rewrite.\nCheck whether the rewrite changes time-zone boundaries.\n## Replace a function on a timestamp with a range\nImagine listing log events for one calendar day. Applying a conversion to every stored timestamp can prevent a normal index on that column from serving as an efficient range lookup.\nUse fixed boundaries that preserve the underlying type.\n```sql\nCREATE TEMP TABLE log_event(at timestamptz);\nCREATE INDEX event_time ON log_event(at);\nINSERT INTO log_event VALUES\n ('2026-06-01 23:59:59.999+00'),('2026-06-02 00:00+00');\nSELECT * FROM log_event\nWHERE at >= '2026-06-01 00:00+00'\n  AND at <  '2026-06-02 00:00+00';\n```\nOnly the first instant qualifies. An exclusive upper bound handles fractional seconds without guessing the last possible instant. For another time zone compute both local midnights separately.\nA two-row table proves correctness, not speed. Compare plans on realistic data with the same parameter values and inspect whether the bounds appear as index conditions.",
    "refs": [
      [
        "Using EXPLAIN · PostgreSQL",
        "https://www.postgresql.org/docs/current/using-explain.html"
      ],
      [
        "Multicolumn indexes · PostgreSQL",
        "https://www.postgresql.org/docs/current/indexes-multicolumn.html"
      ]
    ]
  },
  "document-databases": {
    "body": "## Choosing the document boundary\nA document database groups named fields, nested objects and arrays into a record that can be read as a unit. This gives the application a way to retrieve values that are normally used together in one read. The main modeling decision is where to end a document so that common updates stay simple and growing collections remain manageable.\nA shipment with a delivery address and a short list of parcels is useful when a screen needs all of them together.\nEmbed bounded data with the same lifetime. Reference independently edited or unbounded data, such as a customer's entire order history. Duplicating a field reduces lookups but requires a plan for updates.\nSchema validation remains useful when records vary.\n## Design a delivery record for a real screen\nAn order confirmation needs the delivery address and the items as they appeared at purchase. Keeping this history together avoids reassembling the confirmation from a changing catalog.\nOne example document looks like this.\n```\n{\n  \"_id\": 42,\n  \"customerId\": 7,\n  \"delivery\": {\"city\": \"Aligarh\", \"pin\": \"202001\"},\n  \"lines\": [{\"sku\": \"J21\", \"qty\": 2, \"unitCents\": 350}]\n}\n```\nReading order 42 supplies the address and the 700-cent line total without another request. If the customer changes their profile tomorrow, this order keeps its original destination.\nThat is useful for a historical record. In contrast, a live inventory count changes independently across many orders. Keep one authoritative stock record per SKU and validate it during reservation.\nA growing stream of tracking updates can also move into separate documents indexed by order and time.",
    "refs": [
      [
        "MongoDB data modeling",
        "https://www.mongodb.com/docs/manual/data-modeling/"
      ]
    ]
  },
  "mongodb": {
    "body": "## A document update as a decision\nMongoDB stores BSON documents in collections. BSON is a binary format with typed values such as numbers and dates. A collection can index fields to support both lookup and update conditions. A document can contain nested values that an application normally reads or edits together. Choosing which fields share a document affects both how many reads you need and which changes the database can complete as one indivisible operation.\nA single-document write is atomic. Put the required state in the update filter so a competing write cannot slip between a separate read and decision. Check the matched count.\nA business rule spanning multiple documents may need a transaction or a different data layout.\n## Reserve inventory in one document\nA sale can reserve two units only if both are available. Use a fresh collection in a local mongosh session and try the same conditional write twice.\n```\ndb.demoStock.insertOne({_id: \"J21\", available: 2})\ndb.demoStock.updateOne(\n  {_id: \"J21\", available: {$gte: 2}},\n  {$inc: {available: -2}}\n)\ndb.demoStock.findOne({_id: \"J21\"})\n```\nThe first reservation matches one document and leaves zero available. Repeating the update matches none. Checking available in application code and later issuing an unconditional decrement would allow two callers to pass the check independently.\nThe conditional update makes the decision and decrement part of one atomic document operation. Validate that the requested quantity is positive before building the update.\nA basket spanning several documents needs another coordination strategy if every reservation must succeed together.",
    "refs": [
      [
        "MongoDB atomicity",
        "https://www.mongodb.com/docs/manual/core/write-operations-atomicity/"
      ],
      [
        "MongoDB data modeling",
        "https://www.mongodb.com/docs/manual/data-modeling/"
      ]
    ]
  },
  "key-value-stores": {
    "body": "## Designing lookups around a key\nA key-value store associates one value with each unique key. The application chooses an identifier when writing data and supplies that identifier again to retrieve or replace it. This makes the access pattern predictable when the caller can name the item directly, but searching by other attributes takes additional design.\nA direct lookup works well for a session, temporary draft or product summary when the caller already knows its identifier.\nChoose the key from the lookup pattern. `shop:8:product:17` separates tenants. Reading every product under a price limit needs a second index or a different query engine.\nDefine how an absent key differs from an intentionally empty value.\n## Give a temporary lookup a predictable key\nA key-value store accepts a unique key and returns the associated value. To track the most recently opened article for each learner, encode the learner identity and the purpose in the key.\nIn a local Redis CLI use a disposable demo prefix.\n```\nSET demo:reader:17:last streams EX 600\nGET demo:reader:17:last\nSET demo:reader:17:last generics EX 600\nGET demo:reader:17:last\n```\nThe reads return streams and then generics. A new SET replaces the previous value and establishes a fresh ten-minute lifetime. After expiry the caller should handle a missing key by opening the default learning page.\nThis model makes one user's resume operation simple. It cannot directly list everyone reading generics. That question needs another index or a separate reporting model.\nInclude a tenant identifier if two organizations can issue the same learner ID.",
    "refs": [
      [
        "Redis · set",
        "https://redis.io/docs/latest/commands/set/"
      ],
      [
        "Redis · expire",
        "https://redis.io/docs/latest/commands/expire/"
      ]
    ]
  },
  "transactions": {
    "body": "## Placing an order as a single unit\nA database transaction groups operations that must commit or roll back together. A single business action can require several writes that would leave the data inconsistent if only some succeeded. The application chooses where that action starts and ends so the database knows which changes to keep together and which to undo on failure.\nPlacing an order might reserve one unit of inventory and insert a purchase. If inserting the purchase fails, rolling back restores stock.\nAtomicity covers all-or-nothing changes. Consistency concerns valid states under the rules you enforce. Isolation governs what overlapping transactions observe. Durability describes what a successful commit survives.\nThese four properties are called ACID.\n=> Begin > Reserve stock > Insert order > Commit both changes\n## Undo one part of a checkout\nA transaction groups statements into one unit of commit. A savepoint marks a position inside it. In PostgreSQL, rolling back to that point discards later work while keeping the earlier changes eligible for commit.\n```sql\nCREATE TEMP TABLE cart(item text PRIMARY KEY);\nBEGIN;\nINSERT INTO cart VALUES ('book');\nSAVEPOINT optional_gift;\nINSERT INTO cart VALUES ('gift wrap');\nROLLBACK TO optional_gift;\nCOMMIT;\nSELECT item FROM cart;\n```\nOnly book remains. The application could take this branch if the customer declines an optional extra. Releasing a savepoint does not independently commit its work. A rollback of the entire transaction would remove both additions.\nA database can undo its own changes but cannot retract an email already sent. Record the intent to notify inside the transaction and let a worker deliver it after commit.\n## Reserving the last item\nFor PostgreSQL, assume an inventory row with unique `product_id` 7 and available quantity 1. The order table has a unique order ID. The insert reads only rows successfully updated by the first operation.\n```sql\nBEGIN;\nWITH reserved AS (\n  UPDATE inventory SET available = available - 1\n  WHERE product_id = 7 AND available > 0\n  RETURNING product_id\n)\nINSERT INTO orders(id, product_id)\nSELECT 42, product_id FROM reserved;\nCOMMIT;\n```\nAn affected count of one means a reservation produced an order. Zero means the item was missing or sold out. A duplicate order ID aborts the statement and requires rollback.\nA preliminary SELECT followed by an unconditional decrement would leave a race between buyers.",
    "refs": [
      [
        "Transactions · PostgreSQL",
        "https://www.postgresql.org/docs/current/tutorial-transactions.html"
      ]
    ]
  },
  "isolation-levels": {
    "body": "## Which concurrent changes can a query see?\nAn isolation level specifies the effects that concurrent transactions may observe. Two operations can each be correct in isolation yet reach conflicting decisions when their steps overlap. Choosing a level means deciding which changes a reader can tolerate between statements and when the application must be prepared to repeat a transaction.\nAt PostgreSQL Read Committed, successive statements can see different committed data.\nRepeatable Read keeps a stable snapshot for ordinary reads after the first relevant statement.\nStable reads still allow write skew. Two doctors each see both doctors on duty and update different rows to leave. Both decisions together violate the minimum staffing rule.\nSerializable isolation can reject a transaction to preserve a valid serial outcome. Retry the whole decision on a serialization failure.\n## Reproduce a changing read\nUse two PostgreSQL connections to the same database. A connection running a transaction sees data according to its isolation level. Each statement below is labeled with the session that should execute it.\nRun one line at a time in the indicated session in a disposable database.\n```sql\n-- A, with auto-commit on\nCREATE TABLE demo_count(n int);\nINSERT INTO demo_count VALUES (4);\n-- A\nBEGIN ISOLATION LEVEL READ COMMITTED;\nSELECT n FROM demo_count;\n-- B, with auto-commit on\nUPDATE demo_count SET n=5;\n-- A\nSELECT n FROM demo_count;\nCOMMIT;\n```\nA reads 4 and then 5. Both results were committed when read. Reset the row to 4 and repeat from BEGIN with REPEATABLE READ. A now sees 4 twice because the first query established a transaction snapshot.\nAfter COMMIT a fresh SELECT sees 5. Choose the latter behavior when two queries must describe the same moment.",
    "refs": [
      [
        "Transaction isolation · PostgreSQL",
        "https://www.postgresql.org/docs/current/transaction-iso.html"
      ]
    ]
  },
  "mvcc": {
    "body": "## How readers see a consistent snapshot\nMultiversion concurrency control (MVCC) lets readers use a snapshot while writers create new versions of rows. Reading a consistent version lets a long operation continue while another transaction changes the underlying data. Understanding how the database decides which version is visible helps explain why two readers can legitimately report different values at the same time.\nIn PostgreSQL, a snapshot records which transactions are visible.\nThe database combines that information with each row version's creation and deletion metadata.\nAn update from 90 to 95 can leave two physical versions. An older snapshot can still read 90 while a newer one sees 95. An old version becomes reclaimable only after it is no longer needed.\nLong transactions can hold back cleanup by vacuum.\n=> Update row > Create version > Commit > New snapshots see it > Reclaim old version later\n## Why updating one row can consume extra space\nConsider a report that must read an unchanged catalog while an editor changes a title. PostgreSQL can keep the old version alive until the report's transaction no longer needs it.\nIn a fresh PostgreSQL database, create a regular table so both connections can access it.\n```sql\nCREATE TABLE demo_title(id int PRIMARY KEY, title text);\nINSERT INTO demo_title VALUES (1,'Draft');\n```\nIn connection A run BEGIN ISOLATION LEVEL REPEATABLE READ and then SELECT * FROM demo_title. In B, with auto-commit enabled, run UPDATE demo_title SET title='Published' WHERE id=1.\nB can finish even while A's ordinary read transaction remains open. A still sees Draft. After A commits, a fresh read sees Published.\nThe older row version had to remain available while a snapshot could still see it. Long idle transactions can therefore slow cleanup even when they appear to do no work.",
    "refs": [
      [
        "Introduction to MVCC · PostgreSQL",
        "https://www.postgresql.org/docs/current/mvcc-intro.html"
      ],
      [
        "Transaction isolation · PostgreSQL",
        "https://www.postgresql.org/docs/current/transaction-iso.html"
      ]
    ]
  },
  "database-locking": {
    "body": "## Coordinating competing writes\nA database lock restricts conflicting operations until the holder releases it. A transaction may need a value to remain stable between checking it and acting on that check. Choosing the smallest useful set of rows to protect lets unrelated work proceed while competing operations wait for a safe turn.\nIn PostgreSQL, `SELECT ... FOR UPDATE` locks selected rows so another writer cannot change them before the current transaction finishes.\nKeep the transaction short and acquire rows in a predictable order. `NOWAIT` reports a conflict immediately. `SKIP LOCKED` omits locked rows, which helps independent workers claim jobs but can give an incomplete report.\n## Claim a job without waiting behind another worker\nA row lock lets one transaction protect a selected row while deciding what to change. In PostgreSQL, start with a jobs table containing two ready jobs with IDs 1 and 2.\nIn two connections run this sequence, pausing A after its SELECT while B runs its SELECT.\n```sql\nBEGIN;\nSELECT id FROM jobs\nWHERE status='ready'\nORDER BY id LIMIT 1\nFOR UPDATE SKIP LOCKED;\n```\nA selects 1. B skips that locked row and selects 2. In each transaction update just its selected row to status='running' and commit before starting slow external work.\nStore a worker identity and a lease deadline so work can be recovered after a crash. Skipping a lock gives an intentionally incomplete view. It fits a pool of independent jobs but would make a financial report silently omit rows.",
    "refs": [
      [
        "Explicit locking · PostgreSQL",
        "https://www.postgresql.org/docs/current/explicit-locking.html"
      ],
      [
        "Transaction locks in JPA · Baeldung",
        "https://www.baeldung.com/java-jpa-transaction-locks"
      ]
    ]
  },
  "optimistic-locking": {
    "body": "## Detecting a stale edit\nOptimistic locking allows readers to work independently and checks at write time whether a record changed. It suits situations where users may spend time considering an edit and conflicts are uncommon. The application remembers which revision it read and asks the database to apply the change only if that revision is still current.\nA version column holds the revision each editor originally saw.\nAn update succeeds only when that version still matches.\nIf two admins edit version 4, the first update advances it to 5. The second affects zero rows and must reload or resolve the conflict. Silently retrying the stale form against version 5 can erase the first edit.\nFrequent conflicts favor a shorter or serialized operation.\n## Detect two editors overwriting one title\nIn a Jakarta Persistence entity, a version column lets Hibernate detect an update based on stale data. Add the field to a mapped book and create a corresponding non-null numeric column initialized for existing rows.\n```java\n@Entity\nclass Book {\n    @Id Long id;\n    @Version long version;\n    String title;\n    protected Book() {}\n}\n```\nTwo separate transactions load book 8 at version 3. The first commits version 4. The second update includes version 3 in its WHERE condition, so it changes zero rows.\nHibernate reports a conflict during flush or commit. Roll back and reload before merging edits. A browser form should carry the original version too. Otherwise loading a fresh entity at submission time can hide a stale edit.",
    "refs": [
      [
        "Optimistic locking in JPA · Baeldung",
        "https://www.baeldung.com/jpa-optimistic-locking"
      ],
      [
        "Hibernate ORM user guide",
        "https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html"
      ]
    ]
  },
  "jdbc": {
    "body": "## How Java executes SQL\nJava Database Connectivity (JDBC) defines the interfaces a Java program uses to communicate with a database driver. JDBC gives Java code a consistent sequence of operations for opening a session, submitting a statement and reading the result. The driver handles the database-specific communication, while the application controls how long the connection and transaction remain active.\nA `DataSource` supplies connections. A statement executes SQL on one connection and a `ResultSet` exposes rows through a cursor.\nA prepared statement uses placeholders for data values. JDBC indexes its parameters starting at one. Advance the cursor with `next()` before reading. Close results, statements and connections with try-with-resources.\nChoose column names from an allowlist because placeholders cannot stand for SQL identifiers.\n=> DataSource > Connection > PreparedStatement > ResultSet > Java value\n## Look up a title by ID\nJDBC is Java's standard database interface. With the PostgreSQL JDBC driver on the classpath and a configured javax.sql.DataSource, use this method in a class importing java.sql.* and java.util.Optional.\nAssume a book table with an integer primary key id and a non-null title.\n```java\nstatic Optional<String> title(DataSource db, long id)\n        throws SQLException {\n    String sql = \"select title from book where id = ?\";\n    try (Connection c = db.getConnection();\n         PreparedStatement stmt = c.prepareStatement(sql)) {\n        stmt.setLong(1, id);\n        try (ResultSet rows = stmt.executeQuery()) {\n            return rows.next()\n                ? Optional.of(rows.getString(\"title\"))\n                : Optional.empty();\n        }\n    }\n}\n```\nImport javax.sql.DataSource explicitly. If row 7 contains Atlas, the method returns Optional[Atlas]. An unknown ID returns empty. The question mark represents a value, and parameter positions start at one.\nA connection failure throws SQLException rather than pretending the row was missing.",
    "refs": [
      [
        "JDBC prepared statements",
        "https://docs.oracle.com/javase/tutorial/jdbc/basics/prepared.html"
      ]
    ]
  },
  "connection-pooling": {
    "body": "## Borrowing a database connection\nA connection pool keeps reusable database sessions ready for callers. Opening a fresh database session for every short operation can cost more than the operation itself. A pool spreads that setup work across requests and limits how many sessions the application can occupy when demand rises suddenly.\nBorrowing a connection avoids the setup cost of opening a new one for every request. Closing the borrowed handle normally returns it to the pool.\nWith ten connections held for 100 ms each, the ideal ceiling is about 100 operations per second before other costs. A remote call during a transaction extends that hold time.\nMultiply pool limits by application replicas before comparing against the database limit.\n## Diagnose a request that times out before SQL\nA pool keeps a bounded set of physical connections and leases them to callers. For a small Spring Boot application using the default HikariCP integration with JDBC, these local application.properties values make contention easy to observe.\n```\nspring.datasource.hikari.maximum-pool-size=2\nspring.datasource.hikari.connection-timeout=1000\n```\nIf two requests each borrow a connection and wait for three seconds on another service, a third arriving immediately can time out after about one second without issuing SQL.\nRaising the SQL statement timeout cannot help because no statement has started.\nBorrow just before database work and return the connection with try-with-resources. In a transaction managed by Spring, narrow the transactional boundary too. Closing a statement alone may leave the transaction holding its connection.\nMeasure acquisition delay separately from database execution before choosing a different pool size.",
    "refs": [
      [
        "HikariCP connection pooling · Baeldung",
        "https://www.baeldung.com/hikaricp"
      ],
      [
        "JDBC prepared statements",
        "https://docs.oracle.com/javase/tutorial/jdbc/basics/prepared.html"
      ]
    ]
  },
  "jpa-and-hibernate": {
    "body": "## How an entity becomes a row\nJakarta Persistence, commonly called JPA, defines a Java API for mapping objects to relational tables. Hibernate is a provider that implements that API. The mapping describes how an object's identity, fields and relationships correspond to stored data. This lets a service work with Java objects while still relying on the database to enforce constraints, and it gives you a way to predict which operations will issue SQL.\nIt translates operations such as finding a customer or saving an order into SQL.\nAn entity is an object with persistent identity. Its `@Id` maps that identity to a primary key. An `EntityManager` tracks managed objects in a persistence context. During a flush, Hibernate synchronizes pending changes with the database.\nThe transaction can still roll back.\n=> Service > EntityManager > Hibernate > JDBC > Database\n## Mapping orders to customers\nSuppose `customer(id)` stores customers and `orders(id, customer_id)` stores purchases. These Java 21 fragments use `jakarta.persistence` annotations. The entities have separate files, implicit no-argument constructors and manually assigned IDs.\n```java\n@Entity\n@Table(name = \"customer\")\npublic class Customer {\n    @Id Long id;\n}\n```\n```java\n@Entity\n@Table(name = \"orders\")\npublic class Purchase {\n    @Id Long id;\n    @ManyToOne(fetch = FetchType.LAZY, optional = false)\n    @JoinColumn(name = \"customer_id\", nullable = false)\n    Customer customer;\n}\n```\n`@Table` names a table. `@ManyToOne` means several purchases may point to the same customer. `@JoinColumn` names the foreign key column. Enforce the foreign key in the database as well.\n## What happens on persist\nIn a transaction with an injected EntityManager named `em`, customer 8 already exists and ID 42 is unused. This service code is in the same package as the entities.\n```java\nCustomer buyer = em.find(Customer.class, 8L);\nif (buyer == null) throw new IllegalArgumentException(\"Unknown buyer\");\nPurchase order = new Purchase();\norder.id = 42L;\norder.customer = buyer;\nem.persist(order);\n```\nOn commit, the orders row contains 42 and 8. The customer row is reused. A duplicate purchase ID can fail during persist, flush or commit, depending on what the provider already knows.\n## Loading the right amount of data\nLAZY requests deferred loading. Accessing unloaded details after a persistence context closes can fail. For a list of orders with customer names, select the fields together in a query.\nA separate customer lookup for every order wastes round trips.",
    "refs": [
      [
        "Hibernate ORM user guide",
        "https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html"
      ],
      [
        "Hibernate entity lifecycle · Baeldung",
        "https://www.baeldung.com/hibernate-entity-lifecycle"
      ],
      [
        "An Introduction to Hibernate 6",
        "https://docs.hibernate.org/orm/6.6/introduction/html_single/Hibernate_Introduction.html"
      ]
    ]
  },
  "persistence-context": {
    "body": "## Why two reads can share an instance\nA persistence context is the set of entities managed together by a persistence provider. It keeps different parts of an operation working with the same version of an object while the persistence provider tracks changes. Knowing when the context begins and ends helps explain whether a lookup needs another database read and whether an edit will be saved.\nIt associates each entity type and primary key with a single managed instance.\nThis keeps two operations on the same order working with one in-memory state.\nA primary-key lookup can reuse a managed instance. A query for all paid orders may still execute SQL to determine which IDs match. A context can retain many objects during a batch import.\nFlush pending changes before clearing it to avoid losing edits.\n## See when two queries return one object\nA persistence context remembers the managed object for an entity type and primary key. In one active transaction with a Jakarta EntityManager named em and an existing Book with ID 7, compare these references.\n```java\nBook first = em.find(Book.class, 7L);\nBook second = em.find(Book.class, 7L);\nSystem.out.println(first == second);\nem.clear();\nBook third = em.find(Book.class, 7L);\nSystem.out.println(first == third);\n```\nThe first comparison prints true. Clearing detaches the current objects. The next find returns a different instance for that same database identity, so the second comparison prints false.\nAn object reference comparison does not test whether two records describe the same book.\nClear only after pending changes have been synchronized when those changes matter. For a large import, periodic flush and clear can release tracked instances between batches.\nThe surrounding transaction still decides whether the rows finally commit.",
    "refs": [
      [
        "Hibernate ORM user guide",
        "https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html"
      ],
      [
        "Hibernate entity lifecycle · Baeldung",
        "https://www.baeldung.com/hibernate-entity-lifecycle"
      ]
    ]
  },
  "entity-lifecycle": {
    "body": "## When Hibernate tracks an object\nAn entity's lifecycle describes its relationship with a persistence context. The same Java instance can pass through several states while its fields look exactly the same to a caller. Recognizing the current state tells you whether changing a field is enough to update storage or whether the provider needs an explicit instruction.\nA new object has no managed identity there. A managed object participates in change tracking.\nA detached object retains its values after tracking ends. A removed object is scheduled for deletion.\nUse `persist` for new data. When merging detached state, continue editing the instance returned by `merge`. Copying every field from an old client payload can overwrite newer changes.\nA version check helps detect conflicting edits.\n## Follow one object through four states\nStart with a Book entity whose constructor accepts an unused manually assigned ID and title. Its title field is writable in this example. A Jakarta EntityManager em runs inside a transaction.\nThe new Java object initially exists only in memory.\n```java\nBook draft = new Book(71L, \"Draft\");\nem.persist(draft);\nem.flush();\nem.detach(draft);\ndraft.title = \"Edited\";\nBook tracked = em.merge(draft);\ntracked.title = \"Published\";\n```\nPersist makes draft managed. Flush issues pending SQL. Detach stops tracking draft. Merge copies its state to a managed instance and returns that instance. On successful commit the title is Published.\nA later assignment to draft itself would remain outside tracking.\nTo delete the book, find it again in a new transaction and pass the managed result to em.remove. That moves it to the removed state. A later successful commit makes the deletion durable.",
    "refs": [
      [
        "Hibernate entity lifecycle · Baeldung",
        "https://www.baeldung.com/hibernate-entity-lifecycle"
      ],
      [
        "Hibernate ORM user guide",
        "https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html"
      ]
    ]
  },
  "dirty-checking": {
    "body": "## From a field change to an update\nDirty checking is how Hibernate discovers changes to managed entities. This lets application code express a change by editing the object it already holds. To understand when an update reaches the database, follow how the provider tracks that object and when it compares the current state with the state it previously recorded.\nA service can load an order, change its shipping address and commit without writing an explicit SQL update.\nThe entity must remain managed in a writable transaction.\nHibernate can compare current field values with a snapshot or use enhanced tracking. A flush may happen before a query or at commit. Bulk SQL updates bypass normal entity tracking and can leave already loaded values stale.\n## Rename a book using one transaction\nDirty checking asks which properties of a managed entity changed since it was loaded. In a Spring Boot 3 @Service, inject a Jakarta EntityManager called em and call this public method through the Spring bean.\nBook maps an ID and a title and exposes a setter.\n```java\n@Transactional\npublic void rename(long id, String title) {\n    if (title == null || title.isBlank())\n        throw new IllegalArgumentException(\"Empty title\");\n    Book book = em.find(Book.class, id);\n    if (book == null) throw new NoSuchElementException();\n    book.setTitle(title.strip());\n}\n```\nEnable spring.jpa.show-sql=true locally. Changing Draft to Atlas normally produces an UPDATE during flush even though no repository save appears. Assigning the existing title ordinarily does not require a title update.\nVerify the committed state in a new transaction. Reading the same instance again in the current context can hide an absent database write.",
    "refs": [
      [
        "Hibernate dirty checking · Baeldung",
        "https://www.baeldung.com/java-hibernate-entity-dirty-check"
      ],
      [
        "Hibernate ORM user guide",
        "https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html"
      ]
    ]
  },
  "entity-relationships": {
    "body": "## Mapping foreign keys to Java references\nAn entity relationship maps a database association to a Java field or collection. The relationship describes how many records can be connected and which side records that connection in storage. Choosing the correct mapping lets Java code navigate related data and tells the persistence provider which column to update when an association changes.\nMany orders can point to one customer. The orders table stores the customer ID, and each Order can refer to a Customer object.\nIn a bidirectional one-to-many mapping, the side with `@ManyToOne` normally owns the foreign key. The collection's `mappedBy` names that Java field. Cascades propagate selected operations.\nFetch settings govern when data is loaded. Neither keeps both Java references synchronized automatically.\n## Link an order line to its parent\nA single purchase can contain many lines. Put a purchase_id foreign key on the line table. In Jakarta Persistence, the field that writes that foreign key owns the association.\nThese fields belong in two separately mapped entities with their own IDs.\n```java\n// In Purchase\n@OneToMany(mappedBy = \"purchase\", cascade = CascadeType.PERSIST)\nList<Line> lines = new ArrayList<>();\n\nvoid add(Line line) {\n    lines.add(line);\n    line.purchase = this;\n}\n\n// In Line\n@ManyToOne(fetch = FetchType.LAZY, optional = false)\n@JoinColumn(name = \"purchase_id\")\nPurchase purchase;\n```\nCall purchase.add(line) before persisting a new purchase. The cascade schedules the line for persistence and the owning side supplies its foreign key. Adding only to the list leaves purchase unset on the line.\nReload the purchase in a fresh transaction to verify both directions. PERSIST alone does not authorize automatic deletion when a line leaves the list.",
    "refs": [
      [
        "Hibernate ORM user guide",
        "https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html"
      ]
    ]
  },
  "n-1-queries": {
    "body": "## Counting database round trips\nThe N+1 problem occurs when one query retrieves N parent rows and accessing a relationship triggers a separate query for each parent. The cost can stay hidden in small tests because each individual lookup is quick. Count how many statements run as the result grows, then choose a way to load the related data in groups if the number of round trips grows with it.\nA page of 20 orders with 20 different customers can produce 21 SQL calls to display customer names.\nCount SQL statements for one and twenty results. A projection can fetch just the needed fields. A fetch join can load related entities together. Joining a collection multiplies parent rows, which can make pagination expensive or incorrect.\nPage parent IDs first if necessary.\n## Load a list of books and author names\nConsider Book with a lazy many-to-one author association. An endpoint returns ten books by ten distinct authors. In a fresh persistence context, loading all books in one query and then calling getAuthor().getName() in a loop can create ten extra selects.\nThis is the N+1 pattern.\n```java\nList<Book> books = em.createQuery(\n    \"select b from Book b left join fetch b.author\",\n    Book.class\n).getResultList();\n```\nRun this inside a transaction with a Jakarta EntityManager em. A fetch join asks Hibernate to hydrate the authors from the same result. LEFT preserves books with no assigned author.\nTurn on SQL logging and compare the statement count before and after using equivalent fixtures and fresh contexts. A to-many fetch join behaves differently because each additional child can repeat a parent row.\nMeasure row volume as well as query count.",
    "refs": [
      [
        "The N+1 problem in Spring and Hibernate · Baeldung",
        "https://www.baeldung.com/spring-hibernate-n1-problem"
      ],
      [
        "Hibernate ORM user guide",
        "https://docs.hibernate.org/orm/6.6/userguide/html_single/Hibernate_User_Guide.html"
      ]
    ]
  },
  "spring-data-jpa": {
    "body": "## What a repository interface provides\nSpring Data JPA builds repository implementations around an entity manager. This gives application services a place to request stored data without repeating the mechanics of constructing and executing common queries. Understanding what the framework derives from an interface helps you decide when a standard operation is enough and when to specify the query yourself.\nA repository expresses access to an entity using Java methods, while Hibernate or another JPA provider handles the actual mapping and SQL.\n`JpaRepository<Product, Long>` specifies the entity and its ID type. Spring creates a proxy at startup. Standard methods delegate to a base implementation. A derived query parses property names, and `@Query` supplies an explicit expression when a method name becomes hard to follow.\n=> Service > Repository proxy > EntityManager > SQL\n## Generate a repository from an interface\nA repository gives application code named operations for loading and storing a particular entity. With Spring Boot's data-jpa starter, a configured datasource and a Book entity containing Long id and String title, place this interface in a scanned package.\n```java\npublic interface BookRepository\n        extends JpaRepository<Book, Long> {\n    List<Book> findByTitleContainingIgnoreCaseOrderByIdAsc(\n        String fragment);\n}\n```\nImport java.util.List and org.springframework.data.jpa.repository.JpaRepository. Spring supplies a proxy implementing the interface. Inject it into a service and call the method with \"java\".\nA catalog containing Java Basics, Modern JAVA and SQL returns the first two books in ascending ID order. The parser follows Java property names. If title is renamed to name, this method must change too.\nFor a public endpoint, introduce a Pageable parameter and a bounded result instead of loading every matching row.",
    "refs": [
      [
        "Spring Data JPA query methods",
        "https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html"
      ],
      [
        "Spring Data JPA @Query · Baeldung",
        "https://www.baeldung.com/spring-data-jpa-query"
      ]
    ]
  },
  "repository-queries": {
    "body": "## Choosing a query representation\nA repository query selects the records an application operation needs. The shape of the result matters as much as the selection criteria. An operation that only displays a few values can request just those columns, while an operation that changes a record may need a complete managed object.\nSpring Data can derive a query from a method name or run a declared query. JPQL is the persistence query language for Java entity names and attributes.\nUse a derived method for a simple equality lookup. A declared query makes a join or calculated result easier to inspect. A projection returns just the fields a screen needs.\nParameter binding protects values, but wildcard characters still have meaning in a LIKE pattern.\n## Return just the titles needed by autocomplete\nSuppose the response needs five book titles. Loading full entities can retrieve descriptions and other columns no caller uses. In a Spring Data repository extending JpaRepository<Book,Long>, return a scalar list.\nBook is the entity name and title is its Java property.\n```java\n@Query(\"\"\"\n    select b.title from Book b\n    where lower(b.title) like lower(concat(:prefix, '%'))\n    order by b.title, b.id\n    \"\"\")\nList<String> titles(@Param(\"prefix\") String prefix, Pageable page);\n```\nPass \"Ja\" and PageRequest.of(0, 5). The result contains up to five titles starting with Ja, ignoring case under the database's lowercasing rules. The parameter is bound independently of the query text.\nPercent and underscore still act as LIKE wildcards. Escape those characters with an explicit escape convention if the feature promises literal prefix matching. The ID breaks ties between identical titles.",
    "refs": [
      [
        "Spring Data JPA query methods",
        "https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html"
      ],
      [
        "Spring Data JPA @Query · Baeldung",
        "https://www.baeldung.com/spring-data-jpa-query"
      ]
    ]
  },
  "spring-transactions": {
    "body": "## Where the transaction begins and ends\nSpring transaction management groups several database operations into one unit of work. Placing that boundary around a business operation ensures its participating database calls can succeed or fail together. To predict the outcome of a failure, trace how the call enters the service and which exception reaches the code managing the transaction.\nSpring's `@Transactional` marks a method whose database operations should share a transaction boundary. A transaction manager coordinates the resource. In the usual proxy mode, a call from another bean passes through an interceptor that starts or joins a transaction.\nThe default propagation, REQUIRED, joins an existing transaction if present. A runtime exception escaping the boundary normally triggers rollback. Checked exceptions need an explicit rule when rollback is required.\nA call through `this` bypasses the proxy.\n=> Caller > Transaction interceptor > Service writes > Commit or roll back\n## Reserve inventory and insert the order\nIn a Spring Boot 3 service, `db` is an injected JdbcTemplate. The inventory table has a unique product_id and an integer available count. The orders table has a primary key id and a product_id.\nBoth tables use the same transactional data source.\n```java\n@Transactional\npublic void place(long orderId, long productId) {\n    int changed = db.update(\"\"\"\n        UPDATE inventory SET available = available - 1\n        WHERE product_id = ? AND available > 0\n        \"\"\", productId);\n    if (changed != 1) throw new IllegalStateException(\"Unavailable\");\n    db.update(\"INSERT INTO orders(id, product_id) VALUES (?, ?)\",\n              orderId, productId);\n}\n```\nFor stock 1, a successful call leaves stock 0 and one order. If the order ID already exists, the insert fails. Letting the database exception propagate through the proxy rolls back the decrement.\nSwallowing it can obscure the result.\n## What rollback cannot undo\nA payment provider does not participate in this database transaction. Record a pending action in the same database transaction and send it after commit through a reliable relay.\nMake the external operation safe to retry.",
    "refs": [
      [
        "Spring transaction propagation",
        "https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/tx-propagation.html"
      ],
      [
        "Transactions with JPA and Spring · Baeldung",
        "https://www.baeldung.com/transaction-configuration-with-jpa-and-spring"
      ],
      [
        "Using @Transactional",
        "https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html"
      ]
    ]
  },
  "schema-migrations": {
    "body": "## Evolving a database during deployment\nA schema migration is an ordered, recorded change to the structure or contents of a database. A migration gives every installation a repeatable route from one known version to the next. Treating each step as part of the release lets you test the transition against existing data and identify what must remain compatible while different application versions are running.\nDuring a rolling deployment, old and new application versions may use the same tables, so both must understand intermediate states.\nExpand the schema with a compatible column, update writers, fill historical rows and verify coverage. Switch readers before removing the old column. Test lock duration on representative data because a small development table can hide a long production wait.\n=> Expand > Backfill > Verify > Switch readers > Remove old field\n## Add a required field to an existing table\nA schema migration is a reproducible change applied to a database at a known version. Adding a required column can fail when existing rows have no value. For a PostgreSQL book table with a numeric id, add a slug in stages.\n```sql\nALTER TABLE book ADD COLUMN slug text;\nUPDATE book SET slug = 'book-' || id WHERE slug IS NULL;\nALTER TABLE book ALTER COLUMN slug SET NOT NULL;\nALTER TABLE book ADD CONSTRAINT book_slug_unique UNIQUE (slug);\n```\nOn a small offline table, ID 9 receives book-9. In a rolling deployment separate these operations across releases. Deploy writers that populate the new column before backfilling, ensure legacy writers are gone and reserve the generated slug namespace to avoid collisions.\nCheck for nulls and duplicates before enforcing constraints. Large tables may need batched updates and a concurrent index build to limit disruption.",
    "refs": [
      [
        "Database migrations with Flyway · Baeldung",
        "https://www.baeldung.com/database-migrations-with-flyway"
      ],
      [
        "Managing schema changes with Liquibase · Baeldung",
        "https://www.baeldung.com/liquibase-refactor-schema-of-java-app"
      ]
    ]
  },
  "flyway": {
    "body": "## How versioned migrations run\nFlyway tracks database changes in a schema history table. Keeping a record of completed work lets the same release process handle both a new database and one that already contains data. You add the next versioned change and let the tool determine which steps each installation still needs.\nIt discovers migration files, compares them with recorded versions and applies pending migrations in order. A checksum helps detect edits to an already applied file.\nIn `V2__add_price.sql`, 2 is the version and the double underscore separates it from the description. Add a new migration to correct a deployed change. Changing the old file can break validation and leave existing and fresh databases with different histories.\n## Create a catalog at application startup\nFor a Spring Boot 3.5 application using PostgreSQL, configure a datasource and include flyway-core, flyway-database-postgresql and the PostgreSQL JDBC driver.\nIn a dedicated empty database, put this in src/main/resources/db/migration/V1__create_book.sql.\n```sql\nCREATE TABLE book (\n    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    title text NOT NULL\n);\n```\nOn startup Flyway applies V1 and records its checksum. Restarting should leave one book table and one successful version 1 entry. Add V2__index_title.sql containing CREATE INDEX book_title_idx ON book(title) for the next change.\nEditing the already applied V1 instead can produce a checksum mismatch elsewhere. When Hibernate maps the table, use spring.jpa.hibernate.ddl-auto=validate so migrations retain responsibility for the schema.",
    "refs": [
      [
        "Database migrations with Flyway · Baeldung",
        "https://www.baeldung.com/database-migrations-with-flyway"
      ]
    ]
  },
  "liquibase": {
    "body": "## How a changeset is identified\nLiquibase applies a changelog made of changesets. This approach lets a team describe a series of database changes, review them with the application code and apply them consistently across environments. The tool keeps enough history to distinguish an operation that has already run from a new one awaiting execution.\nEach changeset groups operations to be recorded as one migration. Its author, ID and file path identify it in the database's changelog table.\nKeep the identity stable when reorganizing files. Verify the generated SQL against the target database and define a recovery plan before a destructive change. Recreating a dropped column cannot recover the values it contained.\n## Apply a named changeset once\nWith liquibase-core and a configured PostgreSQL datasource in Spring Boot, set spring.liquibase.change-log=classpath:/db/changelog/catalog.sql.\nSave this formatted SQL under src/main/resources/db/changelog/catalog.sql for a fresh database.\n```sql\n--liquibase formatted sql\n--changeset atlas:001\nCREATE TABLE category (\n  id bigint PRIMARY KEY,\n  name text NOT NULL UNIQUE\n);\n--rollback DROP TABLE category;\n\n--changeset atlas:002\nALTER TABLE category ADD COLUMN description text;\n--rollback ALTER TABLE category DROP COLUMN description;\n```\nStart the app twice and inspect DATABASECHANGELOG. Both changesets should have one recorded execution each. Treat the path as part of the identity when reorganizing folders.\nThe rollback comments describe how to reverse schema changes, but cannot recover values discarded when a column is dropped. Preserve data separately before destructive changes.",
    "refs": [
      [
        "Managing schema changes with Liquibase · Baeldung",
        "https://www.baeldung.com/liquibase-refactor-schema-of-java-app"
      ]
    ]
  },
  "redis": {
    "body": "## What Redis stores\nRedis is an in-memory data store. A client looks up a key and runs commands on its value. That value can be a string, a hash of fields, a set or an ordered collection. Keeping frequently requested data in memory can reduce the work a slower storage system must repeat. You choose a representation that supports the operations you need, then decide how long each value should remain available and how to recover it if it disappears.\nA store can keep a short-lived copy of a popular product so repeated reads avoid a database query.\nMemory access is fast, but a remote Redis call still has network and serialization costs. A cache helps when the same expensive lookup repeats often enough. The orders database remains authoritative for prices and stock at checkout.\n## A product lookup on a cache hit and a miss\nThe product service uses a key containing a tenant ID and product ID. A hit means Redis returned a usable value. On a miss, the service queries the database, returns the product and keeps a copy for later reads.\n=> GET shop:1:product:42 > Miss > Load product 42 > SET with expiry > Return product\nRun these commands in `redis-cli` against a disposable local database with a fresh demo key. The service would normally serialize the product into JSON.\n```\nGET demo:shop:1:product:42\nSET demo:shop:1:product:42 '{\"name\":\"Pen\",\"cents\":150}' EX 120\nGET demo:shop:1:product:42\nTTL demo:shop:1:product:42\n```\nThe first GET returns nil. SET acknowledges with OK. The second GET returns the stored text, so the caller can skip the database. EX gives the lifetime in seconds. TTL reports the remaining whole seconds.\nReading the key does not renew it.\n## How Redis handles a command\nRedis looks up a key in its in-memory dictionary and applies the operation for the stored data type. A single command such as `INCR` is atomic with respect to competing commands on that server.\nSeparate GET and SET calls allow other clients to change the value between them.\n|Data type|Store example|Useful operation|\n|String|Serialized product|GET retrieves the entire value|\n|Hash|Product fields|HGET reads one field|\n|Set|Distinct product tags|SISMEMBER tests membership|\n|Sorted set|Products ranked by purchases|ZINCRBY changes one score|\n## Expiration, eviction and durability\nA time to live limits stale data. Eviction can discard keys earlier under memory pressure. Persistence can restore some state after restart, depending on how snapshots or the append-only file are configured.\nA recoverable cache still needs a safe database fallback.\n## Product updates and outages\nAfter a committed product edit, delete or refresh the cached entry. Deleting it before commit can let a reader refill it from old data. Even after commit an in-flight reader can republish an old copy.\nFor strict decisions, read the authoritative record.\nWhen many readers miss the same key, coordinate one load per key where possible and vary expiry times across products. Set a short client timeout and cap database fallback traffic so a cache outage cannot exhaust all database connections.",
    "refs": [
      [
        "Redis data types | Docs",
        "https://redis.io/docs/latest/develop/data-types/"
      ],
      [
        "GET | Docs",
        "https://redis.io/docs/latest/commands/get/"
      ]
    ]
  },
  "ttl": {
    "body": "## Why a cached value disappears\nRedis can remove a key when its time limit expires or when memory pressure forces an eviction. A time to live (TTL) limits how long a cached value may be used. An eviction policy decides which eligible data can be discarded when space runs short. These two causes matter because an application may need to rebuild a value sooner than its owner expects. Understanding how Redis chooses what to remove helps you set a useful lifetime, plan memory capacity and respond correctly when a lookup finds nothing.\nA product summary with a 120-second TTL can disappear after ten seconds under pressure. The application must handle a miss at any time. Redis checks deadlines on access and also samples expiring keys in the background.\nMemory reclamation need not happen at the exact deadline.\n## Expire a temporary draft predictably\nTTL measures how much lifetime a key has left. An expiry attached to the write prevents a crash between separate SET and EXPIRE commands from leaving an unintended permanent value.\nTry the following commands quickly in a local Redis CLI.\n```\nSET demo:draft:7 first EX 120\nTTL demo:draft:7\nSET demo:draft:7 edited\nTTL demo:draft:7\n```\nThe first TTL should be close to 120 seconds. The second returns -1 because the replacement discarded the expiry. A missing key returns -2. For an inactivity timeout, set EX 120 on every accepted edit.\nFor a fixed deadline, Redis 6.0 or later supports SET demo:draft:7 edited KEEPTTL on an existing key. Add XX if recreating an expired key would be incorrect.\n## Memory limits and policies\nEviction frees space when Redis exceeds its configured memory budget. A least recently used policy favors keeping recently accessed keys. A least frequently used policy uses access frequency.\nRedis approximates these choices by sampling candidates.\nWith `noeviction`, writes that need additional memory can fail. A cache should record rejected writes separately from read misses. If the hit rate falls after a traffic change, compare memory usage and eviction counters before extending lifetimes.\n## Explain a disappearing cache entry\nRedis can reclaim memory by removing eligible keys before their normal expiry. Diagnose this without changing a running server's memory configuration. On a development instance with permission to inspect configuration, read these values before and after a representative workload.\n```\nCONFIG GET maxmemory\nCONFIG GET maxmemory-policy\nINFO stats\nINFO memory\n```\nCompare changes in evicted_keys and expired_keys. An increase in evicted keys indicates memory pressure triggered removal, while expired keys reached their time limit.\nBoth counters cover the instance, so they cannot prove which individual record disappeared.\nAn allkeys policy can remove entries without explicit expiry. A volatile policy limits candidates to expiring keys and can reject writes if no candidates remain. Keep irreplaceable records out of an evictable cache and test the miss path as carefully as the hit path.",
    "refs": [
      [
        "Redis · expire",
        "https://redis.io/docs/latest/commands/expire/"
      ],
      [
        "Redis · set",
        "https://redis.io/docs/latest/commands/set/"
      ],
      [
        "Redis · eviction",
        "https://redis.io/docs/latest/develop/reference/eviction/"
      ]
    ]
  },
  "caching-strategies": {
    "body": "## Where a cached value comes from\nA cache stores a reusable copy of data. A copy saves work only if it can be reused before it becomes too old to trust. A caching strategy specifies who fills the cache, how reads find the original data on a miss and what happens to the copy after a write.\nA hit serves the copy, while a miss requires another source. With cache-aside, application code checks the cache, loads missing data from storage and saves the result for future reads.\nWrite-through updates the cache and backing store as part of the write path. Write-behind defers storage and risks losing queued changes. Choose based on how stale a read can be and whether the original data can be reconstructed.\n=> Look up product > Miss > Read database > Cache with expiry > Respond\n## A short product lookup with Spring\nAssume a Spring Boot 3 application with caching enabled, a configured cache manager and a product repository whose `findById` returns an Optional. This is a public method of a managed service called through its Spring proxy.\n```java\n@Cacheable(cacheNames = \"products\", key = \"#id\")\npublic Product getProduct(Long id) {\n    return repository.findById(id).orElseThrow();\n}\n```\n`cacheNames` selects a cache. The expression `#id` uses the argument as a key when parameter names are available to Spring. Use `#p0` for the first argument when names are unavailable.\nFor ID 7 a miss calls the repository and stores the returned Product. A later hit returns the cached product without calling the method body.\n## Choosing a lifetime\nThe annotation delegates storage to the cache manager. Configure expiry on the provider and invalidate the same key after a successful price change. If each tenant has its own product 7, include tenant identity in the key.\nDirect calls within the same bean bypass the usual proxy.",
    "refs": [
      [
        "Azure · cache-aside",
        "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside"
      ],
      [
        "Redis · set",
        "https://redis.io/docs/latest/commands/set/"
      ],
      [
        "Declarative Annotation-based Caching",
        "https://docs.spring.io/spring-framework/reference/integration/cache/annotations.html"
      ],
      [
        "Redis Cache",
        "https://docs.spring.io/spring-data/redis/reference/redis/redis-cache.html"
      ]
    ]
  },
  "caffeine": {
    "body": "## A cache inside one application process\nCaffeine is a Java caching library that stores entries inside the application's JVM. Keeping the result close to the code that needs it can avoid repeatedly performing an expensive calculation or remote lookup. You choose how much memory those results may occupy and when an older value should be replaced or discarded.\nA lookup avoids a network hop. Each application instance has a separate cache, so an update on one server cannot automatically invalidate copies on another.\nBound the number or weight of entries and choose an expiry rule. Expiry after access can keep a popular value alive indefinitely. Expiry after write better fits a maximum age for a product description.\nTest how much heap the cached objects retain.\n## Keep an expensive result inside one JVM\nCaffeine is an in-process Java cache. Add com.github.ben-manes.caffeine:caffeine version 3.x and import com.github.benmanes.caffeine.cache.* plus java.time.Duration. In a long-lived service use one shared cache rather than constructing a new one per request.\n```java\nprivate final Cache<Long, String> titles = Caffeine.newBuilder()\n    .maximumSize(1000)\n    .expireAfterWrite(Duration.ofMinutes(5))\n    .recordStats()\n    .build();\n\nString title(long id) {\n    return titles.get(id, key -> loadTitleFromDatabase(key));\n}\n```\nSupply a loadTitleFromDatabase(long) method that returns a title or throws on a missing book. Concurrent requests for the same absent key can share the computation. Repeated local reads should increase titles.stats().hitCount().\nOn a committed edit call titles.invalidate(id). That invalidation affects this process only. A second replica can continue serving its own cached result until it receives an invalidation or expires the entry.",
    "refs": [
      [
        "Caching with Caffeine · Baeldung",
        "https://www.baeldung.com/java-caching-caffeine"
      ],
      [
        "Azure · cache-aside",
        "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside"
      ]
    ]
  },
  "distributed-caching": {
    "body": "## Sharing cached data across instances\nA distributed cache lets multiple application instances reuse a value by addressing the same cache service. Sharing a cached copy reduces repeated work when requests for the same data reach different machines. It also gives those machines a common place to look for updates, so the design must define how to identify entries and deal with unavailable or stale copies.\nA catalog read on one server can warm the cache for requests reaching another.\nEvery lookup now depends on a network operation.\nNamespacing keys prevents collisions between tenants, formats and deployments. A synchronized burst of expirations can send thousands of misses to the database. Spread deadlines and coalesce requests for the same missing value.\nBound concurrent fallback work during an outage.\n## Separate two tenants sharing a Redis cluster\nA distributed cache is accessed by multiple application processes. Anything affecting the returned data belongs in the lookup identity. Book 8 can refer to different records at two organizations.\nUsing only book:8 could expose the wrong tenant's title.\n```java\nstatic String key(long tenant, long book, Locale locale) {\n    return \"book:v2:\" + tenant + \":\" + book + \":\"\n        + locale.toLanguageTag();\n}\n```\nImport java.util.Locale. For tenant 4, book 8 and Locale.US the key is book:v2:4:8:en-US. Changing tenant to 5 produces a different key. Derive tenant from authenticated context and check authorization on hits too.\nThe v2 prefix lets a release change the serialized format without misreading old values. Expire obsolete versions to reclaim space. A shared cache reduces duplicate loads but a network outage can affect every replica at once.",
    "refs": [
      [
        "Azure · cache-aside",
        "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside"
      ],
      [
        "Redis · set",
        "https://redis.io/docs/latest/commands/set/"
      ]
    ]
  },
  "redis-persistence": {
    "body": "## What survives a restart?\nRedis persistence writes recoverable state to storage. An RDB snapshot captures a point in time. An append-only file (AOF) records write operations for replay. These choices affect restart speed, write cost and how much recent data may be lost. The key question is which writes must still be present after the process or machine fails. Comparing how often changes are recorded and how the server reconstructs its data helps you balance recovery time, possible data loss and the cost of each write.\nA snapshot taken every five minutes can miss the writes since the last successful snapshot. With AOF, the synchronization policy controls when buffered changes reach durable storage.\nReplication can also copy accidental deletion. Keep separate backups and test restoration.\n## Decide how much state a restart may lose\nCheck both the configured policy and the status of recent background saves. An enabled policy alone gives no evidence that the last write succeeded.\nInspect a local development instance with the following commands.\n```\nINFO persistence\nCONFIG GET save\nCONFIG GET appendonly\nCONFIG GET appendfsync\n```\nSuppose the last successful snapshot captured 100 sessions and 20 more were created before a crash. With snapshots alone those newer sessions may disappear. An AOF with periodic synchronization narrows the ordinary loss window, but still allows recent writes to be lost.\nMore frequent synchronization can cost write latency. For a disposable product cache a cold start may be acceptable if the database can serve misses. For durable state, test restoration into an isolated instance and compare expected records, rather than relying on the existence of a file.",
    "refs": [
      [
        "Redis · persistence",
        "https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/"
      ]
    ]
  },
  "messaging": {
    "body": "## Decoupling an order from its follow-up work\nMessaging lets a sender hand work to another component without waiting for that work to finish. This lets producers and consumers run at different speeds and recover from brief interruptions independently. To use messaging reliably, decide what the sender must record before returning and how the receiver will signal that processing has finished.\nA store can confirm an order while an invoice waits for processing. That improves response time but creates a period when the invoice is unavailable.\nA command asks one owner to act. An event reports a fact that several independent subscribers may use. Track the age of the oldest waiting item as well as the number queued.\nEven a short queue can contain a stuck order.\n=> Order service > Broker > Invoice worker > Saved invoice\n## Move invoice rendering off the request thread\nA message is a piece of data handed from a producer to a consumer. A broker stores or routes that data until the receiving process can handle it. In an invoice service, the producer can record the invoice immediately and ask a worker to render its PDF later.\n```java\nrecord RenderInvoice(\n    String eventId, long invoiceId, int revision) {}\n```\nFor invoice 42 at revision 3 publish an event such as (\"e-91\",42,3). Persist the request before returning 202 Accepted. The worker loads that exact revision, writes a deterministic object such as invoices/42/3.pdf and updates the status to READY.\nA status endpoint lets the caller distinguish acceptance from completion. Reusing the same event ID on redelivery helps detect work already done. Sending the invoice ID alone would be ambiguous if an edit arrived before rendering.",
    "refs": [
      [
        "RabbitMQ acknowledgments",
        "https://www.rabbitmq.com/docs/confirms"
      ],
      [
        "Kafka design",
        "https://kafka.apache.org/41/design/design/"
      ]
    ]
  },
  "rabbitmq": {
    "body": "## Routing a message to a queue\nRabbitMQ is a message broker. It lets an application hand over work without keeping track of every worker that might perform it. Routing rules determine where each message should wait, while delivery acknowledgments let a worker report when the broker may stop holding that delivery for recovery.\nIn its AMQP 0-9-1 model a publisher sends a message to an exchange. Bindings are rules that route it to queues. Consumers receive deliveries from those queues.\nA direct exchange matches a routing key exactly, a topic exchange supports patterns and a fanout exchange broadcasts to bound queues. Publisher confirms describe broker acceptance.\nConsumer acknowledgments describe handling of a delivery. A confirmed publish can still be unroutable, so handle returned messages when routing is required.\n=> Publisher > Exchange > Matching binding > Queue > Consumer\n## Share email jobs without losing failed deliveries\nIn RabbitMQ a queue holds deliveries for consumers. Two workers consuming the same queue divide its jobs. For an existing mail queue and an open RabbitMQ Java client Channel named channel, switch off automatic acknowledgement so the callback decides when handling is complete.\n```java\nchannel.basicQos(10);\nchannel.basicConsume(\"mail\", false, (tag, delivery) -> {\n    long id = delivery.getEnvelope().getDeliveryTag();\n    try {\n        sendOrThrow(delivery.getBody());\n    } catch (IllegalArgumentException malformed) {\n        channel.basicReject(id, false);\n        return;\n    }\n    channel.basicAck(id, false);\n}, tag -> {});\n```\nProvide sendOrThrow(byte[]) and configure a dead-letter destination before rejecting invalid data. The first false disables automatic acknowledgement. Rejecting with false avoids immediate requeue and can discard a message if no dead-letter route exists.\nA worker can crash after sending but before acknowledgement, so pass an idempotency key to a provider that supports one. A transient failure needs a separate bounded retry policy.",
    "refs": [
      [
        "RabbitMQ acknowledgments",
        "https://www.rabbitmq.com/docs/confirms"
      ],
      [
        "RabbitMQ dead lettering",
        "https://www.rabbitmq.com/docs/dlx"
      ]
    ]
  },
  "delivery-semantics": {
    "body": "## What happens when processing stops?\nDelivery semantics describe how many times a message may reach a processing step under failure. An at-most-once policy can lose work. An at-least-once policy can repeat it. A crash can occur after a sender hands off a message or after a receiver acts on it but before either side learns the outcome. The delivery policy determines when to retry and which failures the application must handle itself.\nExactly-once claims need a precise boundary for both the input and the effect.\nAn email provider may accept a request just before a worker crashes. A broker cannot inspect that provider's state. Use a stable operation identifier accepted by the provider or reconcile ambiguous results before resending.\n## Locate the crash window\nA consumer receives event e9 requesting a 10-point reward. If it acknowledges before changing the account, a crash can lose the reward. If it acknowledges afterwards, a crash can deliver the reward twice.\nWith PostgreSQL, combine duplicate detection and the credit in one database transaction.\n```sql\nWITH fresh AS (\n  INSERT INTO inbox(event_id) VALUES ('e9')\n  ON CONFLICT (event_id) DO NOTHING\n  RETURNING event_id\n)\nUPDATE account SET points=points+10\nWHERE id=7 AND EXISTS (SELECT 1 FROM fresh);\n```\nThe example assumes inbox.event_id is unique and account 7 exists. A repeat produces no fresh row, so no second increment occurs. If accounts can be missing, validate the target or roll back a new inbox insert when its credit fails.\nAcknowledge the message only after commit. Sending email outside this database needs its own duplicate-handling policy.",
    "refs": [
      [
        "RabbitMQ acknowledgments",
        "https://www.rabbitmq.com/docs/confirms"
      ],
      [
        "Idempotent consumer",
        "https://microservices.io/patterns/communication-style/idempotent-consumer.html"
      ]
    ]
  },
  "kafka": {
    "body": "## Topics, partitions and readers\nApache Kafka stores streams of records so different services can read the same history independently. Keeping a sequence of events available after the first reader finishes allows other applications to catch up later or rebuild a result from earlier records. Producers choose where to publish new records, and each group of readers tracks how far it has progressed.\nA topic is a named stream such as `orders`. Kafka divides it into partitions, each an ordered log hosted on a server called a broker.\nAn order service produces an OrderCreated event. Billing and inventory read it using different consumer groups. Reading leaves the record available until retention or compaction removes it.\nOne group can replay retained data without changing the other group's position.\n=> Order service > orders topic > Partition leader > Replicated log > Billing consumer\n## Publish an order with a stable key\nThe order ID is the key and OrderCreated:event-91 is a compact event type and event ID. A real event contract should also define its schema and required order facts. In a Spring Boot application with spring-kafka, configure spring.kafka.bootstrap-servers for a local broker and use string serializers for both keys and values.\nCreate the orders topic first.\n```java\nvar result = template.send(\"orders\", \"order-42\", \"OrderCreated:event-91\");\nresult.whenComplete((sent, failure) -> {\n    if (failure != null) {\n        failure.printStackTrace();\n        return;\n    }\n    var m = sent.getRecordMetadata();\n    System.out.println(m.partition() + \"/\" + m.offset());\n});\n```\nHere template is an injected KafkaTemplate<String,String> using Spring Kafka 3.x. A printed pair identifies where Kafka accepted the record according to producer acknowledgement settings.\nIt says nothing about whether billing completed. The callback illustrates observation only. If publication must survive a process crash, persist an outbox entry with the order.\n## From an acknowledgment to an invoice\nSuppose the send reports partition 2 and offset 17. Billing reads the event, creates one invoice keyed by the event ID and commits 18 as the next offset. Inventory reads the same record at its own pace.\nIf billing fails after saving the invoice but before committing, the record can arrive again.\n|Mechanism|Protects against|Remaining risk|\n|Stable order key|Related records going to different partitions under stable routing|Separate producers can disagree about event order|\n|Idempotent producer|Duplicate log entries from supported producer retries|A second business request can create another event|\n|Unique invoice event ID|Reapplying a delivered event to the invoice table|External callbacks still need a retry policy|\n## Retention and slow consumers\nConsumer lag compares the reader's position with the end of a partition. A new reader can start at the earliest retained data. If required history has already expired, changing an offset cannot recover it.\nPlan how to rebuild a projection from a snapshot and later events.",
    "refs": [
      [
        "Kafka design",
        "https://kafka.apache.org/41/design/design/"
      ],
      [
        "Kafka with Spring · Baeldung",
        "https://www.baeldung.com/spring-kafka"
      ],
      [
        "Sending Messages",
        "https://docs.spring.io/spring-kafka/reference/kafka/sending-messages.html"
      ],
      [
        "Producer Configs | Apache Kafka",
        "https://kafka.apache.org/41/configuration/producer-configs/"
      ]
    ]
  },
  "partitions": {
    "body": "## Where ordering begins and ends\nKafka partitions divide a topic into independent logs. A stream that is too busy for one worker can be spread across several workers by assigning them different partitions. The routing decision also determines which records share an order, so choose it according to the changes that must be processed in sequence.\nA broker can host several partitions, and consumers in one group can process different partitions concurrently.\nMore partitions allow more parallelism but introduce more independent positions to track.\nIf an order is created and then cancelled, use the same order ID as the key for both events. With stable routing they reach the same log. Adding partitions can change where future keys land, so plan how to preserve order during expansion.\n## Pick an ordering boundary for chat messages\nA partition is one ordered sequence of records within a Kafka topic. Suppose a chat service appends two messages from room A and one from room B. With Spring Kafka's KafkaTemplate<String,String> and normal key-based routing, use the room ID as the key.\n```java\ntemplate.send(\"chat\", \"room-A\", \"hello\");\ntemplate.send(\"chat\", \"room-B\", \"welcome\");\ntemplate.send(\"chat\", \"room-A\", \"goodbye\");\n```\nFor a stable partition count, serializer and partitioner, both room-A messages use the same partition. B might land there too. When order must survive retries, use producer settings that preserve ordering, such as a correctly configured idempotent producer.\nConcurrent producers still require an application ordering policy. A popular room can saturate one partition. Splitting its traffic across keys improves parallelism at the cost of a single ordered stream.",
    "refs": [
      [
        "Kafka design",
        "https://kafka.apache.org/41/design/design/"
      ],
      [
        "Kafka consumer API",
        "https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html"
      ]
    ]
  },
  "offsets": {
    "body": "## The difference between reading and finishing\nA Kafka offset is a position within one topic partition. Consumers need a way to remember which records they have handled when a process stops or work moves to another machine. Recording a position after processing gives the next reader a starting point and determines how much work a retry might repeat.\nThe consumer's current position advances as it polls records. A committed offset is the durable point from which a consumer group can resume after a restart.\nAfter finishing records 17 and 18, commit 19 as the next position if 19 is still pending. Committing ahead of unfinished work can skip it after a crash. Committing late can repeat completed work.\nOffsets alone do not track an external database write.\n=> Poll 17 and 18 > Apply effects > Commit 19 > Resume at 19\n## Commit only what the worker has finished\nTo use manual commits with the Java KafkaConsumer, set `enable.auto.commit=false` in its configuration before construction. Here `applyDurably` represents a synchronous operation that either stores the effect or throws.\n```java\nvar batch = consumer.poll(Duration.ofSeconds(1));\nfor (var record : batch) {\n    applyDurably(record);\n}\nconsumer.commitSync();\n```\nImport java.time.Duration. Subscribe the consumer to the orders topic before polling. A failed applyDurably must stop this sequence before the commit. After a failed batch, restart from committed positions or explicitly seek to the unfinished records.\nSimply polling again can advance beyond a failed record.\nIf offsets 17 and 18 finished but 19 failed, restarting from 17 repeats completed work. Duplicate-safe processing makes this conservative behavior tolerable. Commit per partition when different partitions can complete independently.",
    "refs": [
      [
        "Kafka consumer offsets · Baeldung",
        "https://www.baeldung.com/kafka-consumer-offset"
      ],
      [
        "Kafka consumer API",
        "https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html"
      ]
    ]
  },
  "consumer-groups": {
    "body": "## Sharing work or receiving a separate copy\nA Kafka consumer group is a set of consumers cooperating under a group ID. Group membership lets Kafka divide a workload among running instances and reassign unfinished work when one leaves. Choosing a group identifier determines whether a new reader helps existing readers process a stream or follows the same stream independently.\nWith normal group subscriptions, a partition is assigned to at most one active member of that group at a time.\nA separate group has its own assignments and offsets.\nMembership changes can trigger a rebalance that transfers partitions. An old worker may have already written a result before the new owner resumes. Key side effects by event ID, finish or stop work on revoked partitions and watch lag during deployments.\n## Run two independent projections\nA projection is a view built from incoming events. Suppose an orders topic has four partitions. The billing service and a dashboard must each see the full event history.\nGive them different group IDs, while instances of the same service share one.\n```\n# Billing service\nspring.kafka.consumer.group-id=billing-v1\n# Dashboard service, in its own configuration\nspring.kafka.consumer.group-id=dashboard-v1\n```\nWith ordinary group-managed subscriptions, four billing consumers can each own one partition. A fifth remains idle while all four are live. The dashboard tracks a separate committed position and can catch up at its own rate.\nAccidentally sharing the billing ID would cause the dashboard to take some billing work. For a brand-new dashboard group that must replay retained history, configure auto-offset-reset=earliest before its initial subscription.\nExisting committed offsets take precedence.",
    "refs": [
      [
        "Kafka consumer API",
        "https://kafka.apache.org/41/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html"
      ],
      [
        "Kafka design",
        "https://kafka.apache.org/41/design/design/"
      ]
    ]
  },
  "dead-letter-queues": {
    "body": "## Isolating messages that cannot be processed\nA dead-letter queue holds messages that normal handling could not complete. Separating persistent failures from ordinary traffic lets healthy messages continue through the system. A support team can then inspect the rejected input and its failure history, correct the cause and decide whether processing it again is safe.\nA permanently invalid order payload can block healthy work if the worker retries it forever.\nMove it aside after classifying the failure.\nRecord the original event ID, schema version, error category and attempt count. Restrict access because payloads may contain customer details. Replay only after correcting the cause and verify that replay cannot charge a customer twice.\n## Give rejected jobs an inspectable destination\nA dead-letter queue is a separate destination for work that could not be consumed normally. In RabbitMQ the source queue sends rejected messages to a configured dead-letter exchange.\nA binding routes them onward. In a development broker, declare a direct exchange named failures, a queue named invalid-mail and a binding with routing key mail.invalid.\n```\nSource queue policy for mail\ndead-letter-exchange = failures\ndead-letter-routing-key = mail.invalid\n```\nThis is the policy definition in words, not a shell command. Reject an invalid email delivery without requeueing it. It should leave mail and appear in invalid-mail. Check both queues and inspect the x-death metadata to identify the source and reason.\nIf no route matches, the message may be lost. Keep replay separate from normal consumption, correct the invalid payload and retain its business identity to prevent duplicate effects.",
    "refs": [
      [
        "RabbitMQ dead lettering",
        "https://www.rabbitmq.com/docs/dlx"
      ],
      [
        "RabbitMQ acknowledgments",
        "https://www.rabbitmq.com/docs/confirms"
      ]
    ]
  },
  "event-driven-systems": {
    "body": "## Reacting to recorded facts\nAn event-driven system coordinates components by publishing notifications of changes that have already happened. Publishers can announce a change once and let each interested component decide how to respond. This allows new reactions to be added independently, but it also means the component that recorded the change may finish before the rest of the system has caught up.\nWhen a store publishes an OrderCreated event, several services can receive it. Inventory and invoicing can add independent reactions without the original request knowing all subscribers.\nTheir views may temporarily disagree.\nA useful event contract identifies the occurrence, entity, schema version and facts that must survive later edits. Define what a delayed, repeated or out-of-order event means.\nA new optional field is usually easier to roll out than changing the meaning of an existing field.\n## Design a message that survives a later edit\nAn event announces something that already happened. A subscriber may process it hours later. If a price changes between checkout and delivery, an invoice generator must know the amount actually charged.\nDecide which facts belong inside the event rather than looking them up again.\n```java\nrecord OrderPlaced(\n    String eventId, long orderId, long version,\n    long chargedMinorUnits, String currency) {}\n```\nA record containing e1, 42, 1, 9500 and INR preserves a charge of 95 rupees even if the product price changes tomorrow. Consumers can deduplicate eventId and compare version against the last applied order version.\nA jump from version 1 to 3 may require replay if every transition matters. Do not copy sensitive customer details into every message merely because a future subscriber might want them.",
    "refs": [
      [
        "Kafka design",
        "https://kafka.apache.org/41/design/design/"
      ],
      [
        "Transactional outbox",
        "https://microservices.io/patterns/data/transactional-outbox.html"
      ]
    ]
  },
  "idempotency": {
    "body": "## Repeating an operation safely\nAn operation is idempotent when repeating the same request has the same intended effect as applying it once. A caller that loses a response cannot always tell whether its first attempt succeeded. Designing the operation to recognize a repeat lets the caller recover from that uncertainty without creating another lasting change or discarding a request that never arrived.\nThis matters when an order may have committed even though the client never received a response.\nUse one key per logical attempt, scoped to customer and operation. Atomically reserve the key and associate it with the request and outcome. A repeated key with different contents is a conflict.\nDecide how long retries remain safe after removing old keys.\n## Make a create request safe to retry\nA client can lose an HTTP response after an order has committed. If the next attempt always creates a new order, the caller pays twice. Give each logical request an identifier that the client reuses on retries.\nPersist it alongside the business operation. In PostgreSQL, scope keys to the authenticated customer.\n```sql\nCREATE TABLE purchase_request(\n    customer_id bigint,\n    request_key text,\n    cart_id bigint NOT NULL,\n    order_id bigint NOT NULL,\n    PRIMARY KEY(customer_id,request_key)\n);\n```\nFor customer 7 and key abc, create order 42 and the mapping in one local transaction. If another attempt collides, roll back its provisional order before reading the committed mapping in a fresh transaction.\nReturn 42 only when the submitted business input matches. A real cart can change, so compare a stable snapshot or revision too. Reject conflicting reuse instead of returning an unrelated result.",
    "refs": [
      [
        "Idempotent consumer",
        "https://microservices.io/patterns/communication-style/idempotent-consumer.html"
      ],
      [
        "Transactional outbox",
        "https://microservices.io/patterns/data/transactional-outbox.html"
      ]
    ]
  },
  "transactional-outbox": {
    "body": "## Keeping the order and its event together\nA transactional outbox is a table of messages waiting to be published. Writing the intended message alongside the business change closes the gap between saving data and notifying other systems. A background process can inspect these records after commit and retry publication without requiring the original request to remain active.\nThe service inserts the order and an event in one database transaction. A separate relay reads committed messages and sends them to a broker.\nSending before commit can publish a purchase that rolls back. Sending after commit without a durable record can lose the event during a crash. The relay can still publish twice if it fails before recording success.\nConsumers need a stable event ID.\n=> Order and outbox row > Local commit > Relay reads row > Broker accepts > Mark published\n## Write a pending event beside the new order\nThe order database can accept purchases even during a broker outage. In a fresh PostgreSQL database, store one outgoing event with the purchase and leave its publication time empty until the relay succeeds.\n```sql\nCREATE TABLE purchase(id bigint PRIMARY KEY);\nCREATE TABLE outbox(\n    id text PRIMARY KEY,\n    purchase_id bigint NOT NULL REFERENCES purchase,\n    published_at timestamptz\n);\nBEGIN;\nINSERT INTO purchase VALUES (42);\nINSERT INTO outbox(id,purchase_id) VALUES ('placed-42',42);\nCOMMIT;\nSELECT * FROM outbox WHERE published_at IS NULL;\n```\nThe query returns placed-42. A relay reads the row, publishes the event and sets published_at after acknowledgement. Replacing COMMIT with ROLLBACK in a fresh run leaves neither row.\nIf the relay crashes after the broker accepts the event and before marking it published, the event can appear again. Keep the event ID stable and make consumers ignore repeated effects.",
    "refs": [
      [
        "Transactional outbox",
        "https://microservices.io/patterns/data/transactional-outbox.html"
      ],
      [
        "Debezium PostgreSQL connector",
        "https://debezium.io/documentation/reference/stable/connectors/postgresql.html"
      ]
    ]
  },
  "cdc": {
    "body": "## Reading changes from a database log\nChange data capture (CDC) turns inserts, updates and deletes into a stream for downstream consumers. This gives other systems a way to follow changes made by several writers without asking each writer to send its own notification. A reader records its position in the change history so that it can resume after an interruption.\nA product search index can follow committed catalog changes instead of repeatedly scanning the entire product table.\nAn initial snapshot copies existing rows. A saved log position connects that snapshot to later changes. Monitor replication lag and retained log space. A stopped connector can prevent old log segments from being reclaimed and eventually exhaust storage.\n## Follow a committed database change into a stream\nChange data capture, or CDC, lets a downstream process react to writes made by multiple applications. PostgreSQL maintains a write-ahead log for recovery. With logical decoding configured, a connector such as Debezium can read a stream of changes rather than repeatedly scanning entire tables.\n```sql\nSELECT slot_name, active, restart_lsn, confirmed_flush_lsn\nFROM pg_replication_slots\nWHERE slot_type='logical';\n```\nOn a server with an existing logical connector this query shows its replication slot. A slot records progress and can retain log data needed by a disconnected consumer.\nAn empty result means this server currently exposes no logical slots. Check the connector's progress and retained log space during outages. To publish business facts, capture a dedicated outbox table.\nA generic row update from status A to B may omit the reason the transition occurred.",
    "refs": [
      [
        "Debezium PostgreSQL connector",
        "https://debezium.io/documentation/reference/stable/connectors/postgresql.html"
      ],
      [
        "Transactional outbox",
        "https://microservices.io/patterns/data/transactional-outbox.html"
      ]
    ]
  },
  "cqrs": {
    "body": "## Different models for reads and writes\nCommand Query Responsibility Segregation (CQRS) separates operations that change state from operations that return data. An operation that enforces a business rule often needs a different view of the data from one that displays a result. Keeping those responsibilities separate lets you design the write path for correctness and the read path for the questions users ask most often.\nAn order command checks stock and records a sale.\nA query may return a prepared view containing totals and delivery information.\nThe two models can share a database. Separate storage adds an update pipeline and a delay before reads catch up. Return a version from the command if the screen needs to know whether its latest edit appears in the view.\n## Build a dashboard without loading every order\nCQRS stands for Command Query Responsibility Segregation. A command changes state and checks business rules. A query presents state for a reader. Distinct Java types let them evolve independently even when both use the same database.\n```java\nrecord PlaceOrder(long customerId, long cartVersion) {}\nrecord CustomerSummary(long customerId, long paidOrders,\n                       long spentCents) {}\n```\nThe command handler validates the cart, reserves inventory and writes the order. To populate the summary, select the count and sum of paid orders grouped by customer.\nThis can initially be an ordinary SQL query. If reads become expensive, maintain a separate summary row as payments arrive. A new payment might then appear in the order history before the summary catches up.\nDisplay the payment result from the command response and indicate when the summary was last refreshed.",
    "refs": [
      [
        "Azure · cqrs",
        "https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs"
      ]
    ]
  },
  "event-sourcing": {
    "body": "## Rebuilding state from an event history\nEvent sourcing stores an ordered history of domain events as the authoritative record. Each accepted change contributes another fact to the history, allowing the application to explain how a value reached its current state. To recover an earlier state or build a new view, replay the relevant events in their recorded order.\nAn order is reconstructed by applying facts such as Created, Paid and Refunded in sequence.\nAn ordinary audit log may omit details needed to rebuild state.\nAppend against an expected stream version to reject a competing edit. A snapshot can shorten replay, but it must include its position. Replaying historical events should calculate state without sending emails or initiating payments again.\n=> Read snapshot > Load later events > Apply in sequence > Current state\n## Reconstruct a balance by replaying events\nEvent sourcing stores the events that explain a state. A projection folds those events into a convenient result such as a current balance. In Java 21, put this code inside a class and import java.util.List.\n```java\nrecord Movement(long sequence, long cents) {}\n\nstatic long balance(List<Movement> history) {\n    long total = 0, expected = 1;\n    for (Movement m : history) {\n        if (m.sequence() != expected++)\n            throw new IllegalArgumentException(\"Missing or duplicate event\");\n        total = Math.addExact(total, m.cents());\n    }\n    return total;\n}\n```\nFor movements (1,500) and (2,-125) the result is 375 cents. To reverse the debit append (3,125), preserving the original entry. This example expects one account's ordered, complete history.\nProtect concurrent appends with an expected stream version. A rebuild should calculate state without contacting a payment provider again.",
    "refs": [
      [
        "Azure · event-sourcing",
        "https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing"
      ]
    ]
  },
  "sagas": {
    "body": "## Coordinating local transactions\nA saga coordinates a business process across services using local transactions. Each participant can finish its work without keeping a database transaction open while it waits for another service. The process records which steps succeeded so that a later failure can trigger a defined recovery action for each completed step that needs one.\nBecause individual steps commit separately, other requests may see an order awaiting payment.\nA compensating action can release a reservation when a later step fails.\nWith orchestration a coordinator chooses the next command. With choreography each service reacts to events. Both need durable progress, duplicate handling and a plan for a failed compensation.\nA refund is a new financial operation and can remain pending.\n=> Reserve stock > Request payment > Decline received > Release stock > Cancel order\n## Recover a checkout after a payment decline\nInventory reserves two units for order 42. Payment explicitly declines the charge. The coordinator now owes inventory a release even if the order process restarts.\n```\nOrder 42     PENDING\nInventory    Reserve(order=42, quantity=2)\nPayment      Declined(order=42)\nInventory    Release(order=42)\nOrder 42     CANCELLED\n```\nSave the reservation identity before requesting payment. When a decline arrives, record RELEASE_PENDING and durably queue the release command. If a worker dies after releasing the stock, a retry should observe an already released reservation instead of adding two more units.\nMove to CANCELLED only when the release outcome is known. A timeout differs from a decline. Check the payment provider's recorded outcome before releasing stock that a successful payment may already cover.",
    "refs": [
      [
        "Azure · saga",
        "https://learn.microsoft.com/en-us/azure/architecture/patterns/saga"
      ],
      [
        "Transactional outbox",
        "https://microservices.io/patterns/data/transactional-outbox.html"
      ]
    ]
  },
  "distributed-transactions": {
    "body": "## One decision across several resources\nA distributed transaction coordinates work in separately managed resources. The difficulty is reaching one reliable outcome when a participant can fail or lose contact after making a decision. A coordination protocol defines what each participant must record, when it can finish and how to recover an uncertain result after communication resumes.\nIf payment and stock live in different databases, committing payment first leaves a failure window before inventory commits.\nA shared protocol can close that window when every participant supports it.\nIn two-phase commit a coordinator first collects durable promises to commit, then records and sends the decision. A prepared participant may hold locks while waiting for recovery.\nA payment provider exposed only through HTTP usually cannot participate. A reservation followed by capture or compensation may fit better.\n## Understand the cost of a shared commit decision\nConsider two databases that support coordinated prepare. Each records a promise that it can complete its update later. A participant that votes against preparing forces the transaction to abort.\nIf everyone agrees, the coordinator durably records a commit decision and tells each participant to complete it. To find pending decisions in PostgreSQL, inspect its view of prepared transactions.\n```sql\nSELECT gid, prepared, owner, database\nFROM pg_prepared_xacts\nORDER BY prepared;\n```\nThis read-only PostgreSQL query lists prepared transactions awaiting resolution. A disconnected coordinator can leave participants holding resources even after their application sessions end.\nA long wait is a reason to investigate the coordinator's durable decision. Independently guessing commit or rollback could leave the participants inconsistent.\nIf the business data lives in one PostgreSQL database, prefer one ordinary transaction. A third-party email service cannot ordinarily join database prepare and commit, so deliver email through a durable outbox instead.\n## A payment timeout after inventory commits\nAn order service reserves item 7 for order 42. The payment provider accepts attempt A but its response is lost. Retrying with a fresh ID could charge twice. Releasing stock immediately could leave a paid customer without an item.\n=> Reserve item > Record attempt A > Payment timeout > Look up attempt A > Confirm or compensate\nPersist the pending state and query the provider with the original ID. On confirmed failure, release the reservation once. If the reservation expired before success became known, reconcile the order and initiate a refund when fulfillment is impossible.\n|Choice|Useful when|Cost|\n|Local transaction|One database owns both changes|Shared storage boundary|\n|Two-phase commit|All participants can prepare|Locks can remain during recovery|\n|Saga|Independent services expose business operations|Intermediate states and compensation|",
    "refs": [
      [
        "Preparing transactions · PostgreSQL",
        "https://www.postgresql.org/docs/current/sql-prepare-transaction.html"
      ],
      [
        "Azure · saga",
        "https://learn.microsoft.com/en-us/azure/architecture/patterns/saga"
      ]
    ]
  },
  "hibernate-fetch-plans": {
    "body": "## Deciding what to load for a screen\nA fetch plan specifies which related entities a use case should load together. A relationship describes what data is connected, but each operation needs only part of that data. Choosing a loading strategy per operation helps prevent both unexpected additional queries and the cost of transferring objects the caller will never inspect.\nAn order list needs a customer's display name. An order editor may need the entire managed customer.\nA simple count needs neither. Mapping every association as eager makes those choices harder to control.\n## One query for orders and customers\nAssume a Jakarta Persistence entity Purchase with fields id and customer. Customer has id and name. Each order has exactly one customer. In a transaction with EntityManager `em`, this JPQL query loads both objects.\n```java\nvar purchases = em.createQuery(\"\"\"\n    select p from Purchase p\n    join fetch p.customer\n    order by p.id\n    \"\"\", Purchase.class)\n    .setMaxResults(20)\n    .getResultList();\n```\nA fetch join instructs Hibernate to initialize the association from the same query. A normal join used only in a filter need not do so. With three orders for customer 8, the result still has three orders and the persistence context reuses the same Customer identity.\n## Choosing a plan\n|Use case|Approach|Trade-off|\n|Read-only summary|Select only id and customer name|No managed entity for edits|\n|Edit an order and its customer|Fetch a to-one association|Repeated customer columns in SQL rows|\n|Page orders with many lines|Page IDs first, then load details|Two queries and explicit order restoration|\nJoining a collection produces multiple rows per order. Limiting SQL rows may truncate a collection or prompt Hibernate to paginate in memory. Compare SQL statement counts and returned row counts with realistic orders.\nA single giant join can cost more than two focused reads.",
    "refs": [
      [
        "An Introduction to Hibernate 6",
        "https://docs.hibernate.org/orm/6.6/introduction/html_single/Hibernate_Introduction.html"
      ],
      [
        "N+1 Problem in Hibernate and Spring Data JPA | Baeldung",
        "https://www.baeldung.com/spring-hibernate-n1-problem"
      ]
    ]
  },
  "write-ahead-logging": {
    "body": "## Why a commit can survive a crash\nWrite-ahead logging (WAL) records changes before the corresponding modified database pages may be written to durable storage. This ordering lets the database reconstruct recent work even when a crash interrupts the process of saving modified pages. It also separates the cost of confirming a transaction from the cost of updating all the places on disk that the transaction affected.\nPostgreSQL can commit an order without forcing every changed table and index page to disk at that instant.\nSequential log writes can be shared across many transactions.\n=> Update buffered page > Generate WAL > Flush commit record > Acknowledge commit > Write data page later\nThis sequence shows a typical commit with local synchronous durability enabled. A page can also be written earlier once the log needed for that page is durable. The ordering rule applies to log records and the data they describe.\n## A crash after placing order 42\nSuppose PostgreSQL acknowledges order 42, then loses power before the changed orders page is written. On restart, recovery reads from the appropriate checkpoint redo position and replays necessary log records.\nTransaction visibility rules prevent unfinished transactions from appearing as committed orders.\nA checkpoint limits how far recovery must look back. More frequent checkpoints can reduce replay work while increasing write activity. Measure recovery time and storage bandwidth together.\n## Local durability and failover\n|Policy|What a successful response can mean|\n|Normal local synchronous commit|Required WAL is flushed locally, assuming reliable storage|\n|Asynchronous commit|A recent acknowledged change may disappear in a crash|\n|Synchronous replication|Commit can additionally wait for selected replicas according to configuration|\nA local flush does not ensure that a remote standby has the order. A replica also cannot undo accidental deletion by itself. Keep independent backups and test recovery to a chosen point in time.",
    "refs": [
      [
        "PostgreSQL · Write-Ahead Logging (WAL)",
        "https://www.postgresql.org/docs/current/wal-intro.html"
      ],
      [
        "PostgreSQL · Reliability",
        "https://www.postgresql.org/docs/current/wal-reliability.html"
      ]
    ]
  },
  "spring-redis-caching": {
    "body": "## Connecting Spring's cache abstraction to Redis\nSpring Redis caching lets applications keep reusable method results in a shared store. This reduces repeated work when several servers receive requests for the same information. Spring checks whether a stored result is available before calling the method, so choosing a key and a lifetime determines which requests can reuse a result safely.\nA store can use `RedisCacheManager` to share a product name across servers. When one server saves the name under a product ID, another can retrieve it without querying the catalog again.\nThe annotation controls when a method runs. The manager controls how keys, values and lifetimes are represented.\n## One public product description\nIn a Spring Boot 3 service, assume caching is enabled, RedisCacheManager is selected and a repository field named `products` returns a Product with a non-null name. This method returns a string, so the configured value serializer must handle strings.\n```java\n@Cacheable(cacheNames = \"productNames\", key = \"#p0\")\npublic String name(long id) {\n    return products.findById(id).orElseThrow().getName();\n}\n```\n`#p0` selects the first argument. With the default cache name prefix the logical key for 42 resembles `productNames::42`. A call through the proxy asks Redis first. On a miss the method runs and the returned name is cached.\nAn exception from a missing product supplies no value to cache.\n=> Service call > Cache interceptor > Redis miss > Repository > Store value with expiry\n## Expiry and product edits\nFor a Boot-managed Redis cache manager, `spring.cache.redis.time-to-live=2m` requests a two-minute default lifetime. A custom manager may require its own settings. Call the service twice with 42 and count repository reads.\nExpect one read while a healthy cache holds the entry. After expiry, expect another read.\nInvalidate the product key after a committed edit. If a name varies by language or tenant, include both in the key. Restrict cache contents to public data or data with the right access scope.\nPlan how much load the database can absorb during a Redis outage.",
    "refs": [
      [
        "Declarative Annotation-based Caching",
        "https://docs.spring.io/spring-framework/reference/integration/cache/annotations.html"
      ],
      [
        "Redis Cache",
        "https://docs.spring.io/spring-data/redis/reference/redis/redis-cache.html"
      ]
    ]
  },
  "kafka-replication": {
    "body": "## What an acknowledged Kafka write means\nKafka replicates each partition across brokers. One replica is the leader and accepts writes. Followers fetch records from the leader. The in-sync replica set, often called ISR, tracks the replicas considered sufficiently caught up. Keeping more than one copy gives the cluster a way to continue serving a partition when its current owner fails. The number of copies and the acknowledgment policy together determine what a successful write tells the producer about where its data has reached.\nCopies on different brokers help a partition survive a machine failure.\n=> Producer sends record > Leader appends > In-sync followers replicate > Producer receives acknowledgment\n## Three replicas, one unavailable\nSuppose the orders topic has replication factor 3 and `min.insync.replicas=2`. The producer uses `acks=all`. With A, B and C in sync, the leader waits for all current in-sync replicas.\nThe minimum is a threshold for accepting a write, not a request to ignore replica C.\n|In-sync replicas|Outcome for a new write with acks=all|\n|A, B, C|All three participate|\n|A, B|The write can succeed with two|\n|A alone|The minimum is unmet and the write fails|\nA follower that has only just become slow may still delay acknowledgment before the broker removes it from the in-sync set. Leader election and timeouts can cause transient failures even with sufficient replicas.\n## Producer settings and retries\nThese Java client settings belong in the producer properties, with broker addresses and serializers supplied separately.\n```java\nprops.put(\"acks\", \"all\");\nprops.put(\"enable.idempotence\", \"true\");\n```\nIdempotence helps prevent duplicate log entries from producer retries. A new order submission is still a separate business action. A successful broker acknowledgment also leaves invoice creation and stock reservation outstanding.\nTrack those outcomes separately.",
    "refs": [
      [
        "Distribution | Apache Kafka",
        "https://kafka.apache.org/41/implementation/distribution/"
      ],
      [
        "Producer Configs | Apache Kafka",
        "https://kafka.apache.org/41/configuration/producer-configs/"
      ]
    ]
  }
}
