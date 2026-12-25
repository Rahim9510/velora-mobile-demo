import { Pool } from "pg";

/**
 * Creates a connection pool only when DATABASE_URL is explicitly configured.
 * No hosted database is provisioned by this module.
 */
export function createDatabasePool(): Pool | null {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) return null;

  return new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 3_000,
    statement_timeout: 3_000,
    ssl: process.env.DATABASE_SSL === "true"
      ? { rejectUnauthorized: true }
      : undefined,
  });
}

/** Performs a minimal, read-only connectivity check without exposing DB details. */
export async function checkDatabaseConnection(pool: Pool): Promise<boolean> {
  try {
    await pool.query("SELECT 1");
    return true;
  } catch {
    return false;
  }
}
