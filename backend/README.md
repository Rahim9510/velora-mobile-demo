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
- `GET /api/catalog` — published catalogue (PostgreSQL when configured; empty demo fallback otherwise)
- `GET /api/catalog/:slug` — published title lookup
- `GET /api/admin/readiness` — protected and returns 503 until a trusted identity provider is configured
- `POST /api/admin/titles` — protected; after trusted authentication and PostgreSQL are configured, creates a draft only (never publishes)

## Optional PostgreSQL setup

A PostgreSQL pool is created only when `DATABASE_URL` is set in the local environment. The example file leaves it blank. No hosted database is created, and no migration is run automatically. The status endpoint reports configuration separately from actual connectivity. Use TLS with certificate verification when connecting to a remote database.

## Automated tests

Run `npm test`. Tests cover publication approval checks, empty catalogue behavior, missing-title responses, and the admin routes' fail-closed behavior, including rejection of spoofed role headers. The tests are committed but have not yet been executed in a configured Node.js environment.

## Current limitations

This is a scaffold, not a production service. The catalogue reads published titles from PostgreSQL when configured and otherwise uses an empty in-memory demo list. Admin endpoints fail closed until trusted authentication is configured. The title-creation handler validates metadata and creates drafts only when both authentication and PostgreSQL are available. No database is provisioned or migrated, and no user accounts, trusted authentication, age assurance, payment processing, content storage, video delivery, moderation console, or external provider calls are implemented. An append-only editorial-review repository and transactional role repository are prepared but are not exposed through routes until trusted reviewer/admin authentication is available. Migration 003 adds server-managed role assignments and audit events.

The authorization boundary does not trust role claims from request headers or bodies. See `docs/identity-and-roles.md` for the required OIDC, role, audit, and activation contract; it is a design document, not a live identity integration. A future identity integration must validate token signature, issuer, audience, and expiry, and retrieve roles from a trusted server-side source.

The Nureta module is only a provider boundary. It makes no requests. Provider terms must be reviewed specifically for commercial redistribution through a subscription streaming service; personal-use generation rights are not sufficient evidence.

Publication domain logic blocks publishing unless rights, releases, age/consent review, moderation, and platform-policy checks are all confirmed. This is a code-level gate, not a substitute for legal review or operational moderation.

Before launch, VELORA needs documented content rights and releases, robust age assurance, privacy and security controls, reporting/moderation, payment-provider approval, and legal review for Sweden/EU. Do not store credentials, personal data, or media assets in this repository.

No paid services, accounts, credits, or deployments are created by this project.
