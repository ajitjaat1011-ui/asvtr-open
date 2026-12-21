# EMI Flow

A rupee-denominated instalment calendar and calculator. From this folder run `python3 -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000 for the static screens. Use made-up financial data. Institution logos are omitted and the app uses fallback labels.

The static server does not execute _worker.js. Cloud sync and account features need a separate Pages environment with an empty Turso database. Set TURSO_URL and DB_TOKEN in server settings. The worker contains the schema initialization logic. Use test data only. Verify any calculations independently before using them for real decisions.

From this folder run `node ../../tools/check.mjs` with Node 24 to check end-of-month behaviour.
