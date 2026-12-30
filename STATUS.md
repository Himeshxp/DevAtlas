# DevAtlas implementation record

## Historical reading release • 29 December 2026

The baseline had 194 graph topics and six lessons. The current build adds 69 concepts, bringing the graph to 263 distinct topics. All have reading material. No outline-only routes remain.

There are 25 chapters with 112 sections, 229 topic-specific introductions and six extended lessons. Multiple topics can point into one section. The unique source material amounts to about 23,400 whitespace-separated words including code, excluding the archived quizzes and projects. There are 53 further-reading links. Article search includes body text and ranks matches on titles first.

| Path | Topics |
| --- | ---: |
| Java from Scratch | 11 |
| Complete Java | 81 |
| Spring Boot & Backend | 55 |
| Object-Oriented Java | 12 |
| Advanced Java & JVM | 12 |
| Java Concurrency | 16 |
| DSA with Java | 29 |
| Desktop Development | 13 |
| Database Engineering | 36 |
| Distributed Systems | 26 |
| System Design | 29 |
| Interview Preparation | 7 |

Path totals overlap. The casebook covers short links, commerce, notifications, payments, distributed rate limiting, chat, job scheduling and file storage. The seven interview sections are reading examples. Phase 4 supersedes the former practice placeholder.

## Phase 4 completion record

The current node stats.js count is 263 nodes and 263 reading routes in 12 overlapping paths. These are 25 chapters with 112 shared sections, 6 extended lessons and 9 additional worked traces. No mapped article is empty. 53 reference URLs returned pages during the audit. The checks validate structure and references, not every technical statement.

Study adds adjustable plans, target routes, skipped gaps, knowledge declarations, self-assessment and revision. The dashboard supports backup and import. The 70 flashcards consist of 22 debugging prompts, 18 quizzes, 15 engineering decisions and 15 interview questions. Six extended lessons separately include six quizzes, six interview questions and six small project prompts. There are 18 parameterized educational models.

The two progressive projects use three code checkpoints. Atlas Books has 16 stages across the Spring catalog and durable bookstore. Task tracker has 8 stages with a starter and reference implementation. These are guided changes around shared implementations rather than 24 independent snapshots.

### Verification

- node lint.js passed project-specific syntax and source checks. The local TypeScript compiler API reported zero diagnostics for src and content using JS checking with strict mode disabled.
- node build.js passed 14 Node tests and produced the standalone HTML. node verify.js exercised all topic routes, all graph starts, search, notes, completion, bookmarking, plan choices, skip and restore, review, simulation pages and project pages with a simulated DOM.
- node labs/check.mjs --offline passed three Java assertion programs and two Spring Boot tests including MockMvc and 100 concurrent retries on JDK 23 targeting Java 21. The unused Mockito dependencies that caused the earlier attach failure were excluded from the catalog.
- docker compose -f labs/store/compose.yaml config --quiet passed. The durable lab could not compile or run here because several dependencies were uncached, Maven Central DNS failed and the Docker engine was unavailable. Its integration client and failover scenarios remain unverified.
- The browser timed out connecting to the local preview. Real browser end-to-end, visual, responsive, keyboard, download and file-picker checks remain outstanding. The VM checks do not establish pixel layout or browser behavior. Type checks are non-strict and the lint script is local to the project.

### Next work

Validate the Docker checkpoint with an available engine, exercise the backup flow across browser origins, inspect desktop and mobile views, and continue specialist review of shorter shared readings. Progress is local, projects run outside the browser, and simulations are simplified. No deployment or remote publishing occurred.

## Article depth release

All 263 topic routes have a distinct, indexed walkthrough in addition to the earlier shared reading. The guide sources contain 37,911 whitespace-delimited words including code, with 213 distinct reference URLs. 63 topics link to Baeldung. The Read more block is topic-specific. Source destinations can change over time. These changes preserve the learning paths, layout, bookmarks and progress.

Validation included node lint.js, node build.js, node verify.js, node stats.js and JS checking with the local TypeScript API. The suite covers uniqueness, graph coverage, code-fence balance, reference metadata, guide indexing and rendering. All 68 Core Java examples and 25 algorithm demos compiled targeting Java 21 on JDK 23. The algorithm demos matched their displayed output. Two further Java examples on test doubles and integration testing also ran. A temporary copy of the Spring Boot greeting example passed MockMvc checks for the named and default responses with the offline catalog Maven dependencies.

The remaining Spring and infrastructure snippets include fragments for existing projects. Database, broker, cloud, desktop and multi-service workflows were not all executed. The standalone build was smoke-tested using the simulated DOM. This release does not resolve earlier visual verification limits or redesign the UI.

## Guided routes

All 12 paths have curated stages. The Spring MVC route has 47, 39 or 30 steps depending on Java experience. WebFlux remains searchable. Tests cover all experience levels, guided article continuation, stable selection, expansion positions and zoom in the simulated DOM. Live visual checks on phone and desktop remain outstanding.

## Independent article edition · 29 December 2026

This section supersedes the earlier reading counts. The release covers all 263 previous topic routes across 12 paths. It contains 272 active articles, 66,600 whitespace-delimited words including code, 71 ordered flows, 26 comparisons and nine supplementary traces. The earlier guide bodies all changed. The earlier examples were retained selectively, including the runnable algorithm programs. The prose was written from the supplied brief. The separate Redis draft from the other account was unavailable.

### Restructuring

| Change | Result |
| --- | --- |
| Merged | TTL and Eviction are now Redis TTL and eviction. JavaFX and Scenes and stages are now JavaFX, scenes and stages. The two retired IDs open their original subjects within the combined articles. |
| Consolidated fundamentals | Java Operators covers the operator families. Conditional Statements and Loops in Java covers branching, switch, loop selection and termination. These topics were already grouped under two original IDs. |
| Added in Java | Access Modifiers, JVM internals and Safe publication |
| Added in Spring | Spring Boot auto-configuration, Security filter chains and Spring Redis caching |
| Added in persistence and distribution | Hibernate fetch plans, Write-ahead logging and Kafka replication |
| Added in design | Architecture decisions and Capacity planning |
| Expanded examples | Objects, cart collections, product filtering, HTTP resources, order pagination, Hibernate associations, transaction rollback, Redis, Kafka, service boundaries, distributed commit and payment recovery |
| Study | Six quizzes moved to Practice, six short project prompts to Projects and six interview answers to the relevant preparation articles. The interview bank is linked from Interview Preparation. Existing review IDs and project checkpoints remain available. |

Articles have independent definitions, examples and expected outcomes or worked scenarios. The reader generates a linked contents list, reading time, prerequisite and optional links, topic-specific resources and five internal recommendations. Search uses the displayed article and its trace. Shared chapter expansions and embedded study tasks no longer appear in ordinary articles. The backend guided route now covers repository queries before pagination. Its three experience levels contain 49, 41 and 32 steps. Core Java does not require Spring.

Existing topic URLs still resolve. On restore, a bookmark or completion on either half of a merge applies to the combined topic. Duplicate flags count once. Notes from both IDs are concatenated with a blank line. This retains their text but no longer tracks the two readings separately. The storage key remains atlas:1 and the backup format remains devatlas-1. No live learner backup was used.

### Verification and limits

- `node lint.js`, `npm run typecheck`, `node build.js`, `node verify.js` and `node stats.js` passed. The build ran 19 tests and regenerated the standalone HTML. TypeScript was absent on the default PATH. The successful typecheck used an existing local TypeScript installation added to the process PATH only.
- `node --test tests/edition.test.js` passed checks for every contents target, recommendation destination, merged state and relocated study prompt. The simulated DOM exercised all 272 routes, graph entry points, guided navigation, search, local state and Study.
- `node labs/check.mjs --offline` passed the three Java assertion programs and two catalog tests with JDK 23.0.1 targeting Java 21 and cached Maven dependencies. No lab source was changed.
- `node .preview/check-examples.mjs` compiled 95 Demo classes and three additional Java types with `javac --release 21`. All 25 algorithm outputs matched. The three new shopping examples ran successfully. After simplifying main in the introductory example, `javac --release 21 Demo.java` and `java Demo Mina` passed again and printed Welcome, Mina.
- `node .preview/browser.mjs` passed with isolated headless Edge profiles. Source and standalone builds were tested at 390 and 1366 CSS pixels. Four batches of 68 covered all article routes in total. Each run checked section focus, guided links, a graph, a review, a bookmark, a note and a synthetic backup import. These local diagnostic scripts are outside the shipped build. This did not cover manual screen reader testing, real devices or the operating system file picker.
- All 237 distinct article reference URLs returned readable content in the web retrieval check. Five old targets without readable responses were replaced. This checks reachability at review time. The 53 older chapter source records are separate from the article links. Not every technical claim has had independent specialist review.
- Spring and infrastructure fragments assume the collaborators and environments described in the articles. The Docker bookstore, external databases, brokers, cloud workflows, full JavaFX applications and multi-service scenarios were not exercised end to end. No deployment, external publication, learner-data upload or paid infrastructure was used.

## Article openings · 29 December 2026

Revised all 272 introductions across the eight guide modules. The opening paragraph explains the concept, its purpose and how it is used. Code and concrete examples start separately. The introductory paragraphs now contain 44 to 87 words each. All were longer than their predecessors. The guides contain 77,893 whitespace-delimited words including code.

The comparison against the prior build checked all 272 rendered openings, article headings, references and unchanged sections after the opening section. This was a prose-only revision with no changes to navigation, graph data, learner storage or labs.

## Study, projects and profile · 29 December 2026

Study now opens a path overview with practice decks, scheduled reviews and simulations. Projects has a dedicated navigation entry, resume links, checkable stages and small exercises. The Library keeps the dashboard URL. Profile adds a local name and bio, activity, path coverage, practice and hands-on totals. Double-tap, double-click or press Enter on a path step or graph node to open its article. Single selection still previews it. Ordinary article links open immediately.

The atlas:1 key and devatlas-1 backup marker remain unchanged. Older backups have no visit dates, so the activity history starts with this version. A streak continues through yesterday until today ends. Completion of projects and recall ratings are self-reported. No learner data was uploaded. No lab source changed.

- Passed node lint.js, npm run typecheck, node build.js (23 tests), node verify.js and node stats.js. TypeScript ran with an existing local compiler on the process PATH. The first compiler candidate lacked its runtime. The initial project fallback test expected the wrong list and was corrected to check the small-project list.
- Passed node .preview/browser.mjs on the source and standalone app at 390 and 1366 CSS pixels. The four batches together covered all 272 readings, heading navigation, notes, bookmarks, review, graph and a synthetic restore.
- Passed node .preview/screens.mjs on the standalone app at 320, 390, 768, 1024 and 1366 CSS pixels. Checked both themes, simulated double taps and double-clicks, profile editing, project stages, small projects, simulation completion and library filtering. Reviewed desktop and narrow screenshots. Direct browser automation over a debugging connection did not work here. Browser checks used isolated headless Edge pages with synthetic events. Physical touchscreens, assistive technology and the OS file picker remain untested.

## First teaching revision · 30 December 2026

Java from Scratch, Object-Oriented Java and Advanced Java & JVM now cover 37 revised articles across 38 path entries. Classes and Objects appears twice. The shared articles remain available on other paths. This revision keeps all existing heading targets, examples where useful, reading references, path order, progress keys and the standalone Java path. A comparison of the two edited guide modules against their pre-edit copies confirmed all other article objects were unchanged. The 37 bodies grew from 10,995 to 23,840 whitespace-separated words including code, with 73 Java blocks and 189 headings. No changes to the application UI or executable labs.

Passed node lint.js, npm run typecheck, node build.js, node verify.js, node stats.js, node .preview/depth.mjs and node .preview/browser.mjs. TypeScript was available via a temporary process PATH. The example diagnostic compiled 66 Java sources with javac --release 21, including assembled follow-up fragments, and ran 64 entry points under JDK 23.0.1. The example harness adds packages for isolation. A separate local experiment used javap -c Checkout, reproduced the expected NoSuchMethodError with a replaced Price class, observed 26 young pauses in the bounded G1 example and used jfr print to inspect five sleeps and 90 execution samples in the two recordings. Event counts vary by machine. Deliberately invalid edits and every possible concurrency interleaving were not exhaustively tested. Edge exercised 272 article routes across source and standalone builds at 390 and 1366 CSS pixels. No deployment or external learner data transfer.

## Worked explanations for the first three paths, 30 December 2026

Revised 37 distinct articles in Java from Scratch, Object-Oriented Java and Advanced Java & JVM. Examples now follow decisions and outcomes through running code, including failed input, interface substitution and runtime linkage. Compared the two guide modules against local pre-edit copies. All previous headings remain, only the 37 selected bodies changed and the other 84 entries in those modules are identical. The revised articles contain 121 Java blocks. No UI, state, lab or routing changes.

Passed node lint.js, npm run typecheck (process-local PATH), node build.js, node verify.js, node stats.js, node .preview/edition2.mjs and node .preview/browser.mjs. The local Java harness used JDK 23 with javac --release 21, compiled 95 assembled examples and ran 94 programs. Some examples combine fragments. The check does not exercise every intentional failure or scheduling outcome. The Edge checks passed across source and standalone readers at 390 and 1366 CSS pixels. No deployment.

## Java Concurrency, Desktop Development and Interview Preparation, 30 December 2026

Revised 34 articles. Threads and Java Memory Model already belonged to the first batch and were retained. Compared coreGuide, algorithmGuide and interviewGuide with their local backups. Only the 34 selected bodies changed. All previous heading names remain. No app state, UI, lab or route edits.

Passed node lint.js, npm run typecheck (temporary process PATH), node build.js, node verify.js, node stats.js, node .preview/browser.mjs, node .preview/b3check.mjs and node .preview/b3sql.mjs. Edge checked the source and standalone versions at 390 and 1366 pixels. The local Java harness compiled 43 examples and variants targeting Java 21 and ran 33 with assertions, plus the module, linked runtime and Windows app image checks with JDK 23. jpackage succeeded in the temporary directory after rejecting the workspace destination. SQL ran on an isolated PostgreSQL 18 single-user cluster. Swing examples compiled without interactive window tests. JavaFX SDK unavailable locally, so the JavaFX examples were reviewed only. No deployment.

## Technical definitions, 30 December 2026

Updated the openings of all 71 distinct articles in the six reviewed paths. Compared the three guide modules against pre-edit copies. Each opening changed, all previous headings and the text after each original first paragraph were preserved, and all other entries and metadata remained unchanged.

Passed node lint.js, npm run typecheck (process-local PATH), node build.js, node verify.js, node stats.js and node .preview/browser.mjs. No executable examples, labs or UI changes.

## Five short collection articles and editorial handoff, 30 December 2026

Updated collections, lists, sets, maps and comparators. ARTICLES_REWRITTEN.md tracks 76 completed IDs and 196 remaining across 272 articles and includes the required writing format. Verified coverage and preserved old headings and unrelated guide entries. Passed node lint.js, npm run typecheck (temporary process PATH), node build.js, node verify.js, node stats.js and node .preview/mini.mjs. All five assembled Java examples compiled targeting Java 21 and their outputs matched. No deployment.

## Two five-article Java batches, 30 December 2026

Revised packages, generics, equality and hashing, lambdas and functional interfaces. Updated README.md and ARTICLES_REWRITTEN.md, then revised streams, collectors, Optional, regular expressions and date and time. Both documents now track 86 completed and 186 remaining articles. Verified 272 unique checklist IDs, preserved existing headings and compared both guide modules for unrelated edits.

Passed node .preview/ten.mjs 5 and node .preview/ten.mjs 10 with JDK 23 targeting Java 21. Assembled and checked example outputs for all ten topics. The intentional compile failures and every suggested variation were not run. Both batches passed node lint.js, npm run typecheck (temporary process PATH), node build.js, node verify.js and node stats.js. The final source and standalone editions passed node .preview/browser.mjs at 390 and 1366 CSS pixels.
