# Local deployment

The learning client is static. Run node build.js and node verify.js. Keep the previous dist/index.html for rollback. Run npm start on loopback or copy the generated HTML alone to a private static directory with JavaScript enabled. Hash routes require no server rewrite. The bundle contains inline scripts and styles. A host with a restrictive content security policy will need matching hashes or the separate source assets. Keep personal backups outside served directories.

Learner data is browser-local. Export before migrating to a different origin. Import only a trusted DevAtlas backup and verify counts before confirming replacement. Replacing the application HTML does not centrally migrate learner state.

The Java projects live in the repository and are not needed to run the site. Do not publish the working tree, lab credentials, logs or containers. The durable bookstore uses local demo settings and is unsuitable for public deployment. See labs/store/README.md for the isolated local workflow. No CI publication or cloud resources are enabled.
