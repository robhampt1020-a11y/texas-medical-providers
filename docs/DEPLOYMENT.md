# Manual directory release

1. Review [the listing guide](PROVIDER-MANAGEMENT.md) and [server settings](ENVIRONMENT_VARIABLES.md). Use the current Netlify build, public and function paths. No database, provider accounts, scheduled jobs or billing integration are needed.
2. Run **npm run check**, **npm test** and **npm run preview**. The preview is for local review only. Publish only the public directory with its callback function.
3. On a controlled staging site, check the homepage arrows, keyboard navigation, phone swipe, bookmarks and filters. Verify that listing inquiries show TMP's contact information.
4. Point mail at a controlled TMP inbox and use test details to submit both a practice-specific callback and a general callback. Verify only TMP receives one message per submission. Confirm the office selected on the site matches the email. Do not log request bodies.
5. Confirm the production recipient and origin before switching traffic. No previous accounts or request databases are modified by this build.
