import test from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import { canPublish, assertPublishable } from "../src/domain/catalog.js";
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
