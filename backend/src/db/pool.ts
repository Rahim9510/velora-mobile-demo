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
    ssl: process.env.DATABASE_SSL === "true"
      ? { rejectUnauthorized: true }
      : undefined,
  });
}
