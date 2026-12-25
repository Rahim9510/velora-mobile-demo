export type TitleStatus = "draft" | "review" | "published" | "withdrawn";

export interface CatalogTitle {
  id: string;
  slug: string;
  title: string;
  synopsis: string;
  languageCode: string;
  status: TitleStatus;
  releaseAt: string | null;
}

export interface CatalogAsset {
  id: string;
  titleId: string;
  kind: "poster" | "trailer" | "video";
  status: "pending" | "approved" | "blocked" | "deleted";
  storageKey: string;
  rightsReviewedAt: string | null;
}

export interface PublicationReview {
  rightsConfirmed: boolean;
  releasesConfirmed: boolean;
  ageAndConsentReviewPassed: boolean;
  moderationPassed: boolean;
  platformPolicyPassed: boolean;
}

export interface CreateTitleInput {
  title: string;
  slug: string;
  synopsis?: string;
  languageCode?: string;
  releaseAt?: string | null;
}

export type ValidationResult =
  | { ok: true; value: Required<CreateTitleInput> }
  | { ok: false; errors: string[] };

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LANGUAGE_PATTERN = /^[a-z]{2}(?:-[A-Z]{2})?$/;

/** Validate and normalize editorial metadata before it reaches persistence. */
export function validateCreateTitle(input: unknown): ValidationResult {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, errors: ["body_must_be_object"] };
  }

  const data = input as Record<string, unknown>;
  const errors: string[] = [];
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const slug = typeof data.slug === "string" ? data.slug.trim() : "";
  const synopsis = data.synopsis === undefined ? "" : data.synopsis;
  const languageCode = data.languageCode === undefined ? "en" : data.languageCode;
  const releaseAt = data.releaseAt === undefined ? null : data.releaseAt;

  if (!title || title.length > 160) errors.push("title_length_invalid");
  if (!SLUG_PATTERN.test(slug) || slug.length > 120) errors.push("slug_invalid");
  if (typeof synopsis !== "string" || synopsis.length > 5000) errors.push("synopsis_invalid");
  if (typeof languageCode !== "string" || !LANGUAGE_PATTERN.test(languageCode)) {
    errors.push("language_code_invalid");
  }
  if (releaseAt !== null && (typeof releaseAt !== "string" || !Number.isFinite(Date.parse(releaseAt)))) {
    errors.push("release_at_invalid");
  }

  if (errors.length) return { ok: false, errors };

  return {
    ok: true,
    value: {
      title,
      slug,
      synopsis: synopsis as string,
      languageCode: languageCode as string,
      releaseAt: releaseAt as string | null,
    },
  };
}

export function canPublish(review: PublicationReview): boolean {
  return (
    review.rightsConfirmed &&
    review.releasesConfirmed &&
    review.ageAndConsentReviewPassed &&
    review.moderationPassed &&
    review.platformPolicyPassed
  );
}

export function assertPublishable(review: PublicationReview): void {
  if (!canPublish(review)) {
    throw new Error("Publication blocked: all rights, release, age/consent, moderation, and platform-policy checks must pass.");
  }
}


/**
 * Fail-closed readiness check for a media asset before publication.
 * This is a pure domain rule only; it does not verify evidence or authenticate
 * a publisher. Trusted services must supply these facts after verification.
 */
export interface MediaReleaseReadiness {
  assetQuarantined: boolean;
  malwareScanPassed: boolean;
  sourceChecksumVerified: boolean;
  rightsCurrentForTerritoryAndWindow: boolean;
  performerAgeAndReleasesVerified: boolean;
  independentViewerAgeAssuranceApproved: boolean;
  editorialReviewPassed: boolean;
  moderationPassed: boolean;
  transcodeOutputValidated: boolean;
  publisherAuthorized: boolean;
}

const MEDIA_RELEASE_REQUIREMENTS: ReadonlyArray<keyof MediaReleaseReadiness> = [
  "assetQuarantined",
  "malwareScanPassed",
  "sourceChecksumVerified",
  "rightsCurrentForTerritoryAndWindow",
  "performerAgeAndReleasesVerified",
  "independentViewerAgeAssuranceApproved",
  "editorialReviewPassed",
  "moderationPassed",
  "transcodeOutputValidated",
  "publisherAuthorized",
];

/** Missing, false, or non-boolean checks all block publication. */
export function evaluateMediaReleaseReadiness(
  input: Partial<MediaReleaseReadiness> | null | undefined,
): { ready: boolean; blockers: (keyof MediaReleaseReadiness)[] } {
  const blockers = MEDIA_RELEASE_REQUIREMENTS.filter(
    (requirement) => input?.[requirement] !== true,
  );
  return { ready: blockers.length === 0, blockers };
}
