import type { Pool } from "pg";

export type RoleCode = "viewer" | "editor" | "reviewer" | "admin";

export interface RoleAssignment {
  id: string;
  userId: string;
  role: RoleCode;
  assignedBy: string | null;
  assignedAt: string;
}

interface AssignmentRow {
  id: string;
  user_id: string;
  role_code: RoleCode;
  assigned_by: string | null;
  assigned_at: Date | string;
}

/**
 * Server-side role persistence primitives.
 * Do not expose these methods through routes until a trusted admin guard exists.
 */
export class PostgresRoleRepository {
  constructor(private readonly pool: Pool) {}

  async listActiveRoles(userId: string): Promise<RoleCode[]> {
    const result = await this.pool.query<{ role_code: RoleCode }>(
      `SELECT role_code
       FROM user_role_assignments
       WHERE user_id = $1 AND revoked_at IS NULL
       ORDER BY role_code ASC`,
      [userId],
    );
    return result.rows.map((row) => row.role_code);
  }

  async assignRole(
    userId: string,
    role: RoleCode,
    actorUserId: string,
  ): Promise<RoleAssignment> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const result = await client.query<AssignmentRow>(
        `INSERT INTO user_role_assignments (user_id, role_code, assigned_by)
         VALUES ($1, $2, $3)
         RETURNING id, user_id, role_code, assigned_by, assigned_at`,
        [userId, role, actorUserId],
      );
      await client.query(
        `INSERT INTO audit_events (actor_user_id, event_type, target_type, target_id, metadata)
         VALUES ($1, 'user.role.assigned', 'user', $2, $3::jsonb)`,
        [actorUserId, userId, JSON.stringify({ role })],
      );
      await client.query("COMMIT");
      return this.map(result.rows[0]);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async revokeRole(
    userId: string,
    role: RoleCode,
    actorUserId: string,
  ): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const result = await client.query(
        `UPDATE user_role_assignments
         SET revoked_at = now(), revoked_by = $3
         WHERE user_id = $1 AND role_code = $2 AND revoked_at IS NULL
         RETURNING id`,
        [userId, role, actorUserId],
      );
      if (result.rowCount && result.rowCount > 0) {
        await client.query(
          `INSERT INTO audit_events (actor_user_id, event_type, target_type, target_id, metadata)
           VALUES ($1, 'user.role.revoked', 'user', $2, $3::jsonb)`,
          [actorUserId, userId, JSON.stringify({ role })],
        );
      }
      await client.query("COMMIT");
      return Boolean(result.rowCount && result.rowCount > 0);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  private map(row: AssignmentRow): RoleAssignment {
    return {
      id: row.id,
      userId: row.user_id,
      role: row.role_code,
      assignedBy: row.assigned_by,
      assignedAt: new Date(row.assigned_at).toISOString(),
    };
  }
}
