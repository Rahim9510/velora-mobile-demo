# VELORA media pipeline and release gates

Status: architecture proposal only. This document does not mean that media upload, storage, transcoding, playback, age assurance, subscriptions, or production operations exist.

## Goal

Define a safe path from a creator's proposed title to a streamable catalogue item. A media asset must never become publicly playable merely because a file was uploaded or an admin clicked publish.

## Required lifecycle

1. **Draft metadata** — create a title record with a stable internal ID, synopsis, language, runtime, territory restrictions, rating, and intended availability window. Keep it private.
2. **Rights and consent intake** — collect and verify chain-of-title/licence evidence for every territory and distribution window. Collect documented, informed consent and identity/age evidence for every identifiable performer, plus releases covering the intended uses. Record reviewer, evidence references, verification date, scope, expiry, and revocation/takedown status. Do not store unnecessary identity documents in the application database.
3. **Quarantined upload** — accept uploads only through authenticated, short-lived, single-purpose upload authorization. Store originals in a private quarantine bucket with random object keys. Enforce file-size limits, MIME sniffing, checksum, malware scanning, and upload timeouts. Never trust filename extensions or client-supplied content types.
4. **Editorial and safety review** — human review checks content policy, legality, performer consent, age documentation, rights scope, metadata, and prohibited material. Rejections and missing evidence keep the title blocked. Provide a report/escalation and takedown path.
5. **Transcode and package** — only approved quarantine assets enter an isolated worker. Generate adaptive-bitrate HLS renditions, thumbnails, captions/subtitles and technical metadata. Use resource limits, patched tooling, job isolation, retry limits, and output validation. Preserve the source checksum and link every derivative to its source and job.
6. **Pre-publication gate** — require all checks to pass: rights valid for territory and date; performer releases verified and current; independent age-assurance design approved; editorial/moderation approval recorded; transcode outputs validated; privacy and accessibility checks completed; and an authorized publisher action recorded.
7. **Private playback test** — test playback with non-public, expiring access in supported mobile browsers and devices. Verify captions, audio, seek, adaptive bitrate, error handling, and access revocation.
8. **Publication and delivery** — publish catalogue metadata only after the gate passes. Keep media objects private; issue short-lived playback authorization after entitlement, territory, account status, and age-access checks. Do not expose origin storage URLs. Apply CDN tokenization and key rotation where supported.
9. **Monitoring and response** — log administrative decisions and access-control events without logging secrets or unnecessary personal data. Monitor failed jobs, playback errors, unusual access, reports, rights expiry, and takedown SLAs. Support immediate disablement of a title and all derivatives.

## Minimum data model to add later

- media_assets: internal ID, title ID, private object key, checksum, byte size, detected media type, quarantine status, uploader, created timestamp.
- media_jobs: asset ID, job type, worker version, status, attempt count, started/finished timestamps, error code, output manifest reference.
- media_renditions: asset ID, rendition profile, private object key, checksum, validation status.
- rights_records: title/asset scope, licensor, territories, permitted use, start/end dates, evidence reference, reviewer, status.
- performer_releases: performer reference, production reference, consent/release scope, verification status, evidence reference, reviewer, expiry/revocation state. Keep sensitive source documents in a separate restricted evidence vault.
- editorial_decisions: title/asset ID, decision, policy version, reviewer, timestamp, reason code, appeal/takedown state.
- publication_events: title ID, territory, availability window, publisher identity, gate result snapshot, timestamp.
- playback_entitlements: account, title, territory, entitlement source, expiry/revocation. Never treat a client-side flag as authorization.

All state transitions should be server-side, validated, auditable, and fail closed. Evidence references should point to access-controlled storage, not public URLs.

## Non-negotiable release rules

- Missing, expired, disputed, or revoked rights/releases block publication.
- A failed or unavailable age-assurance check must not grant access to restricted material.
- Do not use self-declared birth date alone as proof of age for restricted access.
- Do not infer consent from a contract checkbox, upload, or account ownership.
- No direct public access to originals, quarantine objects, or transcoded media.
- Do not put identity documents, payment-card data, passwords, access tokens, or signed URLs in logs.
- Provide deletion, correction, access-request, complaint, and takedown workflows before production.
- Payment success alone does not override age, territory, moderation, or publication gates.
- Do not enable real payments or production uploads until legal, privacy, security, provider, and operational reviews are complete.

## Recommended implementation sequence

A. Add database migrations and domain types for assets, jobs, rights, releases, editorial decisions, and publication events.
B. Add draft-only admin endpoints with trusted server-side identity and role checks. Keep them unavailable until production identity and CSRF/session protections exist.
C. Add a local-only fake storage adapter and deterministic test fixtures; do not connect a cloud bucket yet.
D. Add tests proving that missing rights, expired releases, failed age checks, failed moderation, and invalid transcode output each block publication.
E. Design provider-neutral storage/transcoding interfaces and threat model.
F. Only after separate approval and review, evaluate storage, transcoding, CDN, age-assurance, and payment providers with exact costs and data-processing terms.

## Current implementation boundary

The backend foundation currently has catalogue and publication-gate primitives, but this pipeline is not implemented. There is no media upload, object storage, transcoding, HLS delivery, age-assurance provider, payment processor, production identity, or production deployment connected. Keep the implementation and this PR in draft until those gaps are addressed and independently reviewed.
