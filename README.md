# AS&VTR Open

Five web applications from [AS&VTR Studio](https://asvtrstudio.in), maintained together so fixes to installable web apps can be tested across projects.

[![Community checks](https://github.com/ajitjaat1011-ui/asvtr-open/actions/workflows/checks.yml/badge.svg)](https://github.com/ajitjaat1011-ui/asvtr-open/actions/workflows/checks.yml)

<img src="docs/orbit.jpg" width="204" align="right" alt="Orbit OS showing the circular watch face and activity readouts">

| Project | What you can explore |
| --- | --- |
| [PRIV SPACA](apps/priv-spaca) | Social feed, media, conversations, profiles and Hono API |
| [Orbit](apps/orbit) | React watch simulator with circular navigation |
| [Telly X](apps/telly-x) | Daily planning, local state and optional sync |
| [EMI Flow](apps/emi-flow) | Instalment calendar and loan tracking UI |
| [Studio](apps/studio) | Motion design, client portal and project enquiries |

This first community edition starts with a clean history. The examples use local or placeholder settings. Production accounts, databases, launch infrastructure, customer records and signing credentials are excluded.

<br clear="right">

## Try it

Use Node 24 and npm. The cross-project tests use the Node standard library and run without installing packages or configuring accounts.

```sh
git clone https://github.com/ajitjaat1011-ui/asvtr-open.git
cd asvtr-open
node tools/check.mjs
```

For a no-account interactive demo, run Orbit.

```sh
cd apps/orbit
npm ci --ignore-scripts
npm run dev
```

For a local social app, start in the repository root.

```sh
cd apps/priv-spaca
npm ci --ignore-scripts
npm test
npm run build
npm run dev
```

Open http://127.0.0.1:8787 in a fresh browser profile. Use fictional data for testing. See each project directory for storage, build and deployment limitations.

## Why these checks exist

A service worker release once got ahead of the client version. The app's update probe could then reload a tab while someone was using it. [The regression check](tools/check.mjs) compares the version declarations and offline asset URLs, and deliberately exercises a mismatched version. It also checks month-end instalment dates and initializes an empty client portal database.

## Maintenance

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [MIT licence](LICENSE)

Maintained by [Arvind Choudhary](https://github.com/ajitjaat1011-ui). The MIT licence covers original project code. Third-party packages retain their own licences. Studio names and product marks identify the projects. Replace demo identities, contact links, business terms and sample content before publishing your own installation.
