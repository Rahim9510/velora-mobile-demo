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

## Current limitations

This is a scaffold, not a production service. No database, user accounts, authentication, age assurance, payment processing, content storage, video delivery, moderation console, or external provider calls are implemented.

The Nureta module is only a provider boundary. It makes no requests. `DRY_RUN=true` is the default, and external calls remain disabled even if an API key is later added. Provider terms must be reviewed specifically for commercial redistribution through a subscription streaming service; personal-use generation rights are not sufficient evidence.

Before launch, VELORA needs documented content rights and releases, robust age assurance, privacy and security controls, reporting/moderation, payment-provider approval, and legal review for Sweden/EU. Do not store credentials, personal data, or media assets in this repository.

No paid services, accounts, credits, or deployments are created by this project.
