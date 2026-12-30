# Architecture

The app is an offline-first, hash-routed browser client. src/app.js owns navigation, the search dialog and localStorage key atlas:1. Progress is a set of topic slugs shared across paths. Notes are plain text. A browser can deny storage or treat file origins differently. Use a stable HTTP origin for durable study.

The default graph uses content/routes.js for curated stages and src/planner.js for experience-based starting points, prerequisite insertion and progress. src/routeMap.js renders a scrollable sequence. Selection updates the footer and URL without replacing the map. Guided article links preserve the sequence with a /guided suffix. Original topic IDs and backup fields are unchanged.

The optional /explore view preserves existing node slots and camera during expansion. Filter changes and orientation breakpoints rebuild the layout. src/model.js constructs reverse prerequisite edges and generates the visible neighborhood. src/graph.js handles SVG edges, HTML node controls, fit, focus and pointer gestures. Expansion stops at 22 nodes. Distinct concepts share a single position. The sidebar contains the complete path regardless of graph visibility.

src/reader.js escapes prose and code before applying a small Markdown grammar. Content modules are trusted source files. Do not import untrusted scripts. src/landscape.js and src/art.js draw the original local artwork.

server.js serves a fixed filename pattern on loopback. build.js validates, combines named modules in declared dependency order and parses the result before writing dist/index.html. Keep imports on a single line and use named const and function exports. Update the build module list for new modules. No third-party browser runtime.

## Reading pipeline

src/library.js maps chapter sections to dedicated guides and indexes their visible prose and optional traces. src/reader.js builds heading links, diagrams, tables and references. The fifth segment of an article hash selects a heading. The fourth segment keeps guided navigation or marks an independent read. A section jump focuses the heading, while saved resume links keep the article URL.

Required edges populate pre and next. Background edges populate recommended and suggested. Only required edges participate in ancestor highlighting. Path order is stored separately from graph connectivity.

## Study

src/planner.js performs deterministic depth-first prerequisite ordering, deduplicates shared ancestors and filters completed and known nodes. Skipped nodes stay visible as gaps. A destination uses required edges only. Whole-path plans use the same curated stages as Graph and can append interview preparation. It does not certify mastery.

src/studio.js owns the Study overview, plan, practice deck and due queue. src/builds.js presents project stages and small exercises. src/profile.js renders the library and profile. src/ui.js shares display helpers, local study dates and tap handling. The #dashboard route remains the library. The optional name, bio, days, recent, models and mini fields default to empty on older backups. Recent readings use unique topic IDs, simulations use their first related topic ID, and small projects use their article ID. Review intervals are 1, 3, 7, 14, 30 and 60 days. A missed recall resets the streak and is due immediately. Only rated cards enter the queue. Stage IDs use project and stage indices. Backups contain the devatlas-1 marker. Restore whitelists fields, normalizes values and discards unknown topic references. Local storage key atlas:1 is shared with earlier releases.

src/sims.js renders deterministic traces from content/simdata.js. No infrastructure, submitted code or learner input is executed by these models. labs contains the separate executable projects. The client is plain JavaScript checked in non-strict mode through jsconfig.json.

## Article identity

The eight guide modules provide the active articles. Topic names may change independently of IDs. Old topic URLs for merged topics resolve to a specific subsection. src/planner.js resolves old IDs when restoring progress or a devatlas-1 backup, deduplicates flags and joins colliding notes with a blank line. Existing card IDs, stage indices and the atlas:1 key stay unchanged. No learner records leave the browser. Earlier focus and lesson modules are outside the standalone build.
