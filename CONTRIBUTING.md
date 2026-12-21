# Contributing

1. Pick one project and reproduce the problem with synthetic data. Search existing issues first.
2. Start from main. Keep the change small. Include a regression test where possible.
3. Run `node tools/check.mjs` with Node 24 from the root. Run the affected app's checks from its README.
4. For interface changes, include a phone and desktop screenshot with fictional data. Check keyboard navigation, dark mode and reduced motion.
5. Describe what changed, how you tested it and what remains unverified.

Do not commit generated bundles, cloud exports, customer data, logs, tokens or private configuration. Run `gitleaks git --redact` locally before pushing. Report potential security problems privately as described in SECURITY.md.

## Useful first contributions

- Name a recovered Orbit component and document its interaction with the watch reducer.
- Add tests for dates around year boundaries in the instalment calendar.
- Add a browser test that restores an unsent message after a worker update.

Maintainers review the test results, verify any changes to data access and record changes in CHANGELOG.md before tagging a release.
