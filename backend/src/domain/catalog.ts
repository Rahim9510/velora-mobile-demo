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
