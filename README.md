# DevAtlas

DevAtlas is a local Java learning atlas. Choose a learning path on Explore and set Java experience in Graph. Follow the numbered steps or jump directly to a stage. Select a step to preview it. Double-tap, double-click or press Enter to open the article. You can also use Open lesson. The Java path has no Spring requirement.

## Start

Open dist/index.html directly for a self-contained build. For consistent local storage across sessions use Node 24 in the repository root.

~~~sh
node build.js
node verify.js
npm start
~~~

Open http://127.0.0.1:4173/ and keep that same origin for future sessions. No package installation, account or API key is required. Use npm run dev to serve the editable source. Opening the root HTML directly cannot load ES modules in many browsers.

## Reading an article

Use On this page to jump to a heading. Prerequisites are required by the planner. Suggested reading is optional. Read more opens external documentation only when you choose a link. Explore further offers five local articles. Interview questions are available through Interview Preparation. Quizzes are in Practice and small project prompts are in Projects.

## Study

- Press Ctrl+K, Cmd+K or / to search articles, paths, cards, projects and simulations.
- Connections opens the full graph. Select a node to preview it, then choose Focus here or Open topic. Expand with + and use Fit graph to recenter. Route returns to the guided sequence.
- Study opens an overview of the next lesson, practice decks, revision queue and simulations. Use My plan to change your experience and goal. Marking a topic known or skipped never grants completion. Restore it from My plan.
- Try a prompt before revealing a hint or answer. Review again keeps it due. Remembered advances its interval.
- Projects opens guided stages and small exercises. Complete a stage after verifying your work locally. Opening a guided project resumes its first unfinished stage.
- Library lets you filter recent articles, paths in progress, notes, bookmarks and completed readings. Profile shows progress and lets you edit your display name and bio. Activity and streaks use local calendar dates starting with this release.
- Library and Profile store your data in this browser. Export a private JSON backup before changing browser, origin or location. Import requires confirmation and replaces local data. Files contain unencrypted notes.

## Article rewrites

[Article checklist and writing guide](ARTICLES_REWRITTEN.md) tracks each article once across all learning paths. **86 of 272 articles rewritten, 186 remaining.** All articles are available to read. The checklist tracks editorial revisions separately from learner progress.

To continue a batch, choose unchecked IDs and edit their entries in the relevant content guide. Start with the technical definition, explain the mechanism, trace a concrete example and show what changes in an edge case. Verify the examples and the build before updating the checklist, this count and [STATUS.md](STATUS.md).

## Verification and examples

Run node lint.js, node build.js, node verify.js and node stats.js. With TypeScript CLI available run npm run typecheck. See [labs/README.md](labs/README.md) for the Java 21 examples and [labs/store/README.md](labs/store/README.md) for the optional Docker stack.

See [STATUS.md](STATUS.md) for release evidence and limitations, [CONTRIBUTING.md](CONTRIBUTING.md) for authoring, and [DEPLOYMENT.md](DEPLOYMENT.md) for local deployment.
