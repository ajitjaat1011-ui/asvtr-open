# Telly X

Run the React planner in a separate browser profile with disposable tasks.

```sh
npm ci --ignore-scripts
npm run dev
npm run build
```

The local Vite preview supports local state. Account, mail, analytics and sync endpoints need a server and may show offline or unavailable states. The output is in dist. The Node server from the hosted project is excluded.

For an isolated Cloudflare Pages experiment, apply the SQL files in deploy/migrations in numeric order to a new Turso database. Copy deploy/_worker.js to the built output as _worker.js. Configure TURSO_URL and TURSO_AUTH_TOKEN in the server environment. ANALYTICS_KEY is optional and must stay server-side. Leave email debugging disabled. Review the origin policy and mail settings before enabling any external services.
