# Contributing

Read AGENTS.md, ARCHITECTURE.md and AUTHORING.md. Use original examples, check claims against primary documentation and state version assumptions. Keep the 12 path IDs and existing topic slugs stable. Preserve optional learning routes and avoid introducing cycles.

Give every new card a stable lowercase ID, topic, kind, question, hint and answer. Code is optional. Keep the answer out of the prompt. For projects include a concrete implementation location, why it matters and a reproducible check. Maintain project and stage ordering because current progress uses positions. Every simulation must link to real topics, expose an adjustable choice and label its simplification.

Before submitting run node lint.js, npm run typecheck with TypeScript installed, node build.js, node verify.js and node stats.js. For lab edits run node labs/check.mjs with JDK 21+ and Maven. Check both source and standalone layouts in a browser when available. Include narrow screens, keyboard focus, backup restore, a review and a graph with multiple parents. Record failures and environment limits in STATUS.md.
