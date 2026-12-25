# VELORA identity and role integration contract

This document defines the security requirements before any admin route can be enabled. It is not an authentication implementation.

## Required identity flow

1. Use a reputable OpenID Connect provider with Authorization Code Flow + PKCE.
2. Keep the client secret (if one is required for the server-side exchange) in a deployment secret store, never in the browser bundle or Git.
3. Validate ID/access tokens server-side: signature against current provider JWKS, exact issuer, expected audience, expiry, not-before, and permitted signing algorithm.
4. Bind the stable provider subject to an internal `users` row. Do not use an email address as the immutable identity key.
5. Load roles from a server-controlled role store. Ignore role names supplied in request bodies, query strings, and arbitrary headers.
6. Require recent authentication for sensitive role changes and record role changes in `audit_events`.

## Initial role model

- `viewer`: normal signed-in account; no editorial access.
- `editor`: may create drafts and submit titles for review.
- `reviewer`: may append review evidence for assigned titles.
- `admin`: may manage roles and operational settings; cannot bypass publication checks.

Role assignments must be explicit, server-side, least-privilege, and auditable. A person should not approve their own title where operationally practical.

## Route policy

| Operation | Minimum role | Additional rule |
|---|---|---|
| Create draft | editor | Validate metadata; always draft |
| Submit for review | editor | Title must be draft |
| Record review | reviewer | Append evidence; never overwrite history |
| Withdraw title | editor or admin | Require reason and audit event |
| Publish title | separate publisher permission | Require complete current review and approved assets |

No public endpoint should expose drafts, reviewer notes, user identifiers, storage keys, or moderation evidence.

## Fail-closed requirements

- Until a provider is configured and token validation is implemented, all admin routes return 503.
- Invalid, expired, wrong-issuer, or wrong-audience tokens must be rejected.
- Database outage must not silently grant access or treat a missing role as admin.
- Never log bearer tokens, cookies, passwords, identity documents, or payment data.
- Apply CSRF protection to cookie-based browser sessions, secure HttpOnly cookies, SameSite policy, and rate limits to login and recovery flows.

## Activation checklist

- [ ] Select and approve an OIDC provider and its data-processing terms.
- [ ] Configure exact issuer, audience, JWKS and redirect URIs.
- [ ] Implement and test signature and claim validation.
- [ ] Implement internal subject mapping and role repository.
- [ ] Add audit events for role changes and sensitive operations.
- [ ] Add security tests for expired tokens, spoofed roles, wrong issuer/audience, and revoked accounts.
- [ ] Complete privacy, age-assurance, and Sweden/EU legal review.

No provider, account, deployment, or paid service is selected or configured by this repository.


## Database implementation status

Migration `db/migrations/003_user_roles.sql` defines active role assignments with a partial unique index, assignment/revocation timestamps, and actor references. `src/repositories/roles.ts` provides server-side primitives to list active roles, assign a role, and revoke a role. Assignment and revocation write audit events in the same database transaction.

These primitives are deliberately not connected to HTTP routes. They are not safe to expose until a verified identity is available and the caller is independently authorized to administer roles. Apply migration 003 only after migrations 001 and 002 and after reviewing the target database.
