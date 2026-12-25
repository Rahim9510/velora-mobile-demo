import type { Pool } from "pg";
import type { PublicationReview } from "../domain/catalog.js";

export interface EditorialReviewRecord extends PublicationReview {
  id: string;
  titleId: string;
  reviewerUserId: string | null;
  reviewerNotes: string;
  reviewedAt: string;
}

interface ReviewRow {
  id: string;
  title_id: string;
  reviewer_user_id: string | null;
  rights_confirmed: boolean;
  releases_confirmed: boolean;
  age_and_consent_review_passed: boolean;
  moderation_passed: boolean;
  platform_policy_passed: boolean;
  reviewer_notes: string;
  reviewed_at: Date | string;
}

function mapReview(row: ReviewRow): EditorialReviewRecord {
  return {
    id: row.id,
    titleId: row.title_id,
    reviewerUserId: row.reviewer_user_id,
    rightsConfirmed: row.rights_confirmed,
    releasesConfirmed: row.releases_confirmed,
    ageAndConsentReviewPassed: row.age_and_consent_review_passed,
    moderationPassed: row.moderation_passed,
    platformPolicyPassed: row.platform_policy_passed,
    reviewerNotes: row.reviewer_notes,
    reviewedAt: new Date(row.reviewed_at).toISOString(),
  };
}

/**
 * Append-only editorial evidence. It intentionally does not publish titles.
 * Callers must obtain reviewer identity from trusted server-side auth.
 */
export class PostgresEditorialReviewRepository {
  constructor(private readonly pool: Pool) {}

  async recordReview(
    titleId: string,
    reviewerUserId: string,
    review: PublicationReview,
    reviewerNotes = "",
  ): Promise<EditorialReviewRecord> {
    const result = await this.pool.query<ReviewRow>(
      `INSERT INTO editorial_reviews (
        title_id, reviewer_user_id, rights_confirmed, releases_confirmed,
        age_and_consent_review_passed, moderation_passed,
        platform_policy_passed, reviewer_notes
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, title_id, reviewer_user_id, rights_confirmed,
        releases_confirmed, age_and_consent_review_passed,
        moderation_passed, platform_policy_passed, reviewer_notes, reviewed_at`,
      [
        titleId,
        reviewerUserId,
        review.rightsConfirmed,
        review.releasesConfirmed,
        review.ageAndConsentReviewPassed,
        review.moderationPassed,
        review.platformPolicyPassed,
        reviewerNotes.slice(0, 5000),
      ],
    );
    return mapReview(result.rows[0]);
  }

  async latestForTitle(titleId: string): Promise<EditorialReviewRecord | null> {
    const result = await this.pool.query<ReviewRow>(
      `SELECT id, title_id, reviewer_user_id, rights_confirmed,
        releases_confirmed, age_and_consent_review_passed,
        moderation_passed, platform_policy_passed, reviewer_notes, reviewed_at
       FROM editorial_reviews
       WHERE title_id = $1
       ORDER BY reviewed_at DESC
       LIMIT 1`,
      [titleId],
    );
    return result.rows[0] ? mapReview(result.rows[0]) : null;
  }
}
