# Atlas Books durable checkpoint

Use Docker Compose v2 with a running Linux engine, network access for images and dependencies, and Node 22 or newer for the smoke client. Work from labs/store. The application uses a multi-stage build with Java 21. The editor and database passwords are intentionally public demo values scoped to this local stack. Do not reuse them for a public service. No external provider is contacted by application code.

## Run locally

```sh
docker compose config --quiet
docker compose up -d --build
docker compose ps
docker compose logs --tail=40 app
node smoke.mjs
node smoke.mjs --metrics
```

Wait for the application to finish starting before invoking the client. Check http://127.0.0.1:8092/actuator/health if startup is slow. Docker exposes only the app port on loopback. No data, broker or management service needs a separate host port.

The client obtains a session and CSRF token with HTTP Basic on loopback, verifies rejection without the token, and checks a stable idempotency key, a changed payload, a read and a newly published event. It adds one new book per invocation to avoid falsely passing against an old projection. Compare the stable ID printed on either side of an app restart. Run `docker compose stop` to pause the lab or `docker compose down` to remove its containers and network while keeping named PostgreSQL and Kafka volumes.

## Follow one request

1. StoreApp configures public reads and authenticated writes. This single-editor example scopes request keys to the entire catalog. Multi-user applications must scope them to the authenticated identity and operation.
2. Catalog.create writes through JdbcTemplate and looks up the winning entity through JPA on the same transactional data source under PostgreSQL Read Committed. A unique request key arbitrates concurrent inserts. On retry, a different title is rejected and a matching title returns the original book. Sequence gaps after a conflict are normal.
3. Flyway owns the schema. Hibernate validates it and reads BookRow entities. The controller returns only the ID and title. Cache keys are versioned and expire after two minutes. This immutable catalog has no update or delete operation.
4. A successful new insert also creates one outbox row. Relay polls a bounded batch, waits for Kafka acknowledgement and then marks each row sent. A crash between those actions can duplicate an event. SearchProjection handles duplicate book IDs with ON CONFLICT DO NOTHING. Its table demonstrates a read model, not a full-text search engine.
5. The books.pending gauge counts unpublished rows. An empty outbox does not prove every event has been indexed. The smoke client checks the asynchronous projection separately.

## Failure scenarios

For a Redis outage run `docker compose stop cache`, then `node smoke.mjs --write-only`. The option still performs GET requests but omits projection polling. A cold lookup should reach PostgreSQL after a short cache timeout. Restore with `docker compose start cache`. The process-local ten-second cooldown is deliberately simple. It does not limit concurrent database fallback.

For a Kafka outage stop broker, use the same write-only command and inspect `node smoke.mjs --metrics`. Restore with `docker compose start broker`. Compare pending rows with `docker compose exec db psql -U atlas -c "select * from outbox where not sent"`. Wait for the broker to rejoin before checking the projection. A relay exception aborts that polling attempt and the scheduler retries later.

## Independent indexing process

The default process runs the API, relay and consumer together. To extract the consumer, set INDEX_ENABLED=false in your shell before running the following commands. In PowerShell use `$env:INDEX_ENABLED='false'`. In Bash use `export INDEX_ENABLED=false`.

```sh
docker compose --profile split up -d --build app worker
docker compose logs --tail=40 worker
node smoke.mjs
```

The worker shares the same image and database, disables the relay and exposes no host port. This is process isolation, not independent storage ownership. To revert, stop worker, set INDEX_ENABLED=true and run `docker compose up -d app`. The single broker is a lab configuration without replicated availability. Keep the database and broker volumes together. Removing only the broker log can invalidate replay assumptions.

## Limits

The stack requires an actual Docker smoke run before relying on it. No automatic CI publishing, public network binding or production secrets are supplied. Production work includes TLS, real identity management, migration recovery, bounded retries with quarantine, alerting, admission control, durable retention policies, independent recovery tests and hardened container settings.
