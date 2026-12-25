export const DEFAULT_UPLOAD_LIMITS = {
  maxBytes: 2_000_000_000,
  allowedDeclaredTypes: ["video/mp4", "video/webm", "image/jpeg", "image/png", "image/webp"],
} as const;

export interface UploadIntentLimits {
  maxBytes: number;
  allowedDeclaredTypes: readonly string[];
}

export type UploadIntentResult =
  | { ok: true; value: { expectedBytes: number; declaredMediaType: string } }
  | { ok: false; errors: string[] };

/**
 * Validate only the metadata for an upload request.
 * This does not inspect file bytes, prove MIME type, scan content, or create storage.
 * The declared media type is untrusted and must be checked again against file signatures
 * by an isolated ingestion service before any asset can leave quarantine.
 */
export function validateUploadIntent(
  input: unknown,
  limits: UploadIntentLimits = DEFAULT_UPLOAD_LIMITS,
): UploadIntentResult {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, errors: ["body_must_be_object"] };
  }

  const data = input as Record<string, unknown>;
  const errors: string[] = [];
  const expectedBytes = data.expectedBytes;
  const declaredMediaType =
    typeof data.declaredMediaType === "string"
      ? data.declaredMediaType.trim().toLowerCase()
      : "";

  if (
    typeof expectedBytes !== "number" ||
    !Number.isSafeInteger(expectedBytes) ||
    expectedBytes <= 0
  ) {
    errors.push("expected_bytes_invalid");
  } else if (expectedBytes > limits.maxBytes) {
    errors.push("file_too_large");
  }

  if (!declaredMediaType || !limits.allowedDeclaredTypes.includes(declaredMediaType)) {
    errors.push("declared_media_type_not_allowed");
  }

  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: {
      expectedBytes: expectedBytes as number,
      declaredMediaType,
    },
  };
}
