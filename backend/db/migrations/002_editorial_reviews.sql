-- Editorial review evidence. This migration is manual and must be reviewed
-- before application. It does not grant publishing permissions by itself.

CREATE TABLE editorial_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_id UUID NOT NULL REFERENCES titles(id) ON DELETE CASCADE,
  reviewer_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  rights_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  releases_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  age_and_consent_review_passed BOOLEAN NOT NULL DEFAULT FALSE,
  moderation_passed BOOLEAN NOT NULL DEFAULT FALSE,
  platform_policy_passed BOOLEAN NOT NULL DEFAULT FALSE,
  reviewer_notes TEXT NOT NULL DEFAULT '',
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (length(reviewer_notes) <= 5000)
);

CREATE INDEX editorial_reviews_title_reviewed_idx
  ON editorial_reviews(title_id, reviewed_at DESC);
