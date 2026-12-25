import test from "node:test";
import assert from "node:assert/strict";
import { validateUploadIntent } from "../src/domain/upload-intent.js";

test("accepts an upload intent within configured limits", () => {
  assert.deepEqual(
    validateUploadIntent({ expectedBytes: 1_000_000, declaredMediaType: " VIDEO/MP4 " }),
    {
      ok: true,
      value: { expectedBytes: 1_000_000, declaredMediaType: "video/mp4" },
    },
  );
});

test("rejects malformed, zero, negative, fractional and unsafe byte counts", () => {
  for (const expectedBytes of [undefined, null, "100", 0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    const result = validateUploadIntent({ expectedBytes, declaredMediaType: "video/mp4" });
    assert.equal(result.ok, false, String(expectedBytes));
    if (!result.ok) assert.ok(result.errors.includes("expected_bytes_invalid"));
  }
});

test("rejects files larger than the configured maximum", () => {
  const result = validateUploadIntent({
    expectedBytes: 2_000_000_001,
    declaredMediaType: "video/mp4",
  });
  assert.equal(result.ok, false);
  if (!result.ok) assert.deepEqual(result.errors, ["file_too_large"]);
});

test("rejects unsupported and missing media types", () => {
  for (const declaredMediaType of ["application/octet-stream", "video/quicktime", "", undefined]) {
    const result = validateUploadIntent({ expectedBytes: 100, declaredMediaType });
    assert.equal(result.ok, false, String(declaredMediaType));
    if (!result.ok) assert.ok(result.errors.includes("declared_media_type_not_allowed"));
  }
});

test("rejects arrays, null and primitive request bodies", () => {
  for (const input of [null, [], "video.mp4", 123]) {
    assert.deepEqual(validateUploadIntent(input), {
      ok: false,
      errors: ["body_must_be_object"],
    });
  }
});

test("supports a stricter per-route byte limit", () => {
  const result = validateUploadIntent(
    { expectedBytes: 501, declaredMediaType: "image/png" },
    { maxBytes: 500, allowedDeclaredTypes: ["image/png"] },
  );
  assert.equal(result.ok, false);
  if (!result.ok) assert.ok(result.errors.includes("file_too_large"));
});
