# Java and backend checkpoints

The project cards in DevAtlas follow these files. Open the repository in a terminal. Use JDK 21 or newer and target Java 21, Node 22 or newer and Maven 3.9. Configure JAVA_HOME and PATH to use the same JDK. None of the projects require a cloud account.

## Local release check

Run `node labs/check.mjs` from the repository root. This compiles the Core Java sources, runs three checks with assertions enabled and executes two Spring Boot tests. Use `node labs/check.mjs --offline` only when the Maven cache already contains the necessary dependencies. A build runner can invoke this same command and reject a nonzero exit code. This gate does not cover Docker or the durable store.

## Task tracker

In labs/java run each command on a new line.

```sh
javac --release 21 *.java
java -ea TrackerTest
java -ea Patterns
java -ea Replay
java Tracker add 11 "Learn collections"
java Tracker list
java Tracker finish 11
java Tracker list
```

Use a fresh positive ID if you already have 11. The CLI uses tasks.tsv in the current folder. One writer is assumed, and save requires atomic file replacement. A failed validation must leave the old data intact. TrackerTest checks the file adapter with temporary storage, then checks ordering, invalid input and unknown IDs without touching user tasks. Patterns covers generics, binary search, BFS and virtual threads. Replay shows deduplication of events in a single in-memory projection. It does not provide durable messaging.

### Independent implementation

Start in Starter.java. The pending function deliberately throws until you replace it. Return incomplete tasks sorted by title, breaking ties by increasing numeric ID. Do not mutate the input. Compile again and run `java -ea Starter`. Enabling assertions matters.

<details><summary>Hint</summary>

Use a predicate on done, then combine two comparator keys. Think about the result for an empty input and for titles that match exactly.

</details>

<details><summary>Reference implementation</summary>

See Tracker.pending in Tracker.java. Its output is an unmodifiable snapshot. Tracker.Index supplies the key function and the Store interface allows file and in-memory adapters behind the same command handler.

</details>

## Atlas Books, checkpoint one

In labs/catalog run `mvn test` then `mvn spring-boot:run`. The server listens on 127.0.0.1 port 8091. With Node 22 in another terminal run this command twice.

```sh
node -e "fetch('http://127.0.0.1:8091/books',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':'example-1'},body:JSON.stringify({title:'Atlas'})}).then(r=>r.json()).then(console.log)"
```

Both calls should return the same ID. Open http://127.0.0.1:8091/books?limit=1 in the local browser. A changed title with the same key conflicts. Stop with Ctrl+C. All data disappears on restart. One JVM monitor serializes creation and the in-memory event list is only a teaching aid. Read StoreApp.java in labs/store for the durable alternative.

## Atlas Books, checkpoint two

Read [the durable checkpoint](store/README.md). A container runtime and downloading open-source dependencies are required for this optional local stack. Run it only when needed. No remote deployment pipeline is enabled.
