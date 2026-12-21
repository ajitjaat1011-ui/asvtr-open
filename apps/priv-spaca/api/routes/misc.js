/**
 * PRIV SPACA — Routes — misc
 *
 * The /api/* 404 catch-all (MUST be registered last).
 */

import { app } from '../lib/app.js';

app.all('/api/*', (c) => c.json({ error: 'Route not found', path: c.req.path }, 404));
