# VELORA database model

The first PostgreSQL migration is `migrations/001_initial_schema.sql`.

## Included entities

- Users and account status
- Age-verification outcomes and provider references (not identity-document images)
- Titles and media asset metadata
- Subscription-provider references and plan status (not payment-card details)
- Watch progress
- Content reports and review status
- Versioned consent records
- Audit events

## Important implementation rules

1. A self-declared 18+ checkbox is not age assurance. Playback and subscription entitlements must remain unavailable until a legally appropriate age-assurance flow is implemented and its result is valid.
2. Store only the minimum age-check result and provider reference needed for audit. Do not store document scans, selfies, or raw identity data in this database.
3. Never treat a payment redirect as proof of payment. Subscription state must be reconciled from authenticated, signature-verified provider events.
4. A title must not be published merely because an asset exists. Rights, releases, provenance, moderation, and platform-policy checks require separate approval before publication.
5. Keep audit metadata free of passwords, tokens, payment details, and sensitive identity data.
6. Apply migrations only after database backup, review, and explicit environment selection. There is no database connection or hosted database in this branch.

## Current state

Schema only. No database server is provisioned, no migration has been executed, and the backend does not yet read or write these tables.


## Editorial workflow migrations

The optional second migration is `migrations/002_editorial_reviews.sql`. It stores reviewer evidence for five independent checks: rights, participant releases, age/consent, moderation, and platform policy. It is an evidence log, not an automatic publishing switch.

The repository currently supports creating a title as a draft and moving it to review or withdrawn. It intentionally has no method to set a title to published. Publishing must wait for trusted reviewer identity, a complete review record, and a separately authorized publication operation. Do not apply either migration to a production database without a reviewed migration plan and backup.
