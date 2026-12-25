# VELORA production-readiness plan

This repository currently hosts a static concept preview on GitHub Pages. It is not a production streaming service.

## Current prototype

- Mobile-first catalogue with fictional titles and synopsis text.
- Search, genre filters, story detail view, and a device-local watchlist.
- Feedback and privacy export/delete controls stored in the current browser.
- Installable/offline app-shell support where the browser supports it.
- A self-declared 18+ screen. This is not identity or age verification.

## Production architecture (proposed)

Keep the public web client separate from trusted server-side services.

1. **Web client** — catalogue UI, accessibility, localization, account screens, and playback interface. Never store payment credentials or privileged API keys in client code.
2. **Application API** — authenticated endpoints for profiles, entitlements, watch progress, catalogue metadata, consent records, and account deletion.
3. **Identity and age assurance** — select a specialist provider only after a privacy, legal, security, and country-coverage review. Receive a minimal pass/fail or age-band result where lawful; avoid retaining identity documents or biometric material.
4. **Payments** — use a payment provider that explicitly permits the intended lawful content category and target markets. Keep card data with the provider; verify signed webhooks server-side before granting or revoking access.
5. **Video delivery** — use a licensed hosting/encoding provider and signed, short-lived playback URLs. Confirm content rights, geographic restrictions, takedown process, and provider policy before uploading anything.
6. **Operations** — server-side audit events, abuse reporting, moderation, incident response, backups, retention limits, and support workflow.

## Required launch gates

- Written rights and performer/model releases for every item; all performers must be adults.
- Clear content rules, moderation and reporting process, complaint/takedown handling, and repeat-violation policy.
- Jurisdiction-by-jurisdiction legal review, age assurance, privacy notice, cookie/consent review, and consumer/subscription terms.
- Payment and hosting provider approval for the exact content model before integration.
- Security review: authorization checks, rate limits, secure sessions, CSRF protection where applicable, webhook signature verification, secrets management, and dependency updates.
- Data protection review: purpose limitation, minimization, retention schedule, access/deletion process, processor agreements, and breach response.
- Accessibility, localization, support, refund/cancellation, and service-status processes.

## Suggested data model

- `titles`: id, slug, title, synopsis, genre, language, release_status, artwork_asset_id, published_at.
- `assets`: id, title_id, provider_asset_id, rights_status, territory_allowlist, moderation_status.
- `users`: id, email_reference, account_status, created_at, deletion_requested_at.
- `age_checks`: user_id, provider_reference, result, checked_at, expires_at. Store only the minimum lawful evidence.
- `entitlements`: user_id, provider_subscription_reference, status, valid_from, valid_until.
- `watch_progress`: user_id, title_id, position_seconds, updated_at.
- `reports`: id, reporter_reference, asset_id, reason, status, reviewed_at.
- `consents`: user_id, notice_version, purpose, granted_at, withdrawn_at.

These are planning fields, not an implemented database schema. Do not put real personal data in this repository.

## Deployment and cost boundary

GitHub Pages can serve the prototype only. Authentication, real age assurance, subscription billing, and secure video delivery require approved external services and server-side infrastructure. No paid service, new account, or purchase should be activated without explicit owner approval. Do not commit credentials, private keys, identity documents, payment data, or licensed media to this repository.

## Current status

Prototype only. The launch gates above remain open until the corresponding services, policies, rights, and controls are implemented and tested.
