# VELORA backend foundation

This is an isolated, local-development backend scaffold. It does not replace the public GitHub Pages demo and is not deployed.

## Requirements

- Node.js 22+
- npm

## Run locally

```sh
cd backend
cp .env.example .env
npm install
npm run dev
```

The server binds to 127.0.0.1:4100 by default.

- `GET /health` — process health
- `GET /api/status` — implementation readiness
- `GET /api/catalog` — published catalogue (currently empty in-memory demo)
- `GET /api/catalog/:slug` — published title lookup
- `GET /api/admin/readiness` — returns 503 until authentication is implemented
- `POST /api/admin/titles` — returns 503 until authentication and persistence are implemented

## Automated tests

Run `npm test`. Tests cover the publication gate, empty catalogue behavior, missing-title responses, and the admin routes' fail-closed behavior. The tests are committed but have not yet been executed in a configured Node.js environment.

## Current limitations

This is a scaffold, not a production service. The catalogue currently reads from an empty in-memory list. The admin endpoints fail closed. No database, user accounts, authentication, age assurance, payment processing, content storage, video delivery, moderation console, or external provider calls are implemented.

The Nureta module is only a provider boundary. It makes no requests. Provider terms must be reviewed specifically for commercial redistribution through a subscription streaming service; personal-use generation rights are not sufficient evidence.

Publication domain logic blocks publishing unless rights, releases, age/consent review, moderation, and platform-policy checks are all confirmed. This is a code-level gate, not a substitute for legal review or operational moderation.

Before launch, VELORA needs documented content rights and releases, robust age assurance, privacy and security controls, reporting/moderation, payment-provider approval, and legal review for Sweden/EU. Do not store credentials, personal data, or media assets in this repository.

No paid services, accounts, credits, or deployments are created by this project.
