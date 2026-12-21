# Orbit OS simulator

A browser watch face with an app grid, gestures, example data and interactive watch apps. Open the grid from the face to explore. No account or physical watch is required.

```sh
npm ci --ignore-scripts
npm run dev
npm run build
```

Use Node 24. The dev server prints its local URL. The static build lands in dist.

The original development tree was unavailable. The simulator in watch.js was recovered from the studio's deployed JavaScript and separated from the bundled React runtime. Some identifiers are still short. The stylesheet is the compiled utility CSS. This edition excludes the marketing site, simulated checkout and login. The watch runs in a browser and has no native device integration.
