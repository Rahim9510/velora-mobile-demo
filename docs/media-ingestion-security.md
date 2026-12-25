# VELORA media ingestion security boundary

Status: implementation requirements only. This document does not mean that uploads, scanning, storage, transcoding, age assurance, or publication are implemented.

## Security objective

Treat every uploaded media file and every metadata field as untrusted. No uploaded object is publicly reachable until all release gates have been satisfied by trusted services and an authorized human publisher.

## Required ingestion lifecycle

1. **Create upload intent** — authenticated contributor requests an upload intent. Enforce role, per-account quotas, request rate limits, allowed project and maximum declared size. The server generates an unpredictable object key; clients never choose storage paths.
2. **Private quarantine** — upload to a private, non-web-served quarantine bucket/container. No public ACLs, public CDN origin, or direct playback URL. Use short-lived, narrowly scoped upload credentials.
3. **Verify bytes** — server independently checks actual byte length, cryptographic checksum, file signature/magic bytes and container structure. Do not trust filename, extension, browser MIME type, or client checksum. Reject mismatches and malformed files.
4. **Scan and isolate** — run malware scanning and media parser/transcoder workers in a sandbox with no unnecessary network access, low privileges, CPU/memory/time limits, and patched dependencies. A timeout, scanner error, or unavailable scanner is a rejection, not a pass.
5. **Validate output** — transcode to a defined allowlist of codecs/profiles; verify output can be parsed and played; strip location/device metadata and unnecessary embedded metadata. Keep source and derived assets private.
6. **Rights and safeguarding review** — bind evidence to the exact asset checksum and version: chain of rights, territory and time window, performer age verification and releases, consent scope, content classification, moderation outcome, and independent viewer age-assurance policy approval. Human reviewers must be able to reject and escalate.
7. **Publish** — a separate authorized publisher confirms the exact immutable asset version and territory/window. Re-evaluate every release gate at publication time. Record actor, timestamp, decision, evidence references, asset checksum and policy version in an append-only audit trail.
8. **Playback** — authorize every playback session against account status, viewer age-assurance status, territory, subscription/entitlement, title availability and takedown state. Use short-lived signed playback tokens; never expose bucket credentials or permanent origin URLs.
9. **Withdraw and respond** — support immediate unpublish/takedown, token revocation, preservation of relevant audit evidence, incident escalation and documented response to rights-holder or safety reports.

## Non-negotiable fail-closed behavior

- Missing, stale, conflicting, or unverifiable evidence blocks release.
- Scanner/transcoder outages and timeouts block release.
- A change to source bytes, edit, cut, subtitle, artwork, territory or release window invalidates the relevant approvals and requires re-review.
- A draft or preview is not a loophole: it remains private and access-controlled.
- No single contributor can approve their own rights evidence and publish the same asset.
- Admin identity and permissions must come from a trusted identity provider and server-side authorization, never from client-supplied role headers.

## Minimum data relationships

- `media_asset`: immutable asset/version ID, private object key, checksum, byte size, detected media type, state.
- `scan_result`: asset version, scanner/version, result, timestamp, failure details.
- `transcode_job`: asset version, worker image/version, profile, state, output checksum and validation result.
- `rights_record`: asset version, rights holder, evidence reference, territory, start/end window, review status.
- `performer_release`: asset version, restricted evidence reference, age/release verification status, reviewer and timestamp. Store sensitive identity evidence separately with strict access and retention controls.
- `moderation_review`: asset version, classification, decision, reviewer, policy version and timestamp.
- `publication_decision`: immutable asset version, publisher, territory/window, all gate results, decision and audit reference.
- `playback_grant`: account, asset, expiry, territory and revocation state.

## Privacy and operational requirements

- Minimize personal data; never place identity documents or performer evidence in public object storage, logs, analytics, or ordinary support exports.
- Encrypt data in transit and at rest; restrict and audit access to sensitive evidence.
- Define retention/deletion schedules and legal holds before collecting identity evidence.
- Keep secrets out of source control and logs; rotate credentials and separate development, staging and production.
- Alert on repeated upload failures, scan failures, unusual access, unauthorized publication attempts, takedown requests and playback-token abuse.
- Test authorization, tenant isolation, object privacy, expiry, revocation, audit integrity and recovery before any production launch.

## Launch blockers

This repository still needs real implementations and independent review for trusted authentication/authorization, secure upload service, private object storage, malware scanning, sandboxed transcoding, rights/release evidence workflows, independent viewer age assurance, moderation operations, playback authorization, takedown operations, privacy/retention, monitoring, backups and incident response. This specification alone satisfies none of those controls.
