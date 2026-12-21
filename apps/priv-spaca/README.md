# PRIV SPACA

A social PWA with stories, chat, short video posts and a profile grid. The browser client is in `app.js`, account screens are in `react-auth/main.jsx`, and the Hono backend starts in `api/cf-worker.js`.

## Local development

Use Node 24 in this directory.

```sh
npm ci --ignore-scripts
npm test
npm run build
npm run dev
```

Open http://127.0.0.1:8787. The local server binds to loopback. On a clean machine it generates temporary server keys and uses memory storage. Restarting loses test data and invalidates local sessions. Avoid supplying production environment variables. Build again after editing client source.

The build copies browser dependencies from npm into the ignored vendor directory. The community version uses system fonts. Voice encoding uses @breezystack/lamejs, a separately loaded LAME implementation. See [LAME](https://lame.sourceforge.io/) and the package licence before redistributing builds.

## Scope

The community build does not provision push, mail, external storage, calls or remote databases. Some media actions require additional services. Test locally with disposable accounts. The server configuration interface is in `api/lib/config.js`. Configure service integrations only in a separate test environment with server-side secrets. Review storage permissions, origin restrictions, admin roles and retention before hosting. This example ships without administrator identities.

Run `node ../../tools/check.mjs` after a version change. Keep client, worker and cache versions aligned. The traffic-control suite intentionally logs a simulated breaker failure before recovery.
