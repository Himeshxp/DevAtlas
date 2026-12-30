# Authoring the curriculum

## Graph

In content/curriculum.js each pipe-separated chain connects names in order. Reusing a name joins branches. Keep existing slugs stable for bookmarks, notes and progress. Add every new name to at least one track. Use @ followed by a path ID to include a shared track. Order required prerequisites before their dependents within a track.

The default edge is a prerequisite. recommendedTargets turns incoming edges to listed topics into suggested background. requiredPairs preserves individual hard prerequisites for those topics. Include the edge in chains first. Alternatives compete for the same job. Related links are symmetric. Hibernate and Flyway are complementary.

## Reading material

Use the existing content/volume files. Each exports a chapter array with title, refs, body and sections. A section has a heading, a body and an ids array of topic slugs. Assign each slug exactly once. Related concepts can share a technical explanation. For each slug, write one self-contained article in a content/*Guide.js module. Register a new module in src/guides.js and before that module in build.js. The volume files supply the chapter and section groupings. Their earlier shared prose is background for authors and is no longer appended to the reader. Focus and lessons files are historical material. No separate introduction file is required.

## Standalone articles

Start the guide body with a level-two heading and define the term in the first paragraph. Keep the definition, why the topic matters and how it is used together in a short introductory paragraph. Start the project scenario or code connection on a new line, outside that paragraph. Include the expected result and a limitation. State version and environment assumptions for fragments. Prefer Java 21. For backend examples use products, customers and orders when they make the point clear. Avoid relying on a prior lesson or a running lab. Use at least two distinct headings with unique slugs. The title, prerequisites, time, contents, references and Explore further are supplied by the reader.

Each newline outside a code block creates a paragraph. Use double asterisks for emphasis, backticks for code, and fenced java, sql or plain text for snippets. A line starting with => followed by a space introduces an ordered flow, with steps separated by space, greater-than and space. Contiguous rows with leading and trailing pipes are a table, with the first row as column headings. Do not add a Markdown separator row. Raw HTML is escaped.

Guide refs are pairs of descriptive labels and verified HTTPS URLs. Use specific API or engineering pages. Keep chapter references in content/sources.js. Optional worked traces belong in content/traces.js. Add interviews to Interview Preparation, questions to content/practice.js and complete implementations to labs with directions in Projects. Keep existing IDs and project order.

## Compatibility checks

When combining articles, add the previous slug, destination ID and heading slug to mergedTopics in content/curriculum.js. Use articleNames for display-only title changes. Update the chains, tracks, routes, study links and sections together. Use furtherReading for a curated starting list where graph order would obscure a better next article. Check node lint.js, npm run typecheck, node build.js, node verify.js and node stats.js. Record evidence and limits in STATUS.md.
