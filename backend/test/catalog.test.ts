import test from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import {
  canPublish,
  assertPublishable,
  validateCreateTitle,
  evaluateMediaReleaseReadiness,
  type MediaReleaseReadiness,
} from "../src/domain/catalog.js";
import { registerCatalogRoutes } from "../src/routes/catalog.js";
import { registerAdminRoutes } from "../src/routes/admin.js";

const approvedReview = {
  rightsConfirmed: true,
  releasesConfirmed: true,
  ageAndConsentReviewPassed: true,
  moderationPassed: true,
  platformPolicyPassed: true,
};

test("publication gate accepts only a fully approved review", () => {
  assert.equal(canPublish(approvedReview), true);
  assert.doesNotThrow(() => assertPublishable(approvedReview));
});

test("publication gate rejects a missing rights approval", () => {
  assert.equal(canPublish({ ...approvedReview, rightsConfirmed: false }), false);
  assert.throws(
    () => assertPublishable({ ...approvedReview, rightsConfirmed: false }),
    /Publication blocked/,
  );
});

test("publication gate rejects each missing review independently", () => {
  const keys = [
    "rightsConfirmed",
    "releasesConfirmed",
    "ageAndConsentReviewPassed",
    "moderationPassed",
    "platformPolicyPassed",
  ] as const;

  for (const key of keys) {
    assert.equal(canPublish({ ...approvedReview, [key]: false }), false, key);
  }
});

test("title metadata validator normalizes valid input", () => {
  const result = validateCreateTitle({
    title: "  Pilot Episode  ",
    slug: "pilot-episode",
    synopsis: "A short editorial synopsis.",
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.title, "Pilot Episode");
    assert.equal(result.value.languageCode, "en");
    assert.equal(result.value.releaseAt, null);
  }
});

test("title metadata validator rejects malformed and oversized input", () => {
  const result = validateCreateTitle({
    title: "",
    slug: "Not A Slug",
    synopsis: "x".repeat(5001),
    languageCode: "english",
    releaseAt: "not-a-date",
  });
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.errors.length, 5);
});

test("title metadata validator rejects non-object bodies", () => {
  assert.deepEqual(validateCreateTitle([]), {
    ok: false,
    errors: ["body_must_be_object"],
  });
});

test("catalogue exposes no unpublished titles and returns 404 for unknown slugs", async () => {
  const app = Fastify();
  await registerCatalogRoutes(app);

  const list = await app.inject({ method: "GET", url: "/api/catalog" });
  assert.equal(list.statusCode, 200);
  assert.deepEqual(list.json().items, []);

  const detail = await app.inject({ method: "GET", url: "/api/catalog/not-found" });
  assert.equal(detail.statusCode, 404);

  await app.close();
});

test("admin endpoints remain unavailable until trusted authentication exists", async () => {
  const app = Fastify();
  await registerAdminRoutes(app);

  const readiness = await app.inject({
    method: "GET",
    url: "/api/admin/readiness",
    headers: { "x-user-role": "admin" },
  });
  const create = await app.inject({
    method: "POST",
    url: "/api/admin/titles",
    headers: { "x-user-role": "admin" },
    payload: { title: "Test" },
  });

  assert.equal(readiness.statusCode, 503);
  assert.equal(create.statusCode, 503);
  await app.close();
});

const completeMediaReadiness: MediaReleaseReadiness = {
  assetQuarantined: true,
  malwareScanPassed: true,
  sourceChecksumVerified: true,
  rightsCurrentForTerritoryAndWindow: true,
  performerAgeAndReleasesVerified: true,
  independentViewerAgeAssuranceApproved: true,
  editorialReviewPassed: true,
  moderationPassed: true,
  transcodeOutputValidated: true,
  publisherAuthorized: true,
};

test("media release gate opens only when every required control is true", () => {
  assert.deepEqual(evaluateMediaReleaseReadiness(completeMediaReadiness), {
    ready: true,
    blockers: [],
  });
});

test("media release gate fails closed when any control is false", () => {
  const requirements = Object.keys(completeMediaReadiness) as (keyof MediaReleaseReadiness)[];
  for (const requirement of requirements) {
    const result = evaluateMediaReleaseReadiness({
      ...completeMediaReadiness,
      [requirement]: false,
    });
    assert.equal(result.ready, false, requirement);
    assert.deepEqual(result.blockers, [requirement], requirement);
  }
});

test("media release gate treats missing and null input as blocked", () => {
  const result = evaluateMediaReleaseReadiness({});
  assert.equal(result.ready, false);
  assert.equal(result.blockers.length, 10);
  assert.equal(evaluateMediaReleaseReadiness(null).ready, false);
  assert.equal(evaluateMediaReleaseReadiness(undefined).ready, false);
});
