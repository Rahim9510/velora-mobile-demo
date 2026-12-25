import type { Pool } from "pg";
import type { CatalogTitle } from "../domain/catalog.js";

interface TitleRow {
  id: string;
  slug: string;
  title: string;
  synopsis: string;
  language_code: string;
  status: CatalogTitle["status"];
  release_at: Date | string | null;
}

function mapTitle(row: TitleRow): CatalogTitle {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    synopsis: row.synopsis,
    languageCode: row.language_code,
    status: row.status,
    releaseAt: row.release_at === null ? null : new Date(row.release_at).toISOString(),
  };
}

/** Read-only public catalogue queries. All values are parameterized. */
export class PostgresCatalogRepository {
  constructor(private readonly pool: Pool) {}

  async listPublished(): Promise<CatalogTitle[]> {
    const result = await this.pool.query<TitleRow>(
      `SELECT id, slug, title, synopsis, language_code, status, release_at
       FROM titles
       WHERE status = 'published'
         AND (release_at IS NULL OR release_at <= now())
       ORDER BY release_at DESC NULLS LAST, title ASC
       LIMIT 100`,
    );
    return result.rows.map(mapTitle);
  }

  async findPublishedBySlug(slug: string): Promise<CatalogTitle | null> {
    const result = await this.pool.query<TitleRow>(
      `SELECT id, slug, title, synopsis, language_code, status, release_at
       FROM titles
       WHERE slug = $1
         AND status = 'published'
         AND (release_at IS NULL OR release_at <= now())
       LIMIT 1`,
      [slug],
    );
    return result.rows[0] ? mapTitle(result.rows[0]) : null;
  }
}
