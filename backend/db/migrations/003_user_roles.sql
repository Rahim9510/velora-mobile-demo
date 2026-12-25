-- Server-managed role assignments. Apply only after migration 001.
-- Role changes are auditable and never sourced from client-supplied claims.

CREATE TABLE user_role_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_code TEXT NOT NULL CHECK (role_code IN ('viewer', 'editor', 'reviewer', 'admin')),
  assigned_by UUID REFERENCES users(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at TIMESTAMPTZ,
  revoked_by UUID REFERENCES users(id) ON DELETE SET NULL,
  CHECK (
    (revoked_at IS NULL AND revoked_by IS NULL)
    OR (revoked_at IS NOT NULL)
  )
);

CREATE UNIQUE INDEX user_role_assignments_one_active_idx
  ON user_role_assignments(user_id, role_code)
  WHERE revoked_at IS NULL;

CREATE INDEX user_role_assignments_user_active_idx
  ON user_role_assignments(user_id, role_code)
  WHERE revoked_at IS NULL;
